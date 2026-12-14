// Galería ilustrada de dispositivos de bloqueo y etiquetado (LOTO).
// Dibujos propios en SVG: livianos, nítidos en cualquier pantalla y sin conexión.

const N = '#0C1729';
const O = '#FF5A1F';
const R = '#DC2626';
const Y = '#FDE047';
const G = '#94A3B8';
const L = '#E5E9F0';

const lock = (x, y, s = 1, color = R) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-14 0 v-14 a14 14 0 0 1 28 0 v14" fill="none" stroke="${G}" stroke-width="6"/>
  <rect x="-22" y="-2" width="44" height="38" rx="7" fill="${color}"/>
  <circle cx="0" cy="14" r="4.5" fill="#fff"/><rect x="-2" y="15" width="4" height="10" fill="#fff"/></g>`;
const svg = (inner, label) => `<svg viewBox="0 0 240 160" role="img" aria-label="${label}">${inner}</svg>`;

const DEVICES = [
  {
    n: 'Candado de bloqueo personal',
    u: 'Uno por trabajador, con llave única y su nombre. Solo él lo pone y solo él lo quita. Arco no conductor para trabajos eléctricos.',
    a: svg(`${lock(120, 70, 1.9)}<rect x="96" y="128" width="48" height="16" rx="4" fill="#fff" stroke="${N}" stroke-width="2"/><text x="120" y="140" text-anchor="middle" font-size="10" font-weight="800" fill="${N}">J. PÉREZ</text>`, 'Candado personal de bloqueo')
  },
  {
    n: 'Etiqueta de peligro',
    u: 'Acompaña siempre al candado: dice quién bloqueó, por qué, fecha y teléfono. La etiqueta sola no impide arrancar.',
    a: svg(`<rect x="70" y="30" width="100" height="120" rx="8" fill="${Y}" stroke="${N}" stroke-width="3"/><circle cx="120" cy="46" r="7" fill="#fff" stroke="${N}" stroke-width="2"/>
      <rect x="70" y="60" width="100" height="26" fill="${R}"/><text x="120" y="79" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">PELIGRO</text>
      <text x="120" y="102" text-anchor="middle" font-size="10" font-weight="800" fill="${N}">NO OPERAR</text>
      <line x1="82" y1="116" x2="158" y2="116" stroke="${N}" stroke-width="1.5"/><line x1="82" y1="130" x2="158" y2="130" stroke="${N}" stroke-width="1.5"/>`, 'Etiqueta de peligro no operar')
  },
  {
    n: 'Pinza (hasp) para varios candados',
    u: 'Permite que varias personas bloqueen el mismo punto. El equipo no se libera hasta que el último quita su candado.',
    a: svg(`<path d="M120 20 a26 26 0 0 1 26 26 v30 h-12 v-30 a14 14 0 0 0 -28 0 v30 h-12 v-30 a26 26 0 0 1 26 -26z" fill="${O}"/>
      <rect x="70" y="70" width="100" height="26" rx="6" fill="${O}"/>
      ${[86, 110, 134, 158].map((x) => `<circle cx="${x - 2}" cy="83" r="6" fill="#fff"/>`).join('')}
      ${lock(84, 112, 0.8)}${lock(108, 112, 0.8, '#2563EB')}${lock(132, 112, 0.8, '#16a34a')}${lock(156, 112, 0.8, '#7C3AED')}`, 'Pinza para múltiples candados')
  },
  {
    n: 'Bloqueo de breaker (interruptor)',
    u: 'Se ajusta a la palanca del interruptor en posición apagado e impide subirla. Hay modelos para minibreaker y para breaker de caja moldeada.',
    a: svg(`<rect x="60" y="18" width="120" height="124" rx="8" fill="${L}" stroke="${N}" stroke-width="3"/>
      ${[0, 1, 2].map((i) => `<rect x="${78 + i * 30}" y="40" width="22" height="70" rx="4" fill="#fff" stroke="${N}" stroke-width="2"/><rect x="${84 + i * 30}" y="${i === 1 ? 84 : 52}" width="10" height="20" rx="2" fill="${N}"/>`).join('')}
      <rect x="104" y="72" width="32" height="26" rx="4" fill="${R}"/>${lock(120, 116, 0.7)}`, 'Bloqueo de breaker en un tablero')
  },
  {
    n: 'Bloqueo de válvula de bola',
    u: 'Cubre la palanca de la válvula en posición cerrada (palanca perpendicular a la tubería) para que no se pueda girar.',
    a: svg(`<rect x="10" y="80" width="220" height="26" fill="${G}"/><rect x="92" y="66" width="56" height="54" rx="8" fill="#64748B"/>
      <rect x="114" y="22" width="12" height="54" rx="4" fill="${N}"/>
      <path d="M96 30 h48 v50 h-48z" fill="${R}" opacity=".92"/>${lock(170, 44, 0.7)}<line x1="144" y1="50" x2="158" y2="50" stroke="${G}" stroke-width="4"/>`, 'Bloqueo de válvula de bola')
  },
  {
    n: 'Bloqueo de válvula de compuerta (volante)',
    u: 'Una tapa que encierra el volante e impide girarlo. Se escoge por el diámetro del volante.',
    a: svg(`<rect x="110" y="96" width="20" height="50" fill="#64748B"/><rect x="10" y="130" width="220" height="22" fill="${G}"/>
      <circle cx="120" cy="66" r="44" fill="none" stroke="${N}" stroke-width="8"/><line x1="76" y1="66" x2="164" y2="66" stroke="${N}" stroke-width="6"/><line x1="120" y1="22" x2="120" y2="110" stroke="${N}" stroke-width="6"/>
      <path d="M66 66 a54 54 0 0 1 108 0" fill="${R}" opacity=".9"/><path d="M66 66 a54 54 0 0 0 108 0" fill="${R}" opacity=".55"/>${lock(190, 74, 0.7)}`, 'Bloqueo de válvula de compuerta')
  },
  {
    n: 'Bloqueo de enchufe',
    u: 'Encierra la clavija del equipo desconectado para que nadie la vuelva a conectar mientras se trabaja.',
    a: svg(`<path d="M10 110 q50 0 70 -30" fill="none" stroke="${N}" stroke-width="7"/>
      <rect x="80" y="40" width="90" height="70" rx="14" fill="${R}"/><rect x="96" y="56" width="58" height="38" rx="8" fill="#B91C1C"/>
      <rect x="112" y="62" width="8" height="18" fill="${G}"/><rect x="130" y="62" width="8" height="18" fill="${G}"/>${lock(196, 82, 0.75)}`, 'Bloqueo de enchufe')
  },
  {
    n: 'Bloqueo de cable ajustable',
    u: 'Un cable que pasa por varios puntos a la vez (varias válvulas o manijas) y se cierra con un solo candado.',
    a: svg(`${[50, 120, 190].map((x) => `<rect x="${x - 14}" y="40" width="28" height="70" rx="6" fill="#64748B"/><rect x="${x - 4}" y="22" width="8" height="26" fill="${N}"/>`).join('')}
      <path d="M30 32 C 60 10, 90 60, 120 32 S 180 10, 210 32 S 230 90, 120 130" fill="none" stroke="${O}" stroke-width="5"/>
      <rect x="96" y="118" width="40" height="26" rx="5" fill="${N}"/>${lock(160, 132, 0.6)}`, 'Bloqueo de cable')
  },
  {
    n: 'Caja de bloqueo grupal',
    u: 'Para bloqueos con muchos puntos: el responsable bloquea el equipo y mete las llaves en la caja; cada trabajador pone su candado en la caja.',
    a: svg(`<rect x="50" y="30" width="140" height="110" rx="10" fill="${O}"/><rect x="66" y="46" width="108" height="40" rx="6" fill="#fff" opacity=".9"/>
      <text x="120" y="72" text-anchor="middle" font-size="12" font-weight="900" fill="${N}">LLAVES 🔑🔑🔑</text>
      ${[78, 104, 130, 156].map((x, i) => `<circle cx="${x + 2}" cy="104" r="5" fill="${N}"/>${lock(x + 2, 122, 0.55, [R, '#2563EB', '#16a34a', '#7C3AED'][i])}`).join('')}`, 'Caja de bloqueo grupal')
  }
];

const WHERE = { 'loto-bloqueo': /Dispositivos de bloqueo/i, 'loto-operarios': /candado y la tarjeta/i };

export function lockoutGalleryFor(course, modIndex) {
  const re = WHERE[course.id];
  if (!re) return '';
  const i = course.modules.findIndex((m) => re.test(m.title));
  return i === modIndex ? renderLockoutGallery() : '';
}

export function renderLockoutGallery() {
  return `
  <section class="sst-lockdev" aria-label="Tipos de dispositivos de bloqueo">
    <span class="sst-step-kicker">Así se ven</span>
    <h3>Tipos de dispositivos de bloqueo</h3>
    <p class="sst-lockdev-lead">Cada fuente de energía tiene su dispositivo. El candado personal y la etiqueta van siempre; el resto depende de qué se aísla.</p>
    <div class="sst-lockdev-grid">
      ${DEVICES.map((d) => `<figure class="sst-lockdev-card"><div class="sst-lockdev-art">${d.a}</div><figcaption><strong>${d.n}</strong><span>${d.u}</span></figcaption></figure>`).join('')}
    </div>
  </section>`;
}
