import { redis, checkAdminAuth } from './_redis.js';

export default async function handler(req, res) {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }

  try {
    if (req.method === 'GET') {
      const eventos = (await redis.get('manijas:eventos')) || [];
      const reservas = (await redis.get('manijas:reservas')) || [];
      return res.status(200).json({ eventos, reservas });
    }

    if (req.method === 'POST') {
      const { action, evento, id } = req.body;
      let eventos = (await redis.get('manijas:eventos')) || [];
      let reservas = (await redis.get('manijas:reservas')) || [];

      if (action === 'crear_evento') {
        const nuevo = {
          id: Date.now().toString(),
          titulo: evento.titulo,
          fecha: evento.fecha,
          hora: evento.hora,
          lugar: evento.lugar,
          precio: Number(evento.precio || 0),
          cupo: Number(evento.cupo || 0),
          vendidas: 0,
        };
        eventos.push(nuevo);
        await redis.set('manijas:eventos', eventos);
        return res.status(200).json({ ok: true, eventos });
      }

      if (action === 'editar_cupo') {
        eventos = eventos.map((e) =>
          e.id === id ? { ...e, cupo: Number(evento.cupo) } : e
        );
        await redis.set('manijas:eventos', eventos);
        return res.status(200).json({ ok: true, eventos });
      }

      if (action === 'eliminar_evento') {
        eventos = eventos.filter((e) => e.id !== id);
        await redis.set('manijas:eventos', eventos);
        return res.status(200).json({ ok: true, eventos });
      }

      if (action === 'confirmar_pago') {
        reservas = reservas.map((r) =>
          r.id === id ? { ...r, estado: 'Pagada' } : r
        );
        await redis.set('manijas:reservas', reservas);
        return res.status(200).json({ ok: true, reservas });
      }

      if (action === 'validar_acceso') {
        reservas = reservas.map((r) =>
          r.id === id ? { ...r, ingresado: true, estado: 'Ingresado' } : r
        );
        await redis.set('manijas:reservas', reservas);
        return res.status(200).json({ ok: true, reservas });
      }

      if (action === 'eliminar_reserva') {
        const target = reservas.find((r) => r.id === id);
        if (target) {
          eventos = eventos.map((e) =>
            e.id === target.eventoId
              ? { ...e, vendidas: Math.max(0, Number(e.vendidas || 0) - Number(target.cantidad || 1)) }
              : e
          );
          await redis.set('manijas:eventos', eventos);
        }
        reservas = reservas.filter((r) => r.id !== id);
        await redis.set('manijas:reservas', reservas);
        return res.status(200).json({ ok: true, eventos, reservas });
      }
    }

    return res.status(400).json({ error: 'Acción inválida' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
