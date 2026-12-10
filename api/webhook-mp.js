import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  try {
    const paymentId = req.body?.data?.id || req.query?.['data.id'];
    if (paymentId && process.env.MP_ACCESS_TOKEN) {
      const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
        headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
      });
      const payment = await mpRes.json();
      if (payment.status === 'approved' && payment.external_reference) {
        const reservas = (await redis.get('manijas:reservas')) || [];
        const actualizadas = reservas.map((r) =>
          r.id === payment.external_reference ? { ...r, estado: 'PAGADO' } : r
        );
        await redis.set('manijas:reservas', actualizadas);
      }
    }
    return res.status(200).json({ received: true });
  } catch (err) {
    return res.status(200).json({ received: true });
  }
}
