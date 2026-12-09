import { Redis } from '@upstash/redis';
import { MercadoPagoConfig, Payment } from 'mercadopago';

const redis = Redis.fromEnv();
const mpClient = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN || '' });

export default async function handler(req, res) {
  const { type, data } = req.body;
  if (type === 'payment' && data?.id && process.env.MP_ACCESS_TOKEN) {
    const payment = new Payment(mpClient);
    const info = await payment.get({ id: data.id });

    if (info.status === 'approved') {
      const codigo = info.external_reference;
      const reservas = (await redis.get('manijas:reservas')) || [];
      const eventos = (await redis.get('manijas:eventos')) || [];

      const idx = reservas.findIndex(r => r.codigo === codigo);
      if (idx !== -1 && reservas[idx].pago !== 'Pagada') {
        reservas[idx].pago = 'Pagada';
        const evIdx = eventos.findIndex(e => e.id === reservas[idx].eventoId);
        if (evIdx !== -1) {
          eventos[evIdx].vendidas += reservas[idx].cantidad;
        }
        await redis.set('manijas:reservas', reservas);
        await redis.set('manijas:eventos', eventos);
      }
    }
  }
  return res.status(200).send('OK');
}
