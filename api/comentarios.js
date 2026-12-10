// api/comentarios.js
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

function claveComentarios(itemId) {
  return `manijas:comentarios:${String(itemId || '').trim()}`;
}

function limpiarTexto(val, maxLen) {
  return String(val || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const itemId = limpiarTexto(req.query?.itemId, 120);
      if (!itemId) {
        return res.status(400).json({ error: 'Falta itemId' });
      }
      const raw = await redis.get(claveComentarios(itemId));
      const comentarios = Array.isArray(raw) ? raw : [];
      return res.status(200).json({ comentarios });
    } catch (err) {
      return res.status(500).json({ error: 'Error al leer comentarios: ' + err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const itemId = limpiarTexto(body.itemId, 120);
      const tipo = body.tipo === 'producido' ? 'producido' : 'cartel';
      const autor = limpiarTexto(body.autor, 80);
      const texto = limpiarTexto(body.texto, 600);

      if (!itemId) {
        return res.status(400).json({ error: 'Falta el identificador de la producción.' });
      }
      if (!autor || !texto) {
        return res.status(400).json({ error: 'Completá tu nombre y tu comentario.' });
      }

      const clave = claveComentarios(itemId);
      const actual = await redis.get(clave);
      const lista = Array.isArray(actual) ? actual : [];

      const nuevoComentario = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        itemId,
        tipo,
        autor,
        texto,
        fecha: new Date().toISOString()
      };

      const actualizada = [nuevoComentario, ...lista].slice(0, 200);
      await redis.set(clave, actualizada);

      return res.status(201).json({ comentario: nuevoComentario, comentarios: actualizada });
    } catch (err) {
      return res.status(500).json({ error: 'Error al guardar comentario: ' + err.message });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Método no permitido' });
}
