import { redis, checkAdminAuth } from './_redis.js';

const KEY_HISTORIAL = 'manijas:historial_rendiciones';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const data = await redis.get(KEY_HISTORIAL);
      const historial = Array.isArray(data) ? data : [];
      return res.status(200).json({ historial });
    }

    if (req.method === 'POST') {
      const headerPass =
        req.headers['x-admin-password'] ||
        req.headers['x-admin-pass'] ||
        (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      const bodyPass = req.body?.password || '';

      const fakeReq = {
        headers: { 'x-admin-password': headerPass || bodyPass }
      };

      if (!checkAdminAuth(fakeReq)) {
        return res.status(401).json({ error: 'No autorizado' });
      }

      const registro = req.body?.rendicion || req.body;
      if (!registro || typeof registro !== 'object') {
        return res.status(400).json({ error: 'Datos de rendición inválidos' });
      }

      const actual = await redis.get(KEY_HISTORIAL);
      const lista = Array.isArray(actual) ? actual : [];

      const nuevoItem = {
        id: registro.id || 'rend_' + Date.now(),
        archivadoEn: registro.archivadoEn || new Date().toISOString(),
        titulo: registro.titulo || 'Evento',
        fecha: registro.fecha || '',
        hora: registro.hora || '',
        accion: registro.accion || 'Archivado',
        totalAcreditadoMp: Number(registro.totalAcreditadoMp || 0),
        totalBruto: Number(registro.totalBruto || 0),
        entradasVendidas: Number(registro.entradasVendidas || 0)
      };

      lista.unshift(nuevoItem);
      await redis.set(KEY_HISTORIAL, lista);

      return res.status(200).json({ ok: true, item: nuevoItem, historial: lista });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Error en el historial de rendiciones' });
  }
}
