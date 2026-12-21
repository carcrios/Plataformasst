// Recorrido panorámico de planta: una nave continua que se recorre arrastrando,
// con los botones, con el teclado o moviendo el celular (giroscopio). Peligros marcados.
import { fx, trackMedia } from './media-extras.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Cada tramo es una foto de 960x536. x/y en % dentro del tramo.
const TRAMOS = [
  { img: 'course-copasst', zona: 'Oficina SST y acceso', spots: [{ x: 50, y: 55, t: 'Permisos y ATS', d: 'Antes de entrar a planta: permiso de trabajo firmado, ATS del día y charla de 5 minutos.' }] },
  { img: 'course-mecanica', zona: 'Taller mecánico', spots: [{ x: 45, y: 55, t: 'Partes en movimiento', d: 'Guardas puestas siempre. Nunca meta la mano en una máquina que no esté bloqueada.' }] },
  { img: 'course-loto-bloqueo', zona: 'Tablero eléctrico', spots: [{ x: 26, y: 52, t: 'Energía peligrosa', d: 'Para intervenir: apagar, aislar, bloquear con candado propio, etiquetar y verificar energía cero.' }] },
  { img: 'course-aparejador-cargas', zona: 'Bodega y cargas', spots: [{ x: 50, y: 58, t: 'Cargas suspendidas', d: 'Nadie debajo de la carga. Aparejos inspeccionados y área demarcada.' }] },
  { img: 'course-sustancias-quimicas', zona: 'Almacén de químicos', spots: [{ x: 44, y: 55, t: 'Sustancias químicas', d: 'Etiqueta SGA y ficha de seguridad a la mano. Separe incompatibles y use el EPP de la ficha.' }] },
  { img: 'course-trabajo-caliente', zona: 'Zona de trabajo en caliente', spots: [{ x: 52, y: 52, t: 'Fuego y chispas', d: 'Retire combustibles a 11 m, extintor listo y observador de fuego durante y después del trabajo.' }] }
];

export function renderPano() {
  const total = TRAMOS.reduce((n, t) => n + t.spots.length, 0);
  return `
  <section class="sst-pano" data-pano aria-label="Recorrido panorámico de planta">
    <div class="sst-pano-head">
      <div><span class="sst-step-kicker">Recorrido de planta</span><h3>Recorra la planta e identifique los peligros</h3></div>
      <span class="sst-pano-count" data-pano-count>0 de ${total} peligros</span>
    </div>
    <div class="sst-pano-wrap">
    <div class="sst-pano-view" data-pano-view tabindex="0" aria-label="Arrastre o use las flechas para recorrer">
      <div class="sst-pano-strip" data-pano-strip>
        ${TRAMOS.map((t, i) => `
          <div class="sst-pano-tramo">
            <img src="./img/scenes/${t.img}.webp" alt="${esc(t.zona)}" loading="lazy" decoding="async" draggable="false" />
            <span class="sst-pano-zona">${i + 1}. ${esc(t.zona)}</span>
            ${t.spots.map((s, k) => `<button type="button" class="sst-pano-spot" style="left:${s.x}%;top:${s.y}%" data-pano-spot="${i}-${k}" aria-label="Peligro: ${esc(s.t)}">!</button>`).join('')}
          </div>`).join('')}
      </div>
    </div>
    <div class="sst-pano-hint" data-pano-hint>⟷ Deslice para recorrer la planta</div>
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
    // Desplazamiento nativo: con el dedo se arrastra como cualquier carrusel del celular
    const max = () => Math.max(0, view.scrollWidth - view.clientWidth);
    const set = (p, smooth) => view.scrollTo({ left: Math.min(max(), Math.max(0, p)), behavior: smooth ? 'smooth' : 'auto' });
    let started = false;
    const start = () => { if (started) return; started = true; trackMedia('panoramica'); hint.hidden = true; };
    const step = () => (view.querySelector('.sst-pano-tramo')?.offsetWidth || view.clientWidth);
    view.addEventListener('scroll', start, { passive: true });
    box.querySelector('[data-pano-left]').addEventListener('click', () => { start(); set(view.scrollLeft - step(), true); fx('click'); });
    box.querySelector('[data-pano-right]').addEventListener('click', () => { start(); set(view.scrollLeft + step(), true); fx('click'); });
    view.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); start(); set(view.scrollLeft - step(), true); }
      if (e.key === 'ArrowRight') { e.preventDefault(); start(); set(view.scrollLeft + step(), true); }
    });
    // Arrastre con el mouse en computador (en el celular el dedo ya desplaza)
    let dragX = null; let from = 0;
    view.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.target.closest('[data-pano-spot]')) return;
      dragX = e.clientX; from = view.scrollLeft; view.classList.add('grab');
    });
    window.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      start();
      view.scrollLeft = from - (e.clientX - dragX);
    });
    window.addEventListener('pointerup', () => { dragX = null; view.classList.remove('grab'); });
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
        if (base === null) { base = e.gamma; from = view.scrollLeft; }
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
  });
}
