import { redis, checkAdminAuth } from './_redis.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb',
    },
  },
};

export default async function handler(req, res) {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }

  try {
    if (req.method === 'GET') {
      const eventos = (await redis.get('manijas:eventos')) || [];
      const reservas = (await redis.get('manijas:reservas')) || [];
      const perfil = (await redis.get('manijas:perfil')) || {};
      const integrantes = (await redis.get('manijas:integrantes')) || [];
      const archivo = (await redis.get('manijas:archivo')) || [];
      const rendiciones = (await redis.get('manijas:rendiciones')) || [];
      return res.status(200).json({ eventos, reservas, perfil, integrantes, archivo, rendiciones });
    }

    if (req.method === 'POST') {
      const { action, evento, id, perfil, integrante, obra, rendicion } = req.body;
      let eventos = (await redis.get('manijas:eventos')) || [];
      let reservas = (await redis.get('manijas:reservas')) || [];
      let integrantes = (await redis.get('manijas:integrantes')) || [];
      let archivo = (await redis.get('manijas:archivo')) || [];
      let rendiciones = (await redis.get('manijas:rendiciones')) || [];

      if (action === 'crear_evento') {
        const sala = (evento.sala || evento.lugar || '').trim();
        const direccion = (evento.direccion || '').trim();
        const ciudad = (evento.ciudad || '').trim();
        const ubicacionCompleta = [sala, direccion, ciudad].filter(Boolean).join(' · ');

        const nuevo = {
          id: Date.now().toString(),
          titulo: evento.titulo,
          grupo: evento.grupo || 'Manijas Producciones',
          director: evento.director || '',
          afiche: evento.afiche || '',
          sinopsis: evento.sinopsis || '',
          web: evento.web || '',
          instagram: evento.instagram || '',
          facebook: evento.facebook || '',
          alternativa: evento.alternativa || '',
          fecha: evento.fecha,
          hora: evento.hora,
          sala,
          direccion,
          ciudad,
          mapsUrl: (evento.mapsUrl || '').trim(),
          lugar: ubicacionCompleta,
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
        reservas = reservas.filter((r) => r.eventoId !== id);
        await redis.set('manijas:eventos', eventos);
        await redis.set('manijas:reservas', reservas);
        return res.status(200).json({ ok: true, eventos, reservas });
      }

      if (action === 'guardar_rendicion') {
        const nuevaRend = {
          id: Date.now().toString(),
          fechaGuardado: new Date().toLocaleDateString('es-AR'),
          ...rendicion,
        };
        rendiciones.unshift(nuevaRend);
        await redis.set('manijas:rendiciones', rendiciones);
        return res.status(200).json({ ok: true, rendiciones });
      }

      if (action === 'eliminar_rendicion') {
        rendiciones = rendiciones.filter((r) => r.id !== id);
        await redis.set('manijas:rendiciones', rendiciones);
        return res.status(200).json({ ok: true, rendiciones });
      }

      if (action === 'guardar_perfil') {
        await redis.set('manijas:perfil', perfil);
        return res.status(200).json({ ok: true, perfil });
      }

      if (action === 'agregar_integrante') {
        const nuevoInt = {
          id: Date.now().toString(),
          nombre: integrante.nombre,
          rol: integrante.rol || '',
          titulos: integrante.titulos || '',
          foto: integrante.foto || '',
          cv: integrante.cv || '',
          cvArchivoNombre: integrante.cvArchivoNombre || '',
          cvArchivoData: integrante.cvArchivoData || '',
        };
        integrantes.push(nuevoInt);
        await redis.set('manijas:integrantes', integrantes);
        return res.status(200).json({ ok: true, integrantes });
      }

      if (action === 'eliminar_integrante') {
        integrantes = integrantes.filter((i) => i.id !== id);
        await redis.set('manijas:integrantes', integrantes);
        return res.status(200).json({ ok: true, integrantes });
      }

      if (action === 'agregar_obra_archivo') {
        const nuevaObra = {
          id: Date.now().toString(),
          titulo: obra.titulo,
          anio: obra.anio || '',
          director: obra.director || '',
          sinopsis: obra.sinopsis || '',
          fotos: obra.fotos || [],
          video: obra.video || '',
        };
        archivo.unshift(nuevaObra);
        await redis.set('manijas:archivo', archivo);
        return res.status(200).json({ ok: true, archivo });
      }

      if (action === 'eliminar_obra_archivo') {
        archivo = archivo.filter((o) => o.id !== id);
        await redis.set('manijas:archivo', archivo);
        return res.status(200).json({ ok: true, archivo });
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
