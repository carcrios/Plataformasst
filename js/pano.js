// Recorrido panorámico de planta: una nave continua que se recorre arrastrando,
// con los botones, con el teclado o moviendo el celular (giroscopio). Peligros marcados.
import { fx, trackMedia } from './media-extras.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Cada tramo es una foto de 960x536. x/y en % dentro del tramo.
const TRAMOS = [
  { img: 'scene-mgmt', zona: 'Oficina SST y acceso', spots: [{ x: 50, y: 55, t: 'Permisos y ATS', d: 'Antes de entrar a planta: permiso de trabajo firmado, ATS del día y charla de 5 minutos.' }] },
  { img: 'scene-mech', zona: 'Taller mecánico', spots: [{ x: 45, y: 55, t: 'Partes en movimiento', d: 'Guardas puestas siempre. Nunca meta la mano en una máquina que no esté bloqueada.' }] },
  { img: 'scene-loto', zona: 'Tablero eléctrico', spots: [{ x: 50, y: 50, t: 'Energía peligrosa', d: 'Para intervenir: apagar, aislar, bloquear con candado propio, etiquetar y verificar energía cero.' }] },
  { img: 'scene-load', zona: 'Bodega y cargas', spots: [{ x: 55, y: 55, t: 'Cargas suspendidas', d: 'Nadie debajo de la carga. Aparejos inspeccionados y área demarcada.' }] },
  { img: 'scene-chem', zona: 'Almacén de químicos', spots: [{ x: 50, y: 55, t: 'Sustancias químicas', d: 'Etiqueta SGA y ficha de seguridad a la mano. Separe incompatibles y use el EPP de la ficha.' }] },
  { img: 'scene-fire', zona: 'Zona de trabajo en caliente', spots: [{ x: 50, y: 55, t: 'Fuego y chispas', d: 'Retire combustibles a 11 m, extintor listo y observador de fuego durante y después del trabajo.' }] }
];

export function renderPano() {
  const total = TRAMOS.reduce((n, t) => n + t.spots.length, 0);
  return `
  <section class="sst-pano" data-pano aria-label="Recorrido panorámico de planta">
    <div class="sst-pano-head">
      <div><span class="sst-step-kicker">Recorrido de planta</span><h3>Recorra la planta e identifique los peligros</h3></div>
      <span class="sst-pano-count" data-pano-count>0 de ${total} peligros</span>
    </div>
    <div class="sst-pano-view" data-pano-view tabindex="0" aria-label="Arrastre o use las flechas para recorrer">
      <div class="sst-pano-strip" data-pano-strip>
        ${TRAMOS.map((t, i) => `
          <div class="sst-pano-tramo">
            <img src="./img/scenes/${t.img}.webp" alt="${esc(t.zona)}" loading="lazy" decoding="async" draggable="false" />
            <span class="sst-pano-zona">${i + 1}. ${esc(t.zona)}</span>
            ${t.spots.map((s, k) => `<button type="button" class="sst-pano-spot" style="left:${s.x}%;top:${s.y}%" data-pano-spot="${i}-${k}" aria-label="Peligro: ${esc(s.t)}">!</button>`).join('')}
          </div>`).join('')}
      </div>
      <div class="sst-pano-hint" data-pano-hint>⟷ Arrastre para recorrer</div>
    </div>
    <div class="sst-pano-info" aria-live="polite" data-pano-info>Toque cada señal <b>!</b> para conocer el peligro y cómo controlarlo.</div>
    <div class="sst-pano-bar">
      <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-pano-left aria-label="Ir a la izquierda">←</button>
      <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-pano-gyro hidden>📱 Mover con el celular</button>
      <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-pano-right aria-label="Ir a la derecha">→</button>
    </div>
  </section>`;
}

export function bindPano(scope) {
  (scope || document).querySelectorAll('[data-pano]').forEach((box) => {
    if (box.dataset.panoBound) return;
    box.dataset.panoBound = '1';
    const view = box.querySelector('[data-pano-view]');
    const strip = box.querySelector('[data-pano-strip]');
    const info = box.querySelector('[data-pano-info]');
    const count = box.querySelector('[data-pano-count]');
    const hint = box.querySelector('[data-pano-hint]');
    const spots = [...box.querySelectorAll('[data-pano-spot]')];
    const seen = new Set();
    let pos = 0; // desplazamiento en px
    let started = false;
    const max = () => Math.max(0, strip.offsetWidth - view.clientWidth);
    const set = (p, smooth) => {
      pos = Math.min(max(), Math.max(0, p));
      strip.style.transition = smooth ? 'transform .45s ease' : 'none';
      strip.style.transform = `translate3d(${-pos}px,0,0)`;
    };
    const start = () => { if (started) return; started = true; trackMedia('panoramica'); hint.hidden = true; };
    const step = () => strip.offsetWidth / TRAMOS.length;
    box.querySelector('[data-pano-left]').addEventListener('click', () => { start(); set(pos - step(), true); fx('click'); });
    box.querySelector('[data-pano-right]').addEventListener('click', () => { start(); set(pos + step(), true); fx('click'); });
    view.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); start(); set(pos - step() / 2, true); }
      if (e.key === 'ArrowRight') { e.preventDefault(); start(); set(pos + step() / 2, true); }
    });
    // Arrastre con mouse o dedo
    let dragX = null; let from = 0; let moved = 0;
    view.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-pano-spot]')) return;
      dragX = e.clientX; from = pos; moved = 0; view.setPointerCapture(e.pointerId); view.classList.add('grab');
    });
    view.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      moved = Math.abs(e.clientX - dragX);
      if (moved > 4) start();
      set(from - (e.clientX - dragX), false);
    });
    const end = () => { dragX = null; view.classList.remove('grab'); };
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
    // Peligros
    spots.forEach((b) => b.addEventListener('click', () => {
      start();
      const [i, k] = b.dataset.panoSpot.split('-').map(Number);
      const s = TRAMOS[i].spots[k];
      b.classList.add('is-done');
      spots.forEach((o) => o.classList.toggle('on', o === b));
      seen.add(b.dataset.panoSpot);
      info.innerHTML = `<b>${esc(TRAMOS[i].zona)} · ${esc(s.t)}.</b> ${esc(s.d)}`;
      count.textContent = `${seen.size} de ${spots.length} peligros`;
      if (seen.size === spots.length) {
        box.classList.add('done');
        count.textContent = 'Dominado: identificó todos los peligros';
      }
    }));
    // Giroscopio: inclinar el celular a izquierda/derecha recorre la nave
    const gyroBtn = box.querySelector('[data-pano-gyro]');
    if ('DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
      gyroBtn.hidden = false;
      let on = false; let base = null;
      const onTilt = (e) => {
        if (e.gamma == null) return;
        if (base === null) { base = e.gamma; from = pos; }
        set(from + (e.gamma - base) * (max() / 60), false);
      };
      gyroBtn.addEventListener('click', async () => {
        start();
        if (on) { window.removeEventListener('deviceorientation', onTilt); on = false; gyroBtn.textContent = '📱 Mover con el celular'; return; }
        try {
          if (typeof DeviceOrientationEvent.requestPermission === 'function') {
            const r = await DeviceOrientationEvent.requestPermission();
            if (r !== 'granted') return;
          }
        } catch { return; }
        base = null; on = true;
        window.addEventListener('deviceorientation', onTilt);
        gyroBtn.textContent = '✋ Detener movimiento';
      });
      window.addEventListener('hashchange', () => window.removeEventListener('deviceorientation', onTilt), { once: true });
    }
    window.addEventListener('resize', () => set(pos, false));
  });
}
