// Sonido, vibración, subtítulos de voz, accesibilidad y medición de uso multimedia.
// Sin archivos de audio: los sonidos se sintetizan con Web Audio (pesan 0 KB).
import { API } from './api.js';

const KEY = 'sst-a11y';
const DEFAULTS = { sound: true, vibrate: true, captions: true, text: 1, motion: false };

function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}
function save(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* noop */ }
}
let prefs = load();
export const mediaPrefs = () => prefs;

// ---------------------------------------------------------------- medición
const sent = new Set();
// Cuenta un uso por tipo y por visita (no por cada clic) para no inflar las métricas
export function trackMedia(kind) {
  if (sent.has(kind)) return;
  sent.add(kind);
  try { API.track('mm_' + kind); } catch { /* noop */ }
}

// ---------------------------------------------------------------- sonido
let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
const SOUNDS = {
  click: () => tone(1800, 0, 0.035, 'square', 0.05),
  ok: () => { tone(660, 0, 0.14); tone(990, 0.1, 0.22); },
  bad: () => { tone(180, 0, 0.22, 'sawtooth', 0.12); tone(140, 0.12, 0.25, 'sawtooth', 0.1); },
  done: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.16)); },
  alarm: () => { [0, 0.28, 0.56].forEach((s) => { tone(950, s, 0.16, 'square', 0.09); tone(700, s + 0.13, 0.13, 'square', 0.08); }); },
  lock: () => { tone(320, 0, 0.05, 'square', 0.12); tone(2400, 0.05, 0.03, 'square', 0.06); }
};
const VIBES = { bad: [60, 40, 60], alarm: [200, 80, 200, 80, 200], done: [30, 40, 30], ok: [25], lock: [15] };
const last = {};
export function fx(kind) {
  const now = Date.now();
  const gap = kind === 'click' ? 60 : kind === 'alarm' ? 2500 : 700;
  if (now - (last[kind] || 0) < gap) return;
  last[kind] = now;
  try { if (prefs.sound && SOUNDS[kind]) SOUNDS[kind](); } catch { /* noop */ }
  try { if (prefs.vibrate && VIBES[kind] && navigator.vibrate) navigator.vibrate(VIBES[kind]); } catch { /* noop */ }
}

// Escucha los cambios de estado que ya muestran los simuladores y juegos (ok / peligro /
// error / dominado) y les pone sonido y vibración, sin tocar cada simulador uno por uno.
const ZONE = '.sst-iv-card, .sst-game, .sst-sim-card, .sst-vid-card, .sst-proc, .sst-pano';
const has = (cls, k) => (' ' + cls + ' ').includes(' ' + k + ' ');
function watchFeedback() {
  const obs = new MutationObserver((list) => {
    for (const m of list) {
      const el = m.target;
      if (!(el instanceof Element) || !el.closest(ZONE)) continue;
      const before = m.oldValue || '';
      const now = el.className && typeof el.className === 'string' ? el.className : '';
      const gained = (k) => has(now, k) && !has(before, k);
      if (gained('done') && /badge|sst-iv-badge|done/.test(now) && /Domin|domin/.test(el.textContent || '')) { fx('done'); trackMedia('simulador'); continue; }
      if (gained('danger')) { if (!el.closest('[data-sim="lel"]')) fx('alarm'); continue; }
      if (gained('bad') || gained('is-wrong') || gained('wrong')) { fx('bad'); continue; }
      if (gained('is-tagged') || gained('is-done')) { fx('lock'); continue; }
      if (gained('ok') && !/sst-sim-meter|probe/.test(now)) fx('ok');
    }
  });
  obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, [role=button], input[type=checkbox], input[type=radio]');
    if (t && t.closest(ZONE)) fx('click');
    const card = e.target.closest('[data-iv-scene]');
    if (card) trackMedia('escena');
  }, true);
}

