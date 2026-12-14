// Procedimientos animados paso a paso: LOTO, uso del extintor (PASS) y RCP.
// Ilustraciones en SVG animadas con CSS: sin video ni archivos extra, funcionan sin conexión.
import { fx, trackMedia, mediaPrefs } from './media-extras.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const NAVY = '#0C1729';
const ORANGE = '#FF5A1F';
const GREEN = '#16a34a';
const RED = '#DC2626';

// ---------------------------------------------------------------- ilustraciones
const svg = (inner, label) => `<svg viewBox="0 0 320 200" role="img" aria-label="${esc(label)}" class="sst-proc-svg">${inner}</svg>`;
const panel = (extra = '') => `
  <rect x="40" y="30" width="110" height="150" rx="10" fill="#E5E9F0" stroke="${NAVY}" stroke-width="3"/>
  <rect x="58" y="48" width="74" height="40" rx="6" fill="#fff" stroke="#94A3B8" stroke-width="2"/>
  <text x="95" y="73" text-anchor="middle" font-size="13" font-weight="800" fill="${NAVY}">440 V</text>${extra}`;
const ART = {
  loto: [
    svg(`<rect x="90" y="40" width="140" height="130" rx="10" fill="#fff" stroke="${NAVY}" stroke-width="3"/>
      <line x1="110" y1="70" x2="210" y2="70" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>
      <line x1="110" y1="95" x2="190" y2="95" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>
      <line x1="110" y1="120" x2="200" y2="120" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>
      <g class="pa-pop"><circle cx="232" cy="52" r="22" fill="${ORANGE}"/><text x="232" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="${NAVY}">!</text></g>
      <g class="pa-wave"><path d="M250 110 q14 14 0 28" fill="none" stroke="${ORANGE}" stroke-width="4"/><path d="M262 100 q24 24 0 48" fill="none" stroke="${ORANGE}" stroke-width="4" opacity=".6"/></g>`, 'Plan del trabajo y aviso a los afectados'),
    svg(`<rect x="70" y="40" width="180" height="120" rx="12" fill="#E5E9F0" stroke="${NAVY}" stroke-width="3"/>
      <circle cx="160" cy="100" r="34" fill="#fff" stroke="${NAVY}" stroke-width="3"/>
      <g class="pa-switch" style="transform-origin:160px 100px"><rect x="154" y="72" width="12" height="34" rx="6" fill="${RED}"/></g>
      <text x="160" y="152" text-anchor="middle" font-size="13" font-weight="800" fill="${NAVY}" class="pa-blink">STOP</text>`, 'Apagar el equipo con su mando normal'),
    svg(`${panel(`<g class="pa-lever" style="transform-origin:95px 130px"><rect x="89" y="104" width="12" height="40" rx="6" fill="${NAVY}"/></g>
      <text x="125" y="112" font-size="11" font-weight="700" fill="${GREEN}">ON</text><text x="125" y="160" font-size="11" font-weight="700" fill="${RED}">OFF</text>`)}
      <path d="M170 105 h80" stroke="${NAVY}" stroke-width="4" stroke-dasharray="8 6" class="pa-dash"/>
      <rect x="250" y="80" width="40" height="50" rx="8" fill="#fff" stroke="${NAVY}" stroke-width="3"/>`, 'Aislar la fuente: seccionador en posición abierta'),
    svg(`${panel(`<rect x="89" y="124" width="12" height="40" rx="6" fill="${NAVY}"/>`)}
      <g class="pa-lock"><path d="M190 96 v-16 a18 18 0 0 1 36 0 v16" fill="none" stroke="${NAVY}" stroke-width="7" class="pa-shackle"/><rect x="180" y="94" width="56" height="48" rx="8" fill="${RED}"/><circle cx="208" cy="114" r="5" fill="#fff"/><rect x="206" y="116" width="4" height="12" fill="#fff"/></g>
      <g class="pa-tag" style="transform-origin:212px 142px"><line x1="212" y1="142" x2="212" y2="156" stroke="${NAVY}" stroke-width="2"/><rect x="190" y="156" width="44" height="34" rx="4" fill="#FDE047" stroke="${NAVY}" stroke-width="2"/><text x="212" y="177" text-anchor="middle" font-size="9" font-weight="900" fill="${NAVY}">PELIGRO</text></g>`, 'Candado personal y etiqueta en el dispositivo de aislamiento'),
    svg(`<circle cx="160" cy="105" r="64" fill="#fff" stroke="${NAVY}" stroke-width="4"/>
      <path d="M110 128 a56 56 0 0 1 100 0" fill="none" stroke="#E2E8F0" stroke-width="10"/>
      <text x="108" y="150" font-size="12" font-weight="800" fill="${GREEN}">0</text><text x="200" y="150" font-size="12" font-weight="800" fill="${RED}">90</text>
      <g class="pa-needle" style="transform-origin:160px 120px"><line x1="160" y1="120" x2="160" y2="66" stroke="${RED}" stroke-width="5" stroke-linecap="round"/></g>
      <circle cx="160" cy="120" r="8" fill="${NAVY}"/><text x="160" y="190" text-anchor="middle" font-size="12" font-weight="800" fill="${NAVY}">PSI</text>`, 'Liberar presión y energía almacenada hasta cero'),
    svg(`<rect x="60" y="50" width="120" height="100" rx="12" fill="#E5E9F0" stroke="${NAVY}" stroke-width="3"/>
      <g class="pa-press"><circle cx="120" cy="100" r="26" fill="${GREEN}"/><text x="120" y="105" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">START</text></g>
      <g class="pa-x"><circle cx="240" cy="100" r="34" fill="#fff" stroke="${GREEN}" stroke-width="5"/><text x="240" y="113" text-anchor="middle" font-size="34" font-weight="900" fill="${GREEN}">0</text></g>
      <text x="240" y="160" text-anchor="middle" font-size="12" font-weight="800" fill="${NAVY}">ENERGÍA CERO</text>`, 'Intentar arrancar y medir: no debe responder')
  ],
  pass: [
    svg(`<rect x="130" y="70" width="60" height="110" rx="18" fill="${RED}"/><rect x="140" y="50" width="40" height="24" rx="6" fill="${NAVY}"/>
      <path d="M180 58 h40" stroke="${NAVY}" stroke-width="8" stroke-linecap="round"/>
      <g class="pa-pin"><circle cx="160" cy="62" r="8" fill="none" stroke="#FDE047" stroke-width="4"/><line x1="160" y1="62" x2="200" y2="62" stroke="#FDE047" stroke-width="4"/></g>
      <text x="160" y="128" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">P</text>`, 'Tirar del pasador de seguridad'),
    svg(`<rect x="40" y="90" width="44" height="80" rx="14" fill="${RED}"/><path d="M84 110 q40 0 70 20" stroke="${NAVY}" stroke-width="6" fill="none" class="pa-aim"/>
      <g><path d="M220 170 q12 -40 24 -50 q10 20 22 50z" fill="${ORANGE}" class="pa-flame"/><path d="M236 170 q8 -26 14 -32 q8 14 12 32z" fill="#FDE047" class="pa-flame"/></g>
      <line x1="150" y1="130" x2="230" y2="168" stroke="${GREEN}" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="62" y="140" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">A</text>`, 'Apuntar la boquilla a la base del fuego'),
    svg(`<rect x="120" y="80" width="60" height="100" rx="18" fill="${RED}"/>
      <g class="pa-squeeze" style="transform-origin:180px 66px"><path d="M140 66 h70" stroke="${NAVY}" stroke-width="10" stroke-linecap="round"/></g>
      <path d="M140 76 h70" stroke="${NAVY}" stroke-width="10" stroke-linecap="round"/>
      <text x="150" y="138" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">S</text>`, 'Apretar la manija'),
    svg(`<g class="pa-sweep" style="transform-origin:70px 120px"><rect x="40" y="96" width="44" height="80" rx="14" fill="${RED}"/><path d="M84 116 q40 0 70 20" stroke="${NAVY}" stroke-width="6" fill="none"/>
      <path d="M154 136 l70 30 l-6 14z" fill="#E2E8F0" opacity=".9"/></g>
      <g class="pa-out"><path d="M220 172 q12 -30 24 -38 q10 16 22 38z" fill="${ORANGE}"/></g>
      <text x="62" y="146" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">S</text>`, 'Barrer de lado a lado hasta apagar')
  ],
  rcp: [
    svg(`<circle cx="120" cy="100" r="40" fill="#fff" stroke="${NAVY}" stroke-width="3"/><path d="M104 96 h6 M130 96 h6" stroke="${NAVY}" stroke-width="3"/><path d="M108 116 q12 -6 24 0" stroke="${NAVY}" stroke-width="3" fill="none"/>
      <g class="pa-wave"><text x="200" y="82" font-size="26" font-weight="900" fill="${ORANGE}">¿Me</text><text x="200" y="112" font-size="26" font-weight="900" fill="${ORANGE}">oye?</text></g>`, 'Verificar que la escena es segura y si la persona responde'),
    svg(`<rect x="110" y="40" width="80" height="130" rx="14" fill="${NAVY}"/><rect x="120" y="56" width="60" height="90" rx="6" fill="#fff"/>
      <text x="150" y="110" text-anchor="middle" font-size="26" font-weight="900" fill="${RED}" class="pa-blink">123</text>
      <g class="pa-wave"><path d="M206 80 q14 14 0 28" fill="none" stroke="${ORANGE}" stroke-width="4"/><path d="M218 70 q24 24 0 48" fill="none" stroke="${ORANGE}" stroke-width="4" opacity=".6"/></g>
      <rect x="236" y="120" width="56" height="44" rx="8" fill="${GREEN}"/><text x="264" y="147" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">DEA</text>`, 'Llamar al 123 y pedir el DEA'),
    svg(`<rect x="40" y="140" width="240" height="30" rx="14" fill="#E5E9F0"/><ellipse cx="160" cy="138" rx="70" ry="16" fill="#CBD5E1" class="pa-chest"/>
      <g class="pa-compress"><rect x="140" y="60" width="40" height="66" rx="12" fill="${NAVY}"/><rect x="130" y="118" width="60" height="16" rx="8" fill="${ORANGE}"/></g>
      <text x="160" y="40" text-anchor="middle" font-size="14" font-weight="900" fill="${NAVY}">100–120 por minuto · 5–6 cm</text>`, 'Compresiones fuertes y rápidas en el centro del pecho'),
    svg(`<rect x="70" y="50" width="100" height="110" rx="14" fill="${GREEN}"/><circle cx="120" cy="88" r="18" fill="#fff"/><path d="M112 88 l6 -10 l0 8 l8 0 l-6 10 l0 -8z" fill="${RED}"/>
      <text x="120" y="140" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">DEA</text>
      <g class="pa-pads"><rect x="200" y="70" width="40" height="30" rx="6" fill="#fff" stroke="${NAVY}" stroke-width="3"/><rect x="230" y="120" width="40" height="30" rx="6" fill="#fff" stroke="${NAVY}" stroke-width="3"/></g>
      <path d="M170 95 q20 -10 30 -10 M170 120 q30 10 60 15" stroke="${NAVY}" stroke-width="3" fill="none"/>`, 'Encender el DEA y seguir sus instrucciones')
  ]
};

