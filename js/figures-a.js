// Ilustraciones por curso (parte A): energía, fuego, químicos, electricidad, herramientas, mecánica.
// Dibujos propios en SVG: livianos, sin conexión y sin derechos de terceros.
export const N = '#0C1729';
export const O = '#FF5A1F';
export const R = '#DC2626';
export const Y = '#FDE047';
export const G = '#94A3B8';
export const D = '#64748B';
export const L = '#E5E9F0';
export const V = '#16a34a';
export const B = '#2563EB';
export const svg = (inner, label) => `<svg viewBox="0 0 240 160" role="img" aria-label="${label}">${inner}</svg>`;
export const txt = (x, y, t, size = 12, fill = N, w = 800) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${w}" fill="${fill}">${t}</text>`;
export const ok = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${V}"/><path d="M${x - 6} ${y} l4 5 l8 -10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
export const no = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${R}"/><path d="M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
const diamond = (inner) => `<rect x="78" y="38" width="84" height="84" transform="rotate(45 120 80)" fill="#fff" stroke="${R}" stroke-width="8"/>${inner}`;
const gear = (cx, cy, r, color, teeth = 10) => {
  let d = '';
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * Math.PI * 2;
    d += `<rect x="${cx - 5}" y="${cy - r - 9}" width="10" height="12" fill="${color}" transform="rotate(${(a * 180) / Math.PI} ${cx} ${cy})"/>`;
  }
  return `${d}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/><circle cx="${cx}" cy="${cy}" r="${r / 3}" fill="#fff"/>`;
};
const pinch = (x, y) => `<g><circle cx="${x}" cy="${y}" r="11" fill="${O}"/>${txt(x, y + 5, '!', 15, N, 900)}</g>`;

