// api/crear-pago.js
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
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({ error: 'Falta configurar MP_ACCESS_TOKEN en Vercel.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const codigo = String(body.codigo || '').trim().toUpperCase();
    if (!codigo) {
      return res.status(400).json({ error: 'Falta el código de reserva.' });
    }

    const claveReservas = (await redis.exists('manijas:reservas')) ? 'manijas:reservas' : 'reservas';
    const reservas = normalizarReservas(await redis.get(claveReservas));
    const reserva = reservas.find(r => String(r?.codigo || '').trim().toUpperCase() === codigo);

    const cantidad = Math.max(
      1,
      Number(reserva?.cantidad) ||
      (Array.isArray(reserva?.asistentes) ? reserva.asistentes.length : 1) ||
      Number(body.cantidad || 1)
    );
    const total = Number(reserva?.total ?? body.total ?? 0);
    const unitPrice = total > 0 ? Number((total / cantidad).toFixed(2)) : Number(body.precioUnitario || 0);
    const titulo = String(reserva?.eventoTitulo || body.titulo || 'Entrada Manijas Producciones').slice(0, 120);

    if (!unitPrice || unitPrice <= 0) {
      return res.status(400).json({ error: 'Monto inválido para generar el pago.' });
    }

    const proto = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const baseUrl = `${proto}://${host}`;

    const preferencePayload = {
      items: [
        {
          title: titulo,
          quantity: cantidad,
          currency_id: 'ARS',
          unit_price: unitPrice
        }
      ],
      external_reference: codigo,
      notification_url: `${baseUrl}/api/webhook-mp`,
      back_urls: {
        success: `${baseUrl}/?pago=ok&codigo=${encodeURIComponent(codigo)}`,
        pending: `${baseUrl}/?pago=pendiente&codigo=${encodeURIComponent(codigo)}`,
        failure: `${baseUrl}/?pago=error&codigo=${encodeURIComponent(codigo)}`
      },
      auto_return: 'approved'
    };

    const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(preferencePayload)
    });

    const mpData = await mpRes.json();
    if (!mpRes.ok) {
      return res.status(mpRes.status).json({
        error: mpData.message || 'Mercado Pago rechazó la creación del link de pago.'
      });
    }

    return res.status(200).json({
      ok: true,
      preferenceId: mpData.id,
      initPoint: mpData.init_point,
      sandboxInitPoint: mpData.sandbox_init_point
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error al generar el pago: ' + err.message });
  }
}
