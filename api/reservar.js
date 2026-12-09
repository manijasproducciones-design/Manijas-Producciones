import { Redis } from '@upstash/redis';
import { MercadoPagoConfig, Preference } from 'mercadopago';

const redis = Redis.fromEnv();
const mpClient = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN || '' });

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { eventoId, titular, telefono, email, cantidad, acompanantes, metodoPago } = req.body;
  const eventos = (await redis.get('manijas:eventos')) || [];
  const evento = eventos.find(e => e.id === eventoId);

  if (!evento) return res.status(404).json({ error: 'Función no encontrada' });

  const disponibles = evento.capacidad - evento.vendidas;
  if (cantidad > disponibles) {
    return res.status(400).json({ error: `Solo quedan ${disponibles} entradas disponibles.` });
  }

  const codigo = Math.random().toString(36).substring(2, 8).toUpperCase();
  const total = evento.precio * cantidad;

  const nuevaReserva = {
    codigo,
    eventoId,
    eventoTitulo: evento.titulo,
    eventoFecha: `${evento.fecha} · ${evento.hora} hs`,
    titular,
    telefono,
    email,
    cantidad: Number(cantidad),
    acompanantes: acompanantes || [],
    total,
    pago: 'Pendiente',
    ingresados: 0,
    fechaCreacion: new Date().toLocaleString('es-AR')
  };

  const reservas = (await redis.get('manijas:reservas')) || [];
  reservas.unshift(nuevaReserva);
  await redis.set('manijas:reservas', reservas);

  // Opción opcional por si también quieren cobrar con tarjeta/link MP
  if (metodoPago === 'mp_auto' && process.env.MP_ACCESS_TOKEN) {
    const preference = new Preference(mpClient);
    const result = await preference.create({
      body: {
        items: [{
          title: `${evento.titulo} (${cantidad} entradas) - Manijas Producciones`,
          quantity: 1,
          unit_price: total,
          currency_id: 'ARS'
        }],
        external_reference: codigo,
        notification_url: `${process.env.SITE_URL}/api/webhook-mp`,
        back_urls: {
          success: `${process.env.SITE_URL}/?compra=ok&codigo=${codigo}`,
          failure: `${process.env.SITE_URL}/?compra=error`
        },
        auto_return: 'approved'
      }
    });
    return res.status(200).json({ codigo, init_point: result.init_point, alias: process.env.MP_ALIAS || 'manijas.producciones' });
  }

  // Modalidad 100% gratuita (0% comisión): Transferencia al Alias de Mercado Pago
  return res.status(200).json({
    codigo,
    alias: process.env.MP_ALIAS || 'manijas.producciones',
    whatsappAdmin: process.env.ADMIN_WHATSAPP || ''
  });
}