export const FIGURES_A = [
  {
    course: 'loto-bloqueo', mod: /energías peligrosas/i,
    title: 'Las energías que se deben aislar', lead: 'Un mismo equipo puede tener varias. Todas se identifican en el procedimiento y todas se llevan a cero.',
    items: [
      { n: 'Eléctrica', u: 'Tableros, motores, condensadores. Puede quedar carga almacenada.', a: svg(`<path d="M135 20 L95 90 h28 l-18 52 l50 -78 h-30 z" fill="${Y}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>`, 'Energía eléctrica') },
      { n: 'Mecánica', u: 'Piezas en movimiento, volantes de inercia y resortes comprimidos.', a: svg(`${gear(95, 80, 30, D)}${gear(158, 80, 22, O, 8)}`, 'Energía mecánica') },
      { n: 'Hidráulica', u: 'Aceite a presión en cilindros, mangueras y acumuladores.', a: svg(`<rect x="40" y="60" width="110" height="40" rx="6" fill="${D}"/><rect x="150" y="72" width="60" height="16" fill="${G}"/><rect x="60" y="66" width="60" height="28" fill="#F59E0B"/>${txt(90, 85, 'ACEITE', 10, N)}<path d="M40 80 h-20" stroke="${N}" stroke-width="6"/>`, 'Energía hidráulica') },
      { n: 'Neumática', u: 'Aire comprimido en tuberías, tanques y actuadores.', a: svg(`<rect x="60" y="40" width="70" height="100" rx="30" fill="${B}"/><path d="M130 90 h70" stroke="${D}" stroke-width="10"/><circle cx="95" cy="30" r="14" fill="#fff" stroke="${N}" stroke-width="3"/><line x1="95" y1="30" x2="103" y2="22" stroke="${R}" stroke-width="3"/>${txt(95, 98, 'AIRE', 12, '#fff')}`, 'Energía neumática') },
      { n: 'Térmica', u: 'Vapor, agua caliente, hornos y superficies calientes.', a: svg(`<path d="M80 120 q-20 -30 0 -60 q20 -30 0 -50" stroke="${R}" stroke-width="7" fill="none"/><path d="M120 120 q-20 -30 0 -60 q20 -30 0 -50" stroke="${O}" stroke-width="7" fill="none"/><path d="M160 120 q-20 -30 0 -60 q20 -30 0 -50" stroke="${R}" stroke-width="7" fill="none"/><rect x="50" y="122" width="140" height="18" rx="4" fill="${D}"/>`, 'Energía térmica') },
      { n: 'Química', u: 'Líneas con productos peligrosos o reacciones que liberan energía.', a: svg(`<path d="M100 26 h40 M108 26 v40 l-36 66 h96 l-36 -66 v-40" fill="${L}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="M82 120 l26 -46 h24 l26 46z" fill="${V}" opacity=".7"/>`, 'Energía química') },
      { n: 'Gravedad', u: 'Piezas elevadas que pueden caer: prensas, compuertas, plataformas.', a: svg(`<rect x="70" y="20" width="100" height="40" rx="6" fill="${D}"/><path d="M120 66 v50" stroke="${O}" stroke-width="6"/><path d="M106 104 l14 18 l14 -18" fill="${O}"/><rect x="40" y="132" width="160" height="10" fill="${N}"/>`, 'Energía por gravedad') }
    ]
  },
  {
    course: 'aislamiento-energias-avanzado', mod: /Doble bloqueo y purga/i,
    title: 'Métodos de aislamiento de tuberías', lead: 'De menor a mayor seguridad: válvula sencilla, doble bloqueo y purga, brida ciega y desconexión física.',
    items: [
      { n: 'Válvula sencilla bloqueada', u: 'Solo para riesgos bajos: una válvula puede dejar pasar producto.', a: svg(`<rect x="10" y="72" width="220" height="18" fill="${G}"/><path d="M100 60 l40 42 v-42 l-40 42z" fill="${D}"/><rect x="116" y="38" width="8" height="24" fill="${N}"/>${txt(120, 130, '1 barrera', 13)}`, 'Válvula sencilla') },
      { n: 'Doble bloqueo y purga', u: 'Dos válvulas cerradas y bloqueadas y la purga del medio abierta: si una deja pasar, sale por la purga.', a: svg(`<rect x="10" y="72" width="220" height="18" fill="${G}"/>${[70, 170].map((x) => `<path d="M${x - 20} 60 l40 42 v-42 l-40 42z" fill="${D}"/><rect x="${x - 4}" y="38" width="8" height="24" fill="${R}"/>`).join('')}<rect x="114" y="90" width="12" height="30" fill="${G}"/><path d="M110 122 h20" stroke="${V}" stroke-width="5"/>${txt(120, 148, 'PURGA ABIERTA', 11, V)}`, 'Doble bloqueo y purga') },
      { n: 'Brida ciega (disco ciego)', u: 'Placa sólida entre dos bridas: corte positivo. Se identifica con una lengüeta visible.', a: svg(`<rect x="10" y="72" width="90" height="18" fill="${G}"/><rect x="140" y="72" width="90" height="18" fill="${G}"/><rect x="96" y="50" width="12" height="62" fill="${D}"/><rect x="132" y="50" width="12" height="62" fill="${D}"/><rect x="112" y="46" width="16" height="70" fill="${R}"/><rect x="114" y="22" width="12" height="26" fill="${R}"/>${txt(120, 140, 'Corte positivo', 12)}`, 'Brida ciega') },
      { n: 'Brida en ocho (spectacle)', u: 'Un lado abierto y otro ciego: se gira para pasar de servicio a aislado y se ve de lejos en qué posición está.', a: svg(`<circle cx="90" cy="80" r="34" fill="none" stroke="${D}" stroke-width="14"/><circle cx="160" cy="80" r="34" fill="${R}"/><rect x="118" y="74" width="16" height="12" fill="${D}"/>${txt(90, 140, 'abierta', 11)}${txt(160, 140, 'ciega', 11, R)}`, 'Brida en ocho') },
      { n: 'Desconexión y tapón', u: 'Se retira un tramo de tubería y se tapan los extremos: el aislamiento más seguro.', a: svg(`<rect x="10" y="72" width="80" height="18" fill="${G}"/><rect x="150" y="72" width="80" height="18" fill="${G}"/><rect x="86" y="66" width="10" height="30" fill="${R}"/><rect x="144" y="66" width="10" height="30" fill="${R}"/><path d="M104 80 h32" stroke="${N}" stroke-width="3" stroke-dasharray="5 5"/>${txt(120, 130, 'tramo retirado', 12)}`, 'Desconexión física') }
    ]
  },
  {
    course: 'observador-fuego', mod: /Clases de fuego/i,
    title: 'Clases de fuego y con qué se apagan', lead: 'Lea siempre la etiqueta del extintor: dice para qué clases sirve.',
    items: [
      { n: 'Clase A · sólidos', u: 'Madera, papel, cartón, telas. Agua o polvo químico ABC.', a: svg(`<rect x="70" y="100" width="100" height="16" rx="6" fill="#92400E" transform="rotate(-10 120 108)"/><rect x="70" y="100" width="100" height="16" rx="6" fill="#B45309" transform="rotate(12 120 108)"/><path d="M95 98 q10 -50 25 -70 q15 30 25 70z" fill="${O}"/><path d="M108 98 q6 -30 12 -40 q8 20 12 40z" fill="${Y}"/><rect x="180" y="20" width="40" height="40" rx="6" fill="${V}"/>${txt(200, 48, 'A', 24, '#fff', 900)}`, 'Fuego clase A') },
      { n: 'Clase B · líquidos y gases', u: 'Gasolina, solventes, aceites, gas. Polvo químico, CO₂ o espuma. Nunca agua a chorro.', a: svg(`<path d="M60 130 h120 l-10 -30 h-100z" fill="${D}"/><path d="M80 100 q10 -50 20 -70 q12 30 20 70z" fill="${O}"/><path d="M120 100 q10 -40 18 -56 q10 26 18 56z" fill="${O}"/><rect x="180" y="20" width="40" height="40" rx="6" fill="${R}"/>${txt(200, 48, 'B', 24, '#fff', 900)}`, 'Fuego clase B') },
      { n: 'Clase C · equipos energizados', u: 'Tableros, motores, cables con corriente. CO₂ o polvo químico; corte la energía si es seguro.', a: svg(`<rect x="60" y="40" width="90" height="100" rx="8" fill="${L}" stroke="${N}" stroke-width="3"/><path d="M110 50 L90 90 h16 l-10 34 l28 -48 h-17z" fill="${Y}" stroke="${N}" stroke-width="2"/><path d="M130 140 q8 -30 14 -40 q8 20 12 40z" fill="${O}"/><rect x="180" y="20" width="40" height="40" rx="6" fill="${B}"/>${txt(200, 48, 'C', 24, '#fff', 900)}`, 'Fuego clase C') },
      { n: 'Clase D · metales', u: 'Magnesio, aluminio en polvo, litio. Solo extintor clase D o arena seca.', a: svg(`${[70, 100, 130, 160].map((x) => `<rect x="${x - 12}" y="110" width="24" height="18" fill="${G}" transform="rotate(${x % 3 * 10} ${x} 119)"/>`).join('')}<path d="M95 110 q10 -40 25 -60 q15 30 25 60z" fill="#fff" stroke="${O}" stroke-width="4"/><rect x="180" y="20" width="40" height="40" rx="6" fill="#CA8A04"/>${txt(200, 48, 'D', 24, '#fff', 900)}`, 'Fuego clase D') },
      { n: 'Clase K · aceites de cocina', u: 'Freidoras industriales. Extintor clase K (acetato de potasio). Nunca agua: el aceite explota.', a: svg(`<rect x="50" y="80" width="130" height="60" rx="8" fill="${D}"/><rect x="58" y="74" width="114" height="12" fill="#F59E0B"/><path d="M90 74 q10 -40 20 -54 q12 26 20 54z" fill="${O}"/><rect x="180" y="20" width="40" height="40" rx="6" fill="${N}"/>${txt(200, 48, 'K', 24, '#fff', 900)}`, 'Fuego clase K') }
    ]
  },
  {
    course: 'observador-fuego', mod: /Rociadores, gabinetes/i,
    title: 'Equipos contra incendio que debe ubicar', lead: 'Antes de empezar, el vigía sabe dónde está cada uno y que funciona.',
    items: [
      { n: 'Extintor portátil', u: 'Manómetro en verde, pasador y precinto puestos, fecha de recarga vigente.', a: svg(`<rect x="95" y="50" width="50" height="96" rx="16" fill="${R}"/><rect x="104" y="32" width="32" height="22" rx="5" fill="${N}"/><circle cx="150" cy="44" r="12" fill="#fff" stroke="${N}" stroke-width="3"/><path d="M144 44 a6 6 0 0 1 12 0" stroke="${V}" stroke-width="4" fill="none"/><path d="M104 40 q-30 10 -30 50" stroke="${N}" stroke-width="5" fill="none"/>`, 'Extintor portátil') },
      { n: 'Gabinete contra incendio', u: 'Manguera, hacha y extintor. Nunca obstruido; se usa solo si está entrenado.', a: svg(`<rect x="60" y="20" width="120" height="124" rx="6" fill="${R}"/><rect x="72" y="32" width="96" height="100" fill="#fff" opacity=".9"/><circle cx="120" cy="78" r="32" fill="none" stroke="${D}" stroke-width="10"/><circle cx="120" cy="78" r="16" fill="none" stroke="${D}" stroke-width="8"/>`, 'Gabinete contra incendio') },
      { n: 'Rociador automático', u: 'Se activa con el calor. No lo cubra ni cuelgue nada de la tubería.', a: svg(`<rect x="30" y="22" width="180" height="14" fill="${D}"/><rect x="112" y="36" width="16" height="26" fill="${G}"/><rect x="114" y="62" width="12" height="18" rx="4" fill="${R}"/><rect x="96" y="80" width="48" height="6" fill="${G}"/>${[80, 100, 120, 140, 160].map((x) => `<path d="M120 90 L${x} 140" stroke="${B}" stroke-width="2" stroke-dasharray="4 5"/>`).join('')}`, 'Rociador automático') },
      { n: 'Detector de humo', u: 'En el techo; si se tapa por el trabajo, se coordina con mantenimiento y se vigila más.', a: svg(`<rect x="30" y="22" width="180" height="10" fill="${L}"/><ellipse cx="120" cy="48" rx="46" ry="16" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="148" cy="48" r="4" fill="${R}"/>${[0, 1, 2].map((i) => `<path d="M${90 + i * 30} 140 q-10 -20 0 -40 q10 -20 0 -36" stroke="${G}" stroke-width="6" fill="none"/>`).join('')}`, 'Detector de humo') },
      { n: 'Pulsador de alarma', u: 'Hale o presione para avisar a toda la planta. Sepa cuál es el más cercano.', a: svg(`<rect x="80" y="30" width="80" height="100" rx="8" fill="${R}"/><rect x="94" y="50" width="52" height="40" rx="4" fill="#fff"/>${txt(120, 76, 'HALE', 13, R, 900)}<rect x="104" y="100" width="32" height="14" rx="3" fill="#fff"/>`, 'Pulsador de alarma') }
    ]
  },
  {
    course: 'sustancias-quimicas', mod: /pictogramas del SGA/i,
    title: 'Los 9 pictogramas del SGA', lead: 'Rombo de borde rojo y símbolo negro. Cada uno advierte un tipo de peligro.',
    items: [
      { n: 'Explosivo (bomba explotando)', u: 'Explosivos y sustancias autorreactivas.', a: svg(diamond(`<circle cx="120" cy="88" r="16" fill="${N}"/><path d="M120 72 v-14 M104 76 l-10 -10 M136 76 l10 -10 M100 92 h-14 M140 92 h14" stroke="${N}" stroke-width="4"/>`), 'Pictograma explosivo') },
      { n: 'Inflamable (llama)', u: 'Gases, líquidos y sólidos inflamables; pirofóricos.', a: svg(diamond(`<path d="M106 104 q-6 -24 14 -46 q2 18 10 22 q6 -8 4 -16 q14 16 8 40z" fill="${N}"/><rect x="100" y="104" width="40" height="6" fill="${N}"/>`), 'Pictograma inflamable') },
      { n: 'Comburente (llama sobre círculo)', u: 'Oxidantes: avivan el fuego de otros materiales.', a: svg(diamond(`<circle cx="120" cy="96" r="14" fill="none" stroke="${N}" stroke-width="5"/><path d="M110 78 q-4 -14 10 -28 q4 14 10 28z" fill="${N}"/>`), 'Pictograma comburente') },
      { n: 'Gas a presión (cilindro)', u: 'Gases comprimidos, licuados o refrigerados.', a: svg(diamond(`<rect x="96" y="70" width="56" height="22" rx="11" fill="${N}" transform="rotate(-20 120 80)"/>`), 'Pictograma gas a presión') },
      { n: 'Corrosivo', u: 'Quema la piel y los ojos y corroe metales.', a: svg(diamond(`<rect x="96" y="60" width="14" height="18" fill="${N}"/><rect x="128" y="60" width="14" height="18" fill="${N}"/><path d="M103 80 v8 M135 80 v8" stroke="${N}" stroke-width="3" stroke-dasharray="3 3"/><rect x="94" y="96" width="20" height="8" fill="${N}"/><rect x="126" y="96" width="22" height="8" fill="${N}"/>`), 'Pictograma corrosivo') },
      { n: 'Toxicidad aguda (calavera)', u: 'Puede matar o intoxicar gravemente en poca cantidad.', a: svg(diamond(`<circle cx="120" cy="74" r="16" fill="${N}"/><rect x="110" y="86" width="20" height="10" fill="${N}"/><circle cx="114" cy="72" r="4" fill="#fff"/><circle cx="126" cy="72" r="4" fill="#fff"/><path d="M100 100 l40 14 M140 100 l-40 14" stroke="${N}" stroke-width="5" stroke-linecap="round"/>`), 'Pictograma toxicidad aguda') },
      { n: 'Signo de exclamación', u: 'Irritante, sensibilizante o nocivo en menor grado.', a: svg(diamond(`<rect x="114" y="56" width="12" height="34" rx="4" fill="${N}"/><circle cx="120" cy="102" r="7" fill="${N}"/>`), 'Pictograma exclamación') },
      { n: 'Peligro para la salud (silueta)', u: 'Cancerígeno, mutágeno, tóxico para la reproducción o para órganos.', a: svg(diamond(`<circle cx="120" cy="62" r="9" fill="${N}"/><path d="M104 108 v-28 q0 -8 16 -8 q16 0 16 8 v28z" fill="${N}"/><path d="M120 80 l-5 8 l5 6 l5 -6z" fill="#fff"/>`), 'Pictograma peligro para la salud') },
      { n: 'Medio ambiente (pez y árbol)', u: 'Tóxico para la vida acuática. No vierta al desagüe.', a: svg(diamond(`<path d="M100 66 v26 M92 74 l8 -12 l8 12z" stroke="${N}" stroke-width="4" fill="${N}"/><path d="M110 100 q14 -12 30 0 q-16 12 -30 0z M140 100 l8 -6 v12z" fill="${N}"/><path d="M96 92 h48" stroke="${N}" stroke-width="2"/>`), 'Pictograma medio ambiente') }
    ]
  },
  {
    course: 'sustancias-quimicas', mod: /Almacenamiento seguro/i,
    title: 'Cómo se almacenan los químicos', lead: 'Separar por peligro, contener derrames y tener la información a la mano.',
    items: [
      { n: 'Bandeja o dique de contención', u: 'Recoge lo que se derrame: al menos el volumen del recipiente más grande.', a: svg(`<rect x="40" y="110" width="160" height="28" fill="#F59E0B" stroke="${N}" stroke-width="3"/>${[70, 120, 170].map((x) => `<rect x="${x - 18}" y="56" width="36" height="56" rx="6" fill="${B}"/>`).join('')}`, 'Bandeja de contención') },
      { n: 'Separar incompatibles', u: 'Ácidos lejos de bases; oxidantes lejos de inflamables. Use la matriz de compatibilidad.', a: svg(`<rect x="30" y="50" width="70" height="80" rx="6" fill="${R}" opacity=".85"/>${txt(65, 96, 'ÁCIDOS', 11, '#fff')}<rect x="140" y="50" width="70" height="80" rx="6" fill="${B}" opacity=".85"/>${txt(175, 96, 'BASES', 11, '#fff')}<path d="M104 90 h32" stroke="${N}" stroke-width="3" stroke-dasharray="6 4"/>${txt(120, 40, 'distancia o barrera', 11)}`, 'Separación de incompatibles') },
      { n: 'Gabinete para inflamables', u: 'Metálico, con cierre y ventilación según el fabricante. Rotulado.', a: svg(`<rect x="70" y="20" width="100" height="124" rx="6" fill="${Y}" stroke="${N}" stroke-width="3"/><line x1="120" y1="20" x2="120" y2="144" stroke="${N}" stroke-width="3"/>${txt(120, 60, 'INFLAMABLE', 10, R, 900)}<path d="M112 100 q-4 -16 8 -28 q2 10 8 14 q4 -6 2 -10 q8 10 4 24z" fill="${R}"/>`, 'Gabinete para inflamables') },
      { n: 'FDS a la mano', u: 'Fichas de seguridad en español, cerca del producto y conocidas por quien lo usa.', a: svg(`<rect x="80" y="20" width="84" height="120" rx="6" fill="#fff" stroke="${N}" stroke-width="3"/>${txt(122, 44, 'FDS', 16, N, 900)}${[60, 74, 88, 102, 116].map((y) => `<line x1="92" y1="${y}" x2="152" y2="${y}" stroke="${G}" stroke-width="4"/>`).join('')}`, 'Ficha de datos de seguridad') }
    ]
  },
  {
    course: 'riesgo-electrico-no-electricistas', mod: /Inspección visual/i,
    title: 'Qué buscar en la inspección visual', lead: 'Si ve algo de esto, no lo use: retírelo y repórtelo.',
    items: [
      { n: 'Clavija en buen estado', u: 'Patas firmes, polo a tierra completo, carcasa sin grietas.', a: svg(`<rect x="70" y="60" width="70" height="50" rx="10" fill="${D}"/><rect x="140" y="68" width="34" height="8" fill="${G}"/><rect x="140" y="92" width="34" height="8" fill="${G}"/><path d="M70 85 h-50" stroke="${N}" stroke-width="10"/>${ok(200, 40)}`, 'Clavija en buen estado') },
      { n: 'Polo a tierra cortado', u: 'Sin la pata de tierra, una falla le pasa la corriente a usted.', a: svg(`<rect x="70" y="56" width="70" height="56" rx="10" fill="${D}"/><rect x="140" y="62" width="34" height="8" fill="${G}"/><rect x="140" y="98" width="34" height="8" fill="${G}"/><rect x="140" y="80" width="10" height="8" fill="${G}"/><path d="M70 85 h-50" stroke="${N}" stroke-width="10"/>${no(200, 40)}`, 'Clavija sin polo a tierra') },
      { n: 'Cable pelado o con cinta', u: 'Aislamiento roto o empates con cinta: se cambia el cable completo.', a: svg(`<path d="M10 90 h80" stroke="${N}" stroke-width="12"/><path d="M90 84 h30 M90 90 h30 M90 96 h30" stroke="#B45309" stroke-width="3"/><path d="M120 90 h40" stroke="${N}" stroke-width="12"/><rect x="160" y="80" width="30" height="20" fill="${Y}"/><path d="M190 90 h40" stroke="${N}" stroke-width="12"/>${no(200, 40)}`, 'Cable deteriorado') },
      { n: 'Toma recalentada', u: 'Manchas negras, olor a quemado o plástico derretido: no conecte nada.', a: svg(`<rect x="80" y="40" width="80" height="90" rx="10" fill="#fff" stroke="${N}" stroke-width="3"/><rect x="104" y="64" width="8" height="20" fill="${N}"/><rect x="128" y="64" width="8" height="20" fill="${N}"/><circle cx="120" cy="100" r="6" fill="${N}"/><ellipse cx="132" cy="70" rx="22" ry="16" fill="#3F3F46" opacity=".6"/>${no(200, 40)}`, 'Toma recalentada') },
      { n: 'Multitoma sobrecargada', u: 'Multitomas en cadena o muchos equipos de alto consumo: riesgo de incendio.', a: svg(`<rect x="40" y="90" width="80" height="24" rx="6" fill="#fff" stroke="${N}" stroke-width="3"/><rect x="130" y="90" width="80" height="24" rx="6" fill="#fff" stroke="${N}" stroke-width="3"/><path d="M60 90 q0 -40 80 -50 M80 90 q10 -30 60 -30 M150 90 q0 -30 30 -40 M170 90 v-30 M100 90 q10 0 30 10" stroke="${N}" stroke-width="5" fill="none"/>${no(200, 40)}`, 'Multitoma sobrecargada') },
      { n: 'Tablero abierto o sin tapa', u: 'Partes energizadas expuestas: avise y no se acerque.', a: svg(`<rect x="60" y="20" width="110" height="124" rx="6" fill="${L}" stroke="${N}" stroke-width="3"/>${[0, 1, 2, 3].map((i) => `<rect x="${76 + i * 22}" y="40" width="14" height="40" fill="${G}"/>`).join('')}<path d="M76 100 q30 -20 70 6" stroke="${R}" stroke-width="4" fill="none"/><path d="M70 120 q40 -10 90 0" stroke="${N}" stroke-width="4" fill="none"/>${no(200, 40)}`, 'Tablero abierto') }
    ]
  },
  {
    course: 'herramientas-electricas', mod: /Pulidoras o amoladoras/i,
    title: 'Partes de seguridad de la pulidora', lead: 'Si le falta alguna, la pulidora no se usa.',
    items: [
      { n: 'Guarda del disco', u: 'Cubre la mitad del disco y desvía chispas y fragmentos. Nunca se retira.', a: svg(`<rect x="40" y="56" width="110" height="36" rx="16" fill="${B}"/><circle cx="170" cy="96" r="34" fill="${G}"/><path d="M136 96 a34 34 0 0 1 68 0z" fill="${O}" transform="rotate(-30 170 96)"/>${txt(170, 150, 'GUARDA', 12, O)}`, 'Guarda de la pulidora') },
      { n: 'Mango lateral', u: 'Siempre puesto y usado con las dos manos para controlar el contragolpe.', a: svg(`<rect x="40" y="56" width="110" height="36" rx="16" fill="${B}"/><circle cx="170" cy="96" r="30" fill="${G}"/><rect x="130" y="20" width="16" height="44" rx="6" fill="${O}"/>${txt(138, 150, 'MANGO', 12, O)}`, 'Mango lateral') },
      { n: 'Disco correcto', u: 'RPM del disco igual o mayor a las de la máquina; sin grietas ni vencido. Corte y desbaste no se cambian.', a: svg(`<circle cx="120" cy="80" r="56" fill="${D}"/><circle cx="120" cy="80" r="12" fill="#fff"/>${txt(120, 50, '13.300 RPM', 11, '#fff')}${txt(120, 120, 'VENCE 2028', 10, Y)}`, 'Disco de la pulidora') },
      { n: 'Interruptor sin traba', u: 'Si lo suelta, se detiene. No amarre el gatillo.', a: svg(`<rect x="30" y="56" width="140" height="40" rx="18" fill="${B}"/><rect x="70" y="92" width="50" height="14" rx="6" fill="${N}"/><path d="M95 120 v-10" stroke="${V}" stroke-width="4"/>${txt(95, 140, 'hombre muerto', 12)}`, 'Interruptor de la pulidora') },
      { n: 'EPP para pulir', u: 'Careta sobre gafas, protección auditiva, guantes y ropa sin partes sueltas.', a: svg(`<path d="M80 40 h80 v60 q-40 30 -80 0z" fill="#BFDBFE" opacity=".8" stroke="${N}" stroke-width="3"/><rect x="92" y="62" width="56" height="16" rx="8" fill="${N}"/><path d="M60 60 q-10 30 10 40 M180 60 q10 30 -10 40" stroke="${O}" stroke-width="10" fill="none"/>`, 'Elementos de protección para pulir') }
    ]
  },
  {
    course: 'mecanica-basica', mod: /Transmisiones de potencia/i,
    title: 'Puntos de atrapamiento más comunes', lead: 'Donde dos piezas se juntan y al menos una se mueve, puede quedar atrapada una mano.',
    items: [
      { n: 'Engranajes', u: 'El punto donde engranan los dientes arrastra dedos y guantes.', a: svg(`${gear(92, 80, 32, D)}${gear(160, 80, 24, G, 8)}${pinch(126, 60)}`, 'Engranajes') },
      { n: 'Correa y polea', u: 'La correa jala hacia la polea: atrapamiento por el lado de entrada.', a: svg(`<circle cx="60" cy="80" r="34" fill="${G}"/><circle cx="185" cy="80" r="22" fill="${G}"/><path d="M60 46 L185 58 M60 114 L185 102" stroke="${N}" stroke-width="8"/>${pinch(165, 50)}`, 'Correa y polea') },
      { n: 'Cadena y piñón', u: 'Como la correa, pero más agresiva: corta y aplasta.', a: svg(`${gear(64, 80, 30, D, 12)}${gear(184, 80, 18, D, 8)}<path d="M64 42 L184 56 M64 118 L184 104" stroke="${N}" stroke-width="6" stroke-dasharray="6 3"/>${pinch(164, 48)}`, 'Cadena y piñón') },
      { n: 'Ejes y acoples que giran', u: 'Enrollan ropa, cabello o guantes aunque se vean lisos.', a: svg(`<rect x="20" y="70" width="200" height="20" rx="10" fill="${G}"/><rect x="104" y="58" width="32" height="44" rx="6" fill="${D}"/><path d="M60 60 a20 20 0 0 1 0 40" stroke="${O}" stroke-width="4" fill="none"/><path d="M170 60 a20 20 0 0 1 0 40" stroke="${O}" stroke-width="4" fill="none"/>`, 'Eje giratorio') },
      { n: 'Rodillos enfrentados', u: 'Dos rodillos que giran hacia adentro halan lo que toquen.', a: svg(`<circle cx="120" cy="50" r="28" fill="${G}"/><circle cx="120" cy="110" r="28" fill="${G}"/><path d="M60 80 h40" stroke="${O}" stroke-width="4"/><path d="M92 74 l10 6 l-10 6" fill="${O}"/>${pinch(150, 80)}`, 'Rodillos') },
      { n: 'Guarda fija', u: 'El control: una guarda que encierra el punto y solo se quita con herramienta, con el equipo bloqueado.', a: svg(`<rect x="40" y="36" width="160" height="90" rx="10" fill="${Y}" opacity=".85" stroke="${N}" stroke-width="3"/>${[60, 80, 100, 120, 140, 160, 180].map((x) => `<line x1="${x}" y1="36" x2="${x}" y2="126" stroke="${N}" stroke-width="2"/>`).join('')}${ok(200, 36)}`, 'Guarda fija') }
    ]
  }
];
