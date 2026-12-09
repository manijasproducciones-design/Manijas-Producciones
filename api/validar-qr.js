import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  const auth = req.headers['x-admin-password'];
  if (!auth || auth !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  try {
    const { codigo, marcarUsado } = req.body;
    const reservas = (await redis.get('manijas:reservas')) || [];
    const idx = reservas.findIndex(
      (r) => r.id.toUpperCase() === String(codigo).trim().toUpperCase()
    );

    if (idx === -1) {
      return res.status(404).json({ error: 'Código QR inexistente' });
    }

    if (marcarUsado) {
      reservas[idx].usado = true;
      reservas[idx].estado = 'PAGADO';
      await redis.set('manijas:reservas', reservas);
    }

    return res.status(200).json({ ok: true, reserva: reservas[idx] });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
