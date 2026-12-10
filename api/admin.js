import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  const auth = req.headers['x-admin-password'];
  if (!auth || auth.trim() !== (process.env.ADMIN_PASSWORD || '').trim()) {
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

      if (action === 'crear_evento') {
        const nuevo = {
          id: Date.now().toString(),
          titulo: evento.titulo,
          fecha: evento.fecha,
          hora: evento.hora,
          lugar: evento.lugar,
          precio: Number(evento.precio),
          cupo: Number(evento.cupo),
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
    }

    return res.status(400).json({ error: 'Acción inválida' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
