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

const pic = (file, label) => `<img src="./img/scenes/${file}" alt="${label}" loading="lazy" decoding="async" />`;

const DEVICES = [
  {
    n: 'Candado de bloqueo personal',
    u: 'Uno por trabajador, con llave única y su nombre. Solo él lo pone y solo él lo quita. Arco no conductor para trabajos eléctricos.',
    a: pic('loto-dev-candado.webp', 'Candado personal de bloqueo LOTO con llave única')
  },
  {
    n: 'Etiqueta de peligro',
    u: 'Acompaña siempre al candado: dice quién bloqueó, por qué, fecha y teléfono. La etiqueta sola no impide arrancar.',
    a: pic('loto-dev-etiqueta.webp', 'Etiqueta de peligro no operar')
  },
  {
    n: 'Pinza (hasp) para varios candados',
    u: 'Permite que varias personas bloqueen el mismo punto. El equipo no se libera hasta que el último quita su candado.',
    a: pic('loto-dev-pinza.webp', 'Pinza metálica para múltiples candados')
  },
  {
    n: 'Bloqueo de breaker (interruptor)',
    u: 'Se ajusta a la palanca del interruptor en posición apagado e impide subirla. Hay modelos para minibreaker y para breaker de caja moldeada.',
    a: pic('loto-dev-breaker.webp', 'Dispositivos de bloqueo de breaker en tablero')
  },
  {
    n: 'Bloqueo de válvula de bola',
    u: 'Cubre la palanca de la válvula en posición cerrada (palanca perpendicular a la tubería) para que no se pueda girar.',
    a: pic('loto-dev-bola.webp', 'Bloqueo de válvula de bola en posición cerrada')
  },
  {
    n: 'Bloqueo de válvula de compuerta (volante)',
    u: 'Una tapa que encierra el volante e impide girarlo. Se escoge por el diámetro del volante.',
    a: pic('loto-dev-compuerta.webp', 'Bloqueo de válvula de compuerta tipo cubierta roja')
  },
  {
    n: 'Bloqueo de enchufe',
    u: 'Encierra la clavija del equipo desconectado para que nadie la vuelva a conectar mientras se trabaja.',
    a: pic('loto-dev-enchufe.webp', 'Caja cilíndrica de bloqueo de enchufe eléctrico')
  },
  {
    n: 'Bloqueo de cable ajustable',
    u: 'Un cable que pasa por varios puntos a la vez (varias válvulas o manijas) y se cierra con un solo candado.',
    a: pic('loto-dev-cable.webp', 'Dispositivo de bloqueo de cable ajustable')
  },
  {
    n: 'Caja de bloqueo grupal',
    u: 'Para bloqueos con muchos puntos: el responsable bloquea el equipo y mete las llaves en la caja; cada trabajador pone su candado en la caja.',
    a: pic('loto-dev-caja.webp', 'Caja metálica de bloqueo grupal LOTO')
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
