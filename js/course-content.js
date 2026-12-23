// Contenido completo de los cursos pagos. En la página pública solo viaja cifrado (content/<id>.bin);
// la clave la entrega el servidor a quien tiene el curso activo (o al administrador).
import { gunzipSync } from '../vendor/fflate.mjs';
import { API } from './api.js';

const files = new Map(); // descargas en curso o terminadas
const loaded = new Set();

function download(id) {
  if (!files.has(id)) {
    const p = fetch(`./content/${encodeURIComponent(id)}.bin`).then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    });
    p.catch(() => files.delete(id)); // permite reintentar
    files.set(id, p);
  }
  return files.get(id);
}

// Empieza a bajar el archivo mientras el servidor responde el avance
export function prefetchCourse(id) {
  if (!loaded.has(id)) download(id).catch(() => {});
}

// Completa el objeto del catálogo `c` con lecturas, prácticas, talleres y evaluación.
export async function ensureCourse(c, key) {
  if (loaded.has(c.id)) return c;
  const file = download(c.id);
  file.catch(() => {});
  const k = key || (await API.contentKey(c.id));
  if (!k) throw new Error('El servidor no entregó el contenido del curso. Intente de nuevo en unos minutos.');
  let data;
  try {
    const buf = new Uint8Array(await file);
    const raw = Uint8Array.from(atob(k), (ch) => ch.charCodeAt(0));
    const ck = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.subarray(0, 12) }, ck, buf.subarray(12));
    data = JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(plain))));
  } catch (err) {
    files.delete(c.id);
    throw new Error('No se pudo abrir el contenido del curso. Revise su conexión y recargue la página.');
  }
  Object.assign(c, data);
  loaded.add(c.id);
  return c;
}
