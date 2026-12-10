import { redis } from './_redis.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { eventoId, nombre, telefono, email, asistentes, metodoPago } = req.body;
    if (!eventoId || !nombre || !telefono || !Array.isArray(asistentes) || !asistentes.length) {
      return res.status(400).json({ error: 'Faltan datos obligatorios para la reserva.' });
    }

    const eventos = (await redis.get('manijas:eventos')) || [];
    const idx = eventos.findIndex((e) => e.id === eventoId);
    if (idx === -1) {
      return res.status(404).json({ error: 'La función seleccionada no existe.' });
    }

    const ev = eventos[idx];
    const cantidad = asistentes.length;
    const disponibles = Number(ev.cupo) - Number(ev.vendidas || 0);

    if (cantidad > disponibles) {
      return res.status(400).json({ error: `Solo quedan ${disponibles} entradas disponibles.` });
    }

    const codigo = 'MNJ-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    const total = Number(ev.precio || 0) * cantidad;
    const esPuerta = metodoPago === 'puerta';

    const nuevaReserva = {
      id: Date.now().toString(),
      codigo,
      eventoId: ev.id,
      eventoTitulo: ev.titulo,
      eventoFecha: ev.fecha,
      eventoHora: ev.hora,
      eventoLugar: ev.lugar,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      email: (email || '').trim(),
      asistentes: asistentes.map((a) => a.trim()).filter(Boolean),
      cantidad,
      total,
      metodoPago: esPuerta ? 'Pago en puerta' : 'Transferencia',
      estado: esPuerta ? 'Paga en puerta' : 'Pendiente de pago',
      ingresado: false,
      creadaEn: new Date().toISOString(),
    };

    const reservas = (await redis.get('manijas:reservas')) || [];
    reservas.unshift(nuevaReserva);
    eventos[idx].vendidas = Number(ev.vendidas || 0) + cantidad;

    await redis.set('manijas:reservas', reservas);
    await redis.set('manijas:eventos', eventos);

    const perfil = (await redis.get('manijas:perfil')) || {};
    const mpAlias = (perfil.mpAlias || process.env.MP_ALIAS || '').trim();
    const adminWa = (perfil.whatsapp || process.env.ADMIN_WHATSAPP || '').replace(/\D/g, '');
    const siteUrl = (process.env.SITE_URL || 'https://manijas-producciones.vercel.app').replace(/\/$/, '');
    const qrLink = `${siteUrl}/?entrada=${codigo}`;

    return res.status(200).json({
      ok: true,
      reserva: nuevaReserva,
      mpAlias,
      adminWa,
      qrLink,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