const PROCS = {
  loto: {
    title: 'Procedimiento LOTO en 6 pasos',
    steps: [
      ['Preparar y avisar', 'Identifique todas las energías del equipo y avise a los operadores que va a detenerlo.'],
      ['Apagar el equipo', 'Deténgalo con su mando normal para que pare de forma controlada.'],
      ['Aislar la fuente', 'Abra el seccionador o cierre la válvula: corte físico, no el botón de parada.'],
      ['Bloquear y etiquetar', 'Cada trabajador pone su propio candado y su etiqueta. Solo él tiene la llave.'],
      ['Liberar energía residual', 'Descargue presión, resortes, condensadores y piezas que puedan caer hasta llegar a cero.'],
      ['Verificar energía cero', 'Intente arrancar y mida con instrumento. Si no responde, puede trabajar.']
    ]
  },
  pass: {
    title: 'Uso del extintor portátil (PASS)',
    steps: [
      ['Tirar del pasador', 'Retire el pasador de seguridad sin apretar la manija. Ubíquese con la salida a su espalda.'],
      ['Apuntar a la base', 'Dirija la boquilla a la base de las llamas, no al humo ni a la punta del fuego.'],
      ['Apretar la manija', 'Presione la manija de forma continua, a unos 2–3 metros del fuego.'],
      ['Barrer de lado a lado', 'Mueva la boquilla en abanico hasta apagar. Vigile que no se reavive.']
    ]
  },
  rcp: {
    title: 'RCP en adultos: los primeros minutos',
    steps: [
      ['Escena segura y respuesta', 'Verifique que no hay peligro. Toque los hombros y pregunte en voz alta: «¿Me oye?».'],
      ['Llamar al 123 y pedir el DEA', 'Si no responde ni respira con normalidad, llame al 123 (o pida que llamen) y que traigan el DEA.'],
      ['Compresiones de calidad', 'Centro del pecho, brazos rectos, 100 a 120 por minuto y 5 a 6 cm de profundidad. Deje que el pecho vuelva.'],
      ['Usar el DEA', 'Enciéndalo apenas llegue y siga sus instrucciones de voz. No suspenda las compresiones más de lo necesario.']
    ]
  }
};