// ---------------------------------------------------------------- subtítulos de voz
// Toda voz de la plataforma (Recap, lectura del módulo, simuladores) se muestra como subtítulo.
function captions() {
  const s = window.speechSynthesis;
  if (!s || s.__sstWrapped) return;
  const bar = document.createElement('div');
  bar.className = 'sst-caption';
  bar.setAttribute('aria-hidden', 'true');
  bar.hidden = true;
  document.body.appendChild(bar);
  let hideT = 0;
  const orig = s.speak.bind(s);
  s.speak = (u) => {
    try {
      if (prefs.captions && u && u.text) {
        const prevStart = u.onstart;
        const prevEnd = u.onend;
        u.onstart = (ev) => { clearTimeout(hideT); bar.textContent = u.text; bar.hidden = false; if (prevStart) prevStart.call(u, ev); };
        u.onend = (ev) => { hideT = setTimeout(() => { bar.hidden = true; }, 700); if (prevEnd) prevEnd.call(u, ev); };
      }
    } catch { /* noop */ }
    return orig(u);
  };
  const origCancel = s.cancel.bind(s);
  s.cancel = () => { bar.hidden = true; return origCancel(); };
  s.__sstWrapped = true;
}

// ---------------------------------------------------------------- accesibilidad
function apply() {
  const r = document.documentElement;
  r.style.fontSize = prefs.text === 1 ? '' : `${prefs.text * 100}%`;
  r.classList.toggle('sst-reduce-motion', !!prefs.motion);
}
function panel() {
  const host = document.getElementById('theme-toggle')?.parentElement;
  if (!host || document.getElementById('a11y-btn')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'a11y-btn';
  btn.className = 'sst-theme-btn sst-a11y-btn';
  btn.setAttribute('aria-label', 'Accesibilidad: tamaño de letra, sonidos y subtítulos');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span aria-hidden="true" style="font-weight:800;font-size:.95rem;letter-spacing:-.02em;">Aa</span>';
  host.insertBefore(btn, host.firstChild);
  const box = document.createElement('div');
  box.className = 'sst-a11y';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Opciones de accesibilidad');
  document.body.appendChild(box);
  const row = (id, label, help) => `<label class="sst-a11y-row"><span><strong>${label}</strong><small>${help}</small></span><input type="checkbox" data-a11y="${id}" ${prefs[id] ? 'checked' : ''} /></label>`;
  const render = () => {
    box.innerHTML = `
      <div class="sst-a11y-head"><strong>Accesibilidad</strong><button type="button" class="sst-a11y-x" aria-label="Cerrar">×</button></div>
      <div class="sst-a11y-size" role="group" aria-label="Tamaño de letra">
        <span>Tamaño de letra</span>
        <div>${[[1, 'A'], [1.125, 'A+'], [1.25, 'A++']].map(([v, t]) => `<button type="button" data-size="${v}" class="${prefs.text === v ? 'on' : ''}" aria-pressed="${prefs.text === v}">${t}</button>`).join('')}</div>
      </div>
      ${row('captions', 'Subtítulos de voz', 'Muestra en pantalla lo que dice la voz.')}
      ${row('sound', 'Sonidos', 'Aciertos, errores y alarmas en simuladores.')}
      ${row('vibrate', 'Vibración', 'En el celular, al acertar o fallar.')}
      ${row('motion', 'Reducir animaciones', 'Menos movimiento en pantalla.')}`;
    box.querySelector('.sst-a11y-x').addEventListener('click', close);
    box.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => { prefs.text = Number(b.dataset.size); save(prefs); apply(); render(); trackMedia('accesibilidad'); }));
    box.querySelectorAll('[data-a11y]').forEach((c) => c.addEventListener('change', () => {
      prefs[c.dataset.a11y] = c.checked;
      save(prefs);
      apply();
      if (c.dataset.a11y === 'sound' && c.checked) fx('ok');
      trackMedia('accesibilidad');
    }));
  };
  const close = () => { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    if (!box.hidden) return close();
    render();
    const r = btn.getBoundingClientRect();
    box.style.top = `${r.bottom + 8}px`;
    box.hidden = false;
    // Alinear al botón sin salirse de la pantalla
    const w = box.offsetWidth;
    const left = Math.min(Math.max(8, r.right - w), window.innerWidth - w - 8);
    box.style.left = `${Math.max(8, left)}px`;
    box.style.right = 'auto';
    btn.setAttribute('aria-expanded', 'true');
    box.querySelector('button')?.focus();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
  document.addEventListener('click', (e) => { if (!box.hidden && !box.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
  window.addEventListener('hashchange', close);
}

let started = false;
export function initMediaExtras() {
  if (started || typeof document === 'undefined') return;
  started = true;
  apply();
  panel();
  captions();
  watchFeedback();
}
