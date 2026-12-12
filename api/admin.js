import { Redis } from '@upstash/redis';

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    throw new Error('Faltan variables de entorno de Upstash Redis (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN) en Vercel.');
  }
  return new Redis({ url, token });
}

function genId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Usá POST.' });
  }

  try {
    const adminPassEnv = (process.env.ADMIN_PASSWORD || '').trim();
    if (!adminPassEnv) {
      return res.status(500).json({ error: 'Falta configurar ADMIN_PASSWORD en las variables de entorno de Vercel.' });
    }

    const passRecibida = String(req.headers['x-admin-pass'] || '').trim();
    if (!passRecibida || passRecibida !== adminPassEnv) {
      return res.status(401).json({ error: 'Contraseña de administrador incorrecta.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { action, payload = {} } = body;

    const redis = getRedis();

    // --- OBTENER TODOS LOS DATOS ---
    if (action === 'getData') {
      const [
        eventos,
        reservas,
        integrantes,
        ventasPuerta,
        gastos,
        archivo,
        perfil,
        config
      ] = await Promise.all([
        redis.get('manijas:eventos'),
        redis.get('manijas:reservas'),
        redis.get('manijas:integrantes'),
        redis.get('manijas:ventasPuerta'),
        redis.get('manijas:gastos'),
        redis.get('manijas:archivo'),
        redis.get('manijas:perfil'),
        redis.get('manijas:config')
      ]);

      const cfg = config || {};
      return res.status(200).json({
        eventos: Array.isArray(eventos) ? eventos : [],
        reservas: Array.isArray(reservas) ? reservas : [],
        integrantes: Array.isArray(integrantes) ? integrantes : [],
        ventasPuerta: Array.isArray(ventasPuerta) ? ventasPuerta : [],
        gastos: Array.isArray(gastos) ? gastos : [],
        archivo: Array.isArray(archivo) ? archivo : [],
        perfil: perfil || {},
        mpAlias: cfg.mpAlias || '',
        adminWa: cfg.adminWa || ''
      });
    }

    // --- CONFIGURACIÓN MP Y WHATSAPP ---
    if (action === 'saveConfig') {
      const configActual = (await redis.get('manijas:config')) || {};
      const nuevoConfig = {
        ...configActual,
        mpAlias: String(payload.mpAlias || '').trim(),
        adminWa: String(payload.adminWa || '').trim()
      };
      await redis.set('manijas:config', nuevoConfig);
      return res.status(200).json({ ok: true });
    }

    // --- EVENTOS Y CUPOS ---
    if (action === 'createEvento') {
      const eventos = (await redis.get('manijas:eventos')) || [];
      const nuevo = {
        id: genId('ev'),
        titulo: payload.titulo || '',
        grupo: payload.grupo || 'Manijas Producciones',
        director: payload.director || '',
        sinopsis: payload.sinopsis || '',
        web: payload.web || '',
        instagram: payload.instagram || '',
        facebook: payload.facebook || '',
        alternativa: payload.alternativa || '',
        fecha: payload.fecha || '',
        hora: payload.hora || '',
        sala: payload.sala || '',
        direccion: payload.direccion || '',
        ciudad: payload.ciudad || '',
        mapsUrl: payload.mapsUrl || '',
        precio: Number(payload.precio || 0),
        cupo: Number(payload.cupo || 0),
        vendidas: 0,
        afiche: payload.afiche || '',
        creadoEn: new Date().toISOString()
      };
      eventos.push(nuevo);
      await redis.set('manijas:eventos', eventos);
      return res.status(200).json({ ok: true, evento: nuevo });
    }

    if (action === 'updateEvento') {
      const eventos = (await redis.get('manijas:eventos')) || [];
      const idx = eventos.findIndex(e => e.id === payload.id);
      if (idx === -1) return res.status(404).json({ error: 'Función no encontrada.' });

      eventos[idx] = {
        ...eventos[idx],
        titulo: payload.titulo ?? eventos[idx].titulo,
        grupo: payload.grupo ?? eventos[idx].grupo,
        director: payload.director ?? eventos[idx].director,
        sinopsis: payload.sinopsis ?? eventos[idx].sinopsis,
        web: payload.web ?? eventos[idx].web,
        instagram: payload.instagram ?? eventos[idx].instagram,
        facebook: payload.facebook ?? eventos[idx].facebook,
        alternativa: payload.alternativa ?? eventos[idx].alternativa,
        fecha: payload.fecha ?? eventos[idx].fecha,
        hora: payload.hora ?? eventos[idx].hora,
        sala: payload.sala ?? eventos[idx].sala,
        direccion: payload.direccion ?? eventos[idx].direccion,
        ciudad: payload.ciudad ?? eventos[idx].ciudad,
        mapsUrl: payload.mapsUrl ?? eventos[idx].mapsUrl,
        precio: payload.precio !== undefined ? Number(payload.precio) : eventos[idx].precio,
        cupo: payload.cupo !== undefined ? Number(payload.cupo) : eventos[idx].cupo,
        afiche: payload.afiche !== undefined ? payload.afiche : eventos[idx].afiche
      };
      await redis.set('manijas:eventos', eventos);
      return res.status(200).json({ ok: true, evento: eventos[idx] });
    }

    if (action === 'updateCupo') {
      const eventos = (await redis.get('manijas:eventos')) || [];
      const idx = eventos.findIndex(e => e.id === payload.id);
      if (idx === -1) return res.status(404).json({ error: 'Función no encontrada.' });

      eventos[idx].cupo = Number(payload.cupo || 0);
      await redis.set('manijas:eventos', eventos);
      return res.status(200).json({ ok: true });
    }

    // --- RESERVAS Y CONTROL DE ACCESO ---
    if (action === 'marcarPagado') {
      const reservas = (await redis.get('manijas:reservas')) || [];
      const idx = reservas.findIndex(r => String(r.codigo).toUpperCase() === String(payload.codigo).toUpperCase());
      if (idx === -1) return res.status(404).json({ error: 'Reserva no encontrada.' });

      reservas[idx].estadoPago = 'pagado';
      reservas[idx].pagadoEn = new Date().toISOString();
      await redis.set('manijas:reservas', reservas);
      return res.status(200).json({ ok: true });
    }

    if (action === 'deleteReserva') {
      const reservas = (await redis.get('manijas:reservas')) || [];
      const idx = reservas.findIndex(r => String(r.codigo).toUpperCase() === String(payload.codigo).toUpperCase());
      if (idx === -1) return res.status(404).json({ error: 'Reserva no encontrada.' });

      const eliminada = reservas[idx];
      reservas.splice(idx, 1);
      await redis.set('manijas:reservas', reservas);

      // Devolver cupo al evento
      if (eliminada.eventoId) {
        const eventos = (await redis.get('manijas:eventos')) || [];
        const evIdx = eventos.findIndex(e => e.id === eliminada.eventoId);
        if (evIdx !== -1) {
          eventos[evIdx].vendidas = Math.max(0, Number(eventos[evIdx].vendidas || 0) - Number(eliminada.cantidad || 0));
          await redis.set('manijas:eventos', eventos);
        }
      }

      return res.status(200).json({ ok: true });
    }

    if (action === 'validarQR') {
      const codigo = String(payload.codigo || '').trim().toUpperCase();
      const reservas = (await redis.get('manijas:reservas')) || [];
      const idx = reservas.findIndex(r => String(r.codigo || '').trim().toUpperCase() === codigo);

      if (idx === -1) {
        return res.status(200).json({ ok: false, motivo: 'CÓDIGO INEXISTENTE' });
      }

      const r = reservas[idx];
      if (r.ingresado) {
        return res.status(200).json({
          ok: false,
          motivo: 'ENTRADA YA UTILIZADA',
          reserva: r
        });
      }

      const ahora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
      reservas[idx].ingresado = true;
      reservas[idx].horaIngreso = ahora;
      await redis.set('manijas:reservas', reservas);

      return res.status(200).json({
        ok: true,
        motivo: 'ACCESO PERMITIDO',
        reserva: reservas[idx]
      });
    }

    // --- RENDICIÓN: VENTAS EN PUERTA Y GASTOS ---
    if (action === 'addVentaPuerta') {
      const eventos = (await redis.get('manijas:eventos')) || [];
      const evIdx = eventos.findIndex(e => e.id === payload.eventoId);
      if (evIdx === -1) return res.status(404).json({ error: 'Función no encontrada.' });

      const ev = eventos[evIdx];
      const cantidad = Number(payload.cantidad || 0);
      const precioUnitario = Number(payload.precioUnitario || 0);
      const total = cantidad * precioUnitario;

      const ventasPuerta = (await redis.get('manijas:ventasPuerta')) || [];
      ventasPuerta.push({
        id: genId('vp'),
        eventoId: ev.id,
        eventoTitulo: ev.titulo,
        eventoFecha: ev.fecha,
        cantidad,
        precioUnitario,
        total,
        nota: payload.nota || 'Venta en puerta',
        descontarCupo: Boolean(payload.descontarCupo),
        fechaCarga: new Date().toLocaleDateString('es-AR')
      });
      await redis.set('manijas:ventasPuerta', ventasPuerta);

      if (payload.descontarCupo) {
        eventos[evIdx].vendidas = Number(eventos[evIdx].vendidas || 0) + cantidad;
        await redis.set('manijas:eventos', eventos);
      }

      return res.status(200).json({ ok: true });
    }

    if (action === 'deleteVentaPuerta') {
      const ventasPuerta = (await redis.get('manijas:ventasPuerta')) || [];
      const idx = ventasPuerta.findIndex(v => v.id === payload.id);
      if (idx === -1) return res.status(404).json({ error: 'Registro no encontrado.' });

      const eliminada = ventasPuerta[idx];
      ventasPuerta.splice(idx, 1);
      await redis.set('manijas:ventasPuerta', ventasPuerta);

      if (eliminada.descontarCupo && eliminada.eventoId) {
        const eventos = (await redis.get('manijas:eventos')) || [];
        const evIdx = eventos.findIndex(e => e.id === eliminada.eventoId);
        if (evIdx !== -1) {
          eventos[evIdx].vendidas = Math.max(0, Number(eventos[evIdx].vendidas || 0) - Number(eliminada.cantidad || 0));
          await redis.set('manijas:eventos', eventos);
        }
      }

      return res.status(200).json({ ok: true });
    }

    if (action === 'addGasto') {
      const gastos = (await redis.get('manijas:gastos')) || [];
      gastos.push({
        id: genId('gst'),
        eventoId: payload.eventoId || 'general',
        eventoTitulo: payload.eventoTitulo || 'General / Compañía',
        tipoGasto: payload.tipoGasto || 'general',
        entidad: payload.entidad || 'Gasto General',
        concepto: payload.concepto || '',
        monto: Number(payload.monto || 0),
        fecha: new Date().toLocaleDateString('es-AR')
      });
      await redis.set('manijas:gastos', gastos);
      return res.status(200).json({ ok: true });
    }

    if (action === 'deleteGasto') {
      const gastos = (await redis.get('manijas:gastos')) || [];
      const filtrados = gastos.filter(g => g.id !== payload.id);
      await redis.set('manijas:gastos', filtrados);
      return res.status(200).json({ ok: true });
    }

    // --- PERFIL, LOGO Y DISEÑO POR SECCIÓN ---
    if (action === 'savePerfil') {
      await redis.set('manijas:perfil', {
        logo: payload.logo || '',
        secciones: payload.secciones || {},
        resena: payload.resena || '',
        instagram: payload.instagram || '',
        facebook: payload.facebook || '',
        youtube: payload.youtube || '',
        whatsapp: payload.whatsapp || '',
        email: payload.email || ''
      });
      return res.status(200).json({ ok: true });
    }

    // --- INTEGRANTES ---
    if (action === 'addIntegrante') {
      const integrantes = (await redis.get('manijas:integrantes')) || [];
      integrantes.push({
        id: genId('int'),
        nombre: payload.nombre || '',
        rol: payload.rol || '',
        titulos: payload.titulos || '',
        cv: payload.cv || '',
        foto: payload.foto || '',
        cvArchivoNombre: payload.cvArchivoNombre || '',
        cvArchivoData: payload.cvArchivoData || ''
      });
      await redis.set('manijas:integrantes', integrantes);
      return res.status(200).json({ ok: true });
    }

    if (action === 'updateIntegrante') {
      const integrantes = (await redis.get('manijas:integrantes')) || [];
      const idx = integrantes.findIndex(i => i.id === payload.id);
      if (idx === -1) return res.status(404).json({ error: 'Integrante no encontrado.' });

      integrantes[idx] = {
        ...integrantes[idx],
        nombre: payload.nombre ?? integrantes[idx].nombre,
        rol: payload.rol ?? integrantes[idx].rol,
        titulos: payload.titulos ?? integrantes[idx].titulos,
        cv: payload.cv ?? integrantes[idx].cv,
        foto: payload.foto !== undefined ? payload.foto : integrantes[idx].foto,
        cvArchivoNombre: payload.cvArchivoNombre !== undefined ? payload.cvArchivoNombre : integrantes[idx].cvArchivoNombre,
        cvArchivoData: payload.cvArchivoData !== undefined ? payload.cvArchivoData : integrantes[idx].cvArchivoData
      };
      await redis.set('manijas:integrantes', integrantes);
      return res.status(200).json({ ok: true });
    }

    if (action === 'deleteIntegrante') {
      const integrantes = (await redis.get('manijas:integrantes')) || [];
      await redis.set('manijas:integrantes', integrantes.filter(i => i.id !== payload.id));
      return res.status(200).json({ ok: true });
    }

    // --- ESPECTÁCULOS PRODUCIDOS (ARCHIVO) ---
    if (action === 'addArchivo') {
      const archivo = (await redis.get('manijas:archivo')) || [];
      const nuevaObra = {
        id: genId('arc'),
        titulo: payload.titulo || '',
        anio: payload.anio || '',
        director: payload.director || '',
        sinopsis: payload.sinopsis || '',
        fotos: Array.isArray(payload.fotos) ? payload.fotos : [],
        video: payload.video || ''
      };
      archivo.push(nuevaObra);
      await redis.set('manijas:archivo', archivo);
      return res.status(200).json({ ok: true, obra: nuevaObra });
    }

    if (action === 'updateArchivo') {
      const archivo = (await redis.get('manijas:archivo')) || [];
      const idx = archivo.findIndex(a => String(a.id) === String(payload.id));
      if (idx === -1) return res.status(404).json({ error: 'Espectáculo no encontrado en el archivo.' });

      archivo[idx] = {
        ...archivo[idx],
        titulo: payload.titulo !== undefined ? payload.titulo : archivo[idx].titulo,
        anio: payload.anio !== undefined ? payload.anio : archivo[idx].anio,
        director: payload.director !== undefined ? payload.director : archivo[idx].director,
        sinopsis: payload.sinopsis !== undefined ? payload.sinopsis : archivo[idx].sinopsis,
        fotos: Array.isArray(payload.fotos) ? payload.fotos : (archivo[idx].fotos || []),
        video: payload.video !== undefined ? payload.video : (archivo[idx].video || '')
      };
      await redis.set('manijas:archivo', archivo);
      return res.status(200).json({ ok: true, obra: archivo[idx] });
    }

    if (action === 'deleteArchivo') {
      const archivo = (await redis.get('manijas:archivo')) || [];
      await redis.set('manijas:archivo', archivo.filter(a => a.id !== payload.id));
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: `Acción no reconocida: ${action}` });
  } catch (err) {
    console.error('Error en /api/admin:', err);
    return res.status(500).json({ error: err.message || 'Error interno en el servidor' });
  }
}
