import { Redis } from '@upstash/redis';
import { MercadoPagoConfig, Payment } from 'mercadopago';

const redis = Redis.fromEnv();
const mpClient = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN || '' });

export async function enviarWhatsAppQR(reserva) {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${reserva.codigo}`;
  const listaNombres = [reserva.titular, ...(reserva.acompanantes || [])].join(', ');
  
  const mensaje = `🎭 *MANIJAS PRODUCCIONES* 🎭\n\n¡Tu entrada está confirmada!\n\n*Obra:* ${reserva.eventoTitulo}\n*Fecha:* ${reserva.eventoFecha}\n*Código:* ${reserva.codigo}\n*Válido para:* ${reserva.cantidad} persona(s)\n*Asistentes:* ${listaNombres}\n\nPresentá este código QR en puerta para ingresar todos juntos:\n${qrUrl}`;

  if (process.env.WHATSAPP_API_URL && process.env.WHATSAPP_TOKEN) {
    await fetch(process.env.WHATSAPP_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: process.env.WHATSAPP_TOKEN,
        to: reserva.telefono,
        image: qrUrl,
        caption: mensaje
      })
    });
  }
}

export default async function handler(req, res) {
  const { type, data } = req.body;
  if (type === 'payment' && data?.id) {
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
        await enviarWhatsAppQR(reservas[idx]);
      }
    }
  }
  return res.status(200).send('OK');
}