const MAP = [
  ['loto-bloqueo', 'loto', /6 pasos/i],
  ['loto-operarios', 'loto', /candado/i],
  ['aislamiento-energias-avanzado', 'loto', /verificar y deshacer/i],
  ['observador-fuego', 'pass', /extintor/i],
  ['brigada-emergencias', 'pass', /conato/i],
  ['trabajo-caliente', 'pass', /durante el trabajo/i],
  ['primeros-auxilios-svb', 'rcp', /RCP/]
];

export function procedureFor(course, modIndex) {
  const hit = MAP.find(([id]) => id === course.id);
  if (!hit) return '';
  const [, kind, re] = hit;
  let target = course.modules.findIndex((m) => re.test(m.title));
  if (target < 0) target = 0;
  return target === modIndex ? renderProcedure(kind) : '';
}

export function renderProcedure(kind) {
  const p = PROCS[kind];
  if (!p) return '';
  return `
    <section class="sst-proc" data-proc="${kind}" aria-label="${esc(p.title)}">
      <div class="sst-proc-head">
        <span class="sst-step-kicker">Procedimiento animado</span>
        <h3>${esc(p.title)}</h3>
      </div>
      <div class="sst-proc-stage">
        <div class="sst-proc-art" data-proc-art>${ART[kind][0]}</div>
        <div class="sst-proc-text" aria-live="polite">
          <span class="sst-proc-n" data-proc-n>Paso 1 de ${p.steps.length}</span>
          <strong data-proc-title>${esc(p.steps[0][0])}</strong>
          <p data-proc-desc>${esc(p.steps[0][1])}</p>
          ${kind === 'rcp' ? '<button type="button" class="sst-proc-metro" data-proc-metro aria-pressed="false">♪ Ritmo de compresiones (110/min)</button>' : ''}
        </div>
      </div>
      <ol class="sst-proc-dots">${p.steps.map((s, i) => `<li><button type="button" data-proc-go="${i}" class="${i === 0 ? 'on' : ''}" aria-label="Paso ${i + 1}: ${esc(s[0])}">${i + 1}</button></li>`).join('')}</ol>
      <div class="sst-proc-bar">
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-proc-prev aria-label="Paso anterior">←</button>
        <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-proc-play>▶ Reproducir</button>
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-proc-next aria-label="Paso siguiente">→</button>
      </div>
    </section>`;
}

