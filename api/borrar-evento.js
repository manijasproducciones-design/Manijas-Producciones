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
    const claveHistorial = 'manijas:historial_rendiciones';

    const eventos = toArray(await redis.get(claveEventos));
    const reservas = toArray(await redis.get(claveReservas));
    const ventasPuerta = toArray(await redis.get(clavePuerta));
    const gastos = toArray(await redis.get(claveGastos));
    const historial = toArray(await redis.get(claveHistorial));

    const eventoObjetivo = eventos.find(ev =>
      (eventoId && String(ev?.id || '') === eventoId) ||
      (tituloParam && String(ev?.titulo || '').trim().toLowerCase() === tituloParam.toLowerCase())
    );

    const idObjetivo = String(eventoObjetivo?.id || eventoId || '').trim();
    const tituloObjetivo = String(eventoObjetivo?.titulo || tituloParam || '').trim().toLowerCase();

    const coincideEvento = (item) => {
      const mismoId = idObjetivo && String(item?.eventoId || '') === idObjetivo;
      const mismoTitulo = tituloObjetivo && String(item?.eventoTitulo || '').trim().toLowerCase() === tituloObjetivo;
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
      titulo: eventoObjetivo?.titulo || tituloParam || 'Evento sin título',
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

    let eventosActualizados;
    if (modo === 'reiniciar') {
      eventosActualizados = eventos.map(ev => {
        const coincide =
          (idObjetivo && String(ev?.id || '') === idObjetivo) ||
          (tituloObjetivo && String(ev?.titulo || '').trim().toLowerCase() === tituloObjetivo);
        return coincide ? { ...ev, vendidas: 0 } : ev;
      });
    } else {
      eventosActualizados = eventos.filter(ev => {
        const coincide =
          (idObjetivo && String(ev?.id || '') === idObjetivo) ||
          (tituloObjetivo && String(ev?.titulo || '').trim().toLowerCase() === tituloObjetivo);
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
      archivado: registroHistorial
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error al borrar y archivar rendición: ' + err.message });
  }
}
