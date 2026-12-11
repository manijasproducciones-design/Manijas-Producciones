// api/anular-entrada.js
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

function limpiarTexto(val, maxLen = 120) {
  return String(val || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function normalizarEventos(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizarReservas(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'object') return Object.values(raw);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : (parsed && typeof parsed === 'object' ? Object.values(parsed) : []);
    } catch {
      return [];
    }
  }
  return [];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const codigo = limpiarTexto(body.codigo, 60).toUpperCase();
    const eventoId = limpiarTexto(body.eventoId, 120);

    if (!codigo) {
      return res.status(400).json({ error: 'Ingresá el código de tu entrada o reserva.' });
    }

    // Soporta tanto lista de reservas en clave 'manijas:reservas' como 'reservas'
    const claveReservas = (await redis.exists('manijas:reservas')) ? 'manijas:reservas' : 'reservas';
    const rawReservas = await redis.get(claveReservas);
    const reservas = normalizarReservas(rawReservas);

    const idx = reservas.findIndex(r => {
      const codMatch = String(r?.codigo || '').trim().toUpperCase() === codigo;
      if (!codMatch) return false;
      if (eventoId && r?.eventoId && String(r.eventoId) !== eventoId) return false;
      return true;
    });

    if (idx === -1) {
      return res.status(404).json({ error: 'No se encontró ninguna entrada con ese código.' });
    }

    const reserva = reservas[idx];
    if (reserva.estado === 'anulada' || reserva.anulada === true) {
      return res.status(400).json({ error: 'Esta entrada ya fue anulada anteriormente.' });
    }

    const estabaAbonada = Boolean(
      reserva.pagado === true ||
      reserva.abonada === true ||
      String(reserva.estadoPago || '').toLowerCase() === 'pagado' ||
      String(reserva.estado || '').toLowerCase() === 'pagada'
    );

    const cantidadEntradas = Math.max(
      1,
      Number(reserva.cantidad) ||
      (Array.isArray(reserva.asistentes) ? reserva.asistentes.length : 1)
    );

    reservas[idx] = {
      ...reserva,
      estado: 'anulada',
      anulada: true,
      anuladaEn: new Date().toISOString()
    };
    await redis.set(claveReservas, reservas);

    // Liberar cupo si el evento está guardado en Redis
    const claveEventos = (await redis.exists('manijas:eventos')) ? 'manijas:eventos' : 'eventos';
    const rawEventos = await redis.get(claveEventos);
    const eventos = normalizarEventos(rawEventos);
    if (eventos.length && reserva.eventoId) {
      const evIdx = eventos.findIndex(e => String(e?.id) === String(reserva.eventoId));
      if (evIdx !== -1) {
        const actuales = Number(eventos[evIdx].vendidas || 0);
        eventos[evIdx] = {
          ...eventos[evIdx],
          vendidas: Math.max(0, actuales - cantidadEntradas)
        };
        await redis.set(claveEventos, eventos);
      }
    }

    return res.status(200).json({
      ok: true,
      codigo,
      estabaAbonada,
      cantidadLiberada: cantidadEntradas
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error al anular la entrada: ' + err.message });
  }
}
