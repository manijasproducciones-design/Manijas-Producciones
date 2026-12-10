import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const sponsors = (await redis.get('manijas:sponsors')) || [];
    return res.status(200).json(sponsors);
  }

  // Verificar contraseña de admin para agregar o borrar
  const auth = req.headers.authorization;
  if (auth !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  if (req.method === 'POST') {
    const { nombre, logoUrl, link } = req.body;
    if (!nombre || !logoUrl) {
      return res.status(400).json({ error: 'Nombre y logo son obligatorios' });
    }
    const sponsors = (await redis.get('manijas:sponsors')) || [];
    const nuevo = { id: Date.now().toString(), nombre, logoUrl, link: link || '' };
    sponsors.push(nuevo);
    await redis.set('manijas:sponsors', sponsors);
    return res.status(200).json(nuevo);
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
