import { redis } from './_redis.js';

export default async function handler(req, res) {
  try {
    const eventos = (await redis.get('manijas:eventos')) || [];
    return res.status(200).json({ eventos });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
