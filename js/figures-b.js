// Ilustraciones por curso (parte B): soldadura, izaje, bodegas, andamios, amoniaco, alimentos,
// primeros auxilios, brigada, trabajo en caliente y comités.
import { N, O, R, Y, G, D, L, V, B, svg, txt, ok, no } from './figures-a.js';

const person = (x, y, c = N, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-30" r="9" fill="${c}"/><path d="M-12 18 v-30 q0 -8 12 -8 q12 0 12 8 v30z" fill="${c}"/></g>`;
const sign = (bg, inner, t) => svg(`<rect x="50" y="24" width="140" height="100" rx="8" fill="${bg}"/>${inner}${txt(120, 148, t, 12)}`, t);

export const FIGURES_B = [
  {
    course: 'trabajo-caliente', mod: /Controles durante el trabajo/i,
    title: 'Controles en el sitio del trabajo en caliente', lead: 'Lo que debe ver en el área antes de encender el equipo.',
    items: [
      { n: 'Combustibles retirados (11 m)', u: 'Todo lo que pueda arder se retira a 11 metros; lo que no se pueda mover se cubre.', a: svg(`<circle cx="120" cy="90" r="60" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="8 6"/><path d="M114 96 l6 -20 l6 20z" fill="${O}"/>${txt(120, 24, '11 m', 16)}<rect x="196" y="110" width="30" height="30" fill="#B45309"/>`, 'Radio de 11 metros') },
      { n: 'Manta ignífuga', u: 'Cubre lo que no se puede mover y tapa aberturas en piso y paredes por donde caen chispas.', a: svg(`<path d="M40 50 q40 -20 80 0 t80 0 v80 q-40 20 -80 0 t-80 0z" fill="#E7E5E4" stroke="${N}" stroke-width="3"/>${[60, 90, 120, 150, 180].map((x) => `<line x1="${x}" y1="44" x2="${x}" y2="134" stroke="${G}" stroke-width="2"/>`).join('')}`, 'Manta ignífuga') },
      { n: 'Extintor a la mano', u: 'Cargado, del tipo correcto y a pocos pasos, con alguien entrenado para usarlo.', a: svg(`<rect x="95" y="50" width="50" height="96" rx="16" fill="${R}"/><rect x="104" y="32" width="32" height="22" rx="5" fill="${N}"/>${ok(190, 40)}`, 'Extintor') },
      { n: 'Vigía de fuego', u: 'Dedicado solo a vigilar, durante el trabajo y al menos 30 a 60 minutos después.', a: svg(`${person(90, 110, O, 1.6)}<path d="M150 70 q10 -30 20 -40 q10 20 12 40z" fill="${O}"/><path d="M100 70 h40" stroke="${N}" stroke-width="2" stroke-dasharray="4 4"/>`, 'Vigía de fuego') },
      { n: 'Medición de gases', u: 'Si puede haber vapores inflamables: medir antes y durante. Por encima del 10 % del LIE, no se trabaja.', a: svg(`<rect x="86" y="24" width="68" height="116" rx="12" fill="${Y}" stroke="${N}" stroke-width="3"/><rect x="96" y="38" width="48" height="36" rx="4" fill="${N}"/>${txt(120, 62, '0 % LIE', 11, '#4ADE80')}<circle cx="120" cy="100" r="10" fill="${N}"/>`, 'Detector de gases') }
    ]
  },
  {
    course: 'seguridad-soldadura-corte', mod: /Radiación del arco/i,
    title: 'Protección del soldador', lead: 'El arco quema la piel y los ojos aunque no se sienta en el momento.',
    items: [
      { n: 'Careta con filtro', u: 'Filtro con el tono adecuado al proceso y la corriente (por lo general 10 a 13 para arco).', a: svg(`<path d="M70 30 h100 v80 q-50 40 -100 0z" fill="${N}"/><rect x="96" y="54" width="48" height="26" rx="4" fill="#15803D"/>${txt(120, 72, '#11', 12, '#fff')}`, 'Careta para soldar') },
      { n: 'Guantes de carnaza', u: 'Largos, secos y sin huecos: también protegen del choque eléctrico.', a: svg(`<path d="M90 140 v-60 q0 -10 8 -10 v-30 q0 -8 7 -8 q7 0 7 8 v28 v-36 q0 -8 7 -8 q7 0 7 8 v36 v-30 q0 -8 7 -8 q7 0 7 8 v54 l12 -14 q8 -6 12 2 l-22 40 v20z" fill="#B45309"/>`, 'Guante de carnaza') },
      { n: 'Peto, mangas y polainas', u: 'Cuero o tela ignífuga. Nada de fibras sintéticas que se derriten sobre la piel.', a: svg(`${person(120, 100, D, 1.8)}<rect x="104" y="84" width="32" height="50" rx="4" fill="#B45309"/><rect x="100" y="132" width="14" height="16" fill="#B45309"/><rect x="126" y="132" width="14" height="16" fill="#B45309"/>`, 'Peto de cuero') },
      { n: 'Cortina o biombo', u: 'Protege a quienes pasan cerca de la luz del arco.', a: svg(`<rect x="40" y="30" width="160" height="110" fill="#DC2626" opacity=".7"/>${[80, 120, 160].map((x) => `<line x1="${x}" y1="30" x2="${x}" y2="140" stroke="${N}" stroke-width="2"/>`).join('')}<rect x="36" y="24" width="168" height="8" fill="${N}"/>`, 'Cortina de soldadura') },
      { n: 'Extracción de humos', u: 'Campana o brazo cerca de la pieza; el humo no debe pasar por la cara.', a: svg(`<path d="M150 20 v40 l-30 30" stroke="${D}" stroke-width="14" fill="none"/><path d="M104 96 l26 -22 l14 14 z" fill="${D}"/><path d="M110 130 q-6 -14 4 -28 q10 -12 6 -22" stroke="${G}" stroke-width="5" fill="none"/><rect x="70" y="132" width="100" height="10" fill="${N}"/>`, 'Extracción localizada') }
    ]
  },
  {
    course: 'aparejador-cargas', mod: /Eslingas: tipos/i,
    title: 'Tipos de eslinga y formas de amarrar', lead: 'La capacidad cambia según el tipo y la forma de amarre: lea siempre la etiqueta.',
    items: [
      { n: 'Eslinga de cadena', u: 'Grado 80 o 100, con placa de identificación. Resiste bordes y calor.', a: svg(`${[0, 1, 2, 3, 4, 5, 6].map((i) => `<ellipse cx="120" cy="${22 + i * 18}" rx="${i % 2 ? 6 : 12}" ry="12" fill="none" stroke="${D}" stroke-width="5"/>`).join('')}`, 'Eslinga de cadena') },
      { n: 'Eslinga de cable de acero', u: 'Con ojales y casquillos; se rechaza con alambres rotos, aplastada o con jaula de pájaro.', a: svg(`<path d="M120 30 v100" stroke="${G}" stroke-width="12"/><path d="M120 30 v100" stroke="${D}" stroke-width="12" stroke-dasharray="3 5"/><ellipse cx="120" cy="22" rx="16" ry="14" fill="none" stroke="${D}" stroke-width="8"/><rect x="112" y="34" width="16" height="16" fill="${N}"/>`, 'Eslinga de cable') },
      { n: 'Eslinga sintética plana', u: 'Color y etiqueta indican la capacidad. Use protectores en filos.', a: svg(`<rect x="104" y="20" width="32" height="120" rx="6" fill="#7C3AED"/><rect x="108" y="70" width="24" height="26" fill="#fff"/>${txt(120, 88, '2 t', 11, N)}`, 'Eslinga sintética plana') },
      { n: 'Amarre vertical', u: 'Un ramal recto: 100 % de la capacidad de la etiqueta.', a: svg(`<path d="M120 20 v80" stroke="#7C3AED" stroke-width="10"/><rect x="90" y="100" width="60" height="44" fill="${D}"/>${txt(190, 90, '100 %', 14, V)}`, 'Amarre vertical') },
      { n: 'Amarre ahorcado', u: 'La eslinga se cierra sobre sí misma: pierde cerca del 20 % o más de capacidad.', a: svg(`<path d="M120 20 v70 q-40 10 -30 40 h60 q10 -30 -30 -40" stroke="#7C3AED" stroke-width="10" fill="none"/><rect x="88" y="106" width="64" height="40" fill="${D}" opacity=".6"/>${txt(196, 90, '≈ 80 %', 14, O)}`, 'Amarre ahorcado') },
      { n: 'Amarre en canasta', u: 'Pasa por debajo de la carga y sube por los dos lados: hasta 200 % si los ramales van verticales.', a: svg(`<path d="M120 20 L80 100 v40 h80 v-40 L120 20" stroke="#7C3AED" stroke-width="10" fill="none"/><rect x="84" y="96" width="72" height="40" fill="${D}" opacity=".6"/>${txt(200, 90, 'hasta 200 %', 12, V)}`, 'Amarre en canasta') }
    ]
  },
  {
    course: 'aparejador-cargas', mod: /Grilletes, cáncamos/i,
    title: 'Accesorios de izaje', lead: 'Todo accesorio debe tener marcada su carga de trabajo (WLL) y estar inspeccionado.',
    items: [
      { n: 'Grillete de lira y de cadena', u: 'Pasador completo y roscado hasta el fondo. Carga en línea con el cuerpo.', a: svg(`<path d="M80 120 v-50 a40 40 0 0 1 80 0 v50" stroke="${D}" stroke-width="14" fill="none"/><rect x="64" y="116" width="112" height="16" rx="8" fill="${O}"/>${txt(120, 70, 'WLL 3,25 t', 11)}`, 'Grillete') },
      { n: 'Cáncamo', u: 'Roscado completo y con el hombro apoyado. Los de ojo fijo no se halan de lado.', a: svg(`<ellipse cx="120" cy="56" rx="34" ry="30" fill="none" stroke="${D}" stroke-width="12"/><rect x="100" y="84" width="40" height="10" fill="${D}"/><rect x="112" y="94" width="16" height="44" fill="${G}"/>${[100, 110, 120, 130].map((y) => `<line x1="112" y1="${y}" x2="128" y2="${y + 4}" stroke="${N}" stroke-width="2"/>`).join('')}`, 'Cáncamo') },
      { n: 'Gancho con pestillo', u: 'Pestillo que cierra, sin abertura deformada (más de 5 %) ni desgaste en la base.', a: svg(`<path d="M120 20 v40 q0 10 -10 16 q-40 20 -20 60 q20 20 46 0 l6 -16" stroke="${D}" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M110 66 l40 50" stroke="${O}" stroke-width="5"/>`, 'Gancho con pestillo') },
      { n: 'Ángulo de la eslinga', u: 'A menos ángulo con la horizontal, más tensión en cada ramal. Nunca por debajo de 30°.', a: svg(`<path d="M120 20 L50 120 M120 20 L190 120" stroke="#7C3AED" stroke-width="8"/><rect x="40" y="118" width="160" height="24" fill="${D}"/><path d="M78 120 a28 28 0 0 1 10 -22" stroke="${O}" stroke-width="3" fill="none"/>${txt(96, 112, '60°', 12, O)}`, 'Ángulo de eslinga') }
    ]
  },
  {
    course: 'almacenamiento-apilamiento-cargas', mod: /Estanterías: partes/i,
    title: 'Partes de una estantería selectiva', lead: 'Si conoce las partes, sabe qué revisar y qué reportar.',
    items: [
      { n: 'Bastidor (pata y diagonales)', u: 'La estructura vertical. Una pata golpeada o doblada reduce mucho la capacidad.', a: svg(`<rect x="70" y="16" width="12" height="130" fill="${B}"/><rect x="158" y="16" width="12" height="130" fill="${B}"/>${[30, 70, 110].map((y) => `<path d="M82 ${y} L158 ${y + 34}" stroke="${B}" stroke-width="4"/>`).join('')}`, 'Bastidor') },
      { n: 'Viga y su placa de carga', u: 'La carga máxima por nivel va en un letrero visible. No se supera.', a: svg(`<rect x="30" y="60" width="180" height="20" fill="${O}"/><rect x="24" y="40" width="10" height="100" fill="${B}"/><rect x="206" y="40" width="10" height="100" fill="${B}"/><rect x="90" y="96" width="60" height="30" rx="4" fill="#fff" stroke="${N}" stroke-width="2"/>${txt(120, 116, '1.000 kg', 11)}`, 'Viga de estantería') },
      { n: 'Pasador de seguridad', u: 'Evita que la viga se zafe si la golpean desde abajo. Si falta, se reporta.', a: svg(`<rect x="60" y="30" width="28" height="110" fill="${B}"/><rect x="88" y="62" width="120" height="26" fill="${O}"/><path d="M74 70 h28" stroke="${R}" stroke-width="5"/><circle cx="104" cy="70" r="5" fill="${R}"/>${ok(200, 34)}`, 'Pasador de seguridad') },
      { n: 'Protector de pata', u: 'Recibe el golpe del montacargas antes que la estructura.', a: svg(`<rect x="110" y="16" width="20" height="130" fill="${B}"/><path d="M96 146 v-50 h48 v50" fill="${Y}" stroke="${N}" stroke-width="3"/>${[104, 116, 128].map((y) => `<path d="M96 ${y} l48 -12" stroke="${N}" stroke-width="5"/>`).join('')}`, 'Protector de pata') },
      { n: 'Estiba en buen estado', u: 'Sin tablas rotas ni clavos salidos, apoyada en las dos vigas.', a: svg(`<rect x="40" y="90" width="160" height="10" fill="#B45309"/><rect x="40" y="118" width="160" height="10" fill="#B45309"/>${[44, 112, 180].map((x) => `<rect x="${x}" y="100" width="16" height="18" fill="#92400E"/>`).join('')}<rect x="60" y="40" width="120" height="50" fill="#D6B98C"/>${ok(206, 34)}`, 'Estiba') }
    ]
  },
  {
    course: 'andamiero', mod: /Tipos de andamios y sus componentes/i,
    title: 'Componentes de un andamio tubular', lead: 'Si falta uno, el andamio no se entrega para uso (tarjeta roja).',
    items: [
      { n: 'Andamio completo', u: 'Base nivelada, marcos arriostrados, plataforma completa con baranda y rodapié, acceso seguro.', a: svg(`<rect x="66" y="18" width="8" height="120" fill="${B}"/><rect x="166" y="18" width="8" height="120" fill="${B}"/><path d="M74 88 L166 30 M74 30 L166 88" stroke="${G}" stroke-width="4"/><rect x="66" y="88" width="108" height="8" fill="#B45309"/><rect x="66" y="58" width="108" height="5" fill="${Y}"/><rect x="66" y="80" width="108" height="8" fill="${Y}" opacity=".6"/><rect x="56" y="138" width="28" height="8" fill="${N}"/><rect x="156" y="138" width="28" height="8" fill="${N}"/>`, 'Andamio completo') },
      { n: 'Placa base y tornillo nivelador', u: 'Sobre durmiente de madera en piso blando. Nunca sobre ladrillos ni canecas.', a: svg(`<rect x="112" y="20" width="16" height="70" fill="${B}"/><rect x="116" y="90" width="8" height="30" fill="${G}"/>${[94, 102, 110].map((y) => `<line x1="116" y1="${y}" x2="124" y2="${y + 4}" stroke="${N}" stroke-width="2"/>`).join('')}<rect x="90" y="120" width="60" height="8" fill="${N}"/><rect x="60" y="128" width="120" height="16" fill="#B45309"/>`, 'Placa base') },
      { n: 'Crucetas (diagonales)', u: 'Dan rigidez al cuerpo del andamio. Puestas en todos los cuerpos.', a: svg(`<rect x="60" y="20" width="10" height="120" fill="${B}"/><rect x="170" y="20" width="10" height="120" fill="${B}"/><path d="M70 30 L170 130 M70 130 L170 30" stroke="${O}" stroke-width="6"/>`, 'Crucetas') },
      { n: 'Plataforma completa', u: 'Ancho total, sin huecos, con seguros contra levantamiento.', a: svg(`<rect x="30" y="70" width="180" height="22" fill="#B45309"/>${[60, 90, 120, 150, 180].map((x) => `<line x1="${x}" y1="70" x2="${x}" y2="92" stroke="#78350F" stroke-width="2"/>`).join('')}<rect x="20" y="64" width="10" height="34" fill="${B}"/><rect x="210" y="64" width="10" height="34" fill="${B}"/>`, 'Plataforma') },
      { n: 'Baranda, intermedia y rodapié', u: 'Baranda superior cerca de 1 m, intermedia a media altura y rodapié para que no caigan objetos.', a: svg(`<rect x="30" y="110" width="180" height="16" fill="#B45309"/><rect x="30" y="36" width="180" height="6" fill="${Y}"/><rect x="30" y="72" width="180" height="6" fill="${Y}"/><rect x="30" y="96" width="180" height="14" fill="${O}"/><rect x="24" y="30" width="8" height="100" fill="${B}"/><rect x="208" y="30" width="8" height="100" fill="${B}"/>`, 'Barandas y rodapié') },
      { n: 'Ruedas con freno', u: 'Andamio móvil: frenos puestos al trabajar y nunca moverlo con personas arriba.', a: svg(`<rect x="70" y="20" width="10" height="100" fill="${B}"/><rect x="160" y="20" width="10" height="100" fill="${B}"/><circle cx="75" cy="132" r="14" fill="${N}"/><circle cx="165" cy="132" r="14" fill="${N}"/><rect x="152" y="112" width="12" height="8" fill="${R}"/><rect x="62" y="112" width="12" height="8" fill="${R}"/>`, 'Ruedas con freno') },
      { n: 'Tarjeta de estado', u: 'Verde: apto. Amarilla: uso con restricciones. Roja: no usar.', a: svg(`${[[60, V, 'APTO'], [120, '#CA8A04', 'CUIDADO'], [180, R, 'NO USAR']].map(([x, c, t]) => `<rect x="${x - 26}" y="34" width="52" height="86" rx="6" fill="${c}"/><circle cx="${x}" cy="46" r="5" fill="#fff"/>${txt(x, 86, t, 9, '#fff', 900)}`).join('')}`, 'Tarjetas de estado del andamio') }
    ]
  },
  {
    course: 'manejo-amoniaco', mod: /Detección, ventilación y elementos/i,
    title: 'Equipos de detección y protección para amoníaco', lead: 'El EPP depende de la concentración: por encima de lo que aguanta el filtro, solo equipo autónomo.',
    items: [
      { n: 'Detector fijo con alarma', u: 'En sala de máquinas: activa alarma y ventilación a niveles definidos.', a: svg(`<rect x="80" y="30" width="80" height="80" rx="10" fill="#fff" stroke="${N}" stroke-width="3"/>${txt(120, 64, 'NH₃', 18)}${txt(120, 90, '25 ppm', 12, O)}<circle cx="150" cy="40" r="6" fill="${R}"/>`, 'Detector de amoníaco') },
      { n: 'Máscara de cara completa', u: 'Con filtro para amoníaco (verde, tipo K). Solo para escape o concentraciones bajas.', a: svg(`<ellipse cx="120" cy="76" rx="46" ry="56" fill="${D}"/><ellipse cx="120" cy="66" rx="34" ry="30" fill="#BFDBFE"/><circle cx="90" cy="118" r="16" fill="${V}"/><circle cx="150" cy="118" r="16" fill="${V}"/>${txt(90, 123, 'K', 13, '#fff')}${txt(150, 123, 'K', 13, '#fff')}`, 'Máscara con filtros K') },
      { n: 'Equipo autónomo (ERA)', u: 'Aire propio desde un cilindro. Obligatorio en fugas con concentración alta o desconocida.', a: svg(`${person(110, 110, D, 1.8)}<rect x="136" y="56" width="26" height="70" rx="12" fill="${Y}" stroke="${N}" stroke-width="2"/><path d="M136 70 q-14 0 -26 -10" stroke="${N}" stroke-width="4" fill="none"/>`, 'Equipo de respiración autónoma') },
      { n: 'Ducha y lavaojos', u: 'Cerca de la sala de máquinas, probados cada semana. Lavar mínimo 15 minutos.', a: svg(`<rect x="114" y="30" width="12" height="110" fill="${V}"/><path d="M126 34 h40 v10" stroke="${V}" stroke-width="10" fill="none"/><circle cx="166" cy="52" r="14" fill="${V}"/>${[156, 166, 176].map((x) => `<path d="M${x} 68 v40" stroke="${B}" stroke-width="3" stroke-dasharray="5 5"/>`).join('')}<rect x="60" y="80" width="40" height="10" fill="${V}"/>`, 'Ducha y lavaojos') },
      { n: 'Manga de viento', u: 'Muestra hacia dónde va la nube: evacúe en contra o de lado al viento.', a: svg(`<rect x="50" y="20" width="8" height="130" fill="${N}"/><path d="M58 30 L200 44 L200 70 L58 64z" fill="${O}"/><path d="M106 34 v32 M154 40 v28" stroke="#fff" stroke-width="10"/>`, 'Manga de viento') }
    ]
  },
  {
    course: 'manipulacion-alimentos', mod: /lavado de manos/i,
    title: 'Lavado de manos paso a paso', lead: 'Entre 40 y 60 segundos. Al ingresar, después del baño, de tocar basura o alimentos crudos y cada vez que cambie de tarea.',
    items: [
      { n: '1. Mojar y aplicar jabón', u: 'Agua potable y jabón suficiente para cubrir las manos.', a: svg(`<path d="M120 20 v24" stroke="${D}" stroke-width="12"/><path d="M112 48 v30 M120 48 v34 M128 48 v30" stroke="${B}" stroke-width="3" stroke-dasharray="4 4"/><ellipse cx="120" cy="116" rx="50" ry="22" fill="#FCD9B8" stroke="${N}" stroke-width="2"/>${[100, 120, 140].map((x) => `<circle cx="${x}" cy="108" r="6" fill="#fff" stroke="${G}"/>`).join('')}`, 'Mojar y enjabonar') },
      { n: '2. Palma con palma y dorsos', u: 'Frote las palmas y luego el dorso de cada mano entrelazando los dedos.', a: svg(`<ellipse cx="100" cy="84" rx="30" ry="50" fill="#FCD9B8" stroke="${N}" stroke-width="2" transform="rotate(-15 100 84)"/><ellipse cx="140" cy="84" rx="30" ry="50" fill="#F5C49C" stroke="${N}" stroke-width="2" transform="rotate(15 140 84)"/><path d="M90 40 q30 -16 60 0" stroke="${O}" stroke-width="4" fill="none" marker-end=""/>`, 'Palma con palma') },
      { n: '3. Entre dedos y pulgares', u: 'Dedos entrelazados y cada pulgar rodeado con la otra mano.', a: svg(`${[90, 105, 120, 135, 150].map((x, i) => `<rect x="${x - 5}" y="${40 + (i % 2) * 8}" width="10" height="70" rx="5" fill="${i % 2 ? '#F5C49C' : '#FCD9B8'}" stroke="${N}" stroke-width="1.5"/>`).join('')}<ellipse cx="120" cy="120" rx="44" ry="18" fill="#FCD9B8" stroke="${N}" stroke-width="2"/>`, 'Entre los dedos') },
      { n: '4. Uñas y muñecas', u: 'Yemas contra la palma contraria y frote las muñecas. Uñas cortas y sin esmalte.', a: svg(`<ellipse cx="120" cy="96" rx="54" ry="34" fill="#FCD9B8" stroke="${N}" stroke-width="2"/>${[100, 112, 124, 136].map((x) => `<circle cx="${x}" cy="90" r="6" fill="#F5C49C" stroke="${N}"/>`).join('')}<path d="M100 60 q20 -20 40 0" stroke="${O}" stroke-width="4" fill="none"/>`, 'Uñas y muñecas') },
      { n: '5. Enjuagar y secar', u: 'Agua corriente; secar con toalla desechable y cerrar la llave con la misma toalla.', a: svg(`<rect x="70" y="30" width="100" height="70" rx="6" fill="#fff" stroke="${N}" stroke-width="3"/>${[50, 62, 74].map((y) => `<line x1="84" y1="${y}" x2="156" y2="${y}" stroke="${G}" stroke-width="3"/>`).join('')}<ellipse cx="120" cy="124" rx="44" ry="18" fill="#FCD9B8" stroke="${N}" stroke-width="2"/>`, 'Secar con toalla desechable') }
    ]
  },
  {
    course: 'manipulacion-alimentos', mod: /zona de peligro/i,
    title: 'La zona de peligro de temperatura', lead: 'Entre 5 °C y 60 °C las bacterias se multiplican rápido. Mantenga lo frío frío y lo caliente caliente.',
    items: [
      { n: 'Termómetro de temperaturas clave', u: 'Congelado −18 °C o menos · refrigerado 4 °C o menos · zona de peligro 5–60 °C · caliente más de 60 °C · cocción completa 74 °C en el centro.', a: svg(`<rect x="108" y="12" width="24" height="120" rx="12" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="120" cy="138" r="16" fill="${R}"/><rect x="112" y="40" width="16" height="90" fill="${R}"/>
        <rect x="140" y="20" width="90" height="22" rx="4" fill="${R}"/>${txt(185, 35, 'Más de 60 °C', 10, '#fff')}
        <rect x="140" y="48" width="90" height="44" rx="4" fill="#F59E0B"/>${txt(185, 74, 'PELIGRO 5–60', 10, N)}
        <rect x="140" y="98" width="90" height="22" rx="4" fill="${B}"/>${txt(185, 113, '4 °C o menos', 10, '#fff')}
        <rect x="10" y="120" width="90" height="22" rx="4" fill="#1E3A8A"/>${txt(55, 135, '−18 °C', 10, '#fff')}
        <rect x="10" y="20" width="90" height="22" rx="4" fill="#7F1D1D"/>${txt(55, 35, 'Cocción 74 °C', 10, '#fff')}`, 'Zona de peligro de temperatura') },
      { n: 'Termómetro de punzón', u: 'Se mide en el centro del producto y se limpia y desinfecta entre usos.', a: svg(`<rect x="40" y="60" width="60" height="40" rx="10" fill="${B}"/>${txt(70, 86, '75 °C', 12, '#fff')}<path d="M100 80 L210 120" stroke="${G}" stroke-width="6" stroke-linecap="round"/>`, 'Termómetro de punzón') },
      { n: 'Nevera ordenada', u: 'Arriba lo listo para comer, abajo lo crudo. Todo tapado y rotulado.', a: svg(`<rect x="70" y="14" width="100" height="134" rx="8" fill="#fff" stroke="${N}" stroke-width="3"/>${[50, 86, 120].map((y) => `<line x1="76" y1="${y}" x2="164" y2="${y}" stroke="${G}" stroke-width="3"/>`).join('')}<rect x="84" y="28" width="30" height="20" fill="${V}"/>${txt(152, 44, 'listo', 9)}<rect x="84" y="100" width="30" height="18" fill="${R}"/>${txt(150, 114, 'crudo', 9, R)}`, 'Nevera ordenada') }
    ]
  },
  {
    course: 'primeros-auxilios-svb', mod: /posición lateral de seguridad/i,
    title: 'Posición lateral de seguridad', lead: 'Para quien respira pero no responde y no tiene sospecha de trauma en columna.',
    items: [
      { n: '1. Brazo cercano en L', u: 'Boca arriba, el brazo más cercano a usted doblado hacia arriba.', a: svg(`<rect x="40" y="86" width="150" height="26" rx="13" fill="${B}"/><circle cx="28" cy="98" r="14" fill="#FCD9B8"/><path d="M80 86 v-40 h30" stroke="#FCD9B8" stroke-width="10" fill="none" stroke-linecap="round"/>`, 'Brazo en L') },
      { n: '2. Mano bajo la mejilla', u: 'El otro brazo cruza el pecho y el dorso de la mano queda contra la mejilla.', a: svg(`<rect x="40" y="86" width="150" height="26" rx="13" fill="${B}"/><circle cx="28" cy="98" r="14" fill="#FCD9B8"/><path d="M90 112 q-30 10 -52 -8" stroke="#FCD9B8" stroke-width="10" fill="none" stroke-linecap="round"/>`, 'Mano en la mejilla') },
      { n: '3. Doblar la rodilla y girar', u: 'Doble la rodilla lejana y hale desde ella hacia usted para girarlo de lado.', a: svg(`<rect x="40" y="86" width="110" height="26" rx="13" fill="${B}"/><circle cx="28" cy="98" r="14" fill="#FCD9B8"/><path d="M150 96 l26 -34 l26 38" stroke="${N}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M176 40 a20 20 0 0 0 -30 10" stroke="${O}" stroke-width="4" fill="none"/>`, 'Girar de lado') },
      { n: '4. Cabeza atrás y vigilar', u: 'Incline la cabeza para abrir la vía aérea y revise la respiración mientras llega la ayuda.', a: svg(`<path d="M40 110 q60 -40 130 -10" stroke="${B}" stroke-width="26" fill="none" stroke-linecap="round"/><circle cx="34" cy="100" r="14" fill="#FCD9B8"/><path d="M150 112 l20 -26 l24 30" stroke="${N}" stroke-width="12" fill="none" stroke-linecap="round"/>${ok(200, 40)}`, 'Posición lateral final') }
    ]
  },
  {
    course: 'primeros-auxilios-svb', mod: /Obstrucción de la vía aérea/i,
    title: 'Atragantamiento y hemorragias', lead: 'Dos emergencias en las que cada minuto cuenta.',
    items: [
      { n: 'Señal universal de asfixia', u: 'Manos al cuello y no puede hablar ni toser: actúe ya.', a: svg(`${person(120, 120, B, 2)}<path d="M104 72 q16 10 32 0" stroke="#FCD9B8" stroke-width="10" fill="none" stroke-linecap="round"/>`, 'Señal de asfixia') },
      { n: 'Compresiones abdominales (Heimlich)', u: 'Detrás de la persona, puño sobre el ombligo y debajo de las costillas, empujes hacia adentro y arriba.', a: svg(`${person(110, 122, B, 2)}${person(140, 124, D, 2)}<circle cx="110" cy="100" r="9" fill="${O}"/><path d="M110 120 l0 -16 l8 8" stroke="${O}" stroke-width="4" fill="none"/>`, 'Maniobra de Heimlich') },
      { n: 'Presión directa', u: 'Guantes, gasa y presión firme y constante sobre la herida. No retire la gasa empapada: ponga otra encima.', a: svg(`<rect x="30" y="90" width="180" height="30" rx="15" fill="#FCD9B8"/><rect x="96" y="80" width="48" height="30" fill="#fff" stroke="${G}"/><path d="M120 40 v34" stroke="${O}" stroke-width="5"/><path d="M110 64 l10 12 l10 -12" fill="${O}"/><ellipse cx="120" cy="96" rx="10" ry="4" fill="${R}"/>`, 'Presión directa') },
      { n: 'Torniquete', u: 'Si la presión no controla un sangrado de brazo o pierna: 5–7 cm arriba de la herida, apretar hasta que pare y anotar la hora.', a: svg(`<rect x="20" y="80" width="200" height="34" rx="17" fill="#FCD9B8"/><rect x="80" y="76" width="30" height="42" fill="${N}"/><rect x="88" y="56" width="14" height="30" rx="4" fill="${O}"/><ellipse cx="170" cy="96" rx="12" ry="5" fill="${R}"/>${txt(95, 146, 'HORA 10:42', 11, R)}`, 'Torniquete') }
    ]
  },
  {
    course: 'primeros-auxilios-svb', mod: /botiquín laboral/i,
    title: 'Qué lleva el botiquín', lead: 'Revíselo cada mes: lo que se usa se repone y lo vencido se cambia.',
    items: [
      { n: 'Guantes y tapabocas', u: 'Bioseguridad primero: guantes de nitrilo y protección para RCP.', a: svg(`<path d="M80 140 v-60 v-30 q0 -8 7 -8 q7 0 7 8 v26 v-34 q0 -8 7 -8 q7 0 7 8 v34 v-28 q0 -8 7 -8 q7 0 7 8 v50 l10 -12 q8 -6 12 2 l-20 38 v14z" fill="${B}"/>`, 'Guantes') },
      { n: 'Gasas, apósitos y vendas', u: 'Gasas estériles, vendas elásticas y de gasa, esparadrapo.', a: svg(`<rect x="50" y="50" width="70" height="70" rx="4" fill="#fff" stroke="${G}" stroke-width="3"/><circle cx="170" cy="86" r="34" fill="#fff" stroke="${G}" stroke-width="3"/><circle cx="170" cy="86" r="12" fill="${L}"/>`, 'Gasas y vendas') },
      { n: 'Inmovilizadores', u: 'Férulas o inmovilizadores para extremidades y collar cervical si la empresa lo define.', a: svg(`<rect x="40" y="70" width="160" height="30" rx="6" fill="${O}"/>${[70, 100, 130, 160].map((x) => `<rect x="${x}" y="64" width="8" height="42" fill="${N}"/>`).join('')}`, 'Férula') },
      { n: 'Solución salina y tijeras', u: 'Para lavar heridas y ojos. Tijeras de punta roma para cortar ropa.', a: svg(`<rect x="60" y="30" width="44" height="100" rx="10" fill="#fff" stroke="${B}" stroke-width="3"/>${txt(82, 86, 'SSN', 10, B)}<circle cx="150" cy="110" r="14" fill="none" stroke="${D}" stroke-width="5"/><circle cx="180" cy="110" r="14" fill="none" stroke="${D}" stroke-width="5"/><path d="M156 98 L196 40 M174 98 L150 40" stroke="${G}" stroke-width="6"/>`, 'Solución salina y tijeras') },
      { n: 'Lo que NO va', u: 'Medicamentos para administrar a otros, alcohol para heridas abiertas o productos vencidos.', a: svg(`<rect x="70" y="40" width="100" height="80" rx="10" fill="#fff" stroke="${N}" stroke-width="3"/><rect x="100" y="60" width="40" height="16" rx="8" fill="${O}"/><rect x="100" y="84" width="40" height="16" rx="8" fill="${B}"/>${no(180, 40)}`, 'Lo que no va en el botiquín') }
    ]
  },
  {
    course: 'brigada-emergencias', mod: /Evacuación segura/i,
    title: 'Señales de evacuación y emergencia', lead: 'Las de evacuación son verdes; las de equipos contra incendio, rojas.',
    items: [
      { n: 'Salida de emergencia', u: 'Indica la puerta de salida. Debe verse con la luz apagada (fotoluminiscente).', a: sign(V, `<rect x="140" y="40" width="34" height="68" fill="#fff"/>${person(110, 92, '#fff', 1.3)}<path d="M126 70 h14" stroke="#fff" stroke-width="5"/>`, 'SALIDA') },
      { n: 'Ruta de evacuación', u: 'Flecha que indica el camino hacia la salida más cercana.', a: sign(V, `<path d="M70 74 h70 v-20 l36 20 l-36 20 v-20" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`, 'RUTA DE EVACUACIÓN') },
      { n: 'Punto de encuentro', u: 'Lugar seguro donde se reúnen todos para el conteo. Nadie se va sin reportarse.', a: sign(V, `${[[95, 60], [145, 60], [95, 100], [145, 100]].map(([x, y]) => `<path d="M${x} ${y} l12 -8 M${x} ${y} l12 8" stroke="#fff" stroke-width="5" transform="rotate(${x > 120 ? 180 : 0} ${x} ${y})"/>`).join('')}<circle cx="120" cy="80" r="10" fill="#fff"/>`, 'PUNTO DE ENCUENTRO') },
      { n: 'Extintor', u: 'Señal roja sobre cada extintor, visible desde lejos.', a: sign(R, `<rect x="104" y="46" width="32" height="64" rx="10" fill="#fff"/><rect x="110" y="36" width="20" height="12" fill="#fff"/><path d="M110 42 q-20 6 -18 30" stroke="#fff" stroke-width="4" fill="none"/>`, 'EXTINTOR') },
      { n: 'Alarma', u: 'Pulsador o campana para dar aviso. Se activa ante una emergencia real o en el simulacro.', a: sign(R, `<path d="M96 100 v-30 a24 24 0 0 1 48 0 v30 h8 v8 h-64 v-8z" fill="#fff"/><circle cx="120" cy="112" r="6" fill="#fff"/>`, 'ALARMA') },
      { n: 'No usar el ascensor', u: 'En incendio o sismo se evacúa por escaleras.', a: sign('#fff', `<rect x="96" y="36" width="48" height="76" fill="none" stroke="${N}" stroke-width="5"/><path d="M120 46 l-10 12 h20z M120 102 l-10 -12 h20z" fill="${N}"/><circle cx="120" cy="74" r="44" fill="none" stroke="${R}" stroke-width="8"/><path d="M89 43 L151 105" stroke="${R}" stroke-width="8"/>`, 'NO USAR EN EMERGENCIA') }
    ]
  },
  {
    course: 'copasst', mod: /Quién debe tenerlo y cuántos integrantes/i,
    title: 'Cuántos integrantes tiene el COPASST', lead: 'Mitad por el empleador y mitad elegidos por los trabajadores, cada uno con su suplente (Res. 2013 de 1986).',
    items: [
      { n: 'Menos de 10 trabajadores', u: 'Un Vigía de SST: un principal y su suplente.', a: svg(`${person(120, 110, O, 1.8)}${txt(120, 150, '1 vigía', 13)}`, 'Vigía SST') },
      { n: '10 a 49 trabajadores', u: '1 representante del empleador y 1 de los trabajadores, con suplentes.', a: svg(`${person(90, 110, N, 1.6)}${person(150, 110, O, 1.6)}${txt(120, 150, '1 + 1', 14)}`, 'COPASST de 10 a 49') },
      { n: '50 a 499 trabajadores', u: '2 y 2, con suplentes.', a: svg(`${[60, 100].map((x) => person(x, 110, N, 1.4)).join('')}${[140, 180].map((x) => person(x, 110, O, 1.4)).join('')}${txt(120, 150, '2 + 2', 14)}`, 'COPASST de 50 a 499') },
      { n: '500 a 999 · 1.000 o más', u: '3 y 3 · 4 y 4, con suplentes.', a: svg(`${[40, 70, 100].map((x) => person(x, 110, N, 1.1)).join('')}${[140, 170, 200].map((x) => person(x, 110, O, 1.1)).join('')}${txt(120, 150, '3 + 3  ·  4 + 4', 13)}`, 'COPASST de 500 o más') }
    ]
  },
  {
    course: 'comite-convivencia-laboral', mod: /Trámite de una queja paso a paso/i,
    title: 'Ruta de una queja ante el comité', lead: 'Escuchar a cada parte por separado, buscar acuerdos y hacer seguimiento, con confidencialidad en todo momento.',
    items: [
      { n: '1. Recibir la queja', u: 'Por escrito o verbal, se radica y se garantiza confidencialidad.', a: svg(`<rect x="70" y="30" width="100" height="100" rx="6" fill="#fff" stroke="${N}" stroke-width="3"/>${[56, 72, 88].map((y) => `<line x1="84" y1="${y}" x2="156" y2="${y}" stroke="${G}" stroke-width="4"/>`).join('')}<rect x="120" y="100" width="40" height="20" rx="4" fill="${O}"/>`, 'Recibir la queja') },
      { n: '2. Escuchar a las partes', u: 'Por separado, sin juzgar ni revictimizar.', a: svg(`${person(80, 110, O, 1.6)}${person(160, 110, B, 1.6)}<path d="M100 60 q20 -20 40 0" stroke="${G}" stroke-width="3" fill="none" stroke-dasharray="4 4"/>`, 'Escuchar a las partes') },
      { n: '3. Espacio de diálogo', u: 'Si las partes aceptan, se buscan compromisos concretos.', a: svg(`<ellipse cx="120" cy="100" rx="70" ry="22" fill="${L}"/>${person(80, 92, O, 1.3)}${person(160, 92, B, 1.3)}${person(120, 82, D, 1.3)}`, 'Reunión de diálogo') },
      { n: '4. Plan de mejora y seguimiento', u: 'Compromisos con fechas; el comité verifica que se cumplan.', a: svg(`<rect x="70" y="26" width="100" height="110" rx="6" fill="#fff" stroke="${N}" stroke-width="3"/>${[50, 76, 102].map((y) => `${ok(90, y)}<line x1="110" y1="${y}" x2="156" y2="${y}" stroke="${G}" stroke-width="4"/>`).join('')}`, 'Seguimiento de compromisos') },
      { n: '5. Si no hay acuerdo', u: 'Se informa a la alta dirección y se cierra el caso; el trabajador puede acudir a la inspección del trabajo.', a: svg(`<path d="M120 20 v40 M120 60 L70 110 M120 60 L170 110" stroke="${N}" stroke-width="5"/><rect x="40" y="110" width="60" height="34" rx="6" fill="${D}"/>${txt(70, 132, 'Gerencia', 10, '#fff')}<rect x="140" y="110" width="60" height="34" rx="6" fill="${O}"/>${txt(170, 132, 'Inspección', 10, N)}`, 'Si no hay acuerdo') }
    ]
  }
];
