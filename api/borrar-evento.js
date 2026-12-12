// api/borrar-evento.js
import { redis } from './_redis.js';

function toArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'object') return Object.values(raw);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed
        : (parsed && typeof parsed === 'object' ? Object.values(parsed) : []);
    } catch {
      return [];
    }
  }
  return [];
}

function esPagada(r) {
  return Boolean(
    r?.pagado === true ||
    r?.abonada === true ||
    r?.acreditado === true ||
    String(r?.estadoPago || '').toLowerCase() === 'pagado' ||
    String(r?.estado || '').toLowerCase() === 'pagada'
  );
}

function normalizarTexto(txt) {
  return String(txt || '').trim().toLowerCase();
}

function extraerAnio(ev, fallbackTitulo = '') {
  const fechaStr = String(ev?.fecha || '').trim();
  const matchFecha = fechaStr.match(/\b(19|20)\d{2}\b/);
  if (matchFecha) return matchFecha[0];

  const matchTitulo = String(fallbackTitulo || '').match(/\b(19|20)\d{2}\b/);
  if (matchTitulo) return matchTitulo[0];

  return String(new Date().getFullYear());
}

function extraerFotosEvento(ev) {
  const fotos = [];
  const agregar = (item) => {
    if (!item) return;
    if (Array.isArray(item)) {
      item.forEach(agregar);
      return;
    }
    if (typeof item === 'string') {
      const limpia = item.trim();
      if (limpia && !fotos.includes(limpia)) fotos.push(limpia);
      return;
    }
    if (typeof item === 'object') {
      const candidata = item.url || item.src || item.data || item.imagen || '';
      if (typeof candidata === 'string' && candidata.trim() && !fotos.includes(candidata.trim())) {
        fotos.push(candidata.trim());
      }
    }
  };

  agregar(ev?.afiche);
  agregar(ev?.foto);
  agregar(ev?.portada);
  agregar(ev?.fotos);
  agregar(ev?.galeria);

  return fotos.slice(0, 12);
}

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'POST, DELETE');
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const eventoId = String(body.eventoId || req.query?.eventoId || '').trim();
    const tituloParam = String(body.titulo || req.query?.titulo || '').trim();
    const modo = String(body.modo || 'borrar').trim().toLowerCase(); // 'borrar' | 'reiniciar'

    if (process.env.ADMIN_PASSWORD && body.password && body.password !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Clave de administrador incorrecta.' });
    }

    if (!eventoId && !tituloParam) {
      return res.status(400).json({ error: 'Falta eventoId o titulo del evento.' });
    }

    const claveEventos = (await redis.exists('manijas:eventos')) ? 'manijas:eventos' : 'eventos';
    const claveReservas = (await redis.exists('manijas:reservas')) ? 'manijas:reservas' : 'reservas';
    const clavePuerta = (await redis.exists('manijas:ventas_puerta')) ? 'manijas:ventas_puerta' : 'ventasPuerta';
    const claveGastos = (await redis.exists('manijas:gastos')) ? 'manijas:gastos' : 'gastos';
    const claveArchivo = 'manijas:archivo';
    const claveComentarios = 'manijas:comentarios';
    const claveHistorial = 'manijas:historial_rendiciones';

    const eventos = toArray(await redis.get(claveEventos));
    const reservas = toArray(await redis.get(claveReservas));
    const ventasPuerta = toArray(await redis.get(clavePuerta));
    const gastos = toArray(await redis.get(claveGastos));
    const archivo = toArray(await redis.get(claveArchivo));
    const comentarios = toArray(await redis.get(claveComentarios));
    const historial = toArray(await redis.get(claveHistorial));

    const eventoObjetivo = eventos.find(ev =>
      (eventoId && String(ev?.id || '') === eventoId) ||
      (tituloParam && normalizarTexto(ev?.titulo) === normalizarTexto(tituloParam))
    );

    const idObjetivo = String(eventoObjetivo?.id || eventoId || '').trim();
    const tituloReal = String(eventoObjetivo?.titulo || tituloParam || 'Evento sin título').trim();
    const tituloNorm = normalizarTexto(tituloReal);

    const coincideEvento = (item) => {
      const mismoId = idObjetivo && String(item?.eventoId || '') === idObjetivo;
      const mismoTitulo = tituloNorm && normalizarTexto(item?.eventoTitulo) === tituloNorm;
      return Boolean(mismoId || mismoTitulo);
    };

    const reservasEvento = reservas.filter(coincideEvento);
    const puertaEvento = ventasPuerta.filter(coincideEvento);
    const gastosEvento = gastos.filter(coincideEvento);

    const totalBrutoReservas = reservasEvento.reduce((acc, r) => acc + Number(r?.total || 0), 0);
    const totalBrutoPuerta = puertaEvento.reduce((acc, v) => acc + Number(v?.total || 0), 0);
    const totalBruto = totalBrutoReservas + totalBrutoPuerta;

    const totalAcreditadoMp = reservasEvento
      .filter(esPagada)
      .reduce((acc, r) => acc + Number(r?.montoAcreditado ?? r?.total ?? 0), 0);

    const entradasWeb = reservasEvento.reduce(
      (acc, r) => acc + (Number(r?.cantidad) || (Array.isArray(r?.asistentes) ? r.asistentes.length : 1)),
      0
    );
    const entradasPuerta = puertaEvento.reduce((acc, v) => acc + Number(v?.cantidad || 0), 0);
    const entradasVendidas = entradasWeb + entradasPuerta;

    const registroHistorial = {
      id: `hist-${Date.now()}`,
      archivadoEn: new Date().toISOString(),
      accion: modo === 'reiniciar' ? 'Reinicio de rendición a $0' : 'Evento borrado y rendición archivada',
      eventoId: idObjetivo,
      titulo: tituloReal,
      fecha: eventoObjetivo?.fecha || '',
      hora: eventoObjetivo?.hora || '',
      precioUnitario: Number(eventoObjetivo?.precio || 0),
      entradasVendidas,
      totalBruto,
      totalAcreditadoMp,
      rendicionFinalEnCero: 0,
      reservasArchivadas: reservasEvento,
      ventasPuertaArchivadas: puertaEvento,
      gastosArchivados: gastosEvento
    };

    historial.unshift(registroHistorial);
    await redis.set(claveHistorial, historial);

    let espectaculoRealizado = null;

    if (modo !== 'reiniciar' && eventoObjetivo) {
      const idxExistente = archivo.findIndex(item =>
        (idObjetivo && (String(item?.id || '') === idObjetivo || String(item?.origenEventoId || '') === idObjetivo)) ||
        (tituloNorm && normalizarTexto(item?.titulo) === tituloNorm)
      );

      const obraIdFinal = idxExistente !== -1
        ? String(archivo[idxExistente]?.id || `arc_${Date.now()}`)
        : (idObjetivo ? `arc_${idObjetivo}` : `arc_${Date.now()}`);

      const fotosNuevas = extraerFotosEvento(eventoObjetivo);
      const fotosPrevias = idxExistente !== -1 && Array.isArray(archivo[idxExistente]?.fotos)
        ? archivo[idxExistente].fotos
        : [];

      const fotosCombinadas = [...fotosNuevas];
      fotosPrevias.forEach(f => {
        if (f && !fotosCombinadas.includes(f)) fotosCombinadas.push(f);
      });

      const videoNuevo = eventoObjetivo?.video || eventoObjetivo?.videoUrl || '';
      const videoFinal = videoNuevo || (idxExistente !== -1 ? (archivo[idxExistente]?.video || '') : '');

      const sinopsisBase = eventoObjetivo?.sinopsis || (idxExistente !== -1 ? archivo[idxExistente]?.sinopsis : '') || '';
      const infoSala = [eventoObjetivo?.sala || eventoObjetivo?.lugar, eventoObjetivo?.direccion, eventoObjetivo?.ciudad]
        .filter(Boolean)
        .join(' · ');
      const sinopsisFinal = sinopsisBase || (infoSala ? `Realizada en ${infoSala}.` : '');

      espectaculoRealizado = {
        ...(idxExistente !== -1 ? archivo[idxExistente] : {}),
        id: obraIdFinal,
        origenEventoId: idObjetivo,
        titulo: tituloReal,
        anio: eventoObjetivo?.anio || extraerAnio(eventoObjetivo, tituloReal),
        director: eventoObjetivo?.director || (idxExistente !== -1 ? archivo[idxExistente]?.director : '') || '',
        grupo: eventoObjetivo?.grupo || 'Manijas Producciones',
        fechaRealizacion: eventoObjetivo?.fecha || '',
        horaRealizacion: eventoObjetivo?.hora || '',
        sala: eventoObjetivo?.sala || eventoObjetivo?.lugar || '',
        direccion: eventoObjetivo?.direccion || '',
        ciudad: eventoObjetivo?.ciudad || '',
        sinopsis: sinopsisFinal,
        fotos: fotosCombinadas.slice(0, 12),
        video: videoFinal,
        pasadoDesdeActivaEn: new Date().toISOString()
      };

      if (idxExistente !== -1) {
        archivo[idxExistente] = espectaculoRealizado;
      } else {
        archivo.unshift(espectaculoRealizado);
      }

      await redis.set(claveArchivo, archivo);

      // Conservar todos los comentarios del público asociados al evento o al título
      const idsAsociados = new Set(
        [idObjetivo, obraIdFinal, ...(idxExistente !== -1 ? [archivo[idxExistente]?.id, archivo[idxExistente]?.origenEventoId] : [])]
          .map(v => String(v || '').trim())
          .filter(Boolean)
      );

      let modificoComentarios = false;
      const comentariosActualizados = comentarios.map(com => {
        const comObraId = String(com?.obraId || com?.eventoId || '').trim();
        const comTitulo = normalizarTexto(com?.obraTitulo || com?.eventoTitulo);
        const perteneceAEstaObra =
          (comObraId && idsAsociados.has(comObraId)) ||
          (tituloNorm && comTitulo && comTitulo === tituloNorm);

        if (!perteneceAEstaObra) return com;

        modificoComentarios = true;
        return {
          ...com,
          obraId: obraIdFinal,
          obraTitulo: tituloReal
        };
      });

      if (modificoComentarios) {
        await redis.set(claveComentarios, comentariosActualizados);
      }
    }

    let eventosActualizados;
    if (modo === 'reiniciar') {
      eventosActualizados = eventos.map(ev => {
        const coincide =
          (idObjetivo && String(ev?.id || '') === idObjetivo) ||
          (tituloNorm && normalizarTexto(ev?.titulo) === tituloNorm);
        return coincide ? { ...ev, vendidas: 0 } : ev;
      });
    } else {
      eventosActualizados = eventos.filter(ev => {
        const coincide =
          (idObjetivo && String(ev?.id || '') === idObjetivo) ||
          (tituloNorm && normalizarTexto(ev?.titulo) === tituloNorm);
        return !coincide;
      });
    }

    const reservasRestantes = reservas.filter(r => !coincideEvento(r));
    const puertaRestante = ventasPuerta.filter(v => !coincideEvento(v));
    const gastosRestantes = gastos.filter(g => !coincideEvento(g));

    await redis.set(claveEventos, eventosActualizados);
    await redis.set(claveReservas, reservasRestantes);
    await redis.set(clavePuerta, puertaRestante);
    await redis.set(claveGastos, gastosRestantes);

    return res.status(200).json({
      ok: true,
      modo,
      rendicionActual: 0,
      archivado: registroHistorial,
      espectaculoRealizado
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error al borrar y archivar rendición: ' + err.message });
  }
}
