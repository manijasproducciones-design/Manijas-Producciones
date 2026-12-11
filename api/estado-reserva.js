// api/estado-reserva.js
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

function normalizarReservas(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'object') return Object.values(raw);
  if (typeof raw === 'string') {
    try {
      const p = JSON.parse(raw);
      return Array.isArray(p) ? p : (p && typeof p === 'object' ? Object.values(p) : []);
    } catch {
      return [];
    }
  }
  return [];
}

export default async function handler(req, res) {
  const codigo = String(req.query?.codigo || '').trim().toUpperCase();
  if (!codigo) {
    return res.status(400).json({ error: 'Falta el código' });
  }

  try {
    const claveReservas = (await redis.exists('manijas:reservas')) ? 'manijas:reservas' : 'reservas';
    const reservas = normalizarReservas(await redis.get(claveReservas));
    const reserva = reservas.find(r => String(r?.codigo || '').trim().toUpperCase() === codigo);

    if (!reserva) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    const pagado = Boolean(
      reserva.pagado === true ||
      reserva.abonada === true ||
      String(reserva.estadoPago || '').toLowerCase() === 'pagado' ||
      String(reserva.estado || '').toLowerCase() === 'pagada'
    );

    return res.status(200).json({
      codigo,
      pagado,
      estado: reserva.estado || (pagado ? 'pagada' : 'pendiente')
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
