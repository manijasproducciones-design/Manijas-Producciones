// api/borrar-evento.js
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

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
    const claveHistorial = 'manijas:historial_rendiciones';

    const eventos = toArray(await redis.get(claveEventos));
    const reservas = toArray(await redis.get(claveReservas));
    const historial = toArray(await redis.get(claveHistorial));

    const eventoObjetivo = eventos.find(ev =>
      (eventoId && String(ev?.id || '') === eventoId) ||
      (tituloParam && String(ev?.titulo || '').trim().toLowerCase() === tituloParam.toLowerCase())
    );

    const reservasEvento = reservas.filter(r => {
      const mismoId = eventoId && String(r?.eventoId || '') === eventoId;
      const mismoTitulo =
        eventoObjetivo?.titulo &&
        String(r?.eventoTitulo || '').trim().toLowerCase() === String(eventoObjetivo.titulo).trim().toLowerCase();
      return mismoId || mismoTitulo;
    });

    const totalBruto = reservasEvento.reduce((acc, r) => acc + Number(r?.total || 0), 0);
    const totalAcreditadoMp = reservasEvento
      .filter(esPagada)
      .reduce((acc, r) => acc + Number(r?.montoAcreditado ?? r?.total ?? 0), 0);
    const entradasVendidas = reservasEvento.reduce(
      (acc, r) => acc + (Number(r?.cantidad) || (Array.isArray(r?.asistentes) ? r.asistentes.length : 1)),
      0
    );

    const registroHistorial = {
      id: `hist-${Date.now()}`,
      archivadoEn: new Date().toISOString(),
      accion: modo === 'reiniciar' ? 'Reinicio de rendición a $0' : 'Evento borrado y rendición archivada',
      eventoId: eventoObjetivo?.id || eventoId || '',
      titulo: eventoObjetivo?.titulo || tituloParam || 'Evento sin título',
      fecha: eventoObjetivo?.fecha || '',
      hora: eventoObjetivo?.hora || '',
      precioUnitario: Number(eventoObjetivo?.precio || 0),
      entradasVendidas,
      totalBruto,
      totalAcreditadoMp,
      rendicionFinalEnCero: 0,
      reservasArchivadas: reservasEvento
    };

    historial.unshift(registroHistorial);
    await redis.set(claveHistorial, historial);

    let eventosActualizados;
    if (modo === 'reiniciar') {
      eventosActualizados = eventos.map(ev => {
        const coincide =
          (eventoId && String(ev?.id || '') === eventoId) ||
          (eventoObjetivo?.titulo &&
            String(ev?.titulo || '').trim().toLowerCase() === String(eventoObjetivo.titulo).trim().toLowerCase());
        return coincide ? { ...ev, vendidas: 0 } : ev;
      });
    } else {
      eventosActualizados = eventos.filter(ev => {
        if (eventoId && String(ev?.id || '') === eventoId) return false;
        if (
          eventoObjetivo?.titulo &&
          String(ev?.titulo || '').trim().toLowerCase() === String(eventoObjetivo.titulo).trim().toLowerCase()
        ) {
          return false;
        }
        return true;
      });
    }

    const reservasRestantes = reservas.filter(r => !reservasEvento.includes(r));

    await redis.set(claveEventos, eventosActualizados);
    await redis.set(claveReservas, reservasRestantes);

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
