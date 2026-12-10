import { redis } from './_redis.js';

export default async function handler(req, res) {
  try {
    const eventos = (await redis.get('manijas:eventos')) || [];
    const perfil = (await redis.get('manijas:perfil')) || null;
    const integrantes = (await redis.get('manijas:integrantes')) || [];
    const archivo = (await redis.get('manijas:archivo')) || [];
    return res.status(200).json({ eventos, perfil, integrantes, archivo });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
