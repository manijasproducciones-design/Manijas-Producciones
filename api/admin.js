const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'manijas2026';
const PUERTA_PASS = process.env.PUERTA_PASSWORD || 'puerta2026';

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
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pass');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const pass = req.headers['x-admin-pass'] || req.body?.password;
  const esAdmin = pass === ADMIN_PASS;
  const esPuerta = pass === PUERTA_PASS;

  if (!esAdmin && !esPuerta) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }

  try {
    const { action, payload } = req.body || {};

    // Acciones habilitadas para Control de Puerta
    if (action === 'validarQR') {
      const codigo = String(payload.codigo || '').trim().toUpperCase();
      const raw = await redis('GET', 'manijas:reservas');
      const reservas = raw ? JSON.parse(raw) : [];
      const r = reservas.find(x => x.codigo === codigo);

      if (!r) return res.status(404).json({ ok: false, motivo: 'CÓDIGO INEXISTENTE' });
      if (r.ingresado) {
        return res.status(200).json({ ok: false, motivo: 'YA INGRESÓ ANTERIORMENTE', reserva: r });
      }
      r.ingresado = true;
      r.horaIngreso = new Date().toLocaleTimeString('es-AR');
      await redis('SET', 'manijas:reservas', JSON.stringify(reservas));

      const estaPaga = r.estadoPago === 'pagado';
      return res.status(200).json({
        ok: true,
        estaPaga,
        motivo: estaPaga ? 'HABILITADA · ENTRADA PAGA' : '⚠️ FALTA PAGAR EN PUERTA',
        reserva: r
      });
    }

    if (action === 'getListaPuerta') {
      const [evRaw, resRaw] = await Promise.all([
        redis('GET', 'manijas:eventos'),
        redis('GET', 'manijas:reservas')
      ]);
      const eventos = evRaw ? JSON.parse(evRaw) : [];
      const reservas = resRaw ? JSON.parse(resRaw) : [];

      const listadoSeguro = reservas.map(r => ({
        codigo: r.codigo,
        eventoId: r.eventoId,
        eventoTitulo: r.eventoTitulo,
        eventoFecha: r.eventoFecha,
        nombre: r.nombre,
        cantidad: r.cantidad,
        asistentes: r.asistentes || [],
        estadoPago: r.estadoPago,
        total: r.total,
        ingresado: Boolean(r.ingresado),
        horaIngreso: r.horaIngreso || ''
      }));

      const funcionesSeguras = eventos.map(e => ({
        id: e.id,
        titulo: e.titulo,
        fecha: e.fecha,
        hora: e.hora
      }));

      return res.status(200).json({ eventos: funcionesSeguras, reservas: listadoSeguro });
    }

    if (!esAdmin) {
      return res.status(403).json({ error: 'Acceso denegado: perfil exclusivo de control de puerta.' });
    }

    if (action === 'getData') {
      const [evRaw, resRaw, mpAlias, adminWa, perfilRaw, intRaw, archRaw, puertaRaw, gastosRaw, auspRaw, comRaw] = await Promise.all([
        redis('GET', 'manijas:eventos'),
        redis('GET', 'manijas:reservas'),
        redis('GET', 'manijas:mp_alias'),
        redis('GET', 'manijas:admin_wa'),
        redis('GET', 'manijas:perfil'),
        redis('GET', 'manijas:integrantes'),
        redis('GET', 'manijas:archivo'),
        redis('GET', 'manijas:ventas_puerta'),
        redis('GET', 'manijas:gastos'),
        redis('GET', 'manijas:auspiciantes'),
        redis('GET', 'manijas:comentarios')
      ]);
      return res.status(200).json({
        eventos: evRaw ? JSON.parse(evRaw) : [],
        reservas: resRaw ? JSON.parse(resRaw) : [],
        mpAlias: mpAlias || '',
        adminWa: adminWa || '',
        perfil: perfilRaw ? JSON.parse(perfilRaw) : {},
        integrantes: intRaw ? JSON.parse(intRaw) : [],
        archivo: archRaw ? JSON.parse(archRaw) : [],
        ventasPuerta: puertaRaw ? JSON.parse(puertaRaw) : [],
        gastos: gastosRaw ? JSON.parse(gastosRaw) : [],
        auspiciantes: auspRaw ? JSON.parse(auspRaw) : [],
        comentarios: comRaw ? JSON.parse(comRaw) : []
      });
    }

    if (action === 'saveConfig') {
      await redis('SET', 'manijas:mp_alias', payload.mpAlias || '');
      await redis('SET', 'manijas:admin_wa', payload.adminWa || '');
      return res.status(200).json({ ok: true });
    }

    if (action === 'savePerfil') {
      const prevRaw = await redis('GET', 'manijas:perfil');
      const prev = prevRaw ? JSON.parse(prevRaw) : {};
      const actualizado = { ...prev, ...payload };
      await redis('SET', 'manijas:perfil', JSON.stringify(actualizado));
      return res.status(200).json({ ok: true, perfil: actualizado });
    }

    // --- AUSPICIANTES ---
    if (action === 'addAuspiciante') {
      const raw = await redis('GET', 'manijas:auspiciantes');
      const lista = raw ? JSON.parse(raw) : [];
      lista.push({
        id: 'aus_' + Date.now(),
        nombre: payload.nombre || '',
        logo: payload.logo || '',
        whatsapp: payload.whatsapp || '',
        web: payload.web || '',
        instagram: payload.instagram || ''
      });
      await redis('SET', 'manijas:auspiciantes', JSON.stringify(lista));
      return res.status(200).json({ ok: true, auspiciantes: lista });
    }

    if (action === 'updateAuspiciante') {
      const raw = await redis('GET', 'manijas:auspiciantes');
      const lista = raw ? JSON.parse(raw) : [];
      const idx = lista.findIndex(a => a.id === payload.id);
      if (idx === -1) return res.status(404).json({ error: 'Auspiciante no encontrado' });
      lista[idx] = {
        ...lista[idx],
        nombre: payload.nombre !== undefined ? payload.nombre : lista[idx].nombre,
        logo: payload.logo !== undefined ? payload.logo : lista[idx].logo,
        whatsapp: payload.whatsapp !== undefined ? payload.whatsapp : lista[idx].whatsapp,
        web: payload.web !== undefined ? payload.web : lista[idx].web,
        instagram: payload.instagram !== undefined ? payload.instagram : lista[idx].instagram
      };
      await redis('SET', 'manijas:auspiciantes', JSON.stringify(lista));
      return res.status(200).json({ ok: true, auspiciantes: lista });
    }

    if (action === 'deleteAuspiciante') {
      const raw = await redis('GET', 'manijas:auspiciantes');
      const lista = raw ? JSON.parse(raw) : [];
      const filtrada = lista.filter(a => a.id !== payload.id);
      await redis('SET', 'manijas:auspiciantes', JSON.stringify(filtrada));
      return res.status(200).json({ ok: true, auspiciantes: filtrada });
    }

    // --- PASAR FUNCIÓN VENCIDA A ESPECTÁCULOS PRODUCIDOS ---
    if (action === 'pasarAProducidos') {
      const [evRaw, archRaw, comRaw] = await Promise.all([
        redis('GET', 'manijas:eventos'),
        redis('GET', 'manijas:archivo'),
        redis('GET', 'manijas:comentarios')
      ]);
      const eventos = evRaw ? JSON.parse(evRaw) : [];
      const archivo = archRaw ? JSON.parse(archRaw) : [];
      const comentarios = comRaw ? JSON.parse(comRaw) : [];

      const ev = eventos.find(e => e.id === payload.id);
      if (!ev) return res.status(404).json({ error: 'Función no encontrada' });

      const nuevoId = 'arc_' + Date.now();
      const anio = ev.fecha ? String(ev.fecha).slice(0, 4) : String(new Date().getFullYear());
      archivo.unshift({
        id: nuevoId,
        titulo: ev.titulo || '',
        anio,
        director: ev.director || '',
        sinopsis: ev.sinopsis || '',
        fotos: ev.afiche ? [ev.afiche] : [],
        video: ''
      });

      // Migra los comentarios que tenía la función al espectáculo producido
      comentarios.forEach(c => {
        if (c.obraId === ev.id) c.obraId = nuevoId;
      });

      const eventosRestantes = eventos.filter(e => e.id !== payload.id);
      await Promise.all([
        redis('SET', 'manijas:eventos', JSON.stringify(eventosRestantes)),
        redis('SET', 'manijas:archivo', JSON.stringify(archivo)),
        redis('SET', 'manijas:comentarios', JSON.stringify(comentarios))
      ]);

      return res.status(200).json({ ok: true, eventos: eventosRestantes, archivo });
    }

    if (action === 'ignorarVencida') {
      const raw = await redis('GET', 'manijas:eventos');
      const eventos = raw ? JSON.parse(raw) : [];
      const ev = eventos.find(e => e.id === payload.id);
      if (ev) ev.avisoVencidaIgnorado = true;
      await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
      return res.status(200).json({ ok: true });
    }

    if (action === 'deleteComentario') {
      const raw = await redis('GET', 'manijas:comentarios');
      const lista = raw ? JSON.parse(raw) : [];
      const filtrada = lista.filter(c => c.id !== payload.id);
      await redis('SET', 'manijas:comentarios', JSON.stringify(filtrada));
      return res.status(200).json({ ok: true });
    }

    // --- INTEGRANTES ---
    if (action === 'addIntegrante') {
      const raw = await redis('GET', 'manijas:integrantes');
      const lista = raw ? JSON.parse(raw) : [];
      lista.push({
        id: 'int_' + Date.now(),
        nombre: payload.nombre || '',
        rol: payload.rol || '',
        titulos: payload.titulos || '',
        cv: payload.cv || '',
        foto: payload.foto || '',
        cvArchivoNombre: payload.cvArchivoNombre || '',
        cvArchivoData: payload.cvArchivoData || ''
      });
      await redis('SET', 'manijas:integrantes', JSON.stringify(lista));
      return res.status(200).json({ ok: true, integrantes: lista });
    }

    if (action === 'updateIntegrante') {
      const raw = await redis('GET', 'manijas:integrantes');
      const lista = raw ? JSON.parse(raw) : [];
      const idx = lista.findIndex(i => i.id === payload.id);
      if (idx === -1) return res.status(404).json({ error: 'Integrante no encontrado' });

      lista[idx] = {
        ...lista[idx],
        nombre: payload.nombre !== undefined ? payload.nombre : lista[idx].nombre,
        rol: payload.rol !== undefined ? payload.rol : lista[idx].rol,
        titulos: payload.titulos !== undefined ? payload.titulos : lista[idx].titulos,
        cv: payload.cv !== undefined ? payload.cv : lista[idx].cv,
        foto: payload.foto !== undefined ? payload.foto : lista[idx].foto,
        cvArchivoNombre: payload.cvArchivoNombre !== undefined ? payload.cvArchivoNombre : lista[idx].cvArchivoNombre,
        cvArchivoData: payload.cvArchivoData !== undefined ? payload.cvArchivoData : lista[idx].cvArchivoData
      };
      await redis('SET', 'manijas:integrantes', JSON.stringify(lista));
      return res.status(200).json({ ok: true, integrantes: lista });
    }

    if (action === 'deleteIntegrante') {
      const raw = await redis('GET', 'manijas:integrantes');
      const lista = raw ? JSON.parse(raw) : [];
      const filtrada = lista.filter(i => i.id !== payload.id);
      await redis('SET', 'manijas:integrantes', JSON.stringify(filtrada));
      return res.status(200).json({ ok: true, integrantes: filtrada });
    }

    // --- ESPECTÁCULOS PRODUCIDOS ---
    if (action === 'addArchivo') {
      const raw = await redis('GET', 'manijas:archivo');
      const lista = raw ? JSON.parse(raw) : [];
      lista.unshift({
        id: 'arc_' + Date.now(),
        titulo: payload.titulo || '',
        anio: payload.anio || '',
        director: payload.director || '',
        sinopsis: payload.sinopsis || '',
        fotos: Array.isArray(payload.fotos) ? payload.fotos : [],
        video: payload.video || ''
      });
      await redis('SET', 'manijas:archivo', JSON.stringify(lista));
      return res.status(200).json({ ok: true, archivo: lista });
    }

    if (action === 'deleteArchivo') {
      const raw = await redis('GET', 'manijas:archivo');
      const lista = raw ? JSON.parse(raw) : [];
      const filtrada = lista.filter(o => o.id !== payload.id);
      await redis('SET', 'manijas:archivo', JSON.stringify(filtrada));
      return res.status(200).json({ ok: true, archivo: filtrada });
    }

    // --- FUNCIONES EN CARTELERA ---
    if (action === 'createEvento') {
      const raw = await redis('GET', 'manijas:eventos');
      const eventos = raw ? JSON.parse(raw) : [];
      const nuevo = {
        id: 'ev_' + Date.now(),
        grupo: payload.grupo || 'Manijas Producciones',
        titulo: payload.titulo,
        director: payload.director || '',
        sinopsis: payload.sinopsis || '',
        web: payload.web || '',
        instagram: payload.instagram || '',
        facebook: payload.facebook || '',
        alternativa: payload.alternativa || '',
        fecha: payload.fecha,
        hora: payload.hora,
        sala: payload.sala || payload.lugar || '',
        direccion: payload.direccion || '',
        ciudad: payload.ciudad || '',
        mapsUrl: payload.mapsUrl || '',
        lugar: payload.sala || payload.lugar || '',
        precio: Number(payload.precio),
        cupo: Number(payload.cupo),
        afiche: payload.afiche || '',
        vendidas: 0
      };
      eventos.push(nuevo);
      await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
      return res.status(200).json({ ok: true, eventos });
    }

    if (action === 'updateEvento') {
      const raw = await redis('GET', 'manijas:eventos');
      const eventos = raw ? JSON.parse(raw) : [];
      const idx = eventos.findIndex(e => e.id === payload.id);
      if (idx === -1) return res.status(404).json({ error: 'Función no encontrada' });

      eventos[idx] = {
        ...eventos[idx],
        grupo: payload.grupo || eventos[idx].grupo,
        titulo: payload.titulo || eventos[idx].titulo,
        director: payload.director !== undefined ? payload.director : eventos[idx].director,
        sinopsis: payload.sinopsis !== undefined ? payload.sinopsis : eventos[idx].sinopsis,
        web: payload.web !== undefined ? payload.web : eventos[idx].web,
        instagram: payload.instagram !== undefined ? payload.instagram : eventos[idx].instagram,
        facebook: payload.facebook !== undefined ? payload.facebook : eventos[idx].facebook,
        alternativa: payload.alternativa !== undefined ? payload.alternativa : eventos[idx].alternativa,
        fecha: payload.fecha || eventos[idx].fecha,
        hora: payload.hora || eventos[idx].hora,
        sala: payload.sala !== undefined ? payload.sala : eventos[idx].sala,
        direccion: payload.direccion !== undefined ? payload.direccion : eventos[idx].direccion,
        ciudad: payload.ciudad !== undefined ? payload.ciudad : eventos[idx].ciudad,
        mapsUrl: payload.mapsUrl !== undefined ? payload.mapsUrl : eventos[idx].mapsUrl,
        lugar: payload.sala !== undefined ? payload.sala : eventos[idx].lugar,
        precio: payload.precio !== undefined ? Number(payload.precio) : eventos[idx].precio,
        cupo: payload.cupo !== undefined ? Number(payload.cupo) : eventos[idx].cupo,
        afiche: payload.afiche !== undefined ? payload.afiche : eventos[idx].afiche,
        avisoVencidaIgnorado: false
      };
      await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
      return res.status(200).json({ ok: true, eventos });
    }

    if (action === 'updateCupo') {
      const raw = await redis('GET', 'manijas:eventos');
      const eventos = raw ? JSON.parse(raw) : [];
      const ev = eventos.find(e => e.id === payload.id);
      if (ev) ev.cupo = Number(payload.cupo);
      await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
      return res.status(200).json({ ok: true, eventos });
    }

    if (action === 'deleteEvento') {
      const raw = await redis('GET', 'manijas:eventos');
      const eventos = raw ? JSON.parse(raw) : [];
      const filtrados = eventos.filter(e => e.id !== payload.id);
      await redis('SET', 'manijas:eventos', JSON.stringify(filtrados));
      return res.status(200).json({ ok: true, eventos: filtrados });
    }

    // --- RESERVAS Y CAJA ---
    if (action === 'marcarPagado') {
      const raw = await redis('GET', 'manijas:reservas');
      const reservas = raw ? JSON.parse(raw) : [];
      const r = reservas.find(x => x.codigo === payload.codigo);
      if (r) r.estadoPago = 'pagado';
      await redis('SET', 'manijas:reservas', JSON.stringify(reservas));
      return res.status(200).json({ ok: true });
    }

    if (action === 'deleteReserva') {
      const [resRaw, evRaw] = await Promise.all([
        redis('GET', 'manijas:reservas'),
        redis('GET', 'manijas:eventos')
      ]);
      const reservas = resRaw ? JSON.parse(resRaw) : [];
      const eventos = evRaw ? JSON.parse(evRaw) : [];
      const target = reservas.find(x => x.codigo === payload.codigo);
      if (target) {
        const ev = eventos.find(e => e.id === target.eventoId);
        if (ev) {
          ev.vendidas = Math.max(0, Number(ev.vendidas || 0) - Number(target.cantidad || 0));
          await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
        }
        const filtradas = reservas.filter(x => x.codigo !== payload.codigo);
        await redis('SET', 'manijas:reservas', JSON.stringify(filtradas));
      }
      return res.status(200).json({ ok: true });
    }

    if (action === 'addVentaPuerta') {
      const [puertaRaw, evRaw] = await Promise.all([
        redis('GET', 'manijas:ventas_puerta'),
        redis('GET', 'manijas:eventos')
      ]);
      const lista = puertaRaw ? JSON.parse(puertaRaw) : [];
      const eventos = evRaw ? JSON.parse(evRaw) : [];
      const ev = eventos.find(e => e.id === payload.eventoId);
      if (!ev) return res.status(404).json({ error: 'Función no encontrada' });

      const cantidad = Number(payload.cantidad || 0);
      const precioUnitario = payload.precioUnitario !== undefined && payload.precioUnitario !== ''
        ? Number(payload.precioUnitario)
        : Number(ev.precio || 0);
      const total = cantidad * precioUnitario;

      const nueva = {
        id: 'vp_' + Date.now(),
        eventoId: ev.id,
        eventoTitulo: ev.titulo,
        eventoFecha: ev.fecha,
        cantidad,
        precioUnitario,
        total,
        nota: payload.nota || 'Venta en puerta',
        fechaCarga: new Date().toLocaleString('es-AR')
      };
      lista.unshift(nueva);

      if (payload.descontarCupo !== false) {
        ev.vendidas = Number(ev.vendidas || 0) + cantidad;
        await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
      }
      await redis('SET', 'manijas:ventas_puerta', JSON.stringify(lista));
      return res.status(200).json({ ok: true, ventasPuerta: lista });
    }

    if (action === 'deleteVentaPuerta') {
      const [puertaRaw, evRaw] = await Promise.all([
        redis('GET', 'manijas:ventas_puerta'),
        redis('GET', 'manijas:eventos')
      ]);
      const lista = puertaRaw ? JSON.parse(puertaRaw) : [];
      const eventos = evRaw ? JSON.parse(evRaw) : [];
      const target = lista.find(x => x.id === payload.id);
      if (target) {
        const ev = eventos.find(e => e.id === target.eventoId);
        if (ev) {
          ev.vendidas = Math.max(0, Number(ev.vendidas || 0) - Number(target.cantidad || 0));
          await redis('SET', 'manijas:eventos', JSON.stringify(eventos));
        }
        const filtrada = lista.filter(x => x.id !== payload.id);
        await redis('SET', 'manijas:ventas_puerta', JSON.stringify(filtrada));
      }
      return res.status(200).json({ ok: true });
    }

    if (action === 'addGasto') {
      const raw = await redis('GET', 'manijas:gastos');
      const lista = raw ? JSON.parse(raw) : [];
      lista.unshift({
        id: 'gst_' + Date.now(),
        eventoId: payload.eventoId || 'general',
        eventoTitulo: payload.eventoTitulo || 'General / Compañía',
        tipoGasto: payload.tipoGasto || 'general',
        entidad: payload.entidad || '',
        concepto: payload.concepto || '',
        monto: Number(payload.monto || 0),
        fecha: new Date().toLocaleDateString('es-AR')
      });
      await redis('SET', 'manijas:gastos', JSON.stringify(lista));
      return res.status(200).json({ ok: true, gastos: lista });
    }

    if (action === 'deleteGasto') {
      const raw = await redis('GET', 'manijas:gastos');
      const lista = raw ? JSON.parse(raw) : [];
      const filtrada = lista.filter(x => x.id !== payload.id);
      await redis('SET', 'manijas:gastos', JSON.stringify(filtrada));
      return res.status(200).json({ ok: true, gastos: filtrada });
    }

    return res.status(400).json({ error: 'Acción no válida' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
