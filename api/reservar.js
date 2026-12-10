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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

  try {
    const { eventoId, nombre, telefono, cantidad, asistentes } = req.body || {};
    const cant = Math.max(1, Number(cantidad || 1));

    const [evRaw, resRaw, adminWa] = await Promise.all([
      redis('GET', 'manijas:eventos'),
      redis('GET', 'manijas:reservas'),
      redis('GET', 'manijas:admin_wa')
    ]);

    const eventos = evRaw ? JSON.parse(evRaw) : [];
    const reservas = resRaw ? JSON.parse(resRaw) : [];
    const ev = eventos.find(e => e.id === eventoId);
    if (!ev) return res.status(404).json({ error: 'Función no encontrada' });

    const disponibles = Number(ev.cupo || 0) - Number(ev.vendidas || 0);
    if (cant > disponibles) {
      return res.status(400).json({ error: `Solo quedan ${disponibles} entradas disponibles.` });
    }

    const codigo = 'MNJ-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const total = cant * Number(ev.precio || 0);

    const reserva = {
      codigo,
      eventoId: ev.id,
      eventoTitulo: ev.titulo,
      eventoFecha: ev.fecha,
      eventoHora: ev.hora,
      nombre: String(nombre || '').trim(),
      telefono: String(telefono || '').trim(),
      cantidad: cant,
      asistentes: Array.isArray(asistentes) ? asistentes : [String(nombre || '').trim()],
      total,
      estadoPago: total === 0 ? 'pagado' : 'pendiente',
      ingresado: false,
      creado: new Date().toISOString()
    };

    ev.vendidas = Number(ev.vendidas || 0) + cant;
    reservas.unshift(reserva);

    await Promise.all([
      redis('SET', 'manijas:eventos', JSON.stringify(eventos)),
      redis('SET', 'manijas:reservas', JSON.stringify(reservas))
    ]);

    let initPoint = '';
    if (MP_ACCESS_TOKEN && total > 0) {
      const host = req.headers.host;
      const proto = req.headers['x-forwarded-proto'] || 'https';
      const baseUrl = `${proto}://${host}`;
      const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${MP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items: [{ title: `Entradas: ${ev.titulo} (${codigo})`, quantity: 1, currency_id: 'ARS', unit_price: total }],
          external_reference: codigo,
          notification_url: `${baseUrl}/api/webhook-mp`,
          back_urls: { success: `${baseUrl}/?pago=ok&codigo=${codigo}`, failure: `${baseUrl}/?pago=error` },
          auto_return: 'approved'
        })
      });
      const mpData = await mpRes.json();
      initPoint = mpData.init_point || '';
    }

    return res.status(200).json({ ok: true, reserva, initPoint, adminWa: adminWa || '' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
