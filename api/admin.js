import { Redis } from '@upstash/redis';
import { enviarWhatsAppQR } from './webhook-mp.js';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  const { password, accion, codigo } = req.body;
  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }

  const reservas = (await redis.get('manijas:reservas')) || [];
  const eventos = (await redis.get('manijas:eventos')) || [];

  if (accion === 'aprobar_pago') {
    const idx = reservas.findIndex(r => r.codigo === codigo);
    if (idx !== -1 && reservas[idx].pago !== 'Pagada') {
      reservas[idx].pago = 'Pagada';
      const evIdx = eventos.findIndex(e => e.id === reservas[idx].eventoId);
      if (evIdx !== -1) eventos[evIdx].vendidas += reservas[idx].cantidad;

      await redis.set('manijas:reservas', reservas);
      await redis.set('manijas:eventos', eventos);
      await enviarWhatsAppQR(reservas[idx]);
    }
  }

  return res.status(200).json({ reservas, eventos });
}
