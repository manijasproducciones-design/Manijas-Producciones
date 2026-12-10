import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const sponsors = (await redis.get('manijas:sponsors')) || [];
    return res.status(200).json(sponsors);
  }

  // Verificar contraseña de admin para agregar, editar o borrar
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  if (req.method === 'POST') {
    const { nombre, logoUrl, link, whatsapp, direccion } = req.body;
    if (!nombre || !logoUrl) {
      return res.status(400).json({ error: 'Nombre y logo son obligatorios' });
    }
    const sponsors = (await redis.get('manijas:sponsors')) || [];
    const nuevo = {
      id: Date.now().toString(),
      nombre: nombre.trim(),
      logoUrl,
      link: (link || '').trim(),
      whatsapp: (whatsapp || '').trim(),
      direccion: (direccion || '').trim()
    };
    sponsors.push(nuevo);
    await redis.set('manijas:sponsors', sponsors);
    return res.status(200).json(nuevo);
  }

  if (req.method === 'PUT') {
    const { id, nombre, logoUrl, link, whatsapp, direccion } = req.body;
    if (!id || !nombre) {
      return res.status(400).json({ error: 'ID y nombre son obligatorios' });
    }
    const sponsors = (await redis.get('manijas:sponsors')) || [];
    const idx = sponsors.findIndex((s) => s.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Auspiciante no encontrado' });
    }
    sponsors[idx] = {
      ...sponsors[idx],
      nombre: nombre.trim(),
      logoUrl: logoUrl || sponsors[idx].logoUrl,
      link: (link || '').trim(),
      whatsapp: (whatsapp || '').trim(),
      direccion: (direccion || '').trim()
    };
    await redis.set('manijas:sponsors', sponsors);
    return res.status(200).json(sponsors[idx]);
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    let sponsors = (await redis.get('manijas:sponsors')) || [];
    sponsors = sponsors.filter((s) => s.id !== id);
    await redis.set('manijas:sponsors', sponsors);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).end();
}
