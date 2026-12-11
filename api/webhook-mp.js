// api/webhook-mp.js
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
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(200).json({ ok: false, motivo: 'Sin MP_ACCESS_TOKEN' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const topic = body.type || body.topic || req.query?.type || req.query?.topic;
    const paymentId =
      body?.data?.id ||
      (topic === 'payment' ? body?.id : null) ||
      req.query?.['data.id'] ||
      req.query?.id;

    if (!paymentId) {
      return res.status(200).json({ ok: true, ignorado: true });
    }

    const payRes = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!payRes.ok) {
      return res.status(200).json({ ok: false, estadoConsulta: payRes.status });
    }

    const pago = await payRes.json();
    const codigo = String(pago.external_reference || '').trim().toUpperCase();

    if (pago.status === 'approved' && codigo) {
      const claveReservas = (await redis.exists('manijas:reservas')) ? 'manijas:reservas' : 'reservas';
      const reservas = normalizarReservas(await redis.get(claveReservas));
      const idx = reservas.findIndex(r => String(r?.codigo || '').trim().toUpperCase() === codigo);

      if (idx !== -1) {
        reservas[idx] = {
          ...reservas[idx],
          pagado: true,
          abonada: true,
          estado: 'pagada',
          estadoPago: 'pagado',
          mpPaymentId: String(pago.id),
          pagadoEn: new Date().toISOString()
        };
        await redis.set(claveReservas, reservas);
      }
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(200).json({ ok: false, error: err.message });
  }
}
