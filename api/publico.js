const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN;

async function redis(cmd, ...args) {
  const res = await fetch(UPSTASH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify([cmd, ...args])
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

function parseJsonSafe(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

function generarCodigoReserva() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let sufijo = '';
  for (let i = 0; i < 6; i++) {
    sufijo += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MNJ-${sufijo}`;
}

function obtenerBaseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'manijas-producciones.vercel.app';
  return `${proto}://${host}`;
}

async function crearPreferenciaMercadoPago({ req, codigo, titulo, cantidad, precioUnitario, total, nombre, telefono }) {
  if (!MP_ACCESS_TOKEN || total <= 0) return '';

  const baseUrl = obtenerBaseUrl(req);
  const bodyPref = {
    items: [
      {
        title: `${titulo} (${cantidad} ${cantidad === 1 ? 'entrada' : 'entradas'})`,
        quantity: 1,
        currency_id: 'ARS',
        unit_price: Number(total)
      }
    ],
    external_reference: codigo,
    notification_url: `${baseUrl}/api/webhook-mp`,
    back_urls: {
      success: `${baseUrl}/?pago=ok&codigo=${encodeURIComponent(codigo)}`,
      pending: `${baseUrl}/?pago=pendiente&codigo=${encodeURIComponent(codigo)}`,
      failure: `${baseUrl}/?pago=error&codigo=${encodeURIComponent(codigo)}`
    },
    auto_return: 'approved',
    payer: {
      name: nombre,
      phone: {
        number: String(telefono || '').replace(/\D/g, '')
      }
    }
  };

  const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${MP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(bodyPref)
  });

  if (!mpRes.ok) {
    return '';
  }

  const pref = await mpRes.json();
  return pref.init_point || pref.sandbox_init_point || '';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    if (req.method === 'POST') {
      const { action, payload } = req.body || {};

      if (action === 'addComentario') {
        const obraId = String(payload?.obraId || '').trim();
        const obraTitulo = String(payload?.obraTitulo || '').trim().slice(0, 120);
        const autor = String(payload?.autor || '').trim().slice(0, 60);
        const texto = String(payload?.texto || '').trim().slice(0, 500);
        if ((!obraId && !obraTitulo) || !autor || !texto) {
          return res.status(400).json({ error: 'Completá tu nombre y comentario.' });
        }
        const raw = await redis('GET', 'manijas:comentarios');
        const lista = parseJsonSafe(raw, []);
        const nuevo = {
          id: 'com_' + Date.now(),
          obraId,
          obraTitulo,
          autor,
          texto,
          fecha: new Date().toLocaleDateString('es-AR')
        };
        lista.unshift(nuevo);
        await redis('SET', 'manijas:comentarios', JSON.stringify(lista));
        return res.status(200).json({ ok: true, comentarios: lista });
      }

      if (action === 'createReserva') {
        const eventoId = String(payload?.eventoId || '').trim();
        const nombre = String(payload?.nombre || '').trim().slice(0, 100);
        const telefono = String(payload?.telefono || '').trim().slice(0, 40);
        const cantidad = Number(payload?.cantidad || 0);
        const metodoPago = payload?.metodoPago === 'puerta' ? 'puerta' : 'mp';
        const asistentes = Array.isArray(payload?.asistentes)
          ? payload.asistentes.map(a => String(a || '').trim()).filter(Boolean)
          : [];

        if (!eventoId || !nombre || telefono.replace(/\D/g, '').length < 8) {
          return res.status(400).json({ error: 'Completá tu nombre y un WhatsApp válido.' });
        }
        if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) {
          return res.status(400).json({ error: 'Cantidad de entradas inválida.' });
        }
        if (asistentes.length !== cantidad) {
          return res.status(400).json({ error: 'Completá el nombre de todos los asistentes.' });
        }

        const [evRaw, resRaw, mpAlias, adminWa] = await Promise.all([
          redis('GET', 'manijas:eventos'),
          redis('GET', 'manijas:reservas'),
          redis('GET', 'manijas:mp_alias'),
          redis('GET', 'manijas:admin_wa')
        ]);

        const eventos = parseJsonSafe(evRaw, []);
        const reservas = parseJsonSafe(resRaw, []);
        const idxEv = eventos.findIndex(e => String(e.id) === eventoId);
        if (idxEv === -1) {
          return res.status(404).json({ error: 'La función seleccionada no existe.' });
        }

        const ev = eventos[idxEv];
        const cupo = Number(ev.cupo || 0);
        const vendidas = Number(ev.vendidas || 0);
        const disponibles = Math.max(0, cupo - vendidas);
        if (cantidad > disponibles) {
          return res.status(400).json({ error: `Solo quedan ${disponibles} entrada(s) disponibles.` });
        }

        const precioUnit = Number(ev.precio || 0);
        const total = precioUnit * cantidad;

        let codigo = generarCodigoReserva();
        const codigosExistentes = new Set(reservas.map(r => String(r.codigo || '').toUpperCase()));
        while (codigosExistentes.has(codigo)) {
          codigo = generarCodigoReserva();
        }

        let pagoUrl = '';
        if (metodoPago === 'mp') {
          pagoUrl = await crearPreferenciaMercadoPago({
            req,
            codigo,
            titulo: ev.titulo || 'Entrada teatral',
            cantidad,
            precioUnitario: precioUnit,
            total,
            nombre,
            telefono
          });
        }

        const reserva = {
          codigo,
          eventoId: ev.id,
          eventoTitulo: ev.titulo || '',
          eventoFecha: ev.fecha || '',
          eventoHora: ev.hora || '',
          nombre,
          telefono,
          cantidad,
          asistentes,
          precioUnitario: precioUnit,
          total,
          metodoPago,
          estadoPago: 'pendiente',
          pagoUrl,
          ingresado: false,
          horaIngreso: '',
          creadaEn: new Date().toISOString()
        };

        eventos[idxEv] = {
          ...ev,
          vendidas: vendidas + cantidad
        };
        reservas.unshift(reserva);

        await Promise.all([
          redis('SET', 'manijas:eventos', JSON.stringify(eventos)),
          redis('SET', 'manijas:reservas', JSON.stringify(reservas))
        ]);

        return res.status(200).json({
          ok: true,
          reserva,
          mpAlias: mpAlias || '',
          adminWa: adminWa || '',
          mpCheckoutUrl: pagoUrl
        });
      }

      if (action === 'findReserva') {
        const query = String(payload?.query || '').trim().toLowerCase();
        const queryDigits = query.replace(/\D/g, '');
        if (!query) {
          return res.status(400).json({ error: 'Ingresá tu código o teléfono.' });
        }

        const resRaw = await redis('GET', 'manijas:reservas');
        const reservas = parseJsonSafe(resRaw, []);
        const encontradas = reservas.filter(r => {
          const cod = String(r.codigo || '').toLowerCase();
          const telDigits = String(r.telefono || '').replace(/\D/g, '');
          const matchCod = cod === query || cod.includes(query);
          const matchTel = queryDigits.length >= 6 && telDigits.includes(queryDigits);
          return matchCod || matchTel;
        });

        if (!encontradas.length) {
          return res.status(404).json({ error: 'No se encontraron reservas con ese dato.' });
        }
        return res.status(200).json({ ok: true, reservas: encontradas });
      }

      if (action === 'cancelReserva') {
        const codigo = String(payload?.codigo || '').trim().toUpperCase();
        if (!codigo) {
          return res.status(400).json({ error: 'Código de reserva faltante.' });
        }

        const [evRaw, resRaw] = await Promise.all([
          redis('GET', 'manijas:eventos'),
          redis('GET', 'manijas:reservas')
        ]);

        const eventos = parseJsonSafe(evRaw, []);
        const reservas = parseJsonSafe(resRaw, []);
        const idxRes = reservas.findIndex(r => String(r.codigo || '').toUpperCase() === codigo);
        if (idxRes === -1) {
          return res.status(404).json({ error: 'Reserva no encontrada.' });
        }

        const reserva = reservas[idxRes];
        if (reserva.ingresado) {
          return res.status(400).json({ error: 'No se puede cancelar una entrada que ya ingresó a sala.' });
        }

        const idxEv = eventos.findIndex(e => String(e.id) === String(reserva.eventoId));
        if (idxEv !== -1) {
          const vendidasActuales = Number(eventos[idxEv].vendidas || 0);
          eventos[idxEv] = {
            ...eventos[idxEv],
            vendidas: Math.max(0, vendidasActuales - Number(reserva.cantidad || 0))
          };
          await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
        }

        reservas.splice(idxRes, 1);
        await redis('SET', 'manijas:reservas', JSON.stringify(reservas));

        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Acción no válida' });
    }

    const [evRaw, perfilRaw, intRaw, archRaw, auspRaw, comRaw, adminWa, mpAlias] = await Promise.all([
      redis('GET', 'manijas:eventos'),
      redis('GET', 'manijas:perfil'),
      redis('GET', 'manijas:integrantes'),
      redis('GET', 'manijas:archivo'),
      redis('GET', 'manijas:auspiciantes'),
      redis('GET', 'manijas:comentarios'),
      redis('GET', 'manijas:admin_wa'),
      redis('GET', 'manijas:mp_alias')
    ]);

    return res.status(200).json({
      eventos: parseJsonSafe(evRaw, []),
      perfil: parseJsonSafe(perfilRaw, {}),
      integrantes: parseJsonSafe(intRaw, []),
      archivo: parseJsonSafe(archRaw, []),
      auspiciantes: parseJsonSafe(auspRaw, []),
      comentarios: parseJsonSafe(comRaw, []),
      adminWa: adminWa || '',
      mpAlias: mpAlias || ''
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
