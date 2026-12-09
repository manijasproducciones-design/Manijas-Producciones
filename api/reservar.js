import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { eventoId, comprador, whatsapp, cantidad, asistentes } = req.body;
    const eventos = (await redis.get('manijas:eventos')) || [];
    const idx = eventos.findIndex((e) => e.id === eventoId);

    if (idx === -1) return res.status(404).json({ error: 'Función no encontrada' });

    const ev = eventos[idx];
    const disponibles = ev.cupo - (ev.vendidas || 0);
    if (cantidad > disponibles) {
      return res.status(400).json({ error: 'No hay suficientes entradas disponibles' });
    }

    const codigoQR = 'MNJ-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const total = ev.precio * Number(cantidad);

    const nuevaReserva = {
      id: codigoQR,
      eventoId: ev.id,
      eventoTitulo: ev.titulo,
      eventoFecha: `${ev.fecha} ${ev.hora}`,
      comprador,
      whatsapp,
      cantidad: Number(cantidad),
      asistentes: asistentes || [comprador],
      total,
      estado: total === 0 ? 'PAGADO' : 'PENDIENTE',
      usado: false,
      creadoEn: new Date().toISOString(),
    };

    const reservas = (await redis.get('manijas:reservas')) || [];
    reservas.unshift(nuevaReserva);
    await redis.set('manijas:reservas', reservas);

    eventos[idx].vendidas = (ev.vendidas || 0) + Number(cantidad);
    await redis.set('manijas:eventos', eventos);

    let init_point = null;
    if (total > 0 && process.env.MP_ACCESS_TOKEN) {
      const mpRes = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: [
            {
              title: `${ev.titulo} (${cantidad} entrada/s)`,
              quantity: 1,
              currency_id: 'ARS',
              unit_price: total,
            },
          ],
          external_reference: codigoQR,
          notification_url: `${process.env.SITE_URL}/api/webhook-mp`,
          back_urls: {
            success: `${process.env.SITE_URL}/?qr=${codigoQR}`,
            failure: `${process.env.SITE_URL}/`,
            pending: `${process.env.SITE_URL}/?qr=${codigoQR}`,
          },
          auto_return: 'approved',
        }),
      });
      const mpData = await mpRes.json();
      init_point = mpData.init_point || null;
    }

    return res.status(200).json({
      ok: true,
      reserva: nuevaReserva,
      init_point,
      alias: process.env.MP_ALIAS || '',
      adminWhatsapp: process.env.ADMIN_WHATSAPP || '',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
