import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { password, codigo, confirmarIngreso } = req.body;
  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  const reservas = (await redis.get('manijas:reservas')) || [];
  const idx = reservas.findIndex(r => r.codigo === codigo.trim().toUpperCase());

  if (idx === -1) {
    return res.status(404).json({ valido: false, mensaje: 'Código QR inexistente.' });
  }

  const reserva = reservas[idx];

  if (reserva.pago !== 'Pagada') {
    return res.status(400).json({ valido: false, mensaje: 'Entrada PENDIENTE DE PAGO.', reserva });
  }

  if (reserva.ingresados >= reserva.cantidad) {
    return res.status(400).json({
      valido: false,
      mensaje: `QR YA UTILIZADO (${reserva.ingresados}/${reserva.cantidad} ingresos registrados).`,
      reserva
    });
  }

  if (confirmarIngreso) {
    reservas[idx].ingresados = reserva.cantidad;
    await redis.set('manijas:reservas', reservas);
    return res.status(200).json({
      valido: true,
      mensaje: `¡INGRESO CONFIRMADO! Habilitadas ${reserva.cantidad} personas.`,
      reserva: reservas[idx]
    });
  }

  return res.status(200).json({
    valido: true,
    mensaje: `Entrada válida para ${reserva.cantidad} persona(s).`,
    reserva
  });
}
