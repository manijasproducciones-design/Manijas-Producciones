import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const eventos = (await redis.get('manijas:eventos')) || [];
    return res.status(200).json(eventos);
  }

  if (req.method === 'POST') {
    const { password, accion, evento, id } = req.body;
    if (password !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    let eventos = (await redis.get('manijas:eventos')) || [];

    if (accion === 'crear') {
      const nuevo = {
        id: Date.now().toString(36),
        titulo: evento.titulo,
        fecha: evento.fecha,
        hora: evento.hora,
        sala: evento.sala || 'Sala Independiente - Zárate',
        precio: Number(evento.precio),
        capacidad: Number(evento.capacidad),
        vendidas: 0,
        estado: 'Abierto'
      };
      eventos.push(nuevo);
    } else if (accion === 'editar') {
      eventos = eventos.map(e => e.id === evento.id ? { ...e, ...evento, precio: Number(evento.precio), capacidad: Number(evento.capacidad) } : e);
    } else if (accion === 'cerrar_abrir') {
      eventos = eventos.map(e => e.id === id ? { ...e, estado: e.estado === 'Abierto' ? 'Cerrado' : 'Abierto' } : e);
    } else if (accion === 'eliminar') {
      eventos = eventos.filter(e => e.id !== id);
    }

    await redis.set('manijas:eventos', eventos);
    return res.status(200).json({ ok: true, eventos });
  }
}
