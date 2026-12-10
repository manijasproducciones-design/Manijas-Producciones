const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN;

async function redis(cmd, ...args) {
  const res = await fetch(UPSTASH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify([cmd, ...args])
  });
  const data = await res.json();
  return data.result;
}

export default async function handler(req, res) {
  try {
    const paymentId = req.body?.data?.id || req.query?.['data.id'] || req.query?.id;
    if (!paymentId || !MP_ACCESS_TOKEN) return res.status(200).json({ received: true });

    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` }
    });
    const payment = await mpRes.json();

    if (payment.status === 'approved' && payment.external_reference) {
      const raw = await redis('GET', 'manijas:reservas');
      const reservas = raw ? JSON.parse(raw) : [];
      const r = reservas.find(x => x.codigo === payment.external_reference);
      if (r) {
        r.estadoPago = 'pagado';
        r.mpPaymentId = String(paymentId);
        await redis('SET', 'manijas:reservas', JSON.stringify(reservas));
      }
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(200).json({ error: err.message });
  }
}
