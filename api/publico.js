const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(cmd, ...args) {
  const res = await fetch(UPSTASH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify([cmd, ...args])
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    if (req.method === 'POST') {
      const { action, payload } = req.body || {};
      if (action === 'addComentario') {
        const obraId = String(payload?.obraId || '').trim();
        const autor = String(payload?.autor || '').trim().slice(0, 60);
        const texto = String(payload?.texto || '').trim().slice(0, 500);
        if (!obraId || !autor || !texto) {
          return res.status(400).json({ error: 'Completá tu nombre y comentario.' });
        }
        const raw = await redis('GET', 'manijas:comentarios');
        const lista = raw ? JSON.parse(raw) : [];
        const nuevo = {
          id: 'com_' + Date.now(),
          obraId,
          autor,
          texto,
          fecha: new Date().toLocaleDateString('es-AR')
        };
        lista.unshift(nuevo);
        await redis('SET', 'manijas:comentarios', JSON.stringify(lista));
        return res.status(200).json({ ok: true, comentarios: lista });
      }
      return res.status(400).json({ error: 'Acción no válida' });
    }

    const [evRaw, perfilRaw, intRaw, archRaw, auspRaw, comRaw, adminWa, mpAlias] = await Promise.all([
      redis('GET', 'manijas:eventos'),
      redis('GET', 'manijas:perfil'),
      redis('GET', 'manijas:integrantes'),
      redis('GET', 'manijas:archivo'),
      redis('GET', 'manijas:auspiciantes'),
      redis('GET', 'manijas:comentarios'),
      redis('GET', 'manijas:admin_wa'),
      redis('GET', 'manijas:mp_alias')
    ]);

    return res.status(200).json({
      eventos: evRaw ? JSON.parse(evRaw) : [],
      perfil: perfilRaw ? JSON.parse(perfilRaw) : {},
      integrantes: intRaw ? JSON.parse(intRaw) : [],
      archivo: archRaw ? JSON.parse(archRaw) : [],
      auspiciantes: auspRaw ? JSON.parse(auspRaw) : [],
      comentarios: comRaw ? JSON.parse(comRaw) : [],
      adminWa: adminWa || '',
      mpAlias: mpAlias || ''
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
