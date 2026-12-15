// Detecta respuestas de relleno en talleres ("asdasd", "jsjsjs", letras al azar).
// Misma lógica que el servidor (backend/Code.gs → textQualityError): si se cambia aquí, cámbiese allá.
const ONSET = new Set(['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'ch', 'll', 'rr', 'kl', 'kr', 'tl', 'ps', 'pn', 'gn', 'st', 'sp', 'sc', 'sh', 'sm', 'sk', 'sl', 'sw', 'th', 'ph', 'wh', 'ts', 'tz', 'qu']);
const CODA = 'nlrsmdbcgpxtzykfvw';
const COMMON = new Set('de la el en y que a los las se con por para un una del al lo es no su sus o como mas más si le les cuando antes despues después hay ser son esta está este esto debe se puede hacer tener todo cada muy sin sobre entre pero porque donde mi me yo nos ya tambien también solo sólo bien mal area área trabajo seguridad riesgo equipo control'.split(' '));
const VOWEL = /[aeiouáéíóúüy]/;

function plausibleWord(raw) {
  if (/\d/.test(raw)) return true;
  if (/^[A-ZÁÉÍÓÚÑ]{2,6}$/.test(raw)) return true; // siglas: LOTO, EPP, SCBA, LEL
  const w = raw.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ñ/g, 'n');
  if (!w) return false;
  if (w.length <= 2) return VOWEL.test(w) || w === 'y';
  if (!VOWEL.test(w)) return false;
  if (/(.)\1\1/.test(w)) return false; // aaa, jjj
  if (/(..)\1\1/.test(w) || /(...)\1\1/.test(w)) return false; // dududu, sjsjsj
  const runs = w.match(/[^aeiouy]+/g) || [];
  for (const r of runs) {
    if (r.length > 3) return false;
    const at = w.indexOf(r);
    const start = at === 0;
    const end = at + r.length === w.length;
    if (r.length === 1) continue;
    if (start) { if (r.length > 2 || !ONSET.has(r)) return false; continue; }
    if (end) { if (r.length > 2 || !/^(ns|rs|ls|ds|ts|ks|ck|ch|sh|st|nt|rd|rk|rt|ng|nk|ft|ps|th|ll|rn)$/.test(r)) return false; continue; }
    if (r.length === 2) { if (!ONSET.has(r) && !CODA.includes(r[0])) return false; continue; }
    // 3 consonantes: coda + inicio (ins-tru, com-pro) o ns + consonante (cons-ta)
    if (!(CODA.includes(r[0]) && (ONSET.has(r.slice(1)) || r.startsWith('ns') || r.startsWith('bs')))) return false;
  }
  return true;
}

export function textQualityError(text) {
  const tokens = String(text || '').split(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+/).filter(Boolean);
  if (tokens.length < 3) return '';
  const ok = tokens.filter(plausibleWord).length;
  if (ok / tokens.length < 0.75) return 'La respuesta tiene palabras que no se entienden. Escriba con sus propias palabras qué haría en su trabajo.';
  const lower = tokens.map((t) => t.toLowerCase());
  if (/no s[eé] (que|qu[eé]) (poner|escribir|responder|decir)|^(nada|ninguno|ninguna|no aplica|n\/a|ok|listo|no s[eé])\.?$/i.test(String(text).trim())) return 'Responda la pregunta con un ejemplo de su trabajo.';
  if (tokens.length >= 10 && !lower.some((t) => COMMON.has(t))) return 'Escriba frases completas: explique qué haría y por qué.';
  return '';
}