export function bindProcedures(scope) {
  (scope || document).querySelectorAll('[data-proc]').forEach((box) => {
    if (box.dataset.procBound) return;
    box.dataset.procBound = '1';
    const kind = box.dataset.proc;
    const p = PROCS[kind];
    let cur = 0;
    let playing = false;
    let timer = 0;
    let metro = 0;
    const art = box.querySelector('[data-proc-art]');
    const n = box.querySelector('[data-proc-n]');
    const tt = box.querySelector('[data-proc-title]');
    const dd = box.querySelector('[data-proc-desc]');
    const play = box.querySelector('[data-proc-play]');
    const show = (i) => {
      cur = (i + p.steps.length) % p.steps.length;
      art.innerHTML = ART[kind][cur];
      n.textContent = `Paso ${cur + 1} de ${p.steps.length}`;
      tt.textContent = p.steps[cur][0];
      dd.textContent = p.steps[cur][1];
      box.querySelectorAll('[data-proc-go]').forEach((b, k) => { b.classList.toggle('on', k === cur); b.classList.toggle('seen', k < cur); });
      fx('click');
    };
    const stop = () => { playing = false; clearTimeout(timer); play.textContent = '▶ Reproducir'; };
    const loop = () => {
      timer = setTimeout(() => {
        if (!playing) return;
        if (cur === p.steps.length - 1) { stop(); fx('done'); return; }
        show(cur + 1);
        loop();
      }, 4200);
    };
    play.addEventListener('click', () => {
      if (playing) return stop();
      playing = true;
      trackMedia('procedimiento');
      play.textContent = '❚❚ Pausar';
      if (cur === p.steps.length - 1) show(0);
      loop();
    });
    box.querySelector('[data-proc-prev]').addEventListener('click', () => { stop(); show(cur - 1); });
    box.querySelector('[data-proc-next]').addEventListener('click', () => { stop(); show(cur + 1); });
    box.querySelectorAll('[data-proc-go]').forEach((b) => b.addEventListener('click', () => { stop(); show(Number(b.dataset.procGo)); }));
    // Metrónomo de RCP a 110 por minuto (sonido + vibración corta)
    const mb = box.querySelector('[data-proc-metro]');
    if (mb) {
      mb.addEventListener('click', () => {
        if (metro) { clearInterval(metro); metro = 0; mb.setAttribute('aria-pressed', 'false'); mb.classList.remove('on'); return; }
        trackMedia('procedimiento');
        show(2);
        mb.setAttribute('aria-pressed', 'true');
        mb.classList.add('on');
        const beat = () => {
          try {
            if (mediaPrefs().sound) {
              const AC = window.AudioContext || window.webkitAudioContext;
              const a = beat.ctx || (beat.ctx = new AC());
              const o = a.createOscillator(); const g = a.createGain();
              o.frequency.value = 1200; g.gain.setValueAtTime(0.15, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.06);
              o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.07);
            }
            if (mediaPrefs().vibrate && navigator.vibrate) navigator.vibrate(20);
          } catch { /* noop */ }
        };
        beat();
        metro = setInterval(beat, Math.round(60000 / 110));
      });
    }
    const leave = () => { stop(); if (metro) { clearInterval(metro); metro = 0; } };
    window.addEventListener('hashchange', leave, { once: true });
    const obs = new MutationObserver(() => { if (!document.body.contains(box)) { leave(); obs.disconnect(); } });
    obs.observe(document.body, { childList: true, subtree: true });
  });
}
