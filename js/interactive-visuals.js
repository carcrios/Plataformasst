// Motor de imágenes y diagramas SVG interactivos para Academia SST Colombia.
// 100 % offline (sin dependencias externas), accesible por teclado y responsivo.
import { esc } from './dom.js';

// Paleta por categoría / tema
const THEMES = {
  fire: { bg: '#fff7ed', accent: '#ea580c', dark: '#7c2d12', soft: '#ffedd5' },
  elec: { bg: '#eff6ff', accent: '#2563eb', dark: '#1e3a8a', soft: '#dbeafe' },
  chem: { bg: '#f0fdf4', accent: '#16a34a', dark: '#14532d', soft: '#dcfce7' },
  mech: { bg: '#f8fafc', accent: '#0f766e', dark: '#134e4a', soft: '#ccfbf1' },
  load: { bg: '#fefce8', accent: '#ca8a04', dark: '#713f12', soft: '#fef9c3' },
  mgmt: { bg: '#f5f3ff', accent: '#7c3aed', dark: '#4c1d95', soft: '#ede9fe' }
};

// La versión para operarios usa la misma escena de su curso completo
const SCENE_ALIAS = { 'loto-operarios': 'loto-bloqueo' };

// Escenas SVG interactivas personalizadas para los cursos
export const COURSE_SCENES = {
  'loto-bloqueo': {
    theme: 'elec',
    title: 'Estación de Bloqueo y Etiquetado (LOTO)',
    subtitle: 'Haz clic en cada punto numerado para ver la barrera de control que evita el arranque inesperado.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
      <!-- Tablero principal -->
      <rect x="65" y="55" width="150" height="190" rx="8" fill="#334155" stroke="#0f172a" stroke-width="3"/>
      <rect x="85" y="75" width="110" height="65" rx="4" fill="#1e293b"/>
      <line x1="115" y1="108" x2="165" y2="108" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
      <text x="140" y="95" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">OFF / AISLADO</text>
      <!-- Pinza y candado -->
      <circle cx="140" cy="170" r="14" fill="none" stroke="#f59e0b" stroke-width="5"/>
      <rect x="122" y="182" width="36" height="32" rx="5" fill="#dc2626"/>
      <circle cx="140" cy="198" r="4" fill="#fef2f2"/>
      <!-- Etiqueta -->
      <rect x="175" y="165" width="52" height="62" rx="4" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
      <rect x="179" y="169" width="44" height="14" fill="#dc2626"/>
      <text x="201" y="179" text-anchor="middle" fill="#fff" font-size="8" font-weight="800">PELIGRO</text>
      <line x1="183" y1="194" x2="219" y2="194" stroke="#854d0e" stroke-width="2"/>
      <line x1="183" y1="204" x2="215" y2="204" stroke="#854d0e" stroke-width="2"/>
      <!-- Tubería / Motor -->
      <path d="M215 120 H340" stroke="#64748b" stroke-width="14"/>
      <rect x="340" y="85" width="110" height="80" rx="10" fill="#475569" stroke="#1e293b" stroke-width="3"/>
      <circle cx="395" cy="125" r="24" fill="#94a3b8" stroke="#1e293b" stroke-width="3"/>
      <text x="395" y="185" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="700">EQUIPO INTERVENIDO</text>
      <!-- Verificador de energía cero -->
      <rect x="475" y="110" width="75" height="95" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
      <text x="512" y="145" text-anchor="middle" fill="#166534" font-size="22" font-weight="800">0 V</text>
      <text x="512" y="168" text-anchor="middle" fill="#166534" font-size="10" font-weight="700">ENERGÍA</text>
      <text x="512" y="182" text-anchor="middle" fill="#166534" font-size="10" font-weight="700">CERO</text>
    `,
    hotspots: [
      { x: 140, y: 108, label: '1. Aislamiento físico', risk: 'Apagar solo el botón de control no corta la energía principal.', control: 'Abrir el seccionador o válvula principal y verificar que quede en posición OFF.' },
      { x: 140, y: 196, label: '2. Candado personal', risk: 'Un tercero puede reenergizar el equipo por error si no hay bloqueo físico.', control: 'Cada trabajador coloca su propio candado y conserva la única llave.' },
      { x: 201, y: 196, label: '3. Etiqueta de peligro', risk: 'Nadie sabe quién interviene ni por qué está bloqueado el equipo.', control: 'La etiqueta identifica nombre, fecha y motivo. Nunca reemplaza al candado.' },
      { x: 395, y: 125, label: '4. Liberar energía residual', risk: 'Presión hidráulica, resortes o capacitores pueden moverse aun desconectados.', control: 'Purgar, drenar, descargar y asegurar mecánicamente partes elevadas.' },
      { x: 512, y: 155, label: '5. Prueba de energía cero', risk: 'Confiar en que "ya está apagado" es la causa raíz de los accidentes mortales.', control: 'Intentar encender (prueba de arranque) y medir con instrumento verificado: 0 V / 0 PSI.' }
    ]
  },

  'trabajo-caliente': {
    theme: 'fire',
    title: 'Zona Segura de Trabajo en Caliente (Radio 11 m)',
    subtitle: 'Explora los 5 controles críticos alrededor de una tarea con chispas o llama abierta.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#fff7ed" stroke="#fed7aa" stroke-width="2"/>
      <!-- Radio 11m -->
      <ellipse cx="290" cy="175" rx="220" ry="82" fill="#ffedd5" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="8 6"/>
      <text x="290" y="246" text-anchor="middle" fill="#9a3412" font-size="11" font-weight="700">RADIO DE SEGURIDAD: 11 METROS (35 PIES)</text>
      <!-- Punto de corte/soldadura -->
      <rect x="245" y="135" width="90" height="36" rx="6" fill="#475569"/>
      <polygon points="290,98 298,122 320,114 304,132 322,144 296,142 290,164 284,142 258,144 276,132 260,114 282,122" fill="#f97316"/>
      <circle cx="290" cy="132" r="9" fill="#fef08a"/>
      <!-- Manta ignífuga -->
      <path d="M90 135 Q125 110 160 135 L165 190 H85 Z" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/>
      <text x="125" y="168" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="700">MANTA</text>
      <text x="125" y="180" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="700">IGNÍFUGA</text>
      <!-- Detector LEL -->
      <rect x="255" y="38" width="70" height="46" rx="8" fill="#1e293b"/>
      <rect x="263" y="45" width="54" height="22" rx="3" fill="#22c55e"/>
      <text x="290" y="60" text-anchor="middle" fill="#052e16" font-size="11" font-weight="800">0% LEL</text>
      <!-- Vigía y extintor -->
      <rect x="445" y="128" width="24" height="58" rx="8" fill="#dc2626"/>
      <rect x="451" y="118" width="12" height="12" fill="#1e293b"/>
      <text x="457" y="202" text-anchor="middle" fill="#991b1b" font-size="10" font-weight="700">EXTINTOR + VIGÍA</text>
      <!-- Permiso -->
      <rect x="488" y="44" width="66" height="72" rx="6" fill="#ffffff" stroke="#ea580c" stroke-width="2"/>
      <text x="521" y="64" text-anchor="middle" fill="#ea580c" font-size="9" font-weight="800">PERMISO</text>
      <line x1="498" y1="76" x2="544" y2="76" stroke="#cbd5e1" stroke-width="3"/>
      <line x1="498" y1="88" x2="544" y2="88" stroke="#cbd5e1" stroke-width="3"/>
      <text x="521" y="106" text-anchor="middle" fill="#16a34a" font-size="10" font-weight="800">FIRMADO ✓</text>
    `,
    hotspots: [
      { x: 290, y: 132, label: '1. Fuente de ignición', risk: 'Chispas y escoria viajan más de 10 m y caen por rejillas a pisos inferiores.', control: 'Primero evaluar si el trabajo se puede hacer en frío o llevar la pieza al taller.' },
      { x: 125, y: 158, label: '2. Radio de 11 metros', risk: 'Cartón, madera, plásticos o solventes cercanos inician incendios ocultos.', control: 'Retirar combustibles en 11 m; cubrir lo inamovible con mantas ignífugas y tapar aberturas.' },
      { x: 290, y: 60, label: '3. Medición de atmósfera (% LEL)', risk: 'Vapores invisibles en tuberías o drenajes causan explosiones súbitas.', control: 'Verificar el detector antes de usar, exigir 0 % LEL en recipientes y monitorear continuo.' },
      { x: 457, y: 155, label: '4. Vigía de fuego dedicado', risk: 'Un incendio latente puede brotar minutos después de apagar el equipo.', control: 'Vigía exclusivo con extintor y alarma durante la tarea y al menos 60 min después.' },
      { x: 521, y: 80, label: '5. Permiso visible en sitio', risk: 'Firmar desde la oficina omite peligros reales del área.', control: 'Quien autoriza inspecciona el sitio, registra lecturas y firma antes de iniciar.' }
    ]
  },

  'observador-fuego': {
    theme: 'fire',
    title: 'Funciones Críticas del Vigía de Fuego',
    subtitle: 'Haz clic en cada elemento del puesto del observador para repasar sus responsabilidades.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#fff7ed" stroke="#fdba74" stroke-width="2"/>
      <!-- Piso superior e inferior -->
      <line x1="40" y1="165" x2="560" y2="165" stroke="#64748b" stroke-width="6"/>
      <rect x="250" y="162" width="60" height="8" fill="#f97316"/>
      <text x="115" y="155" fill="#475569" font-size="11" font-weight="700">NIVEL DE TRABAJO</text>
      <text x="115" y="185" fill="#9a3412" font-size="11" font-weight="700">NIVEL INFERIOR (CHISPAS)</text>
      <!-- Vigía -->
      <circle cx="150" cy="86" r="18" fill="#fb923c"/>
      <rect x="132" y="108" width="36" height="52" rx="8" fill="#ea580c"/>
      <!-- Extintor -->
      <rect x="200" y="114" width="22" height="46" rx="6" fill="#dc2626"/>
      <!-- Reloj 60 min -->
      <circle cx="455" cy="95" r="42" fill="#ffffff" stroke="#ea580c" stroke-width="4"/>
      <line x1="455" y1="95" x2="455" y2="66" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
      <line x1="455" y1="95" x2="478" y2="95" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>
      <text x="455" y="152" text-anchor="middle" fill="#9a3412" font-size="11" font-weight="800">MÍNIMO 60 MIN</text>
      <!-- Alarma -->
      <rect x="330" y="65" width="44" height="44" rx="8" fill="#dc2626"/>
      <circle cx="352" cy="87" r="10" fill="#fef08a"/>
      <!-- Chispas cayendo -->
      <circle cx="275" cy="195" r="5" fill="#f97316"/>
      <circle cx="290" cy="215" r="4" fill="#ea580c"/>
      <circle cx="268" cy="225" r="5" fill="#f59e0b"/>
    `,
    hotspots: [
      { x: 222, y: 135, label: '1. Vigía con dedicación exclusiva', risk: 'Si el vigía ayuda a soldar o trae herramientas, pierde de vista las chispas.', control: 'Su única tarea es vigilar, tener medio de alarma listo y detener el trabajo si surge riesgo.' },
      { x: 192, y: 234, label: '2. Extintor adecuado y listo', risk: 'Usar el agente equivocado o un extintor descargado impide controlar un conato.', control: 'Verificar presión, pasador y tipo de agente (ej. PQS ABC) antes de iniciar.' },
      { x: 444, y: 126, label: '3. Vigilancia activa del punto caliente', risk: 'El soldador con careta oscura no ve qué encienden las chispas a su alrededor.', control: 'Mantener contacto visual permanente y radio/alarma para activar la brigada de inmediato.' },
      { x: 480, y: 234, label: '4. Chispas hacia piso y niveles inferiores', risk: 'La escoria atraviesa rejillas y enciende materiales fuera de la vista.', control: 'Retirar combustibles en 11 m, sellar aberturas o asignar un segundo vigía abajo.' },
      { x: 378, y: 78, label: '5. Mantas ignífugas y guardia (60 min)', risk: 'Muchos incendios nacen de brasas ocultas 30–50 minutos después de terminar.', control: 'Contener chispas con mantas ignífugas y permanecer mínimo 60 min inspeccionando al finalizar.' }
    ]
  },

  'sustancias-quimicas': {
    theme: 'chem',
    title: 'Gestión Segura de Sustancias Químicas (SGA)',
    subtitle: 'Explora los 5 elementos clave del Sistema Globalmente Armonizado en el área de trabajo.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f0fdf4" stroke="#bbf7d0" stroke-width="2"/>
      <!-- Envase con etiqueta -->
      <rect x="65" y="75" width="110" height="150" rx="12" fill="#e2e8f0" stroke="#475569" stroke-width="3"/>
      <rect x="95" y="55" width="50" height="22" rx="4" fill="#334155"/>
      <rect x="78" y="105" width="84" height="90" rx="4" fill="#ffffff" stroke="#16a34a" stroke-width="2"/>
      <!-- Rombo SGA -->
      <polygon points="120,115 142,137 120,159 98,137" fill="#ffffff" stroke="#dc2626" stroke-width="3.5"/>
      <text x="120" y="142" text-anchor="middle" fill="#0f172a" font-size="14" font-weight="800">!</text>
      <text x="120" y="178" text-anchor="middle" fill="#dc2626" font-size="9" font-weight="800">PELIGRO</text>
      <!-- FDS -->
      <rect x="225" y="65" width="105" height="135" rx="8" fill="#ffffff" stroke="#2563eb" stroke-width="2.5"/>
      <text x="277" y="92" text-anchor="middle" fill="#1d4ed8" font-size="13" font-weight="800">FDS</text>
      <text x="277" y="110" text-anchor="middle" fill="#475569" font-size="10">16 Secciones</text>
      <line x1="242" y1="126" x2="312" y2="126" stroke="#94a3b8" stroke-width="3"/>
      <line x1="242" y1="142" x2="312" y2="142" stroke="#94a3b8" stroke-width="3"/>
      <line x1="242" y1="158" x2="296" y2="158" stroke="#94a3b8" stroke-width="3"/>
      <!-- Matriz compatibilidad -->
      <rect x="370" y="65" width="90" height="80" rx="6" fill="#ffffff" stroke="#16a34a" stroke-width="2"/>
      <rect x="380" y="75" width="20" height="20" fill="#22c55e"/>
      <rect x="405" y="75" width="20" height="20" fill="#ef4444"/>
      <rect x="430" y="75" width="20" height="20" fill="#eab308"/>
      <rect x="380" y="100" width="20" height="20" fill="#ef4444"/>
      <rect x="405" y="100" width="20" height="20" fill="#22c55e"/>
      <rect x="430" y="100" width="20" height="20" fill="#22c55e"/>
      <text x="415" y="138" text-anchor="middle" fill="#166534" font-size="9" font-weight="700">COMPATIBILIDAD</text>
      <!-- Ducha / Lavaojos -->
      <rect x="485" y="65" width="70" height="145" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>
      <text x="520" y="130" text-anchor="middle" fill="#15803d" font-size="24" font-weight="800">+</text>
      <text x="520" y="156" text-anchor="middle" fill="#166534" font-size="9" font-weight="700">LAVAOJOS</text>
      <text x="520" y="168" text-anchor="middle" fill="#166534" font-size="9" font-weight="700">Y DUCHA</text>
      <!-- Dique -->
      <rect x="370" y="175" width="90" height="45" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
      <text x="415" y="202" text-anchor="middle" fill="#854d0e" font-size="10" font-weight="700">KIT DERRAMES</text>
    `,
    hotspots: [
      { x: 120, y: 140, label: '1. Etiqueta SGA obligatoria', risk: 'Reenvasar en botellas de bebida sin rótulo causa intoxicaciones graves.', control: 'Todo recipiente debe tener nombre del producto, pictograma, palabra de advertencia e indicaciones H/P.' },
      { x: 277, y: 130, label: '2. Ficha de Datos de Seguridad (FDS)', risk: 'Improvisar EPP o primeros auxilios agrava quemaduras químicas.', control: 'Consultar la FDS (16 secciones) en español antes de manipular, almacenar o atender derrames.' },
      { x: 415, y: 105, label: '3. Matriz de compatibilidad', risk: 'Juntar ácidos con bases o oxidantes con inflamables genera reacciones violentas.', control: 'Almacenar según la matriz de compatibilidad y nunca sobre el piso sin contención.' },
      { x: 415, y: 198, label: '4. Contención y kit antiderrames', risk: 'Un derrame sin dique contamina drenajes y libera vapores tóxicos.', control: 'Mantener diques de contención y kit absorbente compatible al alcance.' },
      { x: 520, y: 135, label: '5. Ducha y lavaojos despejados', risk: 'Los primeros 15 segundos tras una salpicadura ocular definen el daño.', control: 'Mantener ruta libre de obstáculos y lavar mínimo 15 minutos continuos en caso de contacto.' }
    ]
  },

  'riesgo-electrico-no-electricistas': {
    theme: 'elec',
    title: 'Barreras Frente al Riesgo Eléctrico (No Electricistas)',
    subtitle: 'Haz clic en cada zona para identificar qué puedes hacer y qué está estrictamente prohibido.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#eff6ff" stroke="#bfdbfe" stroke-width="2"/>
      <!-- Tablero -->
      <rect x="65" y="55" width="130" height="175" rx="8" fill="#cbd5e1" stroke="#334155" stroke-width="3"/>
      <polygon points="130,90 162,145 98,145" fill="#facc15" stroke="#0f172a" stroke-width="3"/>
      <text x="130" y="138" text-anchor="middle" fill="#0f172a" font-size="22" font-weight="900">⚡</text>
      <text x="130" y="185" text-anchor="middle" fill="#1e293b" font-size="10" font-weight="800">SOLO PERSONAL</text>
      <text x="130" y="198" text-anchor="middle" fill="#1e293b" font-size="10" font-weight="800">HABILITADO</text>
      <!-- Zona despejada -->
      <rect x="215" y="175" width="130" height="55" fill="#fef08a" stroke="#ca8a04" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="280" y="207" text-anchor="middle" fill="#854d0e" font-size="10" font-weight="800">ÁREA DESPEJADA</text>
      <!-- Cable dañado -->
      <path d="M235 105 Q280 75 325 105 T415 105" fill="none" stroke="#1e293b" stroke-width="6"/>
      <circle cx="325" cy="105" r="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
      <text x="325" y="110" text-anchor="middle" fill="#dc2626" font-size="13" font-weight="800">✕</text>
      <!-- Agua + electricidad -->
      <ellipse cx="485" cy="195" rx="58" ry="26" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
      <text x="485" y="199" text-anchor="middle" fill="#0369a1" font-size="10" font-weight="800">HUMEDAD = RIESGO</text>
    `,
    hotspots: [
      { x: 204, y: 126, label: '1. Tableros siempre cerrados', risk: 'Abrir un tablero sin competencia expone a choque eléctrico y arco eléctrico.', control: 'Nunca abrir tableros ni reponer breakers sin autorización; reportar a mantenimiento.' },
      { x: 204, y: 249, label: '2. Espacio libre frente a tableros', risk: 'Apilar cajas frente al tablero impide desconectar en una emergencia.', control: 'Mantener siempre despejado y demarcado (mín. 1 m) el acceso frente a tableros e interruptores.' },
      { x: 444, y: 120, label: '3. Cables y tomas en buen estado', risk: 'Empalmes con cinta, tomas rotos o cables pelados causan electrocución e incendios.', control: 'Inspeccionar antes de conectar; retirar de servicio y etiquetar cualquier cable o toma dañada.' },
      { x: 468, y: 246, label: '4. Agua y electricidad', risk: 'El agua en el piso reduce la resistencia del cuerpo y multiplica la gravedad de cualquier descarga.', control: 'Señalizar derrames de inmediato y jamás operar equipos o extensiones con manos mojadas ni sobre pisos húmedos.' }
    ]
  },

  'herramientas-electricas': {
    theme: 'mech',
    title: 'Inspección Preoperacional de Herramientas Eléctricas',
    subtitle: 'Revisa los 4 puntos obligatorios antes de conectar una pulidora, taladro o sierra.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
      <!-- Cuerpo pulidora -->
      <rect x="190" y="110" width="170" height="54" rx="14" fill="#0f766e" stroke="#134e4a" stroke-width="3"/>
      <!-- Empuñadura auxiliar -->
      <rect x="235" y="164" width="22" height="58" rx="6" fill="#334155"/>
      <!-- Guarda y disco -->
      <path d="M135 137 A55 55 0 0 1 215 95 L195 137 Z" fill="#475569" stroke="#0f172a" stroke-width="3"/>
      <circle cx="170" cy="145" r="42" fill="#e2e8f0" stroke="#64748b" stroke-width="4"/>
      <circle cx="170" cy="145" r="10" fill="#334155"/>
      <!-- Cable y enchufe -->
      <path d="M360 137 C410 137 420 195 470 195" fill="none" stroke="#1e293b" stroke-width="6"/>
      <rect x="470" y="182" width="38" height="26" rx="4" fill="#334155"/>
      <!-- EPP -->
      <rect x="430" y="48" width="110" height="72" rx="10" fill="#ccfbf1" stroke="#0f766e" stroke-width="2"/>
      <text x="485" y="78" text-anchor="middle" fill="#134e4a" font-size="11" font-weight="800">EPP OBLIGATORIO</text>
      <text x="485" y="96" text-anchor="middle" fill="#115e59" font-size="9.5">Careta + Gafas +</text>
      <text x="485" y="109" text-anchor="middle" fill="#115e59" font-size="9.5">Protección auditiva</text>
    `,
    hotspots: [
      { x: 170, y: 112, label: '1. Guarda de seguridad instalada', risk: 'Un disco que se rompe sale proyectado a altísima velocidad.', control: 'Jamás retirar la guarda ni usar discos de mayor diámetro o menores RPM que la herramienta.' },
      { x: 246, y: 190, label: '2. Empuñadura auxiliar y sujeción', risk: 'El contragolpe (kickback) hace perder el control de la máquina.', control: 'Usar siempre ambas manos, postura firme y pieza sujetada con prensa (nunca con la mano).' },
      { x: 470, y: 195, label: '3. Cable, clavija y desconexión', risk: 'Cambiar el disco conectada puede activar el gatillo por accidente.', control: 'Revisar aislamiento y polo a tierra; desconectar siempre antes de cambiar accesorios.' },
      { x: 485, y: 84, label: '4. Protección facial y auditiva', risk: 'Partículas incandescentes dañan ojos y rostro; el ruido genera hipoacusia.', control: 'Usar gafas bajo careta facial, protectores auditivos y ropa ajustada sin elementos sueltos.' }
    ]
  },

  'mecanica-basica': {
    theme: 'mech',
    title: 'Seguridad en Máquinas y Mecánica Básica',
    subtitle: 'Explora los puntos de atrapamiento y protecciones en una transmisión mecánica.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
      <!-- Poleas y banda -->
      <circle cx="170" cy="150" r="46" fill="#94a3b8" stroke="#334155" stroke-width="4"/>
      <circle cx="340" cy="150" r="32" fill="#94a3b8" stroke="#334155" stroke-width="4"/>
      <line x1="170" y1="104" x2="340" y2="118" stroke="#0f172a" stroke-width="6"/>
      <line x1="170" y1="196" x2="340" y2="182" stroke="#0f172a" stroke-width="6"/>
      <!-- Guarda punteada -->
      <rect x="108" y="88" width="280" height="124" rx="14" fill="rgba(15,118,110,0.12)" stroke="#0f766e" stroke-width="3" stroke-dasharray="7 5"/>
      <text x="248" y="76" text-anchor="middle" fill="#0f766e" font-size="11" font-weight="800">GUARDA FIJA DE PROTECCIÓN</text>
      <!-- Parada de emergencia -->
      <rect x="445" y="95" width="90" height="95" rx="10" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>
      <circle cx="490" cy="136" r="24" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/>
      <text x="490" y="176" text-anchor="middle" fill="#854d0e" font-size="9.5" font-weight="800">PARADA EMERG.</text>
    `,
    hotspots: [
      { x: 258, y: 174, label: '1. Punto de atrapamiento', risk: 'Bandas, cadenas y engranajes atrapan dedos, guantes o ropa suelta en milisegundos.', control: 'Nunca acercar manos ni limpiar en movimiento; usar herramientas manuales adecuadas.' },
      { x: 354, y: 162, label: '2. Guardas fijas y resguardos', risk: 'Operar sin guarda expone a amputaciones y proyección de piezas.', control: 'Verificar que todas las guardas estén instaladas y aseguradas antes de encender.' },
      { x: 180, y: 66, label: '3. Señalización de peligro y EPP', risk: 'Ingresar a zonas de maquinaria sin gafas ni respeto a advertencias causa lesiones graves.', control: 'Cumplir la señalización obligatoria (protección visual/auditiva) y ubicar siempre la parada de emergencia.' },
      { x: 498, y: 138, label: '4. Bloquear antes de intervenir', risk: 'El arranque remoto o automático puede activar el eje durante el ajuste.', control: 'Detener, aislar y aplicar bloqueo LOTO antes de lubricar, tensar o destrabar.' }
    ]
  },

  'aislamiento-energias-avanzado': {
    theme: 'elec',
    title: 'Aislamiento Multi-Energía y Doble Bloqueo',
    subtitle: 'Haz clic en cada fuente para ver cómo se aísla y verifica energía cero en sistemas complejos.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#eff6ff" stroke="#93c5fd" stroke-width="2"/>
      <!-- Tubería con doble bloqueo y purga -->
      <line x1="50" y1="120" x2="550" y2="120" stroke="#475569" stroke-width="14"/>
      <!-- Válvula 1 -->
      <polygon points="150,100 185,120 150,140" fill="#dc2626"/>
      <polygon points="220,100 185,120 220,140" fill="#dc2626"/>
      <!-- Purga intermedia -->
      <line x1="280" y1="120" x2="280" y2="185" stroke="#0284c7" stroke-width="8"/>
      <text x="280" y="205" text-anchor="middle" fill="#0369a1" font-size="10" font-weight="800">PURGA / DRENAJE</text>
      <!-- Válvula 2 -->
      <polygon points="340,100 375,120 340,140" fill="#dc2626"/>
      <polygon points="410,100 375,120 410,140" fill="#dc2626"/>
      <!-- Brida ciega -->
      <rect x="460" y="92" width="12" height="56" rx="2" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
      <text x="466" y="82" text-anchor="middle" fill="#92400e" font-size="10" font-weight="800">BRIDA CIEGA</text>
      <!-- Caja grupal -->
      <rect x="65" y="180" width="125" height="65" rx="8" fill="#1e3a8a"/>
      <text x="127" y="208" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800">CAJA GRUPAL</text>
      <text x="127" y="224" text-anchor="middle" fill="#93c5fd" font-size="9">Bloqueo múltiple</text>
    `,
    hotspots: [
      { x: 185, y: 120, label: '1. Primera válvula cerrada y bloqueada', risk: 'Una sola válvula puede tener fuga interna en líneas presurizadas o tóxicas.', control: 'Cerrar, encadenar y colocar candado de aislamiento en la primera barrera.' },
      { x: 280, y: 165, label: '2. Purga intermedia abierta', risk: 'La presión atrapada entre válvulas puede liberarse al abrir la línea.', control: 'Abrir drenaje/venteo intermedio para confirmar presión cero y detectar fugas.' },
      { x: 466, y: 120, label: '3. Brida ciega (aislamiento positivo)', risk: 'En trabajos invasivos o espacios confinados las válvulas no bastan.', control: 'Instalar brida ciega o desconectar físicamente el carrete de tubería.' },
      { x: 127, y: 212, label: '4. Caja de bloqueo grupal', risk: 'En intervenciones con varios técnicos, alguien puede quedar expuesto al reenergizar.', control: 'Las llaves de los puntos aislados van dentro de la caja; cada técnico pone su candado afuera.' }
    ]
  },

  'seguridad-soldadura-corte': {
    theme: 'fire',
    title: 'Puesto Seguro de Soldadura y Oxicorte',
    subtitle: 'Explora los 4 controles esenciales en cilindros, mangueras, humos y arco eléctrico.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#fff7ed" stroke="#fed7aa" stroke-width="2"/>
      <!-- Cilindros asegurados -->
      <rect x="75" y="75" width="38" height="145" rx="16" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>
      <rect x="122" y="90" width="38" height="130" rx="16" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.5"/>
      <line x1="65" y1="145" x2="170" y2="145" stroke="#1e293b" stroke-width="5" stroke-dasharray="6 3"/>
      <text x="117" y="238" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">CADENA VERTICAL</text>
      <!-- Válvulas antirretroceso -->
      <rect x="188" y="102" width="46" height="26" rx="5" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
      <!-- Campana extracción -->
      <polygon points="310,48 390,48 415,88 285,88" fill="#64748b" stroke="#1e293b" stroke-width="2"/>
      <text x="350" y="72" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800">EXTRACCIÓN</text>
      <!-- Mampara -->
      <rect x="445" y="75" width="90" height="150" rx="6" fill="rgba(234,88,12,0.22)" stroke="#ea580c" stroke-width="3"/>
      <text x="490" y="152" text-anchor="middle" fill="#9a3412" font-size="10" font-weight="800">MAMPARA</text>
      <text x="490" y="166" text-anchor="middle" fill="#9a3412" font-size="9">ANTI-ARCO</text>
    `,
    hotspots: [
      { x: 288, y: 150, label: '1. Cilindros asegurados verticalmente', risk: 'Si un cilindro cae y se rompe la válvula, sale disparado como un proyectil.', control: 'Mantener siempre verticales, encadenados, con capuchón al transportar y lejos de chispas.' },
      { x: 246, y: 72, label: '2. Válvulas antirretroceso de llama', risk: 'Un retroceso de llama por la manguera puede hacer explotar el cilindro de acetileno.', control: 'Instalar válvulas antirretroceso en reguladores y soplete; revisar fugas con agua jabonosa.' },
      { x: 408, y: 132, label: '3. Mangueras intactas y bien enrolladas', risk: 'Mangueras pisadas, quemadas o con fugas generan incendios y tropiezos en el taller.', control: 'Inspeccionar mangueras con agua jabonosa, mantenerlas colgadas y usar extracción de humos al soldar.' },
      { x: 144, y: 42, label: '4. Señalización de EPP y no fumar', risk: 'Chispas, radiación UV o cigarrillos cerca de gases comprimidos provocan explosiones.', control: 'Respetar la prohibición de fumar, usar careta/EPP y aislar el arco con mamparas.' }
    ]
  },

  'aparejador-cargas': {
    theme: 'load',
    title: 'Izaje Seguro y Ángulo de Eslingas',
    subtitle: 'Haz clic en cada punto para entender cómo controlar la estabilidad y tensión de la carga.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#fefce8" stroke="#fde047" stroke-width="2"/>
      <!-- Gancho -->
      <path d="M290 42 V72 C290 86 274 86 274 74" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
      <!-- Eslingas -->
      <line x1="290" y1="74" x2="210" y2="165" stroke="#ca8a04" stroke-width="5"/>
      <line x1="290" y1="74" x2="370" y2="165" stroke="#ca8a04" stroke-width="5"/>
      <text x="290" y="132" text-anchor="middle" fill="#854d0e" font-size="11" font-weight="800">ÁNGULO ≥ 60°</text>
      <!-- Carga -->
      <rect x="195" y="165" width="190" height="62" rx="6" fill="#475569" stroke="#0f172a" stroke-width="3"/>
      <circle cx="290" cy="196" r="7" fill="#facc15"/>
      <text x="290" y="216" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700">CENTRO DE GRAVEDAD</text>
      <!-- Viento / cuerda guía -->
      <line x1="385" y1="195" x2="505" y2="235" stroke="#0284c7" stroke-width="3" stroke-dasharray="5 3"/>
      <text x="465" y="205" text-anchor="middle" fill="#0369a1" font-size="10" font-weight="800">CUERDA GUÍA</text>
      <!-- Zona exclusión -->
      <rect x="60" y="238" width="460" height="24" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
      <text x="290" y="254" text-anchor="middle" fill="#991b1b" font-size="10" font-weight="800">PROHIBIDO PASAR O PERMANECER BAJO CARGA SUSPENDIDA</text>
    `,
    hotspots: [
      { x: 290, y: 120, label: '1. Ángulo de eslingas', risk: 'A menor ángulo horizontal (menor a 45°), la tensión en cada ramal se dispara y puede romper la eslinga.', control: 'Trabajar preferiblemente a 60° o más respecto a la horizontal y verificar la tabla de capacidad.' },
      { x: 290, y: 196, label: '2. Centro de gravedad (CG)', risk: 'Si el gancho no está sobre el CG, la carga se inclina o gira bruscamente al despegar.', control: 'Alinear el gancho sobre el CG y hacer una prueba de despegue a pocos centímetros del suelo.' },
      { x: 465, y: 215, label: '3. Cuerdas guía (vientos)', risk: 'Guiar la carga con las manos expone a aplastamiento contra estructuras.', control: 'Usar siempre cuerdas guía desde una distancia segura, sin enrollarlas en la mano.' },
      { x: 290, y: 250, label: '4. Zona de exclusión', risk: 'Cualquier falla de aparejo es mortal para quien esté debajo.', control: 'Demarcar el área, definir un único señalero y mantener a todo el personal fuera del radio.' }
    ]
  },

  'almacenamiento-apilamiento-cargas': {
    theme: 'load',
    title: 'Almacenamiento y Apilamiento Seguro en Bodega',
    subtitle: 'Explora los 4 principios clave para evitar colapsos de estanterías y caída de cargas.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#fefce8" stroke="#fde68a" stroke-width="2"/>
      <!-- Estantería -->
      <rect x="85" y="55" width="12" height="190" fill="#1d4ed8"/>
      <rect x="335" y="55" width="12" height="190" fill="#1d4ed8"/>
      <rect x="85" y="110" width="262" height="10" fill="#f97316"/>
      <rect x="85" y="175" width="262" height="10" fill="#f97316"/>
      <rect x="85" y="235" width="262" height="10" fill="#f97316"/>
      <!-- Cargas -->
      <rect x="120" y="72" width="75" height="38" rx="4" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
      <text x="157" y="95" text-anchor="middle" fill="#0369a1" font-size="9.5" font-weight="800">LIVIANO</text>
      <rect x="115" y="188" width="200" height="47" rx="4" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
      <text x="215" y="216" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="800">CARGAS PESADAS ABAJO</text>
      <!-- Letrero capacidad -->
      <rect x="375" y="65" width="150" height="62" rx="8" fill="#ffffff" stroke="#ca8a04" stroke-width="2"/>
      <text x="450" y="90" text-anchor="middle" fill="#854d0e" font-size="10" font-weight="800">CAPACIDAD MÁX.</text>
      <text x="450" y="110" text-anchor="middle" fill="#dc2626" font-size="13" font-weight="900">1.500 kg / NIVEL</text>
      <!-- Pasillo -->
      <rect x="375" y="175" width="150" height="65" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="450" y="211" text-anchor="middle" fill="#166534" font-size="10" font-weight="800">PASILLO DESPEJADO</text>
    `,
    hotspots: [
      { x: 84, y: 210, label: '1. Pesado abajo, liviano arriba', risk: 'Colocar peso excesivo en niveles altos desestabiliza la estantería.', control: 'Ubicar las cargas más pesadas en el nivel inferior y las livianas en niveles superiores.' },
      { x: 504, y: 66, label: '2. Respetar capacidad máxima', risk: 'Sobrecargar vigas provoca pandeo y colapso en cadena.', control: 'Verificar siempre el rótulo de carga máxima por nivel y reportar parales golpeados.' },
      { x: 96, y: 120, label: '3. Estibas sanas y centradas', risk: 'Estibas rotas o mal apoyadas caen al ser manipuladas por montacargas.', control: 'Inspeccionar estibas antes de subirlas y centrarlas correctamente sobre las vigas.' },
      { x: 300, y: 228, label: '4. Pasillos y salidas libres', risk: 'Obstruir pasillos o extintores impide evacuar y causa atropellos.', control: 'Mantener demarcación visible, pasillos despejados y respetar altura libre bajo rociadores.' }
    ]
  },

  andamiero: {
    theme: 'load',
    title: 'Partes Críticas de un Andamio Seguro',
    subtitle: 'Haz clic en cada componente para verificar qué exige un armado seguro (Res. 4272 de 2021).',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#fefce8" stroke="#fde047" stroke-width="2"/>
      <!-- Estructura andamio -->
      <line x1="150" y1="60" x2="150" y2="240" stroke="#334155" stroke-width="7"/>
      <line x1="390" y1="60" x2="390" y2="240" stroke="#334155" stroke-width="7"/>
      <!-- Barandas -->
      <line x1="150" y1="65" x2="390" y2="65" stroke="#ea580c" stroke-width="5"/>
      <line x1="150" y1="95" x2="390" y2="95" stroke="#ea580c" stroke-width="4"/>
      <!-- Rodapié y plataforma -->
      <rect x="150" y="114" width="240" height="12" fill="#f59e0b"/>
      <rect x="145" y="126" width="250" height="14" fill="#64748b"/>
      <!-- Diagonales -->
      <line x1="150" y1="140" x2="390" y2="235" stroke="#475569" stroke-width="4"/>
      <line x1="390" y1="140" x2="150" y2="235" stroke="#475569" stroke-width="4"/>
      <!-- Bases -->
      <rect x="128" y="236" width="44" height="10" fill="#0f172a"/>
      <rect x="368" y="236" width="44" height="10" fill="#0f172a"/>
      <!-- Tarjeta verde -->
      <rect x="445" y="95" width="90" height="92" rx="8" fill="#16a34a" stroke="#14532d" stroke-width="2.5"/>
      <text x="490" y="132" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">TARJETA</text>
      <text x="490" y="150" text-anchor="middle" fill="#dcfce7" font-size="11" font-weight="800">VERDE ✓</text>
    `,
    hotspots: [
      { x: 276, y: 60, label: '1. Barandas y rodapié', risk: 'Caídas de personas y de herramientas hacia niveles inferiores.', control: 'Instalar baranda superior, intermedia y rodapié completo en todo el perímetro de trabajo.' },
      { x: 276, y: 111, label: '2. Plataformas completas y aseguradas', risk: 'Tablones sueltos o huecos provocan tropiezos y caídas a distinto nivel.', control: 'Cubrir 100 % del nivel con plataformas metálicas antideslizantes con seguro contra levantamiento.' },
      { x: 252, y: 216, label: '3. Base nivelada y diagonales', risk: 'Un apoyo sobre terreno blando o sin diagonales hace colapsar el andamio.', control: 'Usar placas base/niveladores sobre superficie firme y todas las diagonales del fabricante.' },
      { x: 384, y: 168, label: '4. Tarjeta de inspección vigente', risk: 'Subir a un andamio en armado o modificado sin inspección es crítico.', control: 'Solo usar si tiene tarjeta verde firmada del turno. Tarjeta roja = prohibido subir.' }
    ]
  },

  'manejo-amoniaco': {
    theme: 'chem',
    title: 'Control de Fugas en Sistemas de Amoníaco (NH₃)',
    subtitle: 'Explora los 4 elementos críticos ante una posible fuga de amoníaco anhidro.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f0fdf4" stroke="#86efac" stroke-width="2"/>
      <!-- Tanque NH3 -->
      <rect x="65" y="110" width="175" height="95" rx="40" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>
      <text x="152" y="164" text-anchor="middle" fill="#0f172a" font-size="18" font-weight="900">NH₃</text>
      <!-- Detector fijo -->
      <rect x="130" y="45" width="46" height="36" rx="6" fill="#dc2626"/>
      <text x="153" y="67" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="800">PPM</text>
      <!-- Manga de viento -->
      <line x1="335" y1="60" x2="335" y2="210" stroke="#475569" stroke-width="5"/>
      <polygon points="335,66 425,78 425,94 335,104" fill="#f97316"/>
      <text x="380" y="128" text-anchor="middle" fill="#9a3412" font-size="10" font-weight="800">VIENTO →</text>
      <!-- Ducha -->
      <rect x="465" y="95" width="78" height="115" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
      <text x="504" y="150" text-anchor="middle" fill="#15803d" font-size="11" font-weight="800">DUCHA</text>
      <text x="504" y="166" text-anchor="middle" fill="#166534" font-size="9">15 MIN AGUA</text>
    `,
    hotspots: [
      { x: 366, y: 144, label: '1. Detector fijo y alarma', risk: 'El NH₃ es altamente tóxico y corrosivo; concentraciones altas incapacitan en segundos.', control: 'Ante alarma visual/sonora, evacuar de inmediato sin intentar "oler" para buscar la fuga.' },
      { x: 396, y: 252, label: '2. Evacuar perpendicular al viento', risk: 'Correr a favor del viento mantiene a la persona dentro de la nube tóxica.', control: 'Mirar la manga de viento y desplazarse en sentido contrario o perpendicular hacia el punto de encuentro.' },
      { x: 168, y: 174, label: '3. Solo personal con SCBA interviene', risk: 'Los filtros comunes no protegen en fugas masivas o atmósferas IDLH.', control: 'El cierre de válvulas en emergencia corresponde solo a brigada entrenada con equipo autónomo (SCBA).' },
      { x: 498, y: 108, label: '4. Manómetros y tuberías presurizadas', risk: 'Una fuga de amoniaco líquido a presión causa quemaduras químicas y congelamiento severo.', control: 'Vigilar presiones sin golpear válvulas; ante contacto con piel u ojos, lavar con abundante agua mínimo 15 min.' }
    ]
  },

  'manipulacion-alimentos': {
    theme: 'chem',
    title: 'Barreras Sanitarias en Manipulación de Alimentos (BPM)',
    subtitle: 'Haz clic en cada zona para repasar el control de inocuidad (Res. 2674 de 2013).',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f0fdf4" stroke="#bbf7d0" stroke-width="2"/>
      <!-- Zona lavado -->
      <rect x="55" y="75" width="115" height="135" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
      <text x="112" y="138" text-anchor="middle" fill="#1e40af" font-size="11" font-weight="800">LAVADO DE</text>
      <text x="112" y="154" text-anchor="middle" fill="#1e40af" font-size="11" font-weight="800">MANOS</text>
      <!-- Termómetro zona peligro -->
      <rect x="215" y="60" width="145" height="165" rx="10" fill="#ffffff" stroke="#334155" stroke-width="2"/>
      <rect x="230" y="75" width="115" height="36" rx="4" fill="#fee2e2"/>
      <text x="287" y="97" text-anchor="middle" fill="#991b1b" font-size="10" font-weight="800">CALIENTE &gt; 60 °C</text>
      <rect x="230" y="118" width="115" height="44" rx="4" fill="#fef08a"/>
      <text x="287" y="144" text-anchor="middle" fill="#854d0e" font-size="10" font-weight="800">PELIGRO 5–60 °C</text>
      <rect x="230" y="169" width="115" height="36" rx="4" fill="#dbeafe"/>
      <text x="287" y="191" text-anchor="middle" fill="#1e40af" font-size="10" font-weight="800">FRÍO ≤ 4 °C</text>
      <!-- Tablas separadas -->
      <rect x="405" y="75" width="135" height="58" rx="8" fill="#fecaca" stroke="#dc2626" stroke-width="2"/>
      <text x="472" y="108" text-anchor="middle" fill="#991b1b" font-size="10.5" font-weight="800">CRUDO (ROJA)</text>
      <rect x="405" y="152" width="135" height="58" rx="8" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/>
      <text x="472" y="185" text-anchor="middle" fill="#166534" font-size="10.5" font-weight="800">LISTO (VERDE)</text>
    `,
    hotspots: [
      { x: 420, y: 72, label: '1. Higiene y lavado de manos', risk: 'Las manos son el principal vehículo de contaminación biológica.', control: 'Lavar con agua y jabón desinfectante antes de iniciar, tras ir al baño o cambiar de alimento.' },
      { x: 294, y: 168, label: '2. Zona de peligro (5 °C a 60 °C)', risk: 'En ese rango las bacterias se multiplican rápidamente.', control: 'Mantener refrigerados a ≤ 4 °C y calientes a ≥ 60 °C; medir y registrar temperaturas.' },
      { x: 138, y: 156, label: '3. Evitar contaminación cruzada', risk: 'Usar la misma tabla o cuchillo pasa patógenos de carnes crudas a alimentos listos.', control: 'Separar utensilios, tablas y almacenamiento entre crudos y listos para consumo.' }
    ]
  },

  copasst: {
    theme: 'mgmt',
    title: 'Ciclo de Gestión del COPASST',
    subtitle: 'Explora los 4 pilares de participación paritaria en el SG-SST.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f5f3ff" stroke="#ddd6fe" stroke-width="2"/>
      <circle cx="300" cy="150" r="56" fill="#7c3aed"/>
      <text x="300" y="146" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="900">COPASST</text>
      <text x="300" y="164" text-anchor="middle" fill="#ede9fe" font-size="9.5">PARITARIO</text>
      <!-- 4 nodos -->
      <rect x="55" y="48" width="145" height="58" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/>
      <text x="127" y="81" text-anchor="middle" fill="#4c1d95" font-size="10.5" font-weight="800">INSPECCIONES</text>
      <rect x="400" y="48" width="145" height="58" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/>
      <text x="472" y="81" text-anchor="middle" fill="#4c1d95" font-size="10.5" font-weight="800">INVESTIGACIÓN AT</text>
      <rect x="55" y="194" width="145" height="58" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/>
      <text x="127" y="227" text-anchor="middle" fill="#4c1d95" font-size="10.5" font-weight="800">REUNIÓN MENSUAL</text>
      <rect x="400" y="194" width="145" height="58" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="2"/>
      <text x="472" y="227" text-anchor="middle" fill="#4c1d95" font-size="10.5" font-weight="800">SEGUIMIENTO PLAN</text>
    `,
    hotspots: [
      { x: 127, y: 77, label: '1. Inspecciones planeadas', risk: 'Condiciones inseguras no detectadas terminan en accidentes.', control: 'Visitar áreas de trabajo, identificar peligros y proponer medidas preventivas.' },
      { x: 472, y: 77, label: '2. Investigación de incidentes y AT', risk: 'Buscar culpables en lugar de causas raíz repite el accidente.', control: 'Participar en el equipo investigador (Res. 1401 de 2007) y verificar acciones correctivas.' },
      { x: 127, y: 223, label: '3. Reuniones mensuales y actas', risk: 'Sin actas ni quórum, el comité pierde validez y trazabilidad.', control: 'Reunirse mínimo una vez al mes en horario laboral y llevar actas con compromisos.' },
      { x: 472, y: 223, label: '4. Vigilancia del SG-SST', risk: 'Las recomendaciones sin seguimiento se quedan en el papel.', control: 'Hacer seguimiento al plan de trabajo anual, capacitaciones y cierre de hallazgos.' }
    ]
  },

  'comite-convivencia-laboral': {
    theme: 'mgmt',
    title: 'Ruta de Actuación del Comité de Convivencia Laboral (CCL)',
    subtitle: 'Haz clic en cada etapa para ver cómo se tramita una queja con confidencialidad e imparcialidad.',
    svg: `
      <rect x="20" y="20" width="560" height="260" rx="14" fill="#f5f3ff" stroke="#ddd6fe" stroke-width="2"/>
      <line x1="95" y1="145" x2="505" y2="145" stroke="#c4b5fd" stroke-width="6"/>
      <circle cx="105" cy="145" r="36" fill="#7c3aed"/>
      <text x="105" y="149" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">1. QUEJA</text>
      <circle cx="235" cy="145" r="36" fill="#6d28d9"/>
      <text x="235" y="149" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">2. ESCUCHA</text>
      <circle cx="365" cy="145" r="36" fill="#5b21b6"/>
      <text x="365" y="149" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">3. DIÁLOGO</text>
      <circle cx="495" cy="145" r="36" fill="#4c1d95"/>
      <text x="495" y="149" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">4. CIERRE</text>
      <text x="300" y="232" text-anchor="middle" fill="#5b21b6" font-size="11" font-weight="800">CONFIDENCIALIDAD · IMPARCIALIDAD · NO SANCIÓN</text>
    `,
    hotspots: [
      { x: 228, y: 246, label: '1. Recepción confidencial', risk: 'Filtrar la queja genera revictimización y desconfianza.', control: 'Recibir la queja por escrito o canal seguro y custodiar el expediente bajo reserva.' },
      { x: 150, y: 132, label: '2. Escucha individual imparcial', risk: 'Prejuzgar a cualquiera de las partes invalida el rol preventivo.', control: 'Escuchar por separado a ambas partes, sin tomar partido ni calificar conductas como delito.' },
      { x: 438, y: 126, label: '3. Espacio de diálogo y acuerdos', risk: 'El CCL no sanciona; su fin es construir compromisos de convivencia.', control: 'Promover un plan de mejora concertado con compromisos claros y verificables.' },
      { x: 366, y: 246, label: '4. Seguimiento y remisión', risk: 'Dejar el caso sin seguimiento permite que el conflicto escale.', control: 'Verificar cumplimiento de acuerdos; si no hay acuerdo, remitir a la alta dirección o instancia competente.' }
    ]
  },
  'primeros-auxilios-svb': {
    title: 'Atención segura ante un colapso súbito en planta',
    subtitle: 'Toca cada punto numerado para revisar las 4 acciones críticas de primeros auxilios y soporte vital básico.',
    theme: 'mgmt',
    hotspots: [
      { x: 408, y: 126, label: '1. Seguridad de la escena', risk: 'Acercarse sin evaluar peligros eléctricos, químicos o de tráfico genera una segunda víctima.', control: 'Verificar escena segura, usar guantes de nitrilo y activar el SEM (123) y el DEA.' },
      { x: 306, y: 204, label: '2. Compresiones RCP (30:2)', risk: 'Retrasar compresiones o comprimir superficialmente reduce drásticamente la supervivencia.', control: 'Comprimir en el centro del pecho a 100–120/min, 5–6 cm de profundidad, permitiendo expansión total.' },
      { x: 420, y: 252, label: '3. Desfibrilador (DEA)', risk: 'No usar el DEA disponible o tocar al paciente durante el análisis/descarga.', control: 'Encender el DEA, colocar parches en pecho seco, seguir indicaciones de voz y despejar antes de descargar.' },
      { x: 138, y: 240, label: '4. Control de hemorragias', risk: 'Un sangrado arterial masivo puede causar shock hipovolémico en pocos minutos.', control: 'Presión directa firme con apósito limpio; en hemorragia exsanguinante de extremidad, torniquete certificado.' }
    ]
  },
  'brigada-emergencias': {
    title: 'Respuesta coordinada de la Brigada de Emergencias',
    subtitle: 'Toca cada punto numerado para revisar los 4 pasos clave de evacuación, control de conatos y conteo en punto de encuentro.',
    theme: 'fire',
    hotspots: [
      { x: 330, y: 135, label: '1. Alarma y activación', risk: 'Retrasar la alarma o evacuar sin orden genera pánico y atrapamientos.', control: 'Activar la alarma, notificar al coordinador de emergencias y activar el MEDEVAC (123 / Bomberos).' },
      { x: 528, y: 54, label: '2. Rutas y barrido de área', risk: 'Dejar visitantes o trabajadores rezagados en baños, cuartos técnicos o bodegas.', control: 'Guiar por rutas despejadas sin correr ni devolverse, verificando áreas cerradas y apoyando a personas con movilidad reducida.' },
      { x: 540, y: 186, label: '3. Control inicial de conatos', risk: 'Intentar atacar un incendio declarado con un extintor portátil pone en riesgo mortal al brigadista.', control: 'Solo atacar conatos incipientes con el extintor adecuado, siempre con la salida a la espalda y sin humo denso.' },
      { x: 144, y: 168, label: '4. Punto de encuentro y conteo', risk: 'No confirmar si falta alguien impide entregar información vital a los bomberos.', control: 'Realizar conteo contra listado de asistencia/visitantes y reportar novedades al comandante del incidente.' }
    ]
  }
};

const SCENE_PHOTOS = {
  fire: './img/scenes/scene-fire.jpg',
  elec: './img/scenes/scene-loto.jpg',
  chem: './img/scenes/scene-chem.jpg',
  mech: './img/scenes/scene-mech.jpg',
  load: './img/scenes/scene-load.jpg',
  mgmt: './img/scenes/scene-mgmt.jpg'
};

const COURSE_CARD_PHOTOS = {
  'loto-bloqueo': './img/scenes/scene-loto.jpg',
  'loto-operarios': './img/scenes/course-loto-operarios.jpg',
  'trabajo-caliente': './img/scenes/scene-fire.jpg',
  'sustancias-quimicas': './img/scenes/scene-chem.jpg',
  'riesgo-electrico-no-electricistas': './img/scenes/course-elec.jpg',
  'herramientas-electricas': './img/scenes/scene-mech.jpg',
  'aparejador-cargas': './img/scenes/scene-load.jpg',
  'almacenamiento-apilamiento-cargas': './img/scenes/course-bodega.jpg',
  copasst: './img/scenes/scene-mgmt.jpg',
  'observador-fuego': './img/scenes/course-observador-fuego.jpg',
  'seguridad-soldadura-corte': './img/scenes/course-soldadura.jpg',
  'mecanica-basica': './img/scenes/course-mecanica.jpg',
  'aislamiento-energias-avanzado': './img/scenes/course-aislamiento-avanzado.jpg',
  andamiero: './img/scenes/course-andamio.jpg',
  'manejo-amoniaco': './img/scenes/course-amoniaco.jpg',
  'manipulacion-alimentos': './img/scenes/course-alimentos.jpg',
  'comite-convivencia-laboral': './img/scenes/course-convivencia.jpg',
  'primeros-auxilios-svb': './img/scenes/course-svb.jpg',
  'brigada-emergencias': './img/scenes/course-brigada.jpg',
};

export function coursePhoto(courseId) {
  if (COURSE_CARD_PHOTOS[courseId]) return COURSE_CARD_PHOTOS[courseId];
  const theme = COURSE_SCENES[courseId]?.theme || 'elec';
  return SCENE_PHOTOS[theme] || SCENE_PHOTOS.elec;
}

// Galería coherente por dominio (solo fotografías reales verificadas del mismo entorno)
const DOMAIN_PHOTOS = {
  fire: {
    main: './img/scenes/scene-fire.jpg',
    cylinders: './img/scenes/course-soldadura.jpg',
    mgmt: './img/scenes/scene-mgmt.jpg'
  },
  elec: {
    main: './img/scenes/scene-loto.jpg',
    panel: './img/scenes/course-elec.jpg',
    guard: './img/scenes/course-mecanica.jpg',
    mgmt: './img/scenes/scene-mgmt.jpg'
  },
  chem: {
    main: './img/scenes/scene-chem.jpg',
    mgmt: './img/scenes/scene-mgmt.jpg'
  },
  mech: {
    main: './img/scenes/scene-mech.jpg',
    guard: './img/scenes/course-mecanica.jpg',
    loto: './img/scenes/scene-loto.jpg',
    mgmt: './img/scenes/scene-mgmt.jpg'
  },
  load: {
    main: './img/scenes/scene-load.jpg',
    warehouse: './img/scenes/course-bodega.jpg',
    mgmt: './img/scenes/scene-mgmt.jpg'
  },
  mgmt: {
    main: './img/scenes/scene-mgmt.jpg'
  }
};

function modulePhoto(course, modIndex) {
  const mod = course.modules[modIndex];
  const theme = COURSE_SCENES[course.id]?.theme || 'elec';
  const base = coursePhoto(course.id);
  if (!mod) return base;

  const t = String(mod.title || '').toLowerCase();
  const d = DOMAIN_PHOTOS[theme] || DOMAIN_PHOTOS.elec;

  // 1. Módulos de normativa, roles, permiso, auditoría, programa o comité → equipo técnico SST
  if (/norma|marco|rol|responsab|permiso|auditor|programa|comit[eé]|acta|gesti[oó]n|excepci[oó]n|investigaci[oó]n/.test(t)) {
    return d.mgmt || base;
  }
  // 2. Coincidencias específicas estrictas dentro del mismo dominio
  if (theme === 'fire') {
    if (/cilindro|oxicorte|soldadura|equipo|arco/.test(t)) return d.cylinders;
    return d.main;
  }
  if (theme === 'elec') {
    if (/tablero|el[eé]ctric|retie|arco|distancia|cable/.test(t)) return d.panel;
    if (/mec[aá]nic|guarda|m[aá]quina|energ[ií]a residual|almacenada/.test(t)) return d.guard;
    return d.main;
  }
  if (theme === 'mech') {
    if (/bloqueo|loto|aisl|energ[ií]a/.test(t)) return d.loto;
    if (/polea|banda|transmisi[oó]n|guarda|m[aá]quina|atrapamiento/.test(t)) return d.guard;
    return d.main;
  }
  if (theme === 'load') {
    if (/bodega|estanter[ií]a|estiba|apilamiento|almacen|pasillo/.test(t)) return d.warehouse;
    return d.main;
  }

  return base;
}

// Coordenadas calibradas al milímetro sobre cada fotografía profesional (base 600x300)
const CALIBRATED_HOTSPOTS = {
  elec: [
    { x: 360, y: 105, label: '1. Seccionador en OFF', risk: 'Apagar solo el botón de control no corta la alimentación principal de 480 V.', control: 'Abrir el seccionador principal hasta la posición OFF antes de bloquear.' },
    { x: 300, y: 138, label: '2. Pinza múltiple de bloqueo', risk: 'En trabajos con varios técnicos, un solo candado no protege a todo el equipo.', control: 'Usar pinza múltiple para que cada trabajador coloque su propio candado.' },
    { x: 342, y: 192, label: '3. Candado personal', risk: 'Un tercero puede reenergizar el equipo por error si no hay bloqueo físico.', control: 'Cada técnico instala su candado personal y conserva la única llave.' },
    { x: 380, y: 228, label: '4. Etiqueta de peligro', risk: 'Sin identificación nadie sabe quién interviene ni por qué está bloqueado.', control: 'Diligenciar nombre, área y fecha. La etiqueta nunca reemplaza al candado.' },
    { x: 516, y: 150, label: '5. Verificación de energía cero (0 V)', risk: 'Confiar en que "ya está apagado" es la causa raíz de electrocuciones.', control: 'Medir con multímetro verificado y confirmar 0 V antes de tocar el equipo.' }
  ],
  fire: [
    { x: 235, y: 125, label: '1. Ejecutante con EPP completo', risk: 'Ropa sintética o falta de careta causan quemaduras graves y daño ocular.', control: 'Usar ropa de cuero/algodón ignífugo, careta con filtro adecuado y guantes de soldador.' },
    { x: 130, y: 172, label: '2. Mantas ignífugas', risk: 'Las chispas viajan más de 10 m y encienden equipos o materiales cercanos.', control: 'Retirar combustibles en 11 m y cubrir lo inamovible con mantas ignífugas certificadas.' },
    { x: 400, y: 82, label: '3. Mampara anti-arco', risk: 'La radiación UV del arco daña los ojos de terceros y proyecta escoria.', control: 'Delimitar el área con mamparas translúcidas incombustibles para contener chispas.' },
    { x: 416, y: 215, label: '4. Extintor listo en sitio', risk: 'Un conato de incendio crece en segundos si el extintor está lejos o descargado.', control: 'Mantener extintor adecuado al alcance y un vigía dedicado durante y 60 min después.' },
    { x: 454, y: 158, label: '5. Detector de gases portátil', risk: 'Vapores inflamables invisibles provocan explosiones al contacto con chispas.', control: 'Verificar el detector, medir % LEL antes de iniciar y monitorear durante la tarea.' }
  ],
  chem: [
    { x: 155, y: 195, label: '1. Pictogramas SGA y dique', risk: 'Envases sin rótulo o sin contención generan intoxicaciones y derrames a drenajes.', control: 'Mantener etiquetas SGA legibles y tambores sobre estibas de contención compatibles.' },
    { x: 295, y: 120, label: '2. Técnico con EPP químico', risk: 'Salpicaduras o vapores corrosivos causan quemaduras severas en piel y ojos.', control: 'Usar el EPP indicado en la FDS: careta, gafas, traje resistente y guantes de nitrilo.' },
    { x: 460, y: 120, label: '3. Ducha y lavaojos despejados', risk: 'Los primeros 15 segundos tras una salpicadura química definen la gravedad.', control: 'Mantener el acceso 100 % libre y lavar mínimo 15 minutos continuos en caso de contacto.' },
    { x: 550, y: 145, label: '4. Fichas de Seguridad (FDS / SDS)', risk: 'Improvisar primeros auxilios o mezclar sustancias agrava la emergencia.', control: 'Tener las FDS de 16 secciones en español disponibles y consultarlas antes de manipular.' }
  ],
  load: [
    { x: 300, y: 118, label: '1. Eslingas a ángulo seguro (≥ 60°)', risk: 'Ángulos menores a 45° multiplican la tensión y pueden romper la eslinga.', control: 'Trabajar a 60° o más respecto a la horizontal y revisar la capacidad nominal.' },
    { x: 300, y: 192, label: '2. Carga balanceada', risk: 'Un centro de gravedad desplazado hace girar o caer la carga al despegar.', control: 'Alinear el gancho sobre el centro de gravedad y hacer prueba de despegue controlada.' },
    { x: 300, y: 262, label: '3. Zona de exclusión demarcada', risk: 'Permanecer bajo una carga suspendida es mortal ante cualquier falla.', control: 'Respetar la demarcación amarilla/negra y usar cuerdas guía desde distancia segura.' },
    { x: 120, y: 145, label: '4. Andamio certificado', risk: 'Falta de barandas, rodapiés o diagonales provoca caídas a distinto nivel.', control: 'Verificar bases niveladas, barandas completas y tarjeta verde vigente antes de subir.' },
    { x: 525, y: 155, label: '5. Estanterías y pasillos ordenados', risk: 'Sobrecargar niveles altos o bloquear pasillos causa colapsos y atropellos.', control: 'Ubicar cargas pesadas abajo, respetar carga máxima por nivel y mantener pasillos libres.' }
  ],
  mech: [
    { x: 115, y: 150, label: '1. Parada de emergencia visible', risk: 'Un botón obstruido retrasa la detención ante un atrapamiento o falla.', control: 'Mantener la parada de emergencia despejada y verificada (no reemplaza LOTO).' },
    { x: 225, y: 140, label: '2. Guardas fijas en maquinaria', risk: 'Operar sin resguardos expone a atrapamientos, amputaciones y proyección.', control: 'Verificar que todas las guardas amarillas estén cerradas y aseguradas antes de encender.' },
    { x: 460, y: 85, label: '3. Protección facial y auditiva', risk: 'Partículas incandescentes y ruido industrial generan lesiones irreversibles.', control: 'Usar gafas bajo careta facial, protectores auditivos y ropa ajustada sin elementos sueltos.' },
    { x: 400, y: 205, label: '4. Herramienta con guarda instalada', risk: 'Retirar la guarda o cambiar el disco conectada causa heridas graves.', control: 'Inspeccionar guarda, disco y cable antes de conectar; usar ambas manos con empuñadura.' }
  ],
  mgmt: [
    { x: 175, y: 215, label: '1. Actas y listas de verificación', risk: 'Sin registro formal ni trazabilidad, los compromisos se pierden.', control: 'Documentar reuniones mensuales, quórum, hallazgos y responsables con fecha límite.' },
    { x: 300, y: 165, label: '2. Indicadores del SG-SST', risk: 'No analizar incidentes ni tendencias impide prevenir accidentes recurrentes.', control: 'Revisar indicadores, investigaciones de causa raíz y cumplimiento del plan anual.' },
    { x: 315, y: 220, label: '3. Planos e inspecciones de planta', risk: 'Gestionar solo desde el escritorio oculta peligros reales en las áreas.', control: 'Programar inspecciones planeadas en sitio y verificar el cierre efectivo de hallazgos.' },
    { x: 455, y: 185, label: '4. Participación paritaria e imparcial', risk: 'La falta de escucha y confidencialidad rompe la confianza de los trabajadores.', control: 'Garantizar diálogo respetuoso, confidencialidad y representación equilibrada.' }
  ]
};

// Renderiza la escena fotográfica interactiva principal de un curso
export function renderCourseScene(courseId) {
  const scene = COURSE_SCENES[courseId] || COURSE_SCENES[SCENE_ALIAS[courseId]];
  if (!scene) return '';
  const theme = THEMES[scene.theme] || THEMES.elec;
  const photo = COURSE_CARD_PHOTOS[courseId] || SCENE_PHOTOS[scene.theme] || SCENE_PHOTOS.elec;
  const usesThemePhoto = photo === SCENE_PHOTOS[scene.theme];
  const hotspots = usesThemePhoto ? (CALIBRATED_HOTSPOTS[scene.theme] || scene.hotspots) : (scene.hotspots || CALIBRATED_HOTSPOTS[scene.theme]);
  const uid = 'scene-' + courseId + '-' + Math.random().toString(36).slice(2, 6);
  const first = hotspots[0];

  return `
    <section class="sst-iv-card" data-iv-scene="${esc(uid)}" data-course="${esc(courseId)}" data-theme="${esc(scene.theme)}" style="--iv-accent:${theme.accent};--iv-soft:${theme.soft};--iv-dark:${theme.dark};">
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Escena interactiva de planta</span>
          <h3 class="sst-iv-title">${esc(scene.title)}</h3>
          <p class="sst-iv-sub">${esc(scene.subtitle)}</p>
        </div>
        <span class="sst-iv-counter" data-iv-counter>1 / ${hotspots.length} explorados</span>
      </div>

      <div class="sst-iv-photo-stage">
        <img src="${esc(photo)}" alt="${esc(scene.title)}" class="sst-iv-photo" />
        <div class="sst-iv-photo-scrim" aria-hidden="true"></div>
        ${hotspots.map((h, i) => {
          const left = Math.max(8, Math.min(92, Math.round((h.x / 600) * 100)));
          const top = Math.max(12, Math.min(88, Math.round((h.y / 300) * 100)));
          const edgeCls = `${left <= 24 ? ' tip-left' : left >= 74 ? ' tip-right' : ''}${top <= 22 ? ' tip-below' : ''}`;
          return `
            <button type="button" class="sst-photo-pin${edgeCls} ${i === 0 ? 'active visited' : ''}" data-iv-pin="${i}" style="left:${left}%;top:${top}%;" aria-label="${esc(h.label)}">
              <span class="sst-photo-pin-ring" aria-hidden="true"></span>
              <span class="sst-photo-pin-num">${i + 1}</span>
              <span class="sst-photo-pin-tip">${esc(h.label)}</span>
            </button>`;
        }).join('')}
      </div>

      <div class="sst-iv-pills" role="tablist" aria-label="Puntos de la escena">
        ${hotspots.map((h, i) => `
          <button type="button" class="sst-iv-pill ${i === 0 ? 'active' : ''}" data-iv-pin="${i}">${esc(h.label)}</button>
        `).join('')}
      </div>

      <div class="sst-iv-detail" data-iv-detail aria-live="polite">
        ${hotspotDetailHtml(first, 0, hotspots.length)}
      </div>
    </section>`;
}

function hotspotDetailHtml(h, idx, total) {
  return `
    <div class="sst-iv-detail-head">
      <strong>${esc(h.label)}</strong>
      <span class="iui-xs iui-muted">Punto ${idx + 1} de ${total}</span>
    </div>
    <div class="sst-iv-grid">
      <div class="sst-iv-box sst-iv-risk">
        <span><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Qué puede fallar</span>
        <p>${esc(h.risk)}</p>
      </div>
      <div class="sst-iv-box sst-iv-ctrl">
        <span>✓ Control crítico</span>
        <p>${esc(h.control)}</p>
      </div>
    </div>`;
}

// Extrae tarjetas visuales limpias de cada módulo (sin cortes rotos en normas ni ítems sueltos fuera de contexto)
function extractModuleNodes(mod) {
  const nodes = [];
  const labels = ['Concepto clave', 'Control en campo', 'Regla crítica', 'En la práctica'];
  const kps = Array.isArray(mod.keyPoints) ? mod.keyPoints : [];
  kps.forEach((kp, i) => {
    const clean = String(kp).replace(/^Control crítico en campo:\s*/i, '').trim();
    const parts = clean.split(/:\s+/);
    const hasTitle = parts.length > 1 && parts[0].length >= 4 && parts[0].length <= 44;
    const title = hasTitle ? parts[0].trim() : (labels[i] || `Punto clave ${i + 1}`);
    const body = hasTitle ? parts.slice(1).join(': ').trim() : clean;
    nodes.push({ title, body, kind: i === 0 ? 'concept' : i === 1 ? 'control' : 'alert' });
  });
  return nodes.slice(0, 5);
}

// Renderiza la tarjeta visual interactiva de cada módulo: fotografía limpia del tema + selector interactivo de conceptos
export function renderModuleVisual(course, modIndex) {
  const mod = course.modules[modIndex];
  if (!mod) return '';
  const nodes = extractModuleNodes(mod);
  if (!nodes.length) return '';

  const sceneThemeKey = COURSE_SCENES[course.id]?.theme || 'elec';
  const theme = THEMES[sceneThemeKey] || THEMES.elec;
  const photo = modulePhoto(course, modIndex);
  const uid = `mod-${course.id}-${modIndex}`;

  return `
    <section class="sst-iv-card sst-iv-mod" data-iv-mod="${esc(uid)}" style="--iv-accent:${theme.accent};--iv-soft:${theme.soft};--iv-dark:${theme.dark};">
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Guía visual interactiva · Módulo ${modIndex + 1}</span>
          <h3 class="sst-iv-title">${esc(mod.title)}</h3>
          <p class="sst-iv-sub">Recorre cada punto clave con las tarjetas o con el botón Siguiente.</p>
        </div>
        <span class="sst-iv-counter" data-iv-counter>1 / ${nodes.length} vistos</span>
      </div>

      <div class="sst-iv-photo-stage sst-iv-photo-tap sst-iv-photo-mod" data-iv-tap role="button" tabindex="0" aria-label="Toca la imagen para pasar a la siguiente idea">
        <img src="${esc(photo)}" alt="${esc(mod.title)}" class="sst-iv-photo" />
        <div class="sst-iv-photo-scrim" aria-hidden="true"></div>
        <div class="sst-iv-photo-caption" data-iv-caption>
          <span class="sst-iv-cap-step">Idea 1 de ${nodes.length} · Toca la imagen →</span>
          <strong>${esc(nodes[0].title)}</strong>
        </div>
      </div>

      <div class="sst-mod-steps" style="margin-top:0.8rem;" role="tablist" aria-label="Conceptos del módulo ${modIndex + 1}">
        ${nodes.map((n, i) => `
          <button type="button" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" class="sst-mod-step ${i === 0 ? 'active visited' : ''}" data-iv-node="${i}">
            <span class="sst-mod-step-num">${i + 1}</span>
            <span class="sst-mod-step-title">${esc(n.title)}</span>
          </button>`).join('')}
      </div>

      <div class="sst-iv-detail" data-iv-mod-detail aria-live="polite">
        <div class="sst-iv-detail-head">
          <strong>${esc(nodes[0].title)}</strong>
          <span class="iui-xs iui-muted">Concepto 1 de ${nodes.length}</span>
        </div>
        <p class="sst-iv-mod-body">${esc(nodes[0].body)}</p>
      </div>

      <div class="sst-iv-nav-row">
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-iv-prev disabled>← Idea anterior</button>
        <div class="sst-iv-dots" aria-hidden="true">
          ${nodes.map((_, i) => `<span class="sst-iv-dotbtn ${i === 0 ? 'active' : ''}" data-iv-node="${i}"></span>`).join('')}
        </div>
        <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" data-iv-next>${nodes.length <= 1 ? '✓ Ideas revisadas' : 'Siguiente idea →'}</button>
      </div>

      <script type="application/json" data-iv-mod-data>${JSON.stringify(nodes).replace(/</g, '\\u003c')}</script>
    </section>`;
}

// Conecta la interactividad de todas las escenas y mapas visuales mediante delegación global infalible
let globalBound = false;

export function bindInteractiveVisuals(scope) {
  if (!globalBound && typeof document !== 'undefined') {
    globalBound = true;
    document.addEventListener('click', (e) => {
      // 1. Clic en pin o pill de Escena Interactiva
      const pin = e.target.closest('[data-iv-pin]');
      if (pin) {
        const card = pin.closest('[data-iv-scene]');
        if (!card) return;
        const courseId = card.dataset.course;
        const themeKey = card.dataset.theme;
        const sc = COURSE_SCENES[courseId] || COURSE_SCENES[SCENE_ALIAS[courseId]];
        const photo = COURSE_CARD_PHOTOS[courseId] || SCENE_PHOTOS[themeKey];
        const hotspots = photo === SCENE_PHOTOS[themeKey] ? (CALIBRATED_HOTSPOTS[themeKey] || sc?.hotspots || []) : (sc?.hotspots || CALIBRATED_HOTSPOTS[themeKey] || []);
        const idx = Number(pin.dataset.ivPin);
        const h = hotspots[idx];
        if (!h) return;

        const visited = new Set((card.dataset.visited || '0').split(',').filter(Boolean).map(Number));
        visited.add(idx);
        card.dataset.visited = [...visited].join(',');

        card.querySelectorAll('[data-iv-pin]').forEach((el) => {
          const i = Number(el.dataset.ivPin);
          el.classList.toggle('active', i === idx);
          if (visited.has(i)) el.classList.add('visited');
        });

        const detail = card.querySelector('[data-iv-detail]');
        if (detail) {
          detail.innerHTML = hotspotDetailHtml(h, idx, hotspots.length);
          detail.classList.remove('sst-iv-flash');
          void detail.offsetWidth;
          detail.classList.add('sst-iv-flash');
        }

        const counter = card.querySelector('[data-iv-counter]');
        if (counter) {
          if (visited.size >= hotspots.length) {
            counter.textContent = '✓ Escena dominada';
            counter.classList.add('done');
            if (courseId) setMastery(courseId, 'scene');
          } else {
            counter.textContent = `${visited.size} / ${hotspots.length} explorados`;
          }
        }
        return;
      }

      // 2. Clic en nodo o botones Anterior/Siguiente de Ruta Visual de Módulo
      const modCard = e.target.closest('[data-iv-mod]');
      if (modCard) {
        const nodeBtn = e.target.closest('[data-iv-node]');
        const prevBtn = e.target.closest('[data-iv-prev]');
        const nextBtn = e.target.closest('[data-iv-next], [data-iv-tap]');
        if (!nodeBtn && !prevBtn && !nextBtn) return;

        const dataEl = modCard.querySelector('[data-iv-mod-data]');
        if (!dataEl) return;
        let nodes = [];
        try { nodes = JSON.parse(dataEl.textContent || '[]'); } catch { return; }
        if (!nodes.length) return;

        let cur = Number(modCard.dataset.cur || 0);
        if (nodeBtn) cur = Number(nodeBtn.dataset.ivNode);
        else if (prevBtn) cur = Math.max(0, cur - 1);
        else if (nextBtn) cur = Math.min(nodes.length - 1, cur + 1);
        modCard.dataset.cur = String(cur);

        const visited = new Set((modCard.dataset.visited || '0').split(',').filter(Boolean).map(Number));
        visited.add(cur);
        modCard.dataset.visited = [...visited].join(',');

        modCard.querySelectorAll('[data-iv-node]').forEach((el) => {
          const i = Number(el.dataset.ivNode);
          const isCur = i === cur;
          el.classList.toggle('active', isCur);
          if (el.getAttribute('role') === 'tab') el.setAttribute('aria-selected', isCur ? 'true' : 'false');
          if (visited.has(i)) el.classList.add('visited');
        });

        const pBtn = modCard.querySelector('[data-iv-prev]');
        const nBtn = modCard.querySelector('[data-iv-next]');
        if (pBtn) pBtn.disabled = cur <= 0;
        if (nBtn) {
          nBtn.disabled = cur >= nodes.length - 1;
          nBtn.textContent = cur >= nodes.length - 1 ? '✓ Ideas revisadas' : 'Siguiente idea →';
        }

        const n = nodes[cur];
        const cap = modCard.querySelector('[data-iv-caption]');
        if (cap && n) {
          cap.innerHTML = `<span class="sst-iv-cap-step">Idea ${cur + 1} de ${nodes.length}${cur < nodes.length - 1 ? ' · Toca la imagen →' : ' · ✓ Completado'}</span><strong>${esc(n.title)}</strong>`;
        }
        const detail = modCard.querySelector('[data-iv-mod-detail]');
        if (detail && n) {
          detail.innerHTML = `
            <div class="sst-iv-detail-head">
              <strong>${esc(n.title)}</strong>
              <span class="iui-xs iui-muted">Concepto ${cur + 1} de ${nodes.length}</span>
            </div>
            <p class="sst-iv-mod-body">${esc(n.body)}</p>`;
          detail.classList.remove('sst-iv-flash');
          void detail.offsetWidth;
          detail.classList.add('sst-iv-flash');
        }
        const counter = modCard.querySelector('[data-iv-counter]');
        if (counter) {
          counter.textContent = visited.size >= nodes.length ? '✓ Módulo explorado' : `${visited.size} / ${nodes.length} vistos`;
          if (visited.size >= nodes.length) counter.classList.add('done');
        }
      }
    });
  }

  bindSimulators(scope);
  bindModuleVideos(scope);
  bindMiniGames(scope);
  bindFlashcards(scope);
  bindExtraGames(scope);
  bindProblemSolutions(scope);
  bindMatchGames(scope);
  bindInspectorGames(scope);
  bindMobileInteractivity();
  scope?.querySelectorAll('[data-commit-select]').forEach((sel) => {
    const key = 'sst_commit_' + sel.dataset.course;
    const out = sel.closest('.sst-commit-box')?.querySelector('[data-commit-saved]');
    try {
      const prev = localStorage.getItem(key);
      if (prev) {
        sel.value = prev;
        if (out) out.textContent = '✓ Compromiso guardado para tu próximo turno.';
      }
    } catch { /* noop */ }
    sel.addEventListener('change', () => {
      try { localStorage.setItem(key, sel.value); } catch { /* noop */ }
      if (out) out.textContent = sel.value ? '✓ Compromiso guardado para tu próximo turno.' : '';
    });
  });

  // Descarga de Guía de Bolsillo SST en PDF (1 página limpia para llevar a planta)
  scope?.querySelectorAll('[data-pocket-pdf]').forEach((btn) => {
    if (btn.dataset.pdfBound) return;
    btn.dataset.pdfBound = '1';
    btn.addEventListener('click', () => {
      const jsPDF = window.jspdf?.jsPDF;
      if (!jsPDF) return window.print();
      const details = btn.closest('details');
      let items = [];
      try { items = JSON.parse(details?.querySelector('[data-pocket-items]')?.textContent || '[]'); } catch { /* noop */ }
      const doc = new jsPDF({ unit: 'mm', format: 'letter' });
      const title = btn.dataset.title || 'Curso SST';
      const reg = btn.dataset.reg || '';
      let commit = '';
      try { commit = localStorage.getItem('sst_commit_' + btn.dataset.course) || ''; } catch { /* noop */ }

      doc.setFillColor(11, 27, 51);
      doc.rect(0, 0, 216, 30, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(15);
      doc.text('GUÍA DE BOLSILLO SST · REGLAS DE ORO EN PLANTA', 16, 13);
      doc.setFontSize(11);
      doc.text(title, 16, 22);

      let y = 40;
      if (reg) {
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(9);
        const rLines = doc.splitTextToSize('Normativa de referencia: ' + reg, 184);
        doc.text(rLines, 16, y);
        y += rLines.length * 4.5 + 4;
      }

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text('Lista de verificación antes de cada tarea:', 16, y);
      y += 7;
      doc.setFontSize(10);
      items.forEach((it, idx) => {
        const lines = doc.splitTextToSize(`[  ] ${idx + 1}. ${it}`, 182);
        doc.text(lines, 16, y);
        y += lines.length * 5.2 + 2.5;
      });

      if (commit) {
        y += 4;
        doc.setFillColor(240, 253, 244);
        doc.rect(14, y - 4, 188, 18, 'F');
        doc.setTextColor(20, 83, 45);
        doc.setFontSize(10);
        doc.text('Mi compromiso para el próximo turno:', 18, y + 2);
        doc.setFontSize(9.5);
        doc.text(doc.splitTextToSize(commit, 180), 18, y + 8);
      }

      doc.save(`Guia-Bolsillo-${btn.dataset.course || 'sst'}.pdf`);
    });
  });
}


// =====================================================================
// SIMULADORES INTERACTIVOS Y SEGUIMIENTO DE DOMINIO ("LO QUE APRENDISTE")
// =====================================================================
const MASTERY_KEY = 'sst_mastery_v1';

export function getMastery(courseId) {
  try {
    return JSON.parse(localStorage.getItem(MASTERY_KEY) || '{}')[courseId] || { scene: false, sim: false };
  } catch {
    return { scene: false, sim: false };
  }
}

function setMastery(courseId, key) {
  try {
    const all = JSON.parse(localStorage.getItem(MASTERY_KEY) || '{}');
    all[courseId] = { ...(all[courseId] || {}), [key]: true };
    localStorage.setItem(MASTERY_KEY, JSON.stringify(all));
  } catch {
    /* sin almacenamiento */
  }
}

// Qué tipo de simulador corresponde a cada uno de los cursos
const SIM_BY_COURSE = {
  'trabajo-caliente': 'lel',
  'observador-fuego': 'lel',
  'seguridad-soldadura-corte': 'lel',
  'aparejador-cargas': 'sling',
  'almacenamiento-apilamiento-cargas': 'bodega',
  'loto-bloqueo': 'loto',
  'loto-operarios': 'loto',
  'aislamiento-energias-avanzado': 'loto',
  'riesgo-electrico-no-electricistas': 'elec',
  'herramientas-electricas': 'inspect',
  'mecanica-basica': 'mecanica',
  'manipulacion-alimentos': 'temp',
  'sustancias-quimicas': 'sga',
  'manejo-amoniaco': 'nh3',
  andamiero: 'scaffold',
  copasst: 'mgmt',
  'comite-convivencia-laboral': 'mgmt',
  'primeros-auxilios-svb': 'svb',
  'brigada-emergencias': 'brigada'
};

export function renderCourseSimulator(courseId) {
  const type = SIM_BY_COURSE[courseId] || 'loto';
  const done = getMastery(courseId).sim;

  if (type === 'lel') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="lel" data-course="${esc(courseId)}" style="--iv-accent:#ea580c;--iv-soft:#ffedd5;--iv-dark:#7c2d12;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador práctico</span>
            <h3 class="sst-iv-title">Detector Portátil de Gases (% LEL y O₂)</h3>
            <p class="sst-iv-sub">Arrastra el detector por la pantalla (o toca cualquier punto) para medir gases en zonas altas, medias y bajas. Si encuentras fuga, ventila y vuelve a medir.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : 'Mide las 3 zonas'}</span>
        </div>
        <div class="sst-sim-body">
          <div class="sst-gas-toolbar">
            <label class="sst-sim-label sst-gas-env-label">Escenario industrial:
              <select class="iui-select" data-lel-env>
                <option value="area">Área abierta / taller de planta</option>
                <option value="tank">Interior de tanque (3 niveles)</option>
                <option value="pipe">Tubería y brida antes de cortar</option>
              </select>
            </label>
            <div class="sst-gas-actions">
              <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" data-lel-vent>Ventilar / purgar</button>
              <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-lel-sound aria-pressed="false">Alarma: OFF</button>
            </div>
          </div>

          <div class="sst-gas-stage" data-lel-stage role="application" aria-label="Escena interactiva para mover el detector de gases">
            <div class="sst-gas-scene" data-lel-scene></div>
            <div class="sst-gas-hint" data-lel-hint>Arrastra el detector o toca un punto para medir</div>
            <div class="sst-gas-device ok" data-lel-probe style="left:50%;top:54%;" tabindex="0" aria-label="Detector portátil de gases arrastrable">
              <div class="sst-gas-led" data-lel-led></div>
              <div class="sst-gas-brand">MULTI-GAS SST</div>
              <div class="sst-gas-lcd">
                <div class="sst-gas-lcd-row"><span>LEL</span><strong data-lel-lcd-lel>0%</strong></div>
                <div class="sst-gas-lcd-row"><span>O₂</span><strong data-lel-lcd-o2>20.9%</strong></div>
              </div>
              <div class="sst-gas-grille"><span></span><span></span><span></span></div>
              <div class="sst-gas-reticle" aria-hidden="true"></div>
            </div>
          </div>

          <div class="sst-gas-bottom">
            <div class="sst-gas-zones" data-lel-zones></div>
            <div class="sst-gas-quick">
              <span class="iui-xs iui-muted">Mover rápido:</span>
              <button type="button" class="sst-gas-qbtn" data-lel-jump="0">Zona alta</button>
              <button type="button" class="sst-gas-qbtn" data-lel-jump="1">Zona media</button>
              <button type="button" class="sst-gas-qbtn" data-lel-jump="2">Zona baja</button>
            </div>
          </div>

          <div class="sst-sim-meter ok" data-lel-meter aria-live="polite">
            <div class="sst-gas-meter-top">
              <div class="sst-sim-readout" data-lel-readout>0 % LEL · 20,9 % O₂</div>
              <span class="sst-gas-spot" data-lel-spot>Punto: Zona de trabajo ventilada</span>
            </div>
            <div class="sst-sim-status" data-lel-status>SEGURO (0 % LEL · 20,9 % O₂) — Apto para autorizar si se cumplen los demás controles.</div>
          </div>
        </div>
      </section>`;
  }

  if (type === 'sling') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="sling" data-course="${esc(courseId)}" style="--iv-accent:#ca8a04;--iv-soft:#fef9c3;--iv-dark:#713f12;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador práctico</span>
            <h3 class="sst-iv-title">Calculadora Visual de Ángulo de Eslingas (Carga: 1.000 kg)</h3>
            <p class="sst-iv-sub">Reduce el ángulo horizontal y observa cómo se dispara la tensión en cada ramal.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : 'Mueve el ángulo'}</span>
        </div>
        <div class="sst-sim-body">
          <svg viewBox="0 0 420 170" class="sst-iv-svg" style="max-height:170px;background:#fefce8;border-radius:10px;border:1px solid #fde047;">
            <circle cx="210" cy="24" r="7" fill="#334155"/>
            <line data-sling-l x1="210" y1="24" x2="155" y2="115" stroke="#16a34a" stroke-width="5"/>
            <line data-sling-r x1="210" y1="24" x2="265" y2="115" stroke="#16a34a" stroke-width="5"/>
            <rect x="135" y="115" width="150" height="40" rx="6" fill="#475569"/>
            <text x="210" y="140" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">CARGA: 1.000 kg</text>
          </svg>
          <div class="sst-sim-controls">
            <label class="sst-sim-label">Ángulo horizontal: <strong data-sling-ang>60°</strong>
              <input type="range" min="25" max="90" step="5" value="60" data-sling-range class="sst-sim-range" />
            </label>
            <div class="sst-sim-meter ok" data-sling-meter aria-live="polite">
              <div class="sst-sim-readout" data-sling-tension>577 kg / ramal</div>
              <div class="sst-sim-status" data-sling-status>Ángulo recomendado (≥ 60°): tensión controlada y estable.</div>
            </div>
          </div>
        </div>
      </section>`;
  }

  if (type === 'temp') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="temp" data-course="${esc(courseId)}" style="--iv-accent:#16a34a;--iv-soft:#dcfce7;--iv-dark:#14532d;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador práctico</span>
            <h3 class="sst-iv-title">Termómetro Digital Arrastrable en Cocina y Cuarto Frío (BPM)</h3>
            <p class="sst-iv-sub">Arrastra el termómetro de punción (o toca cada alimento) para medir los 4 puntos críticos e identificar la Zona de Peligro (5 °C – 59 °C).</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : '0 / 4 puntos medidos'}</span>
        </div>
        <div class="sst-sim-body">
          <div class="sst-gas-stage sst-temp-stage" data-temp-stage role="application" aria-label="Escena interactiva de cocina para medir temperaturas con termómetro">
            <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
              <rect width="640" height="360" fill="#0f172a"/>
              <rect x="0" y="230" width="640" height="130" fill="#1e293b"/>
              <line x1="0" y1="230" x2="640" y2="230" stroke="#475569" stroke-width="2"/>
              <!-- 1. Cuarto frío -->
              <rect x="28" y="48" width="136" height="170" rx="10" fill="#1e3a5f" stroke="#38bdf8" stroke-width="2.5"/>
              <rect x="44" y="96" width="104" height="34" rx="5" fill="#bae6fd" opacity="0.22"/>
              <rect x="44" y="144" width="104" height="34" rx="5" fill="#bae6fd" opacity="0.22"/>
              <text x="96" y="74" text-anchor="middle" fill="#bae6fd" font-size="11.5" font-weight="800">CUARTO FRÍO</text>
              <text x="96" y="206" text-anchor="middle" fill="#7dd3fc" font-size="10.5">Lácteos y carnes</text>
              <!-- 2. Mesón descongelación (Zona de peligro) -->
              <rect x="190" y="182" width="136" height="48" rx="6" fill="#475569" stroke="#94a3b8" stroke-width="2"/>
              <ellipse cx="258" cy="172" rx="44" ry="18" fill="#fca5a5" stroke="#ef4444" stroke-width="2"/>
              <text x="258" y="138" text-anchor="middle" fill="#fecaca" font-size="11.5" font-weight="800">MESÓN AMBIENTE</text>
              <text x="258" y="152" text-anchor="middle" fill="#fca5a5" font-size="10">Pollo descongelando</text>
              <!-- 3. Baño maría -->
              <rect x="352" y="168" width="124" height="62" rx="8" fill="#334155" stroke="#f59e0b" stroke-width="2.5"/>
              <rect x="364" y="178" width="100" height="24" rx="4" fill="#d97706" opacity="0.7"/>
              <text x="414" y="146" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="800">BAÑO MARÍA</text>
              <text x="414" y="160" text-anchor="middle" fill="#fcd34d" font-size="10">Sopa en servicio</text>
              <!-- 4. Plancha / Cocción -->
              <rect x="498" y="172" width="118" height="58" rx="8" fill="#3f1d1d" stroke="#f97316" stroke-width="2.5"/>
              <ellipse cx="557" cy="172" rx="38" ry="14" fill="#b45309" stroke="#fdba74" stroke-width="2"/>
              <text x="557" y="138" text-anchor="middle" fill="#fed7aa" font-size="11.5" font-weight="800">PLANCHA COCCIÓN</text>
              <text x="557" y="152" text-anchor="middle" fill="#fdba74" font-size="10">Pechuga asada</text>
              <text x="320" y="310" text-anchor="middle" fill="#94a3b8" font-size="12" font-weight="600">Arrastra la sonda del termómetro sobre cada estación para verificar cadena fría y caliente</text>
            </svg>
            <div class="sst-gas-hint" data-temp-hint>Arrastra el termómetro o toca un alimento</div>
            <div class="sst-gas-device sst-temp-probe ok" data-temp-probe style="left:15%;top:42%;" tabindex="0" aria-label="Termómetro digital arrastrable">
              <div class="sst-gas-led"></div>
              <div class="sst-gas-brand">TERMÓMETRO BPM</div>
              <div class="sst-gas-lcd">
                <div class="sst-gas-lcd-row"><span>TEMP</span><strong data-temp-lcd>3 °C</strong></div>
              </div>
              <div class="sst-temp-needle" aria-hidden="true"></div>
            </div>
          </div>
          <div class="sst-gas-bottom">
            <div class="sst-gas-zones" data-temp-zones></div>
            <div class="sst-gas-quick">
              <span class="iui-xs iui-muted">Medir:</span>
              <button type="button" class="sst-gas-qbtn" data-temp-jump="0">Cuarto frío</button>
              <button type="button" class="sst-gas-qbtn" data-temp-jump="1">Mesón</button>
              <button type="button" class="sst-gas-qbtn" data-temp-jump="2">Baño maría</button>
              <button type="button" class="sst-gas-qbtn" data-temp-jump="3">Plancha</button>
            </div>
          </div>
          <div class="sst-sim-meter ok" data-temp-meter aria-live="polite">
            <div class="sst-sim-readout" data-temp-readout>3 °C — REFRIGERACIÓN SEGURA (≤ 4 °C)</div>
            <div class="sst-sim-status" data-temp-status>Cadena de frío adecuada: frena la multiplicación bacteriana.</div>
          </div>
        </div>
      </section>`;
  }

  if (type === 'sga') {
    const items = [
      { id: 'flam', icon: '🔥', name: 'Inflamable', desc: 'Solventes, alcoholes, combustibles. Mantener lejos de chispas, calor y oxidantes; usar conexión a tierra al trasvasar.' },
      { id: 'corr', icon: '🧪', name: 'Corrosivo', desc: 'Ácidos y bases fuertes (soda cáustica). Causa quemaduras graves en piel/ojos; usar careta, guantes de nitrilo/neopreno y ubicar ducha lavaojos.' },
      { id: 'tox', icon: '☠️', name: 'Toxicidad aguda', desc: 'Puede ser mortal por inhalación, ingestión o contacto. Exige ventilación localizada, protección respiratoria según FDS y almacenamiento bajo llave.' },
      { id: 'env', icon: '🌿', name: 'Peligro ambiental', desc: 'Tóxico para organismos acuáticos. Jamás verter a drenajes; almacenar siempre sobre diques o estibas de contención con kit antiderrames.' }
    ];
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="sga" data-course="${esc(courseId)}" style="--iv-accent:#16a34a;--iv-soft:#dcfce7;--iv-dark:#14532d;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador SGA interactivo</span>
            <h3 class="sst-iv-title">Selector de Pictogramas y Controles SGA</h3>
            <p class="sst-iv-sub">Toca cada rombo SGA para ver el peligro real y las barreras obligatorias en planta.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : '1 / 4 revisados'}</span>
        </div>
        <div class="sst-sga-grid">
          ${items.map((it, idx) => `
            <button type="button" class="sst-sga-btn ${idx === 0 ? 'active' : ''}" data-sga-idx="${idx}" data-sga-name="${esc(it.name)}" data-sga-desc="${esc(it.desc)}">
              <span class="sst-sga-diamond" aria-hidden="true"><span>${it.icon}</span></span>
              <strong>${esc(it.name)}</strong>
            </button>`).join('')}
        </div>
        <div class="sst-sim-meter ok" data-sga-out aria-live="polite">
          <strong>${esc(items[0].name)}:</strong> ${esc(items[0].desc)}
        </div>
      </section>`;
  }

  if (type === 'nh3') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="nh3" data-course="${esc(courseId)}" style="--iv-accent:#0284c7;--iv-soft:#e0f2fe;--iv-dark:#0c4a6e;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador táctico NH₃</span>
            <h3 class="sst-iv-title">Mapa de Fuga de Amoniaco con Veleta Dinámica</h3>
            <p class="sst-iv-sub">Observa hacia dónde sopla el viento y arrastra al operario (o toca el mapa) hasta un <strong>Punto de Encuentro seguro</strong> sin cruzar la nube tóxica.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : '0 / 3 escenarios'}</span>
        </div>
        <div class="sst-sim-body">
          <div class="sst-gas-toolbar">
            <label class="sst-sim-label sst-gas-env-label">Dirección del viento (veleta):
              <select class="iui-select" data-nh3-wind>
                <option value="E">Escenario 1: Viento hacia el ESTE (→)</option>
                <option value="S">Escenario 2: Viento hacia el SUR (↓)</option>
                <option value="NW">Escenario 3: Viento hacia el NOROESTE (↖)</option>
              </select>
            </label>
            <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" data-nh3-reset>Reiniciar posición</button>
          </div>
          <div class="sst-gas-stage sst-nh3-stage" data-nh3-stage role="application" aria-label="Mapa interactivo de evacuación por fuga de amoníaco">
            <div class="sst-gas-scene" data-nh3-scene></div>
            <div class="sst-gas-hint" data-nh3-hint>Arrastra al operario hacia un punto seguro (contra o perpendicular al viento)</div>
            <div class="sst-nh3-worker ok" data-nh3-worker style="left:50%;top:50%;" tabindex="0" aria-label="Operario arrastrable">
              <span class="sst-nh3-wico">👷</span>
              <span class="sst-nh3-wppm" data-nh3-ppm>0 ppm</span>
            </div>
          </div>
          <div class="sst-sim-meter" data-nh3-out aria-live="polite" style="margin-top:0.7rem;">Mueve al operario lejos de la nube de NH₃ hasta uno de los Puntos de Encuentro seguros.</div>
        </div>
      </section>`;
  }

  if (type === 'inspect') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="inspect" data-course="${esc(courseId)}" style="--iv-accent:#0f766e;--iv-soft:#ccfbf1;--iv-dark:#134e4a;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador visual preoperacional</span>
            <h3 class="sst-iv-title">Inspección Táctil en Banco de Trabajo (Pulidora)</h3>
            <p class="sst-iv-sub">Toca directamente las <strong>3 fallas críticas</strong> sobre el dibujo para colocar etiqueta <strong>"Fuera de Servicio"</strong> antes de probar el arranque.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : '0 / 3 fallas marcadas'}</span>
        </div>
        <div class="sst-sim-body">
          <div class="sst-gas-stage sst-bench-stage" data-insp-stage>
            <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
              <rect width="640" height="320" fill="#0f172a"/>
              <rect x="30" y="210" width="580" height="22" rx="4" fill="#475569"/>
              <rect x="65" y="232" width="18" height="72" fill="#334155"/>
              <rect x="557" y="232" width="18" height="72" fill="#334155"/>
              <!-- Cuerpo pulidora -->
              <rect x="225" y="135" width="145" height="44" rx="10" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
              <rect x="370" y="144" width="64" height="26" rx="6" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
              <rect x="276" y="102" width="14" height="34" rx="4" fill="#334155"/>
              <!-- Disco fisurado sin guarda -->
              <circle cx="195" cy="158" r="46" fill="#64748b" stroke="#cbd5e1" stroke-width="3"/>
              <circle cx="195" cy="158" r="12" fill="#1e293b"/>
              <path d="M 195 112 L 204 134 L 188 148" fill="none" stroke="#ef4444" stroke-width="3"/>
              <path d="M 146 122 A 54 54 0 0 1 240 122" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 5"/>
              <text x="195" y="88" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="800">SIN GUARDA / DISCO FISURADO</text>
              <!-- Cable con empalme cinta -->
              <path d="M 434 157 C 480 157, 488 196, 540 196" fill="none" stroke="#94a3b8" stroke-width="6"/>
              <rect x="472" y="172" width="32" height="14" rx="3" fill="#ef4444" transform="rotate(24 488 179)"/>
              <text x="498" y="150" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="800">CABLE EMPALMADO</text>
              <!-- Clavija sin polo a tierra -->
              <rect x="540" y="182" width="36" height="28" rx="4" fill="#1e293b" stroke="#cbd5e1" stroke-width="2"/>
              <line x1="576" y1="190" x2="594" y2="190" stroke="#e2e8f0" stroke-width="3"/>
              <line x1="576" y1="202" x2="594" y2="202" stroke="#e2e8f0" stroke-width="3"/>
              <text x="562" y="256" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">SIN POLO A TIERRA</text>
              <!-- Careta facial segura -->
              <rect x="70" y="148" width="54" height="58" rx="14" fill="#0ea5e9" opacity="0.28" stroke="#38bdf8" stroke-width="2"/>
              <text x="97" y="256" text-anchor="middle" fill="#86efac" font-size="11" font-weight="700">CARETA FACIAL OK</text>
            </svg>
            <button type="button" class="sst-bench-pin" data-insp-pin="guard" data-hazard="1" style="left:32%;top:38%;">1. Sin guarda / disco</button>
            <button type="button" class="sst-bench-pin" data-insp-pin="cable" data-hazard="1" style="left:72%;top:48%;">2. Empalme cinta</button>
            <button type="button" class="sst-bench-pin" data-insp-pin="plug" data-hazard="1" style="left:78%;top:72%;">3. Sin tierra</button>
            <button type="button" class="sst-bench-pin safe-pin" data-insp-pin="ppe" data-hazard="0" style="left:20%;top:66%;">Careta OK</button>
          </div>
          <div class="sst-gas-actions" style="margin-top:0.75rem;">
            <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-insp-run>Verificar y probar arranque</button>
            <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-insp-reset>Limpiar etiquetas</button>
          </div>
          <div class="sst-sim-meter" data-insp-out aria-live="polite" style="margin-top:0.65rem;">Toca las 3 fallas críticas en el banco de trabajo para etiquetarlas como "Fuera de Servicio".</div>
        </div>
      </section>`;
  }

  if (type === 'elec') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="elec" data-course="${esc(courseId)}" style="--iv-accent:#2563eb;--iv-soft:#dbeafe;--iv-dark:#1e3a8a;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador visual RETIE</span>
            <h3 class="sst-iv-title">Inspección Visual de Riesgo Eléctrico en Planta</h3>
            <p class="sst-iv-sub">Toca las <strong>3 condiciones eléctricas peligrosas</strong> en la escena para señalizar <strong>"Detener y Reportar"</strong> (sin tocar partes energizadas).</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : '0 / 3 peligros detectados'}</span>
        </div>
        <div class="sst-sim-body">
          <div class="sst-gas-stage sst-bench-stage" data-elec-stage>
            <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
              <rect width="640" height="320" fill="#0f172a"/>
              <rect x="0" y="232" width="640" height="88" fill="#1e293b"/>
              <!-- Tablero 440 V abierto -->
              <rect x="74" y="54" width="128" height="156" rx="6" fill="#334155" stroke="#ef4444" stroke-width="3"/>
              <rect x="90" y="76" width="96" height="110" fill="#0f172a"/>
              <rect x="104" y="92" width="24" height="32" fill="#f59e0b"/>
              <rect x="140" y="92" width="24" height="32" fill="#ef4444"/>
              <path d="M 134 142 L 122 162 L 136 162 L 126 180" fill="none" stroke="#facc15" stroke-width="3"/>
              <text x="138" y="42" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="800">TABLERO 440 V ABIERTO</text>
              <!-- Cajas bloqueando el frente -->
              <rect x="234" y="170" width="94" height="62" rx="4" fill="#b45309" stroke="#fcd34d" stroke-width="2"/>
              <text x="281" y="205" text-anchor="middle" fill="#fef3c7" font-size="10.5" font-weight="800">ESTIBA / CAJAS</text>
              <text x="281" y="156" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">OBSTRUYE ACCESO</text>
              <!-- Charco de agua + cable pelado -->
              <ellipse cx="476" cy="264" rx="108" ry="26" fill="#0284c7" opacity="0.45" stroke="#38bdf8" stroke-width="2"/>
              <path d="M 380 248 Q 450 278 552 252" fill="none" stroke="#ef4444" stroke-width="5"/>
              <text x="476" y="226" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="800">CABLE PELADO EN PISO HÚMEDO</text>
              <!-- Señalización correcta -->
              <polygon points="552,66 588,128 516,128" fill="#facc15" stroke="#0f172a" stroke-width="3"/>
              <text x="552" y="116" text-anchor="middle" fill="#0f172a" font-size="22" font-weight="900">⚡</text>
              <text x="552" y="148" text-anchor="middle" fill="#86efac" font-size="10.5" font-weight="700">SEÑAL RETIE OK</text>
            </svg>
            <button type="button" class="sst-bench-pin" data-elec-pin="panel" data-hazard="1" style="left:24%;top:40%;">1. Tablero abierto</button>
            <button type="button" class="sst-bench-pin" data-elec-pin="blocked" data-hazard="1" style="left:46%;top:62%;">2. Acceso obstruido</button>
            <button type="button" class="sst-bench-pin" data-elec-pin="wet" data-hazard="1" style="left:72%;top:80%;">3. Cable en agua</button>
            <button type="button" class="sst-bench-pin safe-pin" data-elec-pin="sign" data-hazard="0" style="left:80%;top:32%;">Señal OK</button>
          </div>
          <div class="sst-gas-actions" style="margin-top:0.75rem;">
            <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-elec-run>Validar reporte a Mantenimiento Eléctrico</button>
          </div>
          <div class="sst-sim-meter" data-elec-out aria-live="polite" style="margin-top:0.65rem;">Toca los 3 peligros eléctricos en la escena (nunca intentes manipular ni reponer breakers sin habilitación).</div>
        </div>
      </section>`;
  }

  if (type === 'scaffold') {
    const scenarios = [
      {
        id: 'blando',
        label: '1. Terreno blando exterior (6 m de altura)',
        desc: 'Armado de andamio tubular de 3 cuerpos sobre suelo no pavimentado. Selecciona todos los elementos obligatorios antes de autorizar la Tarjeta Verde.',
        required: ['base', 'diag', 'anchor', 'guard', 'ladder'],
        extraHint: 'En terreno blando, sin durmientes ni placas base una pata se hunde y vuelca toda la estructura.'
      },
      {
        id: 'viento',
        label: '2. Andamio cubierto con lona o malla en zona de viento',
        desc: 'La lona actúa como una vela y multiplica la fuerza del viento sobre la estructura. Configura los controles exigidos.',
        required: ['base', 'diag', 'anchor', 'guard', 'ladder', 'wind'],
        extraHint: 'Cubrir con lona exige reforzar anclajes según fabricante y suspender trabajo con viento fuerte o tormenta.'
      },
      {
        id: 'movil',
        label: '3. Andamio móvil (sobre ruedas) en bodega',
        desc: 'Trabajo de mantenimiento en piso firme a 4 m de altura usando andamio rodante.',
        required: ['brakes', 'diag', 'guard', 'ladder'],
        extraHint: 'En andamio móvil: frenos bloqueados en las 4 ruedas, piso nivelado y nunca mover con personas o herramientas arriba.'
      },
      {
        id: 'electrico',
        label: '4. Armado cerca de líneas eléctricas energizadas',
        desc: 'Armado de andamio metálico a 5 m de fachada con red eléctrica cercana.',
        required: ['base', 'diag', 'anchor', 'guard', 'ladder', 'elec'],
        extraHint: 'Antes de armar cerca de líneas energizadas se exige distancia segura RETIE o desenergización y permiso de trabajo.'
      }
    ];
    const parts = [
      { key: 'base', name: 'Durmientes y placas base niveladas', risk: 'Hundimiento y volcamiento por terreno blando.' },
      { key: 'brakes', name: 'Frenos bloqueados en las 4 ruedas (sin mover con gente)', risk: 'Desplazamiento súbito y caída del trabajador.' },
      { key: 'diag', name: 'Diagonales / crucetas completas en todos los cuerpos', risk: 'Deformación lateral y colapso estructural.' },
      { key: 'anchor', name: 'Anclajes firmes a columnas/vigas estructurales', risk: 'Volcamiento por esbeltez o empuje lateral.' },
      { key: 'guard', name: 'Plataformas completas, barandas (sup./int.) y rodapié', risk: 'Caída de personas (≥ 2,00 m) y caída de herramientas.' },
      { key: 'ladder', name: 'Escalera interna o integrada (nunca subir por crucetas)', risk: 'Caída libre durante el ascenso o descenso.' },
      { key: 'wind', name: 'Anclajes reforzados para lona + control de viento/clima', risk: 'Efecto vela que arranca el andamio de la fachada.' },
      { key: 'elec', name: 'Distancia segura RETIE / desenergización + permiso Alturas', risk: 'Arco eléctrico o electrocución al manipular tubos metálicos.' }
    ];
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="scaffold" data-course="${esc(courseId)}" style="--iv-accent:#d97706;--iv-soft:#fef3c7;--iv-dark:#78350f;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador interactivo · 4 situaciones de obra</span>
            <h3 class="sst-iv-title">Simulador de Armado Seguro de Andamios</h3>
            <p class="sst-iv-sub">Elige una situación real, instala visualmente los componentes de seguridad y verifica si el andamio merece <strong>Tarjeta Verde</strong> o <strong>Tarjeta Roja</strong>.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : '0 / 4 situaciones'}</span>
        </div>

        <div class="sst-scaf-top">
          <label class="iui-label" style="margin:0 0 0.35rem; display:block;">Situación de trabajo:</label>
          <select class="iui-select" data-scaf-scene>
            ${scenarios.map((s) => `<option value="${esc(s.id)}">${esc(s.label)}</option>`).join('')}
          </select>
          <p class="iui-xs iui-muted" data-scaf-desc style="margin:0.45rem 0 0;">${esc(scenarios[0].desc)}</p>
        </div>

        <div class="sst-scaf-layout">
          <div class="sst-scaf-stage">
            <svg viewBox="0 0 360 240" class="sst-scaf-svg" role="img" aria-label="Diagrama vivo del armado de andamio">
              <!-- Fondo cielo/suelo -->
              <rect x="0" y="0" width="360" height="202" fill="#f8fafc" />
              <rect x="0" y="202" width="360" height="38" fill="#cbd5e1" />
              <!-- Pared/Estructura derecha -->
              <rect x="275" y="18" width="68" height="184" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2" />
              <!-- Líneas eléctricas (solo visibles en escenario eléctrico) -->
              <g data-svg-elec-hazard style="display:none;">
                <line x1="20" y1="36" x2="120" y2="36" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="6 4" />
                <text x="20" y="28" fill="#dc2626" font-size="10" font-weight="700">LÍNEA ENERGIZADA (RETIE)</text>
              </g>
              <!-- Viento (solo visible en escenario viento) -->
              <g data-svg-wind-hazard style="display:none;">
                <path d="M18 74 Q48 64 78 74 M18 92 Q54 82 86 92" stroke="#0284c7" stroke-width="2.5" fill="none" stroke-linecap="round" />
                <text x="18" y="60" fill="#0284c7" font-size="10" font-weight="700">VIENTO + LONA</text>
              </g>
              <!-- Durmientes y placas base -->
              <g data-svg-part="base" style="opacity:0.15;">
                <rect x="108" y="196" width="36" height="8" rx="2" fill="#92400e" />
                <rect x="216" y="196" width="36" height="8" rx="2" fill="#92400e" />
                <rect x="118" y="190" width="16" height="6" fill="#475569" />
                <rect x="226" y="190" width="16" height="6" fill="#475569" />
              </g>
              <!-- Ruedas con freno (escenario móvil) -->
              <g data-svg-part="brakes" style="display:none; opacity:0.2;">
                <circle cx="126" cy="197" r="7" fill="#1e293b" />
                <circle cx="234" cy="197" r="7" fill="#1e293b" />
                <rect x="115" y="192" width="6" height="5" fill="#16a34a" />
                <rect x="223" y="192" width="6" height="5" fill="#16a34a" />
              </g>
              <!-- Parales verticales y horizontales base -->
              <line x1="126" y1="68" x2="126" y2="192" stroke="#334155" stroke-width="5" />
              <line x1="234" y1="68" x2="234" y2="192" stroke="#334155" stroke-width="5" />
              <line x1="126" y1="132" x2="234" y2="132" stroke="#475569" stroke-width="4" />
              <line x1="126" y1="186" x2="234" y2="186" stroke="#475569" stroke-width="4" />
              <!-- Diagonales / Crucetas -->
              <g data-svg-part="diag" style="opacity:0.12;">
                <line x1="126" y1="132" x2="234" y2="186" stroke="#2563eb" stroke-width="3" />
                <line x1="234" y1="132" x2="126" y2="186" stroke="#2563eb" stroke-width="3" />
                <line x1="126" y1="76" x2="234" y2="132" stroke="#2563eb" stroke-width="3" />
                <line x1="234" y1="76" x2="126" y2="132" stroke="#2563eb" stroke-width="3" />
              </g>
              <!-- Anclajes a pared -->
              <g data-svg-part="anchor" style="opacity:0.12;">
                <line x1="234" y1="86" x2="275" y2="86" stroke="#0f766e" stroke-width="4" />
                <circle cx="275" cy="86" r="4.5" fill="#0f766e" />
                <line x1="234" y1="146" x2="275" y2="146" stroke="#0f766e" stroke-width="4" />
                <circle cx="275" cy="146" r="4.5" fill="#0f766e" />
              </g>
              <!-- Plataforma, barandas y rodapié -->
              <g data-svg-part="guard" style="opacity:0.15;">
                <rect x="122" y="72" width="116" height="8" rx="2" fill="#475569" />
                <rect x="124" y="64" width="112" height="8" fill="#f59e0b" />
                <line x1="126" y1="36" x2="126" y2="72" stroke="#334155" stroke-width="4" />
                <line x1="234" y1="36" x2="234" y2="72" stroke="#334155" stroke-width="4" />
                <line x1="126" y1="38" x2="234" y2="38" stroke="#16a34a" stroke-width="3.5" />
                <line x1="126" y1="52" x2="234" y2="52" stroke="#16a34a" stroke-width="3" />
              </g>
              <!-- Escalera interna -->
              <g data-svg-part="ladder" style="opacity:0.12;">
                <line x1="152" y1="76" x2="152" y2="190" stroke="#ea580c" stroke-width="3" />
                <line x1="172" y1="76" x2="172" y2="190" stroke="#ea580c" stroke-width="3" />
                <line x1="152" y1="95" x2="172" y2="95" stroke="#ea580c" stroke-width="2.5" />
                <line x1="152" y1="115" x2="172" y2="115" stroke="#ea580c" stroke-width="2.5" />
                <line x1="152" y1="135" x2="172" y2="135" stroke="#ea580c" stroke-width="2.5" />
                <line x1="152" y1="155" x2="172" y2="155" stroke="#ea580c" stroke-width="2.5" />
                <line x1="152" y1="175" x2="172" y2="175" stroke="#ea580c" stroke-width="2.5" />
              </g>
              <!-- Tarjeta de estado (ROJA / VERDE) -->
              <g data-svg-tag>
                <rect x="285" y="130" width="50" height="60" rx="5" fill="#dc2626" data-svg-tag-bg />
                <text x="310" y="152" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800" data-svg-tag-l1>TARJETA</text>
                <text x="310" y="165" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800" data-svg-tag-l2>ROJA</text>
                <text x="310" y="179" text-anchor="middle" fill="#ffffff" font-size="7.5" data-svg-tag-l3>NO USAR</text>
              </g>
            </svg>
            <div class="sst-scaf-verdict bad" data-scaf-verdict aria-live="polite">
              <strong>TARJETA ROJA — NO USAR:</strong> Instala los componentes críticos de esta situación para habilitar el andamio.
            </div>
          </div>

          <div class="sst-scaf-controls" data-scaf-controls>
            <span class="sst-match-col-lbl" style="margin-bottom:0.35rem; display:block;">Instala los controles de seguridad:</span>
            ${parts.map((p) => `
              <label class="sst-scaf-chk" data-scaf-row="${esc(p.key)}">
                <input type="checkbox" value="${esc(p.key)}" />
                <span><strong>${esc(p.name)}</strong><small>Sin esto: ${esc(p.risk)}</small></span>
              </label>`).join('')}
          </div>
        </div>
        <script type="application/json" data-scaf-data>${JSON.stringify(scenarios).replace(/</g, '\\u003c')}</script>
      </section>`;
  }

  // Simulador interactivo de secuencia paso a paso (mezclado para activar memoria real / Active Recall)
  const sequences = {
    loto: {
      title: 'Simulador de Secuencia Segura de Bloqueo (LOTO)',
      sub: 'Los pasos están mezclados: selecciona cuál va primero, segundo, tercero… hasta lograr Energía Cero.',
      steps: ['Notificar y apagar el equipo', 'Aislar la fuente principal', 'Colocar candado y etiqueta', 'Liberar energía residual', 'Verificar energía cero (0 V / 0 PSI)']
    },
    chem: {
      title: 'Simulador de Respuesta ante Fuga o Derrame Químico',
      sub: 'Los pasos están mezclados: ordénalos correctamente para proteger tu vida y la planta.',
      steps: ['Alertar y evacuar contra el viento', 'Consultar la FDS del producto', 'Usar EPP adecuado (SCBA/químico)', 'Contener y descontaminar (15 min agua si hubo contacto)']
    },
    scaffold: {
      title: 'Simulador de Inspección Previa de Andamio',
      sub: 'Los pasos están mezclados: selecciona el orden correcto antes de autorizar la Tarjeta Verde.',
      steps: ['Verificar base firme y nivelada', 'Revisar diagonales y estructura completas', 'Confirmar plataformas, barandas y rodapié', 'Firmar Tarjeta Verde del turno']
    },
    mgmt: {
      title: 'Simulador de Gestión Efectiva del Comité',
      sub: 'Los pasos están mezclados: ordénalos para cerrar un caso o hallazgo con trazabilidad.',
      steps: ['Recibir o identificar con reserva y rigor', 'Analizar causas o escuchar con imparcialidad', 'Acordar plan de acción con responsables', 'Hacer seguimiento en acta hasta el cierre']
    },
    svb: {
      title: 'Simulador de Cadena de Supervivencia (SVB / RCP + DEA)',
      sub: 'Los pasos están mezclados: ordénalos correctamente ante un trabajador que se desploma en planta.',
      steps: ['Verificar escena segura y bioseguridad (guantes)', 'Comprobar respuesta y respiración normal (5–10 s)', 'Activar 123 y solicitar el DEA de inmediato', 'Iniciar compresiones RCP (100–120/min, 5–6 cm)', 'Encender DEA, pegar parches y reanudar RCP']
    },
    brigada: {
      title: 'Simulador de Respuesta de Brigada y Evacuación',
      sub: 'Los pasos están mezclados: ordénalos para liderar una evacuación segura sin rezagados.',
      steps: ['Activar alarma y notificar al Coordinador / 123', 'Guiar evacuación sin correr ni usar ascensores', 'Hacer barrido de áreas cerradas y apoyar vulnerables', 'Realizar conteo en punto de encuentro', 'Reportar novedades y entregar mando a Bomberos']
    },
    bodega: {
      title: 'Simulador de Almacenamiento Seguro en Bodega',
      sub: 'Los pasos están mezclados: ordénalos para estibar cargas sin colapsos ni pasillos bloqueados.',
      steps: ['Verificar capacidad máxima señalizada del rack', 'Ubicar las cargas más pesadas en los niveles inferiores', 'Revisar que las estibas estén sanas y bien centradas', 'Mantener pasillos, extintores y rociadores despejados']
    },
    mecanica: {
      title: 'Simulador de Intervención Mecánica Segura',
      sub: 'Los pasos están mezclados: ordénalos para prevenir atrapamientos en partes móviles.',
      steps: ['Apagar, aislar y bloquear la energía del equipo (LOTO)', 'Confirmar detención total de ejes, bandas y poleas', 'Usar la herramienta adecuada sin mangas ni guantes sueltos', 'Reinstalar todas las guardas antes de retirar el bloqueo']
    }
  };
  if (type === 'loto' || type === 'mecanica') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="loto-board" data-course="${esc(courseId)}" style="--iv-accent:#dc2626;--iv-soft:#fee2e2;--iv-dark:#7f1d1d;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador táctil industrial</span>
            <h3 class="sst-iv-title">Tablero LOTO Interactivo: Bloqueo, Purga y Energía Cero</h3>
            <p class="sst-iv-sub">Ejecuta físicamente los <strong>5 controles del tablero</strong> en el orden correcto hasta verificar <strong>0 V · 0 PSI</strong> antes de intervenir el equipo.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Energía Cero verificada' : '0 / 5 pasos'}</span>
        </div>
        <div class="sst-sim-body">
          <div class="sst-loto-board" data-loto-board>
            <div class="sst-loto-gauges">
              <div class="sst-loto-gauge danger" data-loto-g-power><span>MOTOR</span><strong data-loto-v-power>EN MARCHA</strong></div>
              <div class="sst-loto-gauge danger" data-loto-g-volt><span>VOLTÍMETRO</span><strong data-loto-v-volt>440 V</strong></div>
              <div class="sst-loto-gauge danger" data-loto-g-psi><span>MANÓMETRO</span><strong data-loto-v-psi>90 PSI</strong></div>
            </div>
            <div class="sst-loto-controls">
              <button type="button" class="sst-loto-ctrl" data-loto-step="0">
                <span class="sst-loto-ico stop">⏻</span>
                <strong>Paro normal</strong>
                <small>Detener motor</small>
              </button>
              <button type="button" class="sst-loto-ctrl" data-loto-step="1">
                <span class="sst-loto-ico sw">⚡</span>
                <strong>Seccionador OFF</strong>
                <small>Aislar 440 V</small>
              </button>
              <button type="button" class="sst-loto-ctrl" data-loto-step="2">
                <span class="sst-loto-ico lock">🔒</span>
                <strong>Candado + Tarjeta</strong>
                <small>Bloqueo personal</small>
              </button>
              <button type="button" class="sst-loto-ctrl" data-loto-step="3">
                <span class="sst-loto-ico valve">💨</span>
                <strong>Válvula de purga</strong>
                <small>Liberar 90 PSI</small>
              </button>
              <button type="button" class="sst-loto-ctrl" data-loto-step="4">
                <span class="sst-loto-ico test">✓</span>
                <strong>Probar arranque</strong>
                <small>Verificar 0 V / 0 PSI</small>
              </button>
            </div>
          </div>
          <div class="sst-gas-actions" style="margin-top:0.65rem;">
            <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-loto-reset>Reiniciar tablero</button>
          </div>
          <div class="sst-sim-meter danger" data-loto-out aria-live="polite" style="margin-top:0.65rem;"><strong>EQUIPO ENERGIZADO (440 V · 90 PSI):</strong> Comienza deteniendo el equipo con el botón de Paro normal.</div>
        </div>
      </section>`;
  }

  if (type === 'svb' || type === 'brigada') {
    return `
      <section class="sst-iv-card sst-sim-card" data-sim="rcp-dea" data-course="${esc(courseId)}" style="--iv-accent:#dc2626;--iv-soft:#fee2e2;--iv-dark:#7f1d1d;">
        <div class="sst-iv-head">
          <div>
            <span class="sst-iv-badge">Simulador táctil SVB</span>
            <h3 class="sst-iv-title">Simulador de RCP (100–120 CPM) y Parches DEA</h3>
            <p class="sst-iv-sub"><strong>Fase 1:</strong> presiona rítmicamente el centro del pecho hasta completar 10 compresiones en ritmo óptimo (100–120/min). <strong>Fase 2:</strong> ubica los 2 parches del DEA y aplica la descarga segura.</p>
          </div>
          <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Dominado' : 'Fase 1: Compresiones'}</span>
        </div>
        <div class="sst-sim-body">
          <div class="sst-rcp-grid">
            <div class="sst-rcp-stage" data-rcp-stage>
              <svg viewBox="0 0 320 260" class="sst-rcp-svg" aria-hidden="true">
                <rect width="320" height="260" rx="12" fill="#0f172a"/>
                <!-- Silueta torso adulto -->
                <circle cx="160" cy="36" r="24" fill="#334155" stroke="#64748b" stroke-width="2"/>
                <path d="M 92 78 Q 160 62 228 78 L 244 236 Q 160 246 76 236 Z" fill="#1e293b" stroke="#64748b" stroke-width="2.5"/>
                <!-- Línea esternón -->
                <line x1="160" y1="86" x2="160" y2="184" stroke="#475569" stroke-dasharray="4 4"/>
                <!-- Zonas parches DEA -->
                <rect x="102" y="88" width="40" height="32" rx="6" fill="#0ea5e9" opacity="0.22" stroke="#38bdf8" stroke-width="2" data-rcp-pad-svg="right"/>
                <rect x="192" y="156" width="38" height="44" rx="6" fill="#0ea5e9" opacity="0.22" stroke="#38bdf8" stroke-width="2" data-rcp-pad-svg="left"/>
              </svg>
              <button type="button" class="sst-rcp-chest" data-rcp-press aria-label="Presionar centro del pecho para compresión RCP">
                <span>COMPRIMIR</span>
                <small>Centro del pecho</small>
              </button>
              <button type="button" class="sst-rcp-pad" data-rcp-pad="right" style="left:38%;top:40%;" hidden>Parche 1<br/><small>Subclav. der.</small></button>
              <button type="button" class="sst-rcp-pad" data-rcp-pad="left" style="left:66%;top:68%;" hidden>Parche 2<br/><small>Axilar izq.</small></button>
            </div>
            <div class="sst-rcp-panel">
              <div class="sst-rcp-stats">
                <div class="sst-rcp-stat"><span>CADENCIA</span><strong data-rcp-cpm>0 CPM</strong></div>
                <div class="sst-rcp-stat"><span>COMPRESIONES</span><strong data-rcp-count>0 / 10</strong></div>
              </div>
              <div class="sst-gas-actions">
                <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" data-rcp-metro aria-pressed="false">Metrónomo 110: OFF</button>
                <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-rcp-reset>Reiniciar</button>
              </div>
              <div class="sst-rcp-dea-box" data-rcp-dea-box hidden>
                <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" data-rcp-clear disabled>1. Gritar "¡Todos despejen!"</button>
                <button type="button" class="iui-btn iui-btn-primary iui-btn-sm sst-rcp-shock" data-rcp-shock disabled>⚡ 2. Aplicar Descarga DEA</button>
              </div>
              <div class="sst-sim-meter" data-rcp-out aria-live="polite">Presiona el centro del pecho a un ritmo constante de <strong>100 a 120 compresiones por minuto</strong> (profundidad 5–6 cm).</div>
            </div>
          </div>
        </div>
      </section>`;
  }

  const seq = sequences[type] || sequences.loto;
  const shuffled = seq.steps.map((text, idx) => ({ text, idx })).sort((a, b) => ((a.idx * 7 + 3) % 5) - ((b.idx * 7 + 3) % 5));

  return `
    <section class="sst-iv-card sst-sim-card" data-sim="seq" data-course="${esc(courseId)}" style="--iv-accent:#2563eb;--iv-soft:#dbeafe;--iv-dark:#1e3a8a;">
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Simulador de memoria · Paso a paso</span>
          <h3 class="sst-iv-title">${esc(seq.title)}</h3>
          <p class="sst-iv-sub">${esc(seq.sub)}</p>
        </div>
        <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Secuencia dominada' : `0 / ${seq.steps.length} pasos`}</span>
      </div>
      <div class="sst-seq-grid">
        ${shuffled.map((s) => `<button type="button" class="sst-seq-btn" data-seq-idx="${s.idx}">${esc(s.text)}</button>`).join('')}
      </div>
      <div class="sst-sim-meter" data-seq-msg aria-live="polite">Toca el <strong>primer paso</strong> que harías en planta.</div>
    </section>`;
}

// Tarjeta de resumen de aprendizaje ("Lo que ya dominas") + Guía de bolsillo imprimible
export function renderMasterySummary(course, st) {
  const m = getMastery(course.id);
  const readCount = (st.modulesRead || []).length;
  const totalMods = course.modules.length;
  const practiced = (st.checked || []).filter((x) => x.startsWith('practice:')).length;
  const scorePct = Math.min(100, Math.round(((readCount + practiced + (m.scene ? 1 : 0) + (m.sim ? 1 : 0)) / (totalMods * 2 + 2)) * 100));

  return `
    <section class="sst-mastery-card">
      <div class="sst-mastery-head">
        <div>
          <span class="sst-iv-badge" style="--iv-dark:#14532d;--iv-soft:#dcfce7;">Resumen de práctica interactiva</span>
          <h3 class="sst-iv-title">Lo que ya practicaste en ${esc(course.title)}</h3>
        </div>
      </div>
      <div class="sst-mastery-badges">
        <span class="sst-mbadge ${m.scene ? 'ok' : ''}">${m.scene ? '✓' : '○'} Escena interactiva</span>
        <span class="sst-mbadge ${m.sim ? 'ok' : ''}">${m.sim ? '✓' : '○'} Simulador práctico</span>
        <span class="sst-mbadge ${readCount >= totalMods ? 'ok' : ''}">${readCount}/${totalMods} Módulos</span>
        <span class="sst-mbadge ${practiced >= totalMods ? 'ok' : ''}">${practiced}/${totalMods} Prácticas</span>
      </div>
      <div class="sst-commit-box">
        <label class="sst-sim-label">Mi compromiso para mi próximo turno en planta:
          <select class="iui-select" data-commit-select data-course="${esc(course.id)}">
            <option value="">Elige el primer control que vas a verificar…</option>
            ${(course.checklist || []).map((item) => `<option value="${esc(item)}">${esc(item)}</option>`).join('')}
          </select>
        </label>
        <p class="iui-xs sst-ok" data-commit-saved style="margin:0.4rem 0 0;"></p>
      </div>
      <details class="sst-prose-details" style="margin-top:0.75rem;">
        <summary>Abrir Guía de Bolsillo SST (reglas de oro para llevar a planta)</summary>
        <ol class="sst-pocket-list">
          ${(course.checklist || []).map((item) => `<li>${esc(item)}</li>`).join('')}
        </ol>
        <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-pocket-pdf data-course="${esc(course.id)}" data-title="${esc(course.title)}" data-reg="${esc(course.regulation || '')}">📄 Descargar Guía de Bolsillo (PDF)</button>
        <script type="application/json" data-pocket-items>${JSON.stringify(course.checklist || []).replace(/</g, '\\u003c')}</script>
      </details>
    </section>`;
}

// Conecta los eventos de todos los simuladores
export function bindSimulators(scope) {
  if (!scope) return;

  // 1. Detector portátil arrastrable (% LEL y O2)
  scope.querySelectorAll('[data-sim="lel"]').forEach((card) => {
    const courseId = card.dataset.course;
    const env = card.querySelector('[data-lel-env]');
    const stage = card.querySelector('[data-lel-stage]');
    const sceneEl = card.querySelector('[data-lel-scene]');
    const probe = card.querySelector('[data-lel-probe]');
    const hint = card.querySelector('[data-lel-hint]');
    const lcdLel = card.querySelector('[data-lel-lcd-lel]');
    const lcdO2 = card.querySelector('[data-lel-lcd-o2]');
    const readout = card.querySelector('[data-lel-readout]');
    const spotEl = card.querySelector('[data-lel-spot]');
    const status = card.querySelector('[data-lel-status]');
    const meter = card.querySelector('[data-lel-meter]');
    const zonesEl = card.querySelector('[data-lel-zones]');
    const ventBtn = card.querySelector('[data-lel-vent]');
    const soundBtn = card.querySelector('[data-lel-sound]');
    const badge = card.querySelector('[data-sim-badge]');

    const SCENARIOS = {
      area: {
        isConfined: false,
        start: { x: 50, y: 54 },
        spots: [
          { id: 'high', label: 'Brida superior (gas liviano)', x: 22, y: 24, lel: 12, o2: 20.6, r: 22, note: 'Microfuga de gas liviano en brida aérea.' },
          { id: 'mid', label: 'Mesa de corte (zona media)', x: 50, y: 54, lel: 0, o2: 20.9, r: 22, note: 'Zona ventilada de trabajo.' },
          { id: 'low', label: 'Sumidero / drenaje (vapores pesados)', x: 78, y: 80, lel: 15, o2: 19.8, r: 24, note: 'Vapores pesados de solventes acumulados al ras del piso.' }
        ],
        svg: () => `
          <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
            <defs>
              <linearGradient id="gasWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="72%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
              <radialGradient id="gasCloudRed"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.48"/><stop offset="65%" stop-color="#f97316" stop-opacity="0.18"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
            </defs>
            <rect width="640" height="360" fill="url(#gasWall)"/>
            <rect x="0" y="268" width="640" height="92" fill="#334155"/>
            <line x1="0" y1="268" x2="640" y2="268" stroke="#64748b" stroke-width="2"/>
            <!-- Tubería aérea con brida (arriba izquierda) -->
            <rect x="0" y="72" width="235" height="22" rx="4" fill="#64748b" stroke="#94a3b8" stroke-width="1.5"/>
            <rect x="128" y="62" width="12" height="42" rx="2" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/>
            <rect x="142" y="62" width="12" height="42" rx="2" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/>
            <text x="140" y="48" text-anchor="middle" fill="#fed7aa" font-size="12" font-weight="700">BRIDA DE GAS (ALTA)</text>
            <!-- Mesa de trabajo centro -->
            <rect x="255" y="196" width="130" height="14" rx="3" fill="#475569" stroke="#94a3b8"/>
            <rect x="268" y="210" width="10" height="58" fill="#475569"/>
            <rect x="362" y="210" width="10" height="58" fill="#475569"/>
            <text x="320" y="182" text-anchor="middle" fill="#bbf7d0" font-size="12" font-weight="700">ZONA DE CORTE / SOLDADURA</text>
            <!-- Sumidero / drenaje abajo derecha -->
            <rect x="448" y="274" width="104" height="26" rx="4" fill="#0f172a" stroke="#f97316" stroke-width="2"/>
            <line x1="466" y1="274" x2="466" y2="300" stroke="#64748b" stroke-width="3"/>
            <line x1="484" y1="274" x2="484" y2="300" stroke="#64748b" stroke-width="3"/>
            <line x1="502" y1="274" x2="502" y2="300" stroke="#64748b" stroke-width="3"/>
            <line x1="520" y1="274" x2="520" y2="300" stroke="#64748b" stroke-width="3"/>
            <line x1="538" y1="274" x2="538" y2="300" stroke="#64748b" stroke-width="3"/>
            <text x="500" y="324" text-anchor="middle" fill="#fed7aa" font-size="12" font-weight="700">SUMIDERO / DRENAJE (BAJA)</text>
            <!-- Nubes de vapor (se desvanecen al ventilar) -->
            <g data-lel-clouds>
              <circle cx="141" cy="86" r="56" fill="url(#gasCloudRed)" class="sst-gas-cloud"/>
              <circle cx="500" cy="282" r="64" fill="url(#gasCloudRed)" class="sst-gas-cloud"/>
            </g>
          </svg>`
      },
      tank: {
        isConfined: true,
        start: { x: 18, y: 24 },
        spots: [
          { id: 'high', label: 'Domo superior (gases livianos)', x: 52, y: 24, lel: 6, o2: 20.4, r: 22, note: 'Acumulación de gases más livianos que el aire en la cúpula.' },
          { id: 'mid', label: 'Nivel medio del tanque', x: 52, y: 53, lel: 2, o2: 20.2, r: 20, note: 'Zona intermedia con vapores residuales.' },
          { id: 'low', label: 'Fondo del tanque (sedimentos / O₂ bajo)', x: 52, y: 80, lel: 18, o2: 18.3, r: 24, note: 'Vapores pesados de hidrocarburos y deficiencia de oxígeno (< 19,5 %).' }
        ],
        svg: () => `
          <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
            <defs>
              <radialGradient id="gasCloudTank"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.52"/><stop offset="70%" stop-color="#f59e0b" stop-opacity="0.2"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
            </defs>
            <rect width="640" height="360" fill="#0f172a"/>
            <!-- Exterior seguro -->
            <text x="108" y="54" text-anchor="middle" fill="#bbf7d0" font-size="11.5" font-weight="700">EXTERIOR VENTILADO</text>
            <text x="108" y="70" text-anchor="middle" fill="#94a3b8" font-size="10.5">(0 % LEL · 20,9 % O₂)</text>
            <!-- Tanque industrial en corte -->
            <rect x="200" y="34" width="265" height="296" rx="34" fill="#1e293b" stroke="#94a3b8" stroke-width="4"/>
            <!-- Boca de hombre -->
            <rect x="176" y="72" width="32" height="44" rx="4" fill="#334155" stroke="#cbd5e1" stroke-width="2"/>
            <!-- Líneas de estratificación -->
            <line x1="212" y1="132" x2="453" y2="132" stroke="#475569" stroke-dasharray="6 5"/>
            <line x1="212" y1="226" x2="453" y2="226" stroke="#475569" stroke-dasharray="6 5"/>
            <text x="548" y="88" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">1. NIVEL ALTO</text>
            <text x="548" y="104" text-anchor="middle" fill="#94a3b8" font-size="10">Gases livianos</text>
            <text x="548" y="184" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">2. NIVEL MEDIO</text>
            <text x="548" y="200" text-anchor="middle" fill="#94a3b8" font-size="10">Zona de respiración</text>
            <text x="548" y="278" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="700">3. FONDO</text>
            <text x="548" y="294" text-anchor="middle" fill="#94a3b8" font-size="10">Vapores pesados / O₂</text>
            <g data-lel-clouds>
              <ellipse cx="332" cy="86" rx="88" ry="34" fill="url(#gasCloudTank)" class="sst-gas-cloud"/>
              <ellipse cx="332" cy="284" rx="102" ry="44" fill="url(#gasCloudTank)" class="sst-gas-cloud"/>
            </g>
          </svg>`
      },
      pipe: {
        isConfined: true,
        start: { x: 50, y: 78 },
        spots: [
          { id: 'high', label: 'Venteo / punto de purga superior', x: 74, y: 28, lel: 13, o2: 20.3, r: 22, note: 'Bolsillo de vapor residual saliendo por el venteo.' },
          { id: 'mid', label: 'Brida ciega / sello de aislamiento', x: 26, y: 50, lel: 5, o2: 20.7, r: 22, note: 'Fuga leve en empaque de brida antes del corte.' },
          { id: 'low', label: 'Área exterior despejada', x: 50, y: 78, lel: 0, o2: 20.9, r: 22, note: 'Atmósfera limpia fuera de la línea.' }
        ],
        svg: () => `
          <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
            <defs>
              <radialGradient id="gasCloudPipe"><stop offset="0%" stop-color="#ef4444" stop-opacity="0.5"/><stop offset="68%" stop-color="#f97316" stop-opacity="0.18"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
            </defs>
            <rect width="640" height="360" fill="#0f172a"/>
            <!-- Tubería horizontal principal -->
            <rect x="40" y="154" width="560" height="52" rx="6" fill="#334155" stroke="#94a3b8" stroke-width="3"/>
            <!-- Brida ciega izquierda -->
            <rect x="156" y="134" width="16" height="92" rx="3" fill="#f59e0b" stroke="#fde68a" stroke-width="2"/>
            <rect x="174" y="134" width="16" height="92" rx="3" fill="#f59e0b" stroke="#fde68a" stroke-width="2"/>
            <text x="173" y="118" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">BRIDA DE AISLAMIENTO</text>
            <!-- Venteo superior derecho -->
            <rect x="460" y="88" width="26" height="66" rx="3" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>
            <rect x="450" y="80" width="46" height="12" rx="3" fill="#ef4444"/>
            <text x="473" y="64" text-anchor="middle" fill="#fca5a5" font-size="12" font-weight="700">VENTEO / PURGA</text>
            <text x="320" y="294" text-anchor="middle" fill="#bbf7d0" font-size="12" font-weight="700">EXTERIOR VENTILADO (ZONA SEGURA)</text>
            <g data-lel-clouds>
              <circle cx="173" cy="180" r="54" fill="url(#gasCloudPipe)" class="sst-gas-cloud"/>
              <circle cx="473" cy="94" r="58" fill="url(#gasCloudPipe)" class="sst-gas-cloud"/>
            </g>
          </svg>`
      }
    };

    let currentEnv = env?.value || 'area';
    let pos = { ...SCENARIOS[currentEnv].start };
    let ventilated = false;
    let soundOn = false;
    let visited = new Set();
    let dragging = false;
    let lastBeepAt = 0;
    let audioCtx = null;

    const beep = (level) => {
      if (!soundOn) return;
      const now = Date.now();
      const interval = level === 'danger' ? 380 : 750;
      if (now - lastBeepAt < interval) return;
      lastBeepAt = now;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.value = level === 'danger' ? 2100 : 1350;
        gain.gain.value = 0.04;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + (level === 'danger' ? 0.11 : 0.08));
      } catch {
        /* ignore audio restrictions */
      }
    };

    const renderZones = () => {
      const sc = SCENARIOS[currentEnv];
      if (!zonesEl) return;
      zonesEl.innerHTML = sc.spots.map((s) => {
        const ok = visited.has(s.id);
        return `<span class="sst-gas-zpill ${ok ? 'done' : ''}">${ok ? '✓' : '○'} ${esc(s.label)}</span>`;
      }).join('');
    };

    const computeReading = () => {
      const sc = SCENARIOS[currentEnv];
      let lel = 0;
      let o2 = 20.9;
      let activeSpot = null;
      let bestDist = Infinity;

      sc.spots.forEach((s) => {
        const dx = pos.x - s.x;
        const dy = pos.y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist < s.r) {
          visited.add(s.id);
          if (dist < bestDist) {
            bestDist = dist;
            activeSpot = s;
          }
        }
        if (!ventilated && dist < s.r * 1.45) {
          const factor = Math.max(0, 1 - dist / (s.r * 1.45));
          const smooth = factor * factor * (3 - 2 * factor);
          lel = Math.max(lel, Math.round(s.lel * smooth));
          const o2Drop = (20.9 - s.o2) * smooth;
          o2 = Math.min(o2, Number((20.9 - o2Drop).toFixed(1)));
        }
      });

      return { lel, o2, activeSpot, isConfined: sc.isConfined };
    };

    const update = (interacted) => {
      probe.style.left = `${pos.x.toFixed(1)}%`;
      probe.style.top = `${pos.y.toFixed(1)}%`;

      const { lel, o2, activeSpot, isConfined } = computeReading();
      const o2Str = o2.toFixed(1).replace('.', ',');
      const o2Bad = o2 < 19.5 || o2 > 23.5;

      if (lcdLel) lcdLel.textContent = `${lel}%`;
      if (lcdO2) lcdO2.textContent = `${o2.toFixed(1)}%`;
      if (readout) readout.textContent = `${lel} % LEL · ${o2Str} % O₂`;
      if (spotEl) {
        spotEl.textContent = activeSpot
          ? `Punto: ${activeSpot.label}${ventilated ? ' (ventilado)' : ''}`
          : (ventilated ? 'Punto: Atmósfera ventilada y purgada' : 'Punto: Desplazando detector...');
      }

      const state = (lel === 0 && !o2Bad)
        ? 'ok'
        : (o2Bad || lel >= 10 || (isConfined && lel > 0))
          ? 'danger'
          : 'warn';

      meter.classList.remove('ok', 'warn', 'danger');
      probe.classList.remove('ok', 'warn', 'danger');
      meter.classList.add(state);
      probe.classList.add(state);

      if (state === 'ok') {
        status.textContent = ventilated
          ? 'SEGURO TRAS VENTILACIÓN (0 % LEL · 20,9 % O₂) — Atmósfera limpia. Verificar controles y autorizar permiso.'
          : 'SEGURO (0 % LEL · 20,9 % O₂) — Apto para autorizar si se midieron todos los puntos y se cumplen los demás controles.';
      } else if (o2Bad) {
        status.textContent = `DETENER Y EVACUAR (O₂ en ${o2Str} % y ${lel} % LEL) — Atmósfera peligrosa (O₂ fuera de 19,5–23,5 %). Prohibido ingresar o soldar. Ventilar y re-medir.`;
        if (interacted) beep('danger');
      } else if (lel >= 10) {
        status.textContent = `DETENER DE INMEDIATO (${lel} % LEL) — Riesgo inminente de explosión (≥ 10 % LEL). Suspender permiso, evacuar y ventilar.`;
        if (interacted) beep('danger');
      } else if (isConfined) {
        status.textContent = `PROHIBIDO (${lel} % LEL) — En tanques y tuberías se exige 0 % LEL. Purgar, ventilar y volver a medir antes de autorizar.`;
        if (interacted) beep('danger');
      } else {
        status.textContent = `PROHIBIDO PARA TRABAJO EN CALIENTE (${lel} % LEL) — Hay vapores inflamables: localizar la fuente, ventilar y medir hasta lograr 0 % LEL.`;
        if (interacted) beep('warn');
      }

      renderZones();

      if (interacted) {
        if (hint) hint.classList.add('is-hidden');
        if (visited.size >= 3 || ventilated) {
          setMastery(courseId, 'sim');
          if (badge) { badge.textContent = '✓ Dominado'; badge.classList.add('done'); }
        } else if (badge && !badge.classList.contains('done')) {
          badge.textContent = `${visited.size} / 3 zonas medidas`;
        }
      }
    };

    const loadScenario = (name) => {
      currentEnv = SCENARIOS[name] ? name : 'area';
      ventilated = false;
      visited = new Set();
      pos = { ...SCENARIOS[currentEnv].start };
      if (sceneEl) sceneEl.innerHTML = SCENARIOS[currentEnv].svg();
      if (ventBtn) ventBtn.textContent = 'Ventilar / purgar';
      stage.classList.remove('is-ventilated');
      update(false);
    };

    const moveToClient = (clientX, clientY) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      pos.x = Math.max(8, Math.min(92, x));
      pos.y = Math.max(14, Math.min(86, y));
      update(true);
    };

    // Arrastrar detector con mouse o dedo (Pointer Events)
    probe?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      probe.classList.add('is-dragging');
      try { probe.setPointerCapture(e.pointerId); } catch { /* noop */ }
      moveToClient(e.clientX, e.clientY);
    });
    probe?.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      e.preventDefault();
      moveToClient(e.clientX, e.clientY);
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      probe.classList.remove('is-dragging');
      try { probe.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    };
    probe?.addEventListener('pointerup', endDrag);
    probe?.addEventListener('pointercancel', endDrag);

    // Tocar o hacer clic en cualquier parte de la escena mueve el detector ahí
    stage?.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-lel-probe]')) return;
      moveToClient(e.clientX, e.clientY);
    });

    // Teclado accesible (flechas)
    probe?.addEventListener('keydown', (e) => {
      const step = 6;
      if (e.key === 'ArrowLeft') { e.preventDefault(); pos.x = Math.max(8, pos.x - step); update(true); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); pos.x = Math.min(92, pos.x + step); update(true); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); pos.y = Math.max(14, pos.y - step); update(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); pos.y = Math.min(86, pos.y + step); update(true); }
    });

    // Botones de salto rápido a las 3 zonas
    card.querySelectorAll('[data-lel-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.lelJump);
        const s = SCENARIOS[currentEnv].spots[idx];
        if (!s) return;
        pos = { x: s.x, y: s.y };
        update(true);
      });
    });

    // Ventilar / purgar
    ventBtn?.addEventListener('click', () => {
      ventilated = !ventilated;
      stage.classList.toggle('is-ventilated', ventilated);
      ventBtn.textContent = ventilated ? 'Restaurar fuga' : 'Ventilar / purgar';
      update(true);
    });

    // Sonido alarma opcional
    soundBtn?.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', String(soundOn));
      soundBtn.textContent = soundOn ? 'Alarma: ON' : 'Alarma: OFF';
    });

    env?.addEventListener('change', () => loadScenario(env.value));
    loadScenario(currentEnv);
  });

  // 2. Ángulo de eslingas
  scope.querySelectorAll('[data-sim="sling"]').forEach((card) => {
    const courseId = card.dataset.course;
    const range = card.querySelector('[data-sling-range]');
    const angEl = card.querySelector('[data-sling-ang]');
    const tenEl = card.querySelector('[data-sling-tension]');
    const status = card.querySelector('[data-sling-status]');
    const meter = card.querySelector('[data-sling-meter]');
    const lLine = card.querySelector('[data-sling-l]');
    const rLine = card.querySelector('[data-sling-r]');
    const badge = card.querySelector('[data-sim-badge]');

    const update = (interacted) => {
      const deg = Number(range.value);
      const rad = (deg * Math.PI) / 180;
      const tension = Math.round(1000 / (2 * Math.sin(rad)));
      const dx = Math.min(145, Math.round(91 / Math.tan(rad)));
      lLine?.setAttribute('x2', String(210 - dx));
      rLine?.setAttribute('x2', String(210 + dx));
      angEl.textContent = `${deg}°`;
      tenEl.textContent = `${tension.toLocaleString('es-CO')} kg / ramal`;
      meter.classList.remove('ok', 'warn', 'danger');
      const color = deg >= 60 ? '#16a34a' : deg >= 45 ? '#ca8a04' : '#dc2626';
      lLine?.setAttribute('stroke', color);
      rLine?.setAttribute('stroke', color);
      if (deg >= 60) {
        meter.classList.add('ok');
        status.textContent = 'Ángulo seguro (≥ 60°): tensión controlada por ramal.';
      } else if (deg >= 45) {
        meter.classList.add('warn');
        status.textContent = 'Precaución (45°–55°): la tensión aumenta; verificar capacidad de la eslinga.';
      } else {
        meter.classList.add('danger');
        status.textContent = 'PELIGRO (< 45°): la tensión supera la carga total. Usar eslingas más largas o barra separadora.';
      }
      if (interacted) {
        setMastery(courseId, 'sim');
        if (badge) { badge.textContent = '✓ Dominado'; badge.classList.add('done'); }
      }
    };
    range?.addEventListener('input', () => update(true));
  });

  // 3. Termómetro Digital Arrastrable BPM
  scope.querySelectorAll('[data-sim="temp"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const stage = card.querySelector('[data-temp-stage]');
    const probe = card.querySelector('[data-temp-probe]');
    const hint = card.querySelector('[data-temp-hint]');
    const lcd = card.querySelector('[data-temp-lcd]');
    const readout = card.querySelector('[data-temp-readout]');
    const status = card.querySelector('[data-temp-status]');
    const meter = card.querySelector('[data-temp-meter]');
    const zonesEl = card.querySelector('[data-temp-zones]');
    const badge = card.querySelector('[data-sim-badge]');

    const STATIONS = [
      { id: 'fridge', label: 'Cuarto frío', x: 15, y: 42, temp: 3, state: 'ok', title: '3 °C — REFRIGERACIÓN SEGURA (≤ 4 °C)', msg: 'Cadena de frío correcta (0–4 °C): frena el crecimiento bacteriano.' },
      { id: 'counter', label: 'Mesón ambiente', x: 40, y: 48, temp: 22, state: 'danger', title: '22 °C — ¡ZONA DE PELIGRO (5 °C – 59 °C)!', msg: 'Pollo descongelándose a temperatura ambiente: proliferación bacteriana rápida. Prohibido: descongelar siempre en refrigeración o bajo chorro frío controlado.' },
      { id: 'bain', label: 'Baño maría', x: 65, y: 54, temp: 65, state: 'ok', title: '65 °C — MANTENIMIENTO CALIENTE SEGURO (≥ 60 °C)', msg: 'Por encima de 60 °C se impide la multiplicación bacteriana durante el servicio.' },
      { id: 'grill', label: 'Plancha cocción', x: 87, y: 48, temp: 76, state: 'ok', title: '76 °C — COCCIÓN SEGURA EN CENTRO (≥ 74 °C)', msg: 'Temperatura interna segura para aves y carnes cocidas.' }
    ];

    let pos = { x: 15, y: 42 };
    let dragging = false;
    const visited = new Set(['fridge']);

    const renderZones = () => {
      if (!zonesEl) return;
      zonesEl.innerHTML = STATIONS.map((s) => {
        const ok = visited.has(s.id);
        return `<span class="sst-gas-zpill ${ok ? 'done' : ''}">${ok ? '✓' : '○'} ${esc(s.label)}</span>`;
      }).join('');
    };

    const update = (interacted) => {
      probe.style.left = `${pos.x.toFixed(1)}%`;
      probe.style.top = `${pos.y.toFixed(1)}%`;
      let near = null;
      let best = Infinity;
      STATIONS.forEach((s) => {
        const d = Math.hypot(pos.x - s.x, pos.y - s.y);
        if (d < 16 && d < best) { best = d; near = s; }
      });

      meter.classList.remove('ok', 'warn', 'danger');
      probe.classList.remove('ok', 'warn', 'danger');
      if (near) {
        visited.add(near.id);
        if (lcd) lcd.textContent = `${near.temp} °C`;
        meter.classList.add(near.state);
        probe.classList.add(near.state);
        if (readout) readout.textContent = near.title;
        if (status) status.textContent = near.msg;
      } else {
        if (lcd) lcd.textContent = '20 °C';
        meter.classList.add('warn');
        probe.classList.add('warn');
        if (readout) readout.textContent = '20 °C — Temperatura ambiente de cocina';
        if (status) status.textContent = 'Acerca la punta del termómetro a uno de los 4 puntos (Cuarto frío, Mesón, Baño maría o Plancha).';
      }
      renderZones();
      if (interacted) {
        if (hint) hint.classList.add('is-hidden');
        if (visited.size >= 4) {
          setMastery(courseId, 'sim');
          if (badge) { badge.textContent = '✓ Dominado'; badge.classList.add('done'); }
        } else if (badge && !badge.classList.contains('done')) {
          badge.textContent = `${visited.size} / 4 puntos medidos`;
        }
      }
    };

    const moveToClient = (cx, cy) => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pos.x = Math.max(8, Math.min(92, ((cx - r.left) / r.width) * 100));
      pos.y = Math.max(16, Math.min(82, ((cy - r.top) / r.height) * 100));
      update(true);
    };

    probe?.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation(); dragging = true;
      probe.classList.add('is-dragging');
      try { probe.setPointerCapture(e.pointerId); } catch { /* noop */ }
      moveToClient(e.clientX, e.clientY);
    });
    probe?.addEventListener('pointermove', (e) => { if (!dragging) return; e.preventDefault(); moveToClient(e.clientX, e.clientY); });
    const stop = (e) => { if (!dragging) return; dragging = false; probe.classList.remove('is-dragging'); try { probe.releasePointerCapture(e.pointerId); } catch { /* noop */ } };
    probe?.addEventListener('pointerup', stop);
    probe?.addEventListener('pointercancel', stop);
    stage?.addEventListener('pointerdown', (e) => { if (!e.target.closest('[data-temp-probe]')) moveToClient(e.clientX, e.clientY); });
    card.querySelectorAll('[data-temp-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = STATIONS[Number(btn.dataset.tempJump)];
        if (!st) return;
        pos = { x: st.x, y: st.y };
        update(true);
      });
    });
    update(false);
  });

  // 4. Secuencia paso a paso
  scope.querySelectorAll('[data-sim="seq"]').forEach((card) => {
    const courseId = card.dataset.course;
    const btns = [...card.querySelectorAll('[data-seq-idx]')];
    const msg = card.querySelector('[data-seq-msg]');
    const badge = card.querySelector('[data-sim-badge]');
    let expected = 0;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.seqIdx);
        msg.classList.remove('ok', 'danger');
        if (idx === expected) {
          btn.classList.add('done');
          btn.disabled = true;
          btn.textContent = `${expected + 1}. ${btn.textContent}`;
          expected++;
          if (expected >= btns.length) {
            msg.classList.add('ok');
            msg.innerHTML = '<strong>¡Excelente!</strong> Completaste toda la secuencia segura en el orden correcto.';
            setMastery(courseId, 'sim');
            if (badge) { badge.textContent = '✓ Secuencia dominada'; badge.classList.add('done'); }
          } else {
            msg.classList.add('ok');
            msg.innerHTML = `<strong>✓ Correcto.</strong> Ahora selecciona el <strong>Paso ${expected + 1}</strong>.`;
            if (badge) badge.textContent = `${expected} / ${btns.length} pasos`;
          }
        } else {
          msg.classList.add('danger');
          msg.innerHTML = `<strong>⚠ Orden incorrecto.</strong> Antes de ese paso debes completar el <strong>Paso ${expected + 1}</strong>.`;
        }
      });
    });
  });

  // 5. Selector SGA
  scope.querySelectorAll('[data-sim="sga"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const btns = [...card.querySelectorAll('[data-sga-idx]')];
    const out = card.querySelector('[data-sga-out]');
    const badge = card.querySelector('[data-sim-badge]');
    const seen = new Set([0]);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sgaIdx);
        seen.add(idx);
        btns.forEach((b) => b.classList.toggle('active', b === btn));
        if (out) out.innerHTML = `<strong>${esc(btn.dataset.sgaName)}:</strong> ${esc(btn.dataset.sgaDesc)}`;
        if (badge) {
          if (seen.size >= btns.length) {
            badge.textContent = '✓ Dominado';
            badge.classList.add('done');
            setMastery(courseId, 'sim');
          } else {
            badge.textContent = `${seen.size} / ${btns.length} revisados`;
          }
        }
      });
    });
  });

  // 6. Mapa Táctico de Fuga de Amoniaco (NH3) con veleta dinámica
  scope.querySelectorAll('[data-sim="nh3"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const windSel = card.querySelector('[data-nh3-wind]');
    const stage = card.querySelector('[data-nh3-stage]');
    const sceneEl = card.querySelector('[data-nh3-scene]');
    const worker = card.querySelector('[data-nh3-worker]');
    const ppmEl = card.querySelector('[data-nh3-ppm]');
    const hint = card.querySelector('[data-nh3-hint]');
    const resetBtn = card.querySelector('[data-nh3-reset]');
    const out = card.querySelector('[data-nh3-out]');
    const badge = card.querySelector('[data-sim-badge]');

    const WINDS = {
      E: {
        label: 'ESTE (→)',
        angle: 0,
        start: { x: 46, y: 50 },
        plume: { cx: 74, cy: 50, rx: 28, ry: 22 },
        safes: [{ x: 14, y: 50, name: 'Punto Oeste (contra el viento)' }, { x: 50, y: 15, name: 'Punto Norte (perpendicular)' }],
        svg: () => `
          <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
            <rect width="640" height="360" fill="#0f172a"/>
            <path d="M 320 180 L 630 85 L 630 275 Z" fill="#ef4444" opacity="0.32" class="sst-gas-cloud"/>
            <ellipse cx="480" cy="180" rx="140" ry="72" fill="#f97316" opacity="0.22" class="sst-gas-cloud"/>
            <circle cx="320" cy="180" r="26" fill="#1e293b" stroke="#f59e0b" stroke-width="3"/>
            <text x="320" y="184" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800">NH₃</text>
            <!-- Veleta -->
            <rect x="44" y="24" width="166" height="32" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
            <text x="127" y="44" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="800">VIENTO → ESTE</text>
            <!-- Puntos de encuentro seguros -->
            <circle cx="90" cy="180" r="32" fill="#16a34a" opacity="0.25" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 4"/>
            <text x="90" y="177" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">PUNTO</text>
            <text x="90" y="191" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">SEGURO W</text>
            <circle cx="320" cy="54" r="30" fill="#16a34a" opacity="0.25" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 4"/>
            <text x="320" y="58" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">SEGURO N</text>
          </svg>`
      },
      S: {
        label: 'SUR (↓)',
        angle: 90,
        start: { x: 50, y: 44 },
        plume: { cx: 50, cy: 76, rx: 24, ry: 24 },
        safes: [{ x: 50, y: 15, name: 'Punto Norte (contra el viento)' }, { x: 16, y: 50, name: 'Punto Oeste (perpendicular)' }],
        svg: () => `
          <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
            <rect width="640" height="360" fill="#0f172a"/>
            <path d="M 320 165 L 185 355 L 455 355 Z" fill="#ef4444" opacity="0.34" class="sst-gas-cloud"/>
            <circle cx="320" cy="165" r="26" fill="#1e293b" stroke="#f59e0b" stroke-width="3"/>
            <text x="320" y="169" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800">NH₃</text>
            <rect x="44" y="24" width="166" height="32" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
            <text x="127" y="44" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="800">VIENTO ↓ SUR</text>
            <circle cx="320" cy="54" r="30" fill="#16a34a" opacity="0.25" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 4"/>
            <text x="320" y="58" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">SEGURO N</text>
            <circle cx="102" cy="180" r="30" fill="#16a34a" opacity="0.25" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 4"/>
            <text x="102" y="184" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">SEGURO W</text>
          </svg>`
      },
      NW: {
        label: 'NOROESTE (↖)',
        angle: -135,
        start: { x: 54, y: 54 },
        plume: { cx: 24, cy: 26, rx: 28, ry: 24 },
        safes: [{ x: 84, y: 78, name: 'Punto Sureste (contra el viento)' }, { x: 82, y: 24, name: 'Punto Noreste (perpendicular)' }],
        svg: () => `
          <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" class="sst-gas-svg" aria-hidden="true">
            <rect width="640" height="360" fill="#0f172a"/>
            <path d="M 340 190 L 20 10 L 180 10 L 20 160 Z" fill="#ef4444" opacity="0.34" class="sst-gas-cloud"/>
            <ellipse cx="170" cy="100" rx="135" ry="74" transform="rotate(32 170 100)" fill="#f97316" opacity="0.24" class="sst-gas-cloud"/>
            <circle cx="340" cy="190" r="26" fill="#1e293b" stroke="#f59e0b" stroke-width="3"/>
            <text x="340" y="194" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800">NH₃</text>
            <rect x="408" y="20" width="196" height="32" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
            <text x="506" y="40" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="800">VIENTO ↖ NOROESTE</text>
            <circle cx="538" cy="280" r="32" fill="#16a34a" opacity="0.25" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 4"/>
            <text x="538" y="284" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">SEGURO SE</text>
            <circle cx="524" cy="96" r="28" fill="#16a34a" opacity="0.25" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 4"/>
            <text x="524" y="100" text-anchor="middle" fill="#bbf7d0" font-size="10.5" font-weight="800">SEGURO NE</text>
          </svg>`
      }
    };

    let cur = windSel?.value || 'E';
    let pos = { ...WINDS[cur].start };
    let dragging = false;
    const solved = new Set();

    const update = (interacted) => {
      const sc = WINDS[cur];
      worker.style.left = `${pos.x.toFixed(1)}%`;
      worker.style.top = `${pos.y.toFixed(1)}%`;
      const pDist = Math.hypot((pos.x - sc.plume.cx) / sc.plume.rx, (pos.y - sc.plume.cy) / sc.plume.ry);
      const ppm = pDist < 1.15 ? Math.round((1.15 - pDist) * 420) : 0;
      const reachedSafe = sc.safes.find((s) => Math.hypot(pos.x - s.x, pos.y - s.y) < 13);

      if (ppmEl) ppmEl.textContent = `${ppm} ppm`;
      out.classList.remove('ok', 'warn', 'danger');
      worker.classList.remove('ok', 'danger');

      if (ppm >= 300) {
        out.classList.add('danger');
        worker.classList.add('danger');
        out.innerHTML = `<strong>⚠ PELIGRO IDLH (${ppm} ppm NH₃):</strong> Estás dentro de la nube tóxica a favor del viento. Sal de inmediato en dirección perpendicular o contra el viento.`;
      } else if (ppm > 25) {
        out.classList.add('warn');
        worker.classList.add('danger');
        out.innerHTML = `<strong>⚠ ALERTA (${ppm} ppm NH₃):</strong> Supera el límite TLV-TWA (25 ppm). Aléjate hacia un Punto de Encuentro verde.`;
      } else if (reachedSafe) {
        out.classList.add('ok');
        worker.classList.add('ok');
        out.innerHTML = `<strong>✓ ¡Evacuación segura lograda!</strong> Llegaste al <strong>${esc(reachedSafe.name)}</strong> (0 ppm). Cambia la veleta arriba para practicar con otro viento.`;
        if (interacted) {
          solved.add(cur);
          setMastery(courseId, 'sim');
          if (badge) {
            badge.textContent = solved.size >= 3 ? '✓ 3 / 3 escenarios' : `${solved.size} / 3 escenarios`;
            badge.classList.add('done');
          }
        }
      } else {
        worker.classList.add('ok');
        out.innerHTML = `Lectura actual: <strong>0 ppm NH₃</strong>. Lleva al operario hasta uno de los círculos verdes (<strong>Punto de Encuentro seguro</strong>).`;
      }
      if (interacted && hint) hint.classList.add('is-hidden');
    };

    const load = (w) => {
      cur = WINDS[w] ? w : 'E';
      pos = { ...WINDS[cur].start };
      if (sceneEl) sceneEl.innerHTML = WINDS[cur].svg();
      update(false);
    };

    const moveTo = (cx, cy) => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pos.x = Math.max(8, Math.min(92, ((cx - r.left) / r.width) * 100));
      pos.y = Math.max(12, Math.min(88, ((cy - r.top) / r.height) * 100));
      update(true);
    };

    worker?.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation(); dragging = true;
      try { worker.setPointerCapture(e.pointerId); } catch { /* noop */ }
      moveTo(e.clientX, e.clientY);
    });
    worker?.addEventListener('pointermove', (e) => { if (!dragging) return; e.preventDefault(); moveTo(e.clientX, e.clientY); });
    const stop = (e) => { if (!dragging) return; dragging = false; try { worker.releasePointerCapture(e.pointerId); } catch { /* noop */ } };
    worker?.addEventListener('pointerup', stop);
    worker?.addEventListener('pointercancel', stop);
    stage?.addEventListener('pointerdown', (e) => { if (!e.target.closest('[data-nh3-worker]')) moveTo(e.clientX, e.clientY); });
    windSel?.addEventListener('change', () => load(windSel.value));
    resetBtn?.addEventListener('click', () => load(cur));
    load(cur);
  });

  // 7. Inspección visual táctil en banco de trabajo (Herramientas eléctricas)
  scope.querySelectorAll('[data-sim="inspect"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const pins = [...card.querySelectorAll('[data-insp-pin]')];
    const run = card.querySelector('[data-insp-run]');
    const resetBtn = card.querySelector('[data-insp-reset]');
    const out = card.querySelector('[data-insp-out]');
    const badge = card.querySelector('[data-sim-badge]');

    const updateCount = () => {
      const markedHaz = pins.filter((p) => p.dataset.hazard === '1' && p.classList.contains('is-tagged')).length;
      if (badge && !badge.classList.contains('done')) badge.textContent = `${markedHaz} / 3 fallas marcadas`;
    };

    pins.forEach((pin) => {
      pin.addEventListener('click', () => {
        pin.classList.toggle('is-tagged');
        updateCount();
      });
    });

    resetBtn?.addEventListener('click', () => {
      pins.forEach((p) => p.classList.remove('is-tagged'));
      out.classList.remove('ok', 'danger');
      out.textContent = 'Toca las 3 fallas críticas en el banco de trabajo para etiquetarlas como "Fuera de Servicio".';
      updateCount();
    });

    run?.addEventListener('click', () => {
      const allRight = pins.every((p) => (p.dataset.hazard === '1') === p.classList.contains('is-tagged'));
      out.classList.remove('ok', 'danger');
      if (allRight) {
        out.classList.add('ok');
        out.innerHTML = '<strong>✓ ¡Inspección preoperacional aprobada!</strong> Etiquetaste correctamente las 3 fallas críticas (sin guarda/disco fisurado, cable empalmado y sin polo a tierra) antes de encender la pulidora.';
        setMastery(courseId, 'sim');
        if (badge) { badge.textContent = '✓ Dominado'; badge.classList.add('done'); }
      } else {
        out.classList.add('danger');
        out.innerHTML = '<strong>⚡ ¡ARRANQUE BLOQUEADO!</strong> Faltó etiquetar alguna falla crítica o marcaste la careta facial (que sí está en buen estado). Revisa las 3 fallas rojas.';
      }
    });
  });

  // 7b. Simulador visual de armado de andamios (4 situaciones)
  scope.querySelectorAll('[data-sim="scaffold"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const dataEl = card.querySelector('[data-scaf-data]');
    if (!dataEl) return;
    let scenarios = [];
    try { scenarios = JSON.parse(dataEl.textContent || '[]'); } catch { return; }
    const sel = card.querySelector('[data-scaf-scene]');
    const descEl = card.querySelector('[data-scaf-desc]');
    const verdict = card.querySelector('[data-scaf-verdict]');
    const badge = card.querySelector('[data-sim-badge]');
    const tagBg = card.querySelector('[data-svg-tag-bg]');
    const tagL2 = card.querySelector('[data-svg-tag-l2]');
    const tagL3 = card.querySelector('[data-svg-tag-l3]');
    const solvedScenes = new Set();

    const currentScene = () => scenarios.find((s) => s.id === sel.value) || scenarios[0];

    const refresh = () => {
      const sc = currentScene();
      if (descEl) descEl.textContent = sc.desc;
      const isMovil = sc.id === 'movil';
      card.querySelector('[data-svg-elec-hazard]').style.display = sc.id === 'electrico' ? '' : 'none';
      card.querySelector('[data-svg-wind-hazard]').style.display = sc.id === 'viento' ? '' : 'none';
      const baseSvg = card.querySelector('[data-svg-part="base"]');
      const brakesSvg = card.querySelector('[data-svg-part="brakes"]');
      if (baseSvg) baseSvg.style.display = isMovil ? 'none' : '';
      if (brakesSvg) brakesSvg.style.display = isMovil ? '' : 'none';

      // Mostrar los controles relevantes para la situación actual
      const checkedKeys = new Set();
      card.querySelectorAll('[data-scaf-row]').forEach((row) => {
        const key = row.dataset.scafRow;
        const needed = sc.required.includes(key);
        row.hidden = !needed;
        const inp = row.querySelector('input');
        if (needed && inp.checked) checkedKeys.add(key);
        const svgPart = card.querySelector(`[data-svg-part="${key}"]`);
        if (svgPart) svgPart.style.opacity = needed && inp.checked ? '1' : '0.14';
      });

      const missing = sc.required.filter((k) => !checkedKeys.has(k));
      if (missing.length === 0) {
        if (tagBg) tagBg.setAttribute('fill', '#16a34a');
        if (tagL2) tagL2.textContent = 'VERDE';
        if (tagL3) tagL3.textContent = 'APTO';
        if (verdict) {
          verdict.className = 'sst-scaf-verdict ok';
          verdict.innerHTML = `<strong>TARJETA VERDE — ANDAMIO SEGURO:</strong> Todos los controles obligatorios están instalados. ${esc(sc.extraHint)}`;
        }
        solvedScenes.add(sc.id);
        if (badge) {
          badge.textContent = solvedScenes.size === scenarios.length ? '✓ 4 / 4 dominadas' : `${solvedScenes.size} / ${scenarios.length} situaciones`;
          if (solvedScenes.size >= 1) {
            setMastery(courseId, 'sim');
            badge.classList.add('done');
          }
        }
      } else {
        if (tagBg) tagBg.setAttribute('fill', '#dc2626');
        if (tagL2) tagL2.textContent = 'ROJA';
        if (tagL3) tagL3.textContent = 'NO USAR';
        if (verdict) {
          verdict.className = 'sst-scaf-verdict bad';
          verdict.innerHTML = `<strong>TARJETA ROJA — NO USAR:</strong> Faltan <strong>${missing.length}</strong> control${missing.length > 1 ? 'es' : ''} crítico${missing.length > 1 ? 's' : ''} para esta situación. ${esc(sc.extraHint)}`;
        }
      }
    };

    sel?.addEventListener('change', () => {
      card.querySelectorAll('[data-scaf-row] input').forEach((inp) => (inp.checked = false));
      refresh();
    });
    card.querySelectorAll('[data-scaf-row] input').forEach((inp) => inp.addEventListener('change', refresh));
    refresh();
  });

  // 8. Inspección visual eléctrica RETIE
  scope.querySelectorAll('[data-sim="elec"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const pins = [...card.querySelectorAll('[data-elec-pin]')];
    const run = card.querySelector('[data-elec-run]');
    const out = card.querySelector('[data-elec-out]');
    const badge = card.querySelector('[data-sim-badge]');

    pins.forEach((pin) => {
      pin.addEventListener('click', () => {
        pin.classList.toggle('is-tagged');
        const c = pins.filter((p) => p.dataset.hazard === '1' && p.classList.contains('is-tagged')).length;
        if (badge && !badge.classList.contains('done')) badge.textContent = `${c} / 3 peligros detectados`;
      });
    });

    run?.addEventListener('click', () => {
      const ok = pins.every((p) => (p.dataset.hazard === '1') === p.classList.contains('is-tagged'));
      out.classList.remove('ok', 'danger');
      if (ok) {
        out.classList.add('ok');
        out.innerHTML = '<strong>✓ ¡Reporte enviado correctamente!</strong> Identificaste los 3 peligros eléctricos (tablero abierto 440 V, acceso obstruido y cable pelado en piso húmedo) sin exponerte a partes energizadas.';
        setMastery(courseId, 'sim');
        if (badge) { badge.textContent = '✓ Dominado'; badge.classList.add('done'); }
      } else {
        out.classList.add('danger');
        out.innerHTML = '<strong>⚠ Revisa la escena:</strong> marca únicamente los 3 peligros eléctricos reales (la señal RETIE está en buen estado).';
      }
    });
  });

  // 9. Tablero Industrial LOTO (Bloqueo, Purga y Energía Cero)
  scope.querySelectorAll('[data-sim="loto-board"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const btns = [...card.querySelectorAll('[data-loto-step]')];
    const resetBtn = card.querySelector('[data-loto-reset]');
    const out = card.querySelector('[data-loto-out]');
    const badge = card.querySelector('[data-sim-badge]');
    const gPower = card.querySelector('[data-loto-g-power]');
    const vPower = card.querySelector('[data-loto-v-power]');
    const gVolt = card.querySelector('[data-loto-g-volt]');
    const vVolt = card.querySelector('[data-loto-v-volt]');
    const gPsi = card.querySelector('[data-loto-g-psi]');
    const vPsi = card.querySelector('[data-loto-v-psi]');

    let step = 0;
    const MSGS = [
      '<strong>Paso 1 completado (Paro normal):</strong> Motor detenido, pero el circuito sigue energizado en 440 V. Ahora baja el <strong>Seccionador OFF</strong>.',
      '<strong>Paso 2 completado (Aislamiento):</strong> Seccionador abierto (0 V). Ahora coloca tu <strong>Candado + Tarjeta personal</strong> antes de purgar o intervenir.',
      '<strong>Paso 3 completado (Bloqueo LOTO):</strong> Candado personal asegurado. Aún quedan <strong>90 PSI</strong> de energía neumática residual: abre la <strong>Válvula de purga</strong>.',
      '<strong>Paso 4 completado (Purga):</strong> Presión liberada a <strong>0 PSI</strong>. Falta el paso crítico: pulsa <strong>Probar arranque</strong> para confirmar Energía Cero.',
      '<strong>✓ ¡ENERGÍA CERO VERIFICADA (0 V · 0 PSI)!</strong> El equipo está detenido, aislado, bloqueado, purgado y probado. Ya es seguro intervenir.'
    ];
    const ERRORS = [
      'Primero debes detener el equipo con el botón de <strong>Paro normal</strong>.',
      'No puedes bloquear ni purgar sin bajar antes el <strong>Seccionador eléctrico a OFF</strong> (sigue en 440 V).',
      'Debes instalar tu <strong>Candado + Tarjeta personal</strong> inmediatamente después de aislar para evitar reenergización.',
      '¡Peligro! Todavía hay <strong>90 PSI de energía neumática acumulada</strong>. Abre la <strong>Válvula de purga</strong> antes de probar arranque.',
      'Secuencia completa.'
    ];

    const reset = () => {
      step = 0;
      btns.forEach((b) => { b.classList.remove('is-done'); b.disabled = false; });
      gPower.className = 'sst-loto-gauge danger'; vPower.textContent = 'EN MARCHA';
      gVolt.className = 'sst-loto-gauge danger'; vVolt.textContent = '440 V';
      gPsi.className = 'sst-loto-gauge danger'; vPsi.textContent = '90 PSI';
      out.className = 'sst-sim-meter danger';
      out.innerHTML = '<strong>EQUIPO ENERGIZADO (440 V · 90 PSI):</strong> Comienza deteniendo el equipo con el botón de Paro normal.';
      if (badge && !badge.classList.contains('done')) badge.textContent = '0 / 5 pasos';
    };

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.lotoStep);
        if (idx !== step) {
          out.className = 'sst-sim-meter danger';
          out.innerHTML = `<strong>⚠ Orden inseguro:</strong> ${ERRORS[step]}`;
          return;
        }
        btn.classList.add('is-done');
        btn.disabled = true;
        if (idx === 0) { gPower.className = 'sst-loto-gauge warn'; vPower.textContent = 'DETENIDO'; }
        if (idx === 1) { gVolt.className = 'sst-loto-gauge ok'; vVolt.textContent = '0 V'; }
        if (idx === 2) { gPower.className = 'sst-loto-gauge ok'; vPower.textContent = 'BLOQUEADO'; }
        if (idx === 3) { gPsi.className = 'sst-loto-gauge ok'; vPsi.textContent = '0 PSI'; }
        step++;
        out.className = step === 5 ? 'sst-sim-meter ok' : 'sst-sim-meter warn';
        out.innerHTML = MSGS[idx];
        if (step === 5) {
          setMastery(courseId, 'sim');
          if (badge) { badge.textContent = '✓ Energía Cero verificada'; badge.classList.add('done'); }
        } else if (badge && !badge.classList.contains('done')) {
          badge.textContent = `${step} / 5 pasos`;
        }
      });
    });

    resetBtn?.addEventListener('click', reset);
  });

  // 10. Simulador táctil RCP (100-120 CPM) + Parches DEA
  scope.querySelectorAll('[data-sim="rcp-dea"]').forEach((card) => {
    if (card.dataset.simBound) return;
    card.dataset.simBound = '1';
    const courseId = card.dataset.course;
    const pressBtn = card.querySelector('[data-rcp-press]');
    const pads = [...card.querySelectorAll('[data-rcp-pad]')];
    const cpmEl = card.querySelector('[data-rcp-cpm]');
    const countEl = card.querySelector('[data-rcp-count]');
    const metroBtn = card.querySelector('[data-rcp-metro]');
    const resetBtn = card.querySelector('[data-rcp-reset]');
    const deaBox = card.querySelector('[data-rcp-dea-box]');
    const clearBtn = card.querySelector('[data-rcp-clear]');
    const shockBtn = card.querySelector('[data-rcp-shock]');
    const out = card.querySelector('[data-rcp-out]');
    const badge = card.querySelector('[data-sim-badge]');

    let taps = [];
    let goodCount = 0;
    let phase = 1;
    const placedPads = new Set();
    let cleared = false;
    let metroTimer = null;
    let audioCtx = null;

    const tickSound = () => {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.frequency.value = 920;
        g.gain.value = 0.04;
        o.connect(g); g.connect(audioCtx.destination);
        o.start(); o.stop(audioCtx.currentTime + 0.045);
      } catch { /* noop */ }
    };

    const stopMetro = () => {
      if (metroTimer) { clearInterval(metroTimer); metroTimer = null; }
      if (metroBtn) { metroBtn.setAttribute('aria-pressed', 'false'); metroBtn.textContent = 'Metrónomo 110: OFF'; }
    };

    metroBtn?.addEventListener('click', () => {
      if (metroTimer) { stopMetro(); return; }
      metroBtn.setAttribute('aria-pressed', 'true');
      metroBtn.textContent = 'Metrónomo 110: ON';
      tickSound();
      metroTimer = setInterval(tickSound, 545); // ~110 CPM
    });

    pressBtn?.addEventListener('click', () => {
      if (phase !== 1) return;
      const now = Date.now();
      taps.push(now);
      if (taps.length > 5) taps.shift();
      pressBtn.classList.add('is-pressed');
      setTimeout(() => pressBtn.classList.remove('is-pressed'), 120);

      let cpm = 0;
      if (taps.length >= 2) {
        const avgMs = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
        cpm = Math.round(60000 / Math.max(180, avgMs));
      }
      if (cpmEl) cpmEl.textContent = cpm ? `${cpm} CPM` : 'Calculando...';

      if (cpm >= 95 && cpm <= 125) {
        goodCount++;
        out.className = 'sst-sim-meter ok';
        out.innerHTML = `<strong>✓ Ritmo óptimo (${cpm} CPM):</strong> Mantén compresiones firmes (5–6 cm) dejando expandir el tórax.`;
      } else if (cpm > 0 && cpm < 95) {
        out.className = 'sst-sim-meter warn';
        out.innerHTML = `<strong>Más rápido (${cpm} CPM):</strong> El rango efectivo de RCP es <strong>100–120 CPM</strong>. Puedes activar el metrónomo.`;
      } else if (cpm > 125) {
        out.className = 'sst-sim-meter warn';
        out.innerHTML = `<strong>Un poco más despacio (${cpm} CPM):</strong> Permite que el tórax se expanda por completo (100–120 CPM).`;
      } else {
        goodCount++;
      }
      if (countEl) countEl.textContent = `${Math.min(10, goodCount)} / 10`;

      if (goodCount >= 10) {
        phase = 2;
        stopMetro();
        pressBtn.hidden = true;
        pads.forEach((p) => { p.hidden = false; });
        if (deaBox) deaBox.hidden = false;
        out.className = 'sst-sim-meter ok';
        out.innerHTML = '<strong>¡Fase 1 completada!</strong> Llegó el DEA: toca los <strong>2 recuadros azules en el torso</strong> para colocar los parches.';
        if (badge && !badge.classList.contains('done')) badge.textContent = 'Fase 2: Colocar DEA';
      }
    });

    pads.forEach((pad) => {
      pad.addEventListener('click', () => {
        const key = pad.dataset.rcpPad;
        placedPads.add(key);
        pad.classList.add('is-placed');
        pad.disabled = true;
        const svgRect = card.querySelector(`[data-rcp-pad-svg="${key}"]`);
        if (svgRect) { svgRect.setAttribute('opacity', '0.85'); svgRect.setAttribute('fill', '#16a34a'); }
        if (placedPads.size >= 2) {
          if (clearBtn) clearBtn.disabled = false;
          out.className = 'sst-sim-meter warn';
          out.innerHTML = '<strong>Parches colocados.</strong> El DEA recomienda descarga: primero pulsa <strong>"¡Todos despejen!"</strong> para asegurar que nadie toque a la víctima.';
        }
      });
    });

    clearBtn?.addEventListener('click', () => {
      cleared = true;
      clearBtn.disabled = true;
      clearBtn.textContent = '✓ Área despejada';
      if (shockBtn) shockBtn.disabled = false;
      out.className = 'sst-sim-meter danger';
      out.innerHTML = '<strong>NADIE TOCA A LA VÍCTIMA:</strong> Presiona ahora <strong>Aplicar Descarga DEA</strong> y reanuda RCP de inmediato.';
    });

    shockBtn?.addEventListener('click', () => {
      if (!cleared) return;
      shockBtn.disabled = true;
      out.className = 'sst-sim-meter ok';
      out.innerHTML = '<strong>✓ ¡Secuencia SVB + DEA dominada!</strong> Descarga aplicada con seguridad. En escena real, reanuda compresiones de inmediato tras la descarga.';
      setMastery(courseId, 'sim');
      if (badge) { badge.textContent = '✓ Dominado'; badge.classList.add('done'); }
    });

    resetBtn?.addEventListener('click', () => {
      stopMetro();
      taps = []; goodCount = 0; phase = 1; placedPads.clear(); cleared = false;
      pressBtn.hidden = false;
      pads.forEach((p) => { p.hidden = true; p.disabled = false; p.classList.remove('is-placed'); });
      card.querySelectorAll('[data-rcp-pad-svg]').forEach((r) => { r.setAttribute('opacity', '0.22'); r.setAttribute('fill', '#0ea5e9'); });
      if (deaBox) deaBox.hidden = true;
      if (clearBtn) { clearBtn.disabled = true; clearBtn.textContent = '1. Gritar "¡Todos despejen!"'; }
      if (shockBtn) shockBtn.disabled = true;
      if (cpmEl) cpmEl.textContent = '0 CPM';
      if (countEl) countEl.textContent = '0 / 10';
      out.className = 'sst-sim-meter';
      out.innerHTML = 'Presiona el centro del pecho a un ritmo constante de <strong>100 a 120 compresiones por minuto</strong>.';
      if (badge && !badge.classList.contains('done')) badge.textContent = 'Fase 1: Compresiones';
    });
  });
}


// =====================================================================
// REPRODUCTOR DE MICRO-VIDEO NARRADO (0 KB, 100 % offline, con voz en español)
// =====================================================================
// =====================================================================
// EXPERIENCIA TIPO YOUTUBE RECAP / STORIES INTERACTIVAS POR MÓDULO
// =====================================================================
export function renderModuleVideo(course, modIndex) {
  const mod = course.modules[modIndex];
  if (!mod) return '';
  const nodes = extractModuleNodes(mod);
  if (!nodes.length) return '';
  const photo = modulePhoto(course, modIndex);
  const slides = [
    {
      kicker: `MÓDULO ${modIndex + 1} · RECAP`,
      big: `0${modIndex + 1}`.slice(-2),
      title: cleanModTitle(mod.title),
      text: `Toca a la derecha o pulsa Reproducir para dominar las ${nodes.length} reglas clave en 30 segundos.`
    },
    ...nodes.map((n, k) => ({
      kicker: `REGLA CLAVE #${k + 1}`,
      big: `0${k + 1}`,
      title: n.title,
      text: n.body
    }))
  ];
  const uid = `vid-${course.id}-${modIndex}`;

  return `
    <section class="sst-vid-card sst-recap-card" data-vid-player="${esc(uid)}" data-recap-theme="0">
      <div class="sst-vid-screen sst-recap-screen">
        <img src="${esc(photo)}" alt="${esc(mod.title)}" class="sst-vid-bg sst-recap-bg" data-vid-bg />
        <div class="sst-recap-glow" aria-hidden="true"></div>
        <div class="sst-recap-orb sst-recap-orb-a" aria-hidden="true"></div>
        <div class="sst-recap-orb sst-recap-orb-b" aria-hidden="true"></div>

        <!-- Zonas táctiles izquierda / derecha estilo YouTube Recap -->
        <button type="button" class="sst-recap-tap sst-recap-tap-l" data-vid-prev aria-label="Tarjeta anterior"></button>
        <button type="button" class="sst-recap-tap sst-recap-tap-r" data-vid-next aria-label="Siguiente tarjeta"></button>

        <div class="sst-vid-overlay sst-recap-overlay">
          <div class="sst-vid-top">
            <div class="sst-vid-stories" aria-hidden="true">
              ${slides.map((_, i) => `<span class="sst-vid-seg ${i === 0 ? 'active' : ''}" data-vid-seg="${i}"></span>`).join('')}
            </div>
            <div class="sst-vid-toprow">
              <span class="sst-vid-tag sst-recap-pill"><span class="sst-vid-eq" aria-hidden="true"><span></span><span></span><span></span></span> Recap Interactivo</span>
              <span class="sst-vid-counter" data-vid-step>1 / ${slides.length}</span>
            </div>
          </div>

          <div class="sst-recap-body" data-vid-sub aria-live="polite">
            <span class="sst-recap-big">${esc(slides[0].big)}</span>
            <span class="sst-recap-kicker">${esc(slides[0].kicker)}</span>
            <h3 class="sst-recap-title">${esc(slides[0].title)}</h3>
            <p class="sst-recap-text">${esc(slides[0].text)}</p>
          </div>

          <div class="sst-recap-hint" aria-hidden="true">← Toca izquierda · Toca derecha o desliza →</div>
        </div>
        <button type="button" class="sst-vid-bigplay sst-recap-play" data-vid-toggle aria-label="Reproducir Recap con voz"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg></button>
      </div>
      <div class="sst-vid-bar">
        <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-vid-toggle><svg class="sst-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg> Reproducir</button>
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-vid-prev title="Anterior" aria-label="Anterior"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg></button>
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-vid-next title="Siguiente" aria-label="Siguiente"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg></button>
        <div class="sst-vid-track"><span class="sst-vid-fill" data-vid-fill></span></div>
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-vid-speed title="Velocidad">1x</button>
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-vid-mute aria-label="Silenciar o activar voz"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Voz</button>
      </div>
      <script type="application/json" data-vid-slides>${JSON.stringify(slides).replace(/</g, '\\u003c')}</script>
    </section>`;
}

let activeVidTimer = null;

function stopSpeech() {
  try {
    const s = window.speechSynthesis;
    if (s && (s.speaking || s.pending)) s.cancel();
  } catch { /* noop */ }
}

function pickSpanishVoice() {
  try {
    const voices = window.speechSynthesis?.getVoices() || [];
    return (
      voices.find((v) => /^es[-_](CO|419|MX|US)/i.test(v.lang)) ||
      voices.find((v) => /^es[-_]ES/i.test(v.lang)) ||
      voices.find((v) => /^es/i.test(v.lang)) ||
      null
    );
  } catch {
    return null;
  }
}

function isIOSDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function bindModuleVideos(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-vid-player]').forEach((card) => {
    if (card.dataset.vidBound) return;
    card.dataset.vidBound = '1';
    const dataEl = card.querySelector('[data-vid-slides]');
    if (!dataEl) return;
    let slides = [];
    try { slides = JSON.parse(dataEl.textContent || '[]'); } catch { return; }
    if (!slides.length) return;

    const sub = card.querySelector('[data-vid-sub]');
    const fill = card.querySelector('[data-vid-fill]');
    const stepEl = card.querySelector('[data-vid-step]');
    const bigPlay = card.querySelector('.sst-vid-bigplay');
    const barToggle = card.querySelector('.sst-vid-bar [data-vid-toggle]');
    const muteBtn = card.querySelector('[data-vid-mute]');
    const speedBtn = card.querySelector('[data-vid-speed]');
    const segs = [...card.querySelectorAll('[data-vid-seg]')];

    let playing = false;
    let muted = false;
    let rate = 1.0;
    let cur = 0;

    const renderSlide = (i) => {
      const s = slides[i];
      if (!s) return;
      cur = i;
      card.dataset.recapTheme = String(i % 4);
      if (sub) {
        sub.innerHTML = `
          <span class="sst-recap-big">${esc(s.big || `0${i + 1}`)}</span>
          <span class="sst-recap-kicker">${esc(s.kicker || `IDEA ${i + 1}`)}</span>
          <h3 class="sst-recap-title">${esc(s.title)}</h3>
          <p class="sst-recap-text">${esc(s.text)}</p>`;
        sub.classList.remove('sst-vid-fade');
        void sub.offsetWidth;
        sub.classList.add('sst-vid-fade');
      }
      if (fill) fill.style.width = `${Math.round(((i + 1) / slides.length) * 100)}%`;
      if (stepEl) stepEl.textContent = `${i + 1} / ${slides.length}`;
      segs.forEach((seg, k) => {
        seg.classList.toggle('active', k === i);
        seg.classList.toggle('done', k < i);
      });
      card.dataset.ken = String(i % 4);
    };

    const stop = () => {
      playing = false;
      clearTimeout(activeVidTimer);
      stopSpeech();
      card.classList.remove('is-playing');
      if (bigPlay) bigPlay.hidden = false;
      if (barToggle) barToggle.innerHTML = '<svg class="sst-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg> Reproducir';
    };

    window.addEventListener('hashchange', stop, { once: true });

    const playAt = (startIdx) => {
      if (startIdx >= slides.length) {
        stop();
        renderSlide(0);
        return;
      }
      const target = Math.max(0, startIdx);
      renderSlide(target);
      const s = slides[target];
      const text = `${s.title}. ${s.text}`;
      const nextIdx = target + 1;

      if (!muted && 'speechSynthesis' in window) {
        stopSpeech();
        const u = new SpeechSynthesisUtterance(text);
        const voice = pickSpanishVoice();
        u.lang = voice?.lang || 'es-ES';
        if (voice) u.voice = voice;
        u.rate = rate;
        u.volume = 1;
        u.onend = () => {
          if (playing && cur === target) activeVidTimer = setTimeout(() => playAt(nextIdx), 550);
        };
        u.onerror = () => {
          if (playing && cur === target) activeVidTimer = setTimeout(() => playAt(nextIdx), 4500);
        };
        try {
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
          window.speechSynthesis.speak(u);
        } catch {
          activeVidTimer = setTimeout(() => { if (playing && cur === target) playAt(nextIdx); }, Math.round(4800 / rate));
        }
      } else {
        activeVidTimer = setTimeout(() => { if (playing && cur === target) playAt(nextIdx); }, Math.round(4800 / rate));
      }
    };

    card.querySelectorAll('[data-vid-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (playing) {
          stop();
        } else {
          playing = true;
          card.classList.add('is-playing');
          if (bigPlay) bigPlay.hidden = true;
          if (barToggle) barToggle.innerHTML = '<svg class="sst-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Pausar';
          playAt(cur >= slides.length ? 0 : cur);
        }
      });
    });

    card.querySelectorAll('[data-vid-prev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearTimeout(activeVidTimer);
        stopSpeech();
        const target = Math.max(0, cur - 1);
        if (playing) playAt(target);
        else renderSlide(target);
      });
    });

    card.querySelectorAll('[data-vid-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearTimeout(activeVidTimer);
        stopSpeech();
        const target = Math.min(slides.length - 1, cur + 1);
        if (playing) playAt(target);
        else renderSlide(target);
      });
    });

    speedBtn?.addEventListener('click', () => {
      rate = rate === 1.0 ? 1.25 : 1.0;
      speedBtn.textContent = rate === 1.25 ? '1.25x' : '1x';
    });

    muteBtn?.addEventListener('click', () => {
      muted = !muted;
      muteBtn.innerHTML = muted
        ? '<svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg> Sin voz'
        : '<svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg> Voz';
      if (muted) stopSpeech();
    });
  });
}


// =====================================================================
// MINI-JUEGO RÁPIDO: "¿SEGURO O INSEGURO?" (3 retos por curso)
// =====================================================================
// Retos con contenido real del curso (escenarios): una decisión segura y una insegura por situación
function retosFor(course, start, n) {
  const all = Array.isArray(course.retos) ? course.retos : [];
  if (!all.length) return [];
  const out = [];
  for (let k = 0; k < Math.min(n, all.length); k++) {
    const r = all[(start + k) % all.length];
    out.push({ q: `${r.situation} → ${r.decision}`, safe: r.safe, ans: r.safe, why: r.why });
  }
  return out;
}

export function renderMiniGame(course) {
  const ck = course.checklist || [];
  const real = retosFor(course, 0, 3);
  const cards = real.length >= 3 ? real : [
    {
      q: ck[0] || `Aplicar el control principal de ${course.title} antes de iniciar la tarea.`,
      safe: true,
      why: 'Correcto: verificar este control antes de empezar previene el accidente.'
    },
    {
      q: `Omitir la verificación de seguridad en ${course.title} porque "solo toma 5 minutos".`,
      safe: false,
      why: 'Inseguro: la mayoría de accidentes graves ocurren en tareas rápidas sin control.'
    },
    {
      q: ck[1] || 'Detener el trabajo y avisar al supervisor si cambian las condiciones del área.',
      safe: true,
      why: 'Correcto: detener un trabajo inseguro y cumplir el control salva vidas.'
    }
  ];

  return `
    <section class="sst-iv-card sst-game-card" data-minigame data-course="${esc(course.id)}">
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge" style="--iv-dark:#4c1d95;--iv-soft:#ede9fe;">Mini-juego rápido · 30 s</span>
          <h3 class="sst-iv-title">Reto: ¿Seguro o Inseguro?</h3>
          <p class="sst-iv-sub">Toca tu respuesta en cada situación de planta para ganar la medalla del reto.</p>
        </div>
        <span class="sst-iv-counter" data-game-score>0 / ${cards.length} aciertos</span>
      </div>

      <div class="sst-game-stage" data-game-stage>
        <p class="sst-game-q" data-game-q>${esc(cards[0].q)}</p>
        <div class="sst-game-actions">
          <button type="button" class="sst-game-btn safe" data-game-ans="true"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> Es SEGURO</button>
          <button type="button" class="sst-game-btn unsafe" data-game-ans="false"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Es INSEGURO</button>
        </div>
        <div class="sst-game-fb" data-game-fb aria-live="polite"></div>
      </div>

      <script type="application/json" data-game-data>${JSON.stringify(cards).replace(/</g, '\\u003c')}</script>
    </section>`;
}

export function bindMiniGames(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-minigame]').forEach((card) => {
    if (card.dataset.gameBound) return;
    card.dataset.gameBound = '1';
    const dataEl = card.querySelector('[data-game-data]');
    if (!dataEl) return;
    let cards = [];
    try { cards = JSON.parse(dataEl.textContent || '[]'); } catch { return; }
    if (!cards.length) return;

    const qEl = card.querySelector('[data-game-q]');
    const fbEl = card.querySelector('[data-game-fb]');
    const scoreEl = card.querySelector('[data-game-score]');
    const btns = card.querySelectorAll('[data-game-ans]');

    let idx = 0;
    let score = 0;
    let locked = false;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || idx >= cards.length) return;
        locked = true;
        const pick = btn.dataset.gameAns === 'true';
        const cur = cards[idx];
        const ok = pick === cur.safe;
        if (ok) score++;
        idx++;

        if (scoreEl) scoreEl.textContent = `${score} / ${cards.length} aciertos`;
        if (fbEl) {
          fbEl.className = `sst-game-fb ${ok ? 'ok' : 'bad'}`;
          fbEl.innerHTML = `<strong>${ok ? '✓ ¡Bien hecho!' : '✕ Cuidado:'}</strong> ${esc(cur.why)}`;
        }

        if (idx < cards.length) {
          const nextIdx = idx;
          setTimeout(() => {
            if (qEl && cards[nextIdx]) qEl.textContent = cards[nextIdx].q;
            locked = false;
          }, 850);
        } else {
          btns.forEach((b) => (b.disabled = true));
          if (scoreEl) {
            scoreEl.textContent = `🏆 ${score} / ${cards.length} completado`;
            scoreEl.classList.add('done');
          }
          setTimeout(() => {
            if (qEl) qEl.innerHTML = `<strong>🏆 ¡Reto completado!</strong> Lograste ${score} de ${cards.length} aciertos.`;
          }, 900);
        }
      });
    });
  });
}


// =====================================================================
// TARJETAS VOLTEABLES (FLASHCARDS) Y ACTIVIDAD DINÁMICA POR MÓDULO (1–12)
// =====================================================================
export function renderModuleFlashcards(course, modIndex) {
  const mod = course.modules[modIndex];
  if (!mod) return '';
  const nodes = extractModuleNodes(mod);
  if (!nodes.length) return '';

  return `
    <section class="sst-iv-card sst-flash-wrap" data-flash-wrap>
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge" style="--iv-dark:#0f766e;--iv-soft:#ccfbf1;">Tarjetas de memoria · Toca para revelar</span>
          <h3 class="sst-iv-title">Pon a prueba lo que recuerdas (Módulo ${modIndex + 1})</h3>
          <p class="sst-iv-sub">Piensa la respuesta antes de tocar cada tarjeta para voltearla y confirmar.</p>
        </div>
        <span class="sst-iv-counter" data-flash-count>0 / ${nodes.length} volteadas</span>
      </div>
      <div class="sst-flash-grid">
        ${nodes.map((n, idx) => `
          <button type="button" class="sst-flash-card" data-flash-card aria-pressed="false">
            <span class="sst-flash-face sst-flash-front">
              <span class="sst-flash-kicker">Pregunta rápida ${idx + 1}</span>
              <strong>¿Qué debes aplicar sobre "${esc(n.title)}"?</strong>
              <span class="sst-flash-hint">Toca para ver la respuesta ↻</span>
            </span>
            <span class="sst-flash-face sst-flash-back">
              <span class="sst-flash-kicker">✓ Regla clave</span>
              <p>${esc(n.body)}</p>
            </span>
          </button>`).join('')}
      </div>
    </section>`;
}

export function renderModuleActivity(course, modIndex) {
  const mod = course.modules[modIndex];
  if (!mod) return '';
  const slot = modIndex % 7;
  if (slot === 0) return renderCourseSimulator(course.id);
  if (slot === 1) {
    const kps = Array.isArray(mod.keyPoints) ? mod.keyPoints : [];
    const ck = course.checklist || [];
    const cards = [
      {
        q: kps[0] ? `En "${cleanModTitle(mod.title)}": ${kps[0]}` : (ck[0] || `Aplicar el control clave de ${course.title}.`),
        safe: true,
        why: 'Correcto: esta es una regla esencial de seguridad para este módulo.'
      },
      {
        q: `En "${cleanModTitle(mod.title)}", puedes saltarte la verificación si ya conoces el equipo de memoria.`,
        safe: false,
        why: 'Inseguro: la confianza excesiva y omitir verificaciones son la causa raíz de los accidentes.'
      },
      {
        q: kps[1] || ck[modIndex % Math.max(1, ck.length)] || 'Detener el trabajo y avisar si cambian las condiciones del área.',
        safe: true,
        why: 'Correcto: aplicar este control protege tu vida y la de tus compañeros.'
      }
    ];
    const real = retosFor(course, modIndex * 2, 3);
    return renderCustomMiniGame(course, real.length >= 3 ? real : cards, `Reto del Módulo ${modIndex + 1}: ¿Seguro o Inseguro?`);
  }
  if (slot === 2) return renderModuleFlashcards(course, modIndex);
  if (slot === 3) return renderFillBlankGame(course, modIndex);
  if (slot === 4) return renderMatchGame(course, modIndex);
  if (slot === 5) return renderInspectorGame(course, modIndex);
  return renderSpeedQuizGame(course, modIndex);
}

// =====================================================================
// JUEGO NUEVO #1: "COMPLETA LA REGLA DE ORO" (estilo Duolingo)
// =====================================================================
function renderFillBlankGame(course, modIndex) {
  const mod = course.modules[modIndex];
  const kps = Array.isArray(mod?.keyPoints) ? mod.keyPoints : [];
  const raw = String(kps[0] || course.checklist?.[0] || 'Verificar los controles de seguridad antes de iniciar la tarea.').replace(/^Control crítico en campo:\s*/i, '').trim();
  const words = raw.split(/\s+/);
  // Elegimos una palabra sustantiva de 6+ letras para ocultar
  let pickIdx = words.findIndex((w, idx) => idx > 1 && /^[a-zA-ZáéíóúñÁÉÍÓÚÑ]{6,}$/.test(w.replace(/[.,;:()"]/g, '')));
  if (pickIdx < 0) pickIdx = Math.min(words.length - 1, 2);
  const answer = words[pickIdx].replace(/[.,;:()"]/g, '');
  const sentence = words.map((w, idx) => (idx === pickIdx ? '______' : w)).join(' ');

  const distractors = ['improvisación', 'velocidad', 'confianza', 'costumbre', 'afán'].filter((d) => d.toLowerCase() !== answer.toLowerCase());
  const opts = [answer, distractors[modIndex % distractors.length], distractors[(modIndex + 1) % distractors.length]]
    .sort((a, b) => ((a.length * 3 + a.charCodeAt(0)) % 7) - ((b.length * 3 + b.charCodeAt(0)) % 7));

  return `
    <section class="sst-iv-card sst-fill-card" data-fill-game data-answer="${esc(answer)}">
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Juego · Completa la regla</span>
          <h3 class="sst-iv-title">Arma la regla de oro del Módulo ${modIndex + 1}</h3>
          <p class="sst-iv-sub">Toca la ficha correcta para completar la frase de seguridad.</p>
        </div>
        <span class="sst-iv-counter" data-fill-badge>1 reto</span>
      </div>
      <p class="sst-fill-sentence" data-fill-sent>${esc(sentence).replace('______', '<span class="sst-fill-blank" data-fill-slot>______</span>')}</p>
      <div class="sst-fill-chips">
        ${opts.map((o) => `<button type="button" class="sst-fill-chip" data-fill-opt="${esc(o)}">${esc(o)}</button>`).join('')}
      </div>
      <div class="sst-game-fb" data-fill-fb aria-live="polite"></div>
    </section>`;
}

// =====================================================================
// JUEGO NUEVO #2: "CONTRARRELOJ 15 s — VERDADERO O FALSO"
// =====================================================================
function renderSpeedQuizGame(course, modIndex) {
  const mod = course.modules[modIndex];
  const kps = Array.isArray(mod?.keyPoints) ? mod.keyPoints : [];
  const real = retosFor(course, modIndex * 2 + 1, 2);
  const items = real.length >= 2 ? real : [
    {
      q: kps[0] || `En ${course.title}, siempre se deben verificar los controles críticos antes de empezar.`,
      ans: true,
      why: 'Verdadero: esta regla evita accidentes graves en planta.'
    },
    {
      q: `Si tienes experiencia en ${cleanModTitle(mod?.title || course.title)}, puedes omitir el permiso o la verificación cuando haya afán.`,
      ans: false,
      why: 'Falso: el afán y el exceso de confianza causan los peores accidentes.'
    }
  ];

  return `
    <section class="sst-iv-card sst-speed-card" data-speed-game>
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Juego contrarreloj · 15 s</span>
          <h3 class="sst-iv-title">⚡ Reflejos SST: ¿Verdadero o Falso?</h3>
          <p class="sst-iv-sub">Responde rápido antes de que termine la barra de tiempo.</p>
        </div>
        <span class="sst-iv-counter" data-speed-badge>15 s</span>
      </div>
      <div class="sst-speed-bar"><span class="sst-speed-fill" data-speed-fill style="width:100%;"></span></div>
      <div class="sst-game-stage" style="margin-top:0.75rem;">
        <p class="sst-game-q" data-speed-q>${esc(items[0].q)}</p>
        <div class="sst-game-actions">
          <button type="button" class="sst-game-btn safe" data-speed-ans="true">✔ VERDADERO</button>
          <button type="button" class="sst-game-btn unsafe" data-speed-ans="false">✕ FALSO</button>
        </div>
        <div class="sst-game-fb" data-speed-fb aria-live="polite"></div>
      </div>
      <script type="application/json" data-speed-data>${JSON.stringify(items).replace(/</g, '\\u003c')}</script>
    </section>`;
}

export function bindExtraGames(scope) {
  if (!scope) return;

  // 1. Completa la regla
  scope.querySelectorAll('[data-fill-game]').forEach((card) => {
    if (card.dataset.fillBound) return;
    card.dataset.fillBound = '1';
    const ans = card.dataset.answer || '';
    const slot = card.querySelector('[data-fill-slot]');
    const fb = card.querySelector('[data-fill-fb]');
    const badge = card.querySelector('[data-fill-badge]');
    const chips = card.querySelectorAll('[data-fill-opt]');

    chips.forEach((btn) => {
      btn.addEventListener('click', () => {
        const pick = btn.dataset.fillOpt;
        const ok = pick.toLowerCase() === ans.toLowerCase();
        haptic(ok ? 20 : 35);
        if (ok) {
          if (slot) { slot.textContent = pick; slot.classList.add('ok'); }
          chips.forEach((b) => (b.disabled = true));
          btn.classList.add('is-right');
          if (fb) { fb.className = 'sst-game-fb ok'; fb.innerHTML = '<strong>🏆 ¡Perfecto!</strong> Completaste la regla de oro correctamente.'; }
          if (badge) { badge.textContent = '✓ Completado'; badge.classList.add('done'); }
        } else {
          btn.classList.add('is-wrong');
          btn.disabled = true;
          if (fb) { fb.className = 'sst-game-fb bad'; fb.innerHTML = '<strong>✕ Esa palabra no encaja.</strong> Prueba con otra ficha.'; }
        }
      });
    });
  });

  // 2. Contrarreloj 15 s
  scope.querySelectorAll('[data-speed-game]').forEach((card) => {
    if (card.dataset.speedBound) return;
    card.dataset.speedBound = '1';
    const dataEl = card.querySelector('[data-speed-data]');
    if (!dataEl) return;
    let items = [];
    try { items = JSON.parse(dataEl.textContent || '[]'); } catch { return; }
    const qEl = card.querySelector('[data-speed-q]');
    const fbEl = card.querySelector('[data-speed-fb]');
    const badge = card.querySelector('[data-speed-badge]');
    const fill = card.querySelector('[data-speed-fill]');
    const btns = card.querySelectorAll('[data-speed-ans]');

    let idx = 0;
    let score = 0;
    let left = 15;
    let timer = null;
    let locked = false;

    const startTimer = () => {
      if (timer) return;
      timer = setInterval(() => {
        left -= 1;
        if (fill) fill.style.width = `${Math.max(0, Math.round((left / 15) * 100))}%`;
        if (badge && idx < items.length) badge.textContent = `${Math.max(0, left)} s`;
        if (left <= 0) {
          clearInterval(timer);
          btns.forEach((b) => (b.disabled = true));
          if (fbEl) { fbEl.className = 'sst-game-fb bad'; fbEl.innerHTML = `<strong>⏱ Tiempo agotado.</strong> Lograste ${score} de ${items.length} aciertos.`; }
        }
      }, 1000);
    };

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || idx >= items.length || left <= 0) return;
        locked = true;
        startTimer();
        const cur = items[idx];
        const ok = (btn.dataset.speedAns === 'true') === cur.ans;
        haptic(ok ? 18 : 35);
        if (ok) score++;
        idx++;
        if (fbEl) {
          fbEl.className = `sst-game-fb ${ok ? 'ok' : 'bad'}`;
          fbEl.innerHTML = `<strong>${ok ? '⚡ ¡Rápido y correcto!' : '✕ Ojo:'}</strong> ${esc(cur.why)}`;
        }
        if (idx < items.length) {
          const nextIdx = idx;
          setTimeout(() => { if (qEl && items[nextIdx]) qEl.textContent = items[nextIdx].q; locked = false; }, 750);
        } else {
          clearInterval(timer);
          btns.forEach((b) => (b.disabled = true));
          if (badge) { badge.textContent = `⚡ ${score}/${items.length} listo`; badge.classList.add('done'); }
          setTimeout(() => { if (qEl) qEl.innerHTML = `<strong>⚡ ¡Reto contrarreloj superado!</strong> ${score} de ${items.length} aciertos con ${left} s restantes.`; }, 800);
        }
      });
    });
  });
}

function cleanModTitle(t) {
  return String(t || '').replace(/^\d+\.\s*/, '').trim();
}

function renderCustomMiniGame(course, cards, title) {
  return `
    <section class="sst-iv-card sst-game-card" data-minigame data-course="${esc(course.id)}">
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge" style="--iv-dark:#4c1d95;--iv-soft:#ede9fe;">Mini-juego rápido · 30 s</span>
          <h3 class="sst-iv-title">${esc(title)}</h3>
          <p class="sst-iv-sub">Toca tu respuesta en cada situación para ganar la medalla del módulo.</p>
        </div>
        <span class="sst-iv-counter" data-game-score>0 / ${cards.length} aciertos</span>
      </div>

      <div class="sst-game-stage" data-game-stage>
        <p class="sst-game-q" data-game-q>${esc(cards[0].q)}</p>
        <div class="sst-game-actions">
          <button type="button" class="sst-game-btn safe" data-game-ans="true"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> Es SEGURO</button>
          <button type="button" class="sst-game-btn unsafe" data-game-ans="false"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Es INSEGURO</button>
        </div>
        <div class="sst-game-fb" data-game-fb aria-live="polite"></div>
      </div>

      <script type="application/json" data-game-data>${JSON.stringify(cards).replace(/</g, '\\u003c')}</script>
    </section>`;
}

export function bindFlashcards(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-flash-wrap]').forEach((wrap) => {
    if (wrap.dataset.flashBound) return;
    wrap.dataset.flashBound = '1';
    const cards = [...wrap.querySelectorAll('[data-flash-card]')];
    const countEl = wrap.querySelector('[data-flash-count]');
    const flipped = new Set();

    cards.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const isFlipped = btn.classList.toggle('is-flipped');
        btn.setAttribute('aria-pressed', isFlipped ? 'true' : 'false');
        flipped.add(idx);
        if (countEl) {
          countEl.textContent = flipped.size >= cards.length
            ? `✓ ${cards.length} / ${cards.length} dominadas`
            : `${flipped.size} / ${cards.length} volteadas`;
          if (flipped.size >= cards.length) countEl.classList.add('done');
        }
      });
    });
  });
}


// =====================================================================
// INTERACCIÓN MÓVIL NATIVA: SWIPE CON EL DEDO + VIBRACIÓN HÁPTICA (ANDROID)
// =====================================================================
function haptic(ms = 16) {
  try { navigator.vibrate?.(ms); } catch { /* noop */ }
}

let mobileGesturesBound = false;
export function bindMobileInteractivity() {
  if (mobileGesturesBound || typeof document === 'undefined') return;
  mobileGesturesBound = true;

  // Vibración háptica suave al tocar cualquier control interactivo
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-iv-pin], [data-iv-node], [data-flash-card], [data-game-ans], [data-seq-idx], [data-sga-idx], [data-nh3-dir], [data-elec-pick]')) {
      haptic(15);
    }
  });

  // Deslizar (Swipe izquierda/derecha) sobre la guía visual del módulo o el micro-video
  let startX = 0;
  let startY = 0;
  let targetCard = null;

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    const card = e.target.closest('[data-iv-mod], [data-vid-player]');
    if (!card) return;
    targetCard = card;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (!targetCard || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    const card = targetCard;
    targetCard = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;

    haptic(18);
    if (card.matches('[data-iv-mod]')) {
      const btn = dx < 0 ? card.querySelector('[data-iv-next]') : card.querySelector('[data-iv-prev]');
      if (btn && !btn.disabled) btn.click();
    } else if (card.matches('[data-vid-player]')) {
      const btn = dx < 0 ? card.querySelector('[data-vid-next]') : card.querySelector('[data-vid-prev]');
      if (btn) btn.click();
    }
  }, { passive: true });
}


// =====================================================================
// EJEMPLO INTERACTIVO VISUAL: PROBLEMA EN PLANTA -> DECISIÓN -> SOLUCIÓN
// =====================================================================
export function renderProblemSolution(course) {
  if (!course) return '';
  const photo = coursePhoto(course.id);
  const ck = Array.isArray(course.checklist) ? course.checklist : [];
  const goodAction = ck[0] || `Detener la actividad y aplicar los controles críticos de ${course.title}.`;
  const badAction = 'Seguir adelante rápido para no atrasar el turno porque "ya se ha hecho así antes".';
  const cause = String(course.failureAnalysis || '').replace(/^Falla raíz:\s*/i, '').trim() || 'Se omitió la verificación crítica antes de iniciar la tarea.';
  const steps = ck.slice(0, 3);

  return `
    <section class="sst-iv-card sst-ps-card" data-ps-widget data-state="problem">
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Ejemplo interactivo con solución</span>
          <h3 class="sst-iv-title">Resuelve este problema real de planta</h3>
          <p class="sst-iv-sub">Observa la situación, elige cómo actuar y compara visualmente el problema frente a la solución segura.</p>
        </div>
        <div class="sst-ps-tabs" role="tablist" aria-label="Comparar problema y solución">
          <button type="button" class="sst-ps-tab active" data-ps-view="problem"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Problema</button>
          <button type="button" class="sst-ps-tab" data-ps-view="solution"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> Solución</button>
        </div>
      </div>

      <div class="sst-ps-stage">
        <img src="${esc(photo)}" alt="${esc(course.title)}" class="sst-ps-img" />
        <div class="sst-ps-tint" aria-hidden="true"></div>
        <div class="sst-ps-overlay">
          <span class="sst-ps-pill" data-ps-pill>⚠ SITUACIÓN DE RIESGO EN PLANTA</span>
          <p class="sst-ps-caption" data-ps-caption>${esc(course.fieldCase || '')}</p>
        </div>
      </div>

      <div class="sst-ps-panel" data-ps-panel="problem">
        <p class="sst-ps-prompt"><strong>¿Qué harías tú para resolver este problema de forma segura?</strong></p>
        <div class="sst-ps-choices">
          <button type="button" class="sst-ps-choice" data-ps-pick="bad"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> ${esc(badAction)}</button>
          <button type="button" class="sst-ps-choice" data-ps-pick="good"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> ${esc(goodAction)}</button>
        </div>
        <div class="sst-game-fb" data-ps-fb aria-live="polite"></div>
      </div>

      <div class="sst-ps-panel" data-ps-panel="solution" hidden>
        <div class="sst-ps-compare">
          <div class="sst-iv-box sst-iv-risk">
            <span>✕ Causa raíz del problema</span>
            <p>${esc(cause)}</p>
          </div>
          <div class="sst-iv-box sst-iv-ctrl">
            <span>✓ Solución aplicada en planta</span>
            <ol class="sst-ps-steps">
              ${steps.map((s) => `<li>${esc(s)}</li>`).join('')}
            </ol>
          </div>
        </div>
      </div>
    </section>`;
}

export function bindProblemSolutions(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-ps-widget]').forEach((card) => {
    if (card.dataset.psBound) return;
    card.dataset.psBound = '1';
    const tabs = card.querySelectorAll('[data-ps-view]');
    const panels = card.querySelectorAll('[data-ps-panel]');
    const pill = card.querySelector('[data-ps-pill]');
    const fb = card.querySelector('[data-ps-fb]');

    const setView = (mode) => {
      card.dataset.state = mode;
      tabs.forEach((t) => t.classList.toggle('active', t.dataset.psView === mode));
      panels.forEach((p) => { p.hidden = p.dataset.psPanel !== mode; });
      if (pill) {
        pill.textContent = mode === 'solution'
          ? '✓ SOLUCIÓN SEGURA EN PLANTA'
          : '⚠ SITUACIÓN DE RIESGO EN PLANTA';
      }
    };

    tabs.forEach((t) => t.addEventListener('click', () => {
      haptic(15);
      setView(t.dataset.psView);
    }));

    card.querySelectorAll('[data-ps-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ok = btn.dataset.psPick === 'good';
        haptic(ok ? 20 : 35);
        if (ok) {
          if (fb) {
            fb.className = 'sst-game-fb ok';
            fb.innerHTML = '<strong>✓ ¡Decisión correcta!</strong> Mostrando la solución visual paso a paso…';
          }
          setTimeout(() => setView('solution'), 650);
        } else {
          if (fb) {
            fb.className = 'sst-game-fb bad';
            fb.innerHTML = '<strong>⚠ Esa decisión provoca el accidente.</strong> Toca la opción segura o revisa la pestaña <em>✓ Solución</em>.';
          }
        }
      });
    });
  });
}


// =====================================================================
// JUEGO INTERACTIVO 6: CONECTA EL PELIGRO CON SU CONTROL (PAREJAS)
// =====================================================================
export function renderMatchGame(course, modIndex = 0) {
  const sc = COURSE_SCENES[course.id] || COURSE_SCENES[SCENE_ALIAS[course.id]];
  const hs = (sc?.hotspots || []).slice(0, 3);
  const ck = course.checklist || [];
  const pairs = hs.length >= 3
    ? hs.map((h, i) => ({ id: i, left: h.risk, right: h.control }))
    : [
        { id: 0, left: 'Iniciar la tarea sin permiso ni verificación previa en sitio', right: ck[0] || 'Verificar condiciones y permiso aprobado antes de iniciar' },
        { id: 1, left: 'Trabajar sin EPP específico o con equipo defectuoso', right: ck[1] || 'Inspeccionar y usar EPP certificado en buen estado' },
        { id: 2, left: 'Continuar cuando cambia el entorno o surge una alerta', right: ck[2] || 'Detener la tarea, asegurar el área y reportar al supervisor' }
      ];
  const rightOrder = [pairs[1], pairs[2], pairs[0]];

  return `
    <section class="sst-iv-card sst-match-card" data-match-game>
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Juego interactivo · Conecta parejas</span>
          <h3 class="sst-iv-title">Conecta cada peligro con su barrera de control</h3>
          <p class="sst-iv-sub">Toca primero un <strong>peligro</strong> (izquierda) y luego el <strong>control correcto</strong> (derecha).</p>
        </div>
        <span class="sst-iv-counter" data-match-score>0 / ${pairs.length} parejas</span>
      </div>
      <div class="sst-match-grid">
        <div class="sst-match-col" aria-label="Peligros">
          <span class="sst-match-col-lbl">Peligro / Falla</span>
          ${pairs.map((p) => `<button type="button" class="sst-match-item" data-match-left="${p.id}">${esc(p.left)}</button>`).join('')}
        </div>
        <div class="sst-match-col" aria-label="Controles">
          <span class="sst-match-col-lbl">Control seguro</span>
          ${rightOrder.map((p) => `<button type="button" class="sst-match-item" data-match-right="${p.id}">${esc(p.right)}</button>`).join('')}
        </div>
      </div>
      <div class="sst-game-fb" data-match-fb aria-live="polite"></div>
    </section>`;
}

function bindMatchGames(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-match-game]').forEach((card) => {
    if (card.dataset.boundMatch) return;
    card.dataset.boundMatch = '1';
    let selLeft = null;
    let solved = 0;
    const total = card.querySelectorAll('[data-match-left]').length;
    const scoreEl = card.querySelector('[data-match-score]');
    const fb = card.querySelector('[data-match-fb]');

    card.querySelectorAll('[data-match-left]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        card.querySelectorAll('[data-match-left]').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        selLeft = btn;
      });
    });

    card.querySelectorAll('[data-match-right]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        if (!selLeft) {
          if (fb) {
            fb.className = 'sst-game-fb bad';
            fb.textContent = 'Primero selecciona un peligro en la columna izquierda.';
          }
          return;
        }
        const ok = selLeft.dataset.matchLeft === btn.dataset.matchRight;
        if (ok) {
          selLeft.classList.remove('selected');
          selLeft.classList.add('matched');
          btn.classList.add('matched');
          selLeft.disabled = true;
          btn.disabled = true;
          selLeft = null;
          solved++;
          if (scoreEl) scoreEl.textContent = `${solved} / ${total} parejas`;
          if (fb) {
            fb.className = 'sst-game-fb ok';
            fb.innerHTML = solved === total
              ? '<strong>¡Excelente!</strong> Conectaste todas las barreras de control correctamente.'
              : '<strong>¡Correcto!</strong> Barrera conectada. Sigue con la siguiente.';
          }
        } else {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 450);
          if (fb) {
            fb.className = 'sst-game-fb bad';
            fb.innerHTML = '<strong>No corresponde.</strong> Revisa qué control neutraliza directamente ese peligro.';
          }
        }
      });
    });
  });
}

// =====================================================================
// JUEGO INTERACTIVO 7: INSPECTOR SST (DETECTA LAS 2 FALLAS EN PLANTA)
// =====================================================================
// Fallas específicas por curso para que el juego "Rol Inspector SST" entrene criterios reales de cada tema
const INSPECTOR_FAILS = {
  'loto-bloqueo': [
    'Usar solo el botón de paro de emergencia en lugar de bloquear el seccionador con candado personal.',
    'Iniciar la intervención sin realizar prueba de intento de arranque ni medir energía cero.'
  ],
  'trabajo-caliente': [
    'Autorizar corte con pulidora cuando el detector marca 5 % LEL en el área de trabajo.',
    'Dejar cartón y solventes a menos de 11 metros sin retirarlos ni protegerlos con manta ignífuga.'
  ],
  'observador-fuego': [
    'Abandonar el área 5 minutos después de terminar la soldadura sin cumplir la guardia de 60 minutos.',
    'No verificar si el extintor tiene presión vigente ni si corresponde a la clase de fuego presente.'
  ],
  'primeros-auxilios-svb': [
    'Intentar darle agua por la boca a un trabajador inconsciente para ayudarle a reaccionar.',
    'Pulsar el botón de descarga del DEA mientras otro compañero sigue tocando al paciente.'
  ],
  'brigada-emergencias': [
    'Permitir que un trabajador se devuelva por su computador durante una evacuación real.',
    'Intentar combatir con extintor portátil un incendio declarado lleno de humo negro denso.'
  ],
  'sustancias-quimicas': [
    'Reenvasar un producto corrosivo en una botella de bebida sin etiqueta SGA.',
    'Almacenar ácidos fuertes junto a bases o combustibles en el mismo estante sin matriz de compatibilidad.'
  ],
  'manejo-amoniaco': [
    'Evacuar corriendo a favor del viento dentro de la dirección de la nube de amoníaco (NH₃).',
    'Ingresar a cerrar una válvula con fuga de NH₃ sin equipo de respiración autónoma (SCBA).'
  ],
  'manipulacion-alimentos': [
    'Descongelar pollo crudo sobre el mesón a temperatura ambiente durante toda la noche.',
    'Usar la misma tabla de pollo crudo para picar ensalada solo enjuagándola con agua.'
  ],
  andamiero: [
    'Armar un andamio tubular sobre tierra blanda sin placas base ni durmientes.',
    'Subir a la plataforma trepando por las crucetas exteriores en un andamio con tarjeta roja.'
  ],
  'aparejador-cargas': [
    'Izar una carga pesada con eslingas a un ángulo menor a 30°.',
    'Permitir que trabajadores transiten por debajo de la carga suspendida durante la maniobra.'
  ],
  'almacenamiento-apilamiento-cargas': [
    'Sobrecargar un rack industrial por encima de su capacidad máxima señalizada.',
    'Dejar estibas bloqueando pasillos peatonales, extintores y salidas de emergencia.'
  ],
  'riesgo-electrico-no-electricistas': [
    'Abrir un tablero energizado de 480 V sin ser personal calificado ni autorizado.',
    'Usar una extensión eléctrica con cable pelado sobre piso húmedo sin protección GFCI.'
  ],
  'herramientas-electricas': [
    'Retirar la guarda protectora de la pulidora para instalar un disco de mayor diámetro.',
    'Cambiar el disco o la broca sin desconectar previamente la herramienta de la corriente.'
  ],
  'mecanica-basica': [
    'Meter la mano para limpiar un rodillo en movimiento con la guarda de protección retirada.',
    'Usar mangas sueltas o guantes holgados cerca de ejes, cadenas y poleas en rotación.'
  ],
  'seguridad-soldadura-corte': [
    'Almacenar cilindros de oxígeno y acetileno juntos, sin cadena de sujeción ni capuchón.',
    'Soldar en un recinto cerrado sin extracción de humos metálicos ni careta con filtro adecuado.'
  ],
  copasst: [
    'Investigar un accidente buscando únicamente culpar al trabajador sin identificar causas raíz.',
    'Omitir las reuniones periódicas y no levantar actas ni seguimiento a los planes de acción.'
  ],
  'comite-convivencia-laboral': [
    'Comentar los detalles de una queja confidencial con otros compañeros en la cafetería.',
    'Citar de inmediato a las dos partes a enfrentarse sin escuchar primero a cada una por separado.'
  ]
};

export function renderInspectorGame(course, modIndex = 0) {
  const ck = course.checklist || [];
  const fails = INSPECTOR_FAILS[course.id] || [
    'Autorizar el trabajo por teléfono sin inspeccionar el área porque el turno va atrasado.',
    'Omitir las verificaciones críticas de seguridad porque "la tarea dura solo dos minutos".'
  ];
  const items = [
    { text: ck[0] || 'Permiso de trabajo diligenciado y verificado en el punto de la tarea.', bad: false },
    { text: fails[0], bad: true },
    { text: ck[1] || 'EPP específico completo, certificado e inspeccionado antes de iniciar.', bad: false },
    { text: fails[1], bad: true }
  ];
  const order = [items[1], items[0], items[3], items[2]];

  return `
    <section class="sst-iv-card sst-insp-card" data-inspector-game>
      <div class="sst-iv-head">
        <div>
          <span class="sst-iv-badge">Juego interactivo · Rol Inspector SST</span>
          <h3 class="sst-iv-title">Inspección previa: detecta las 2 condiciones inseguras</h3>
          <p class="sst-iv-sub">Marca únicamente las <strong>2 fallas</strong> que obligan a detener el inicio del trabajo.</p>
        </div>
        <span class="sst-iv-counter" data-insp-score>0 / 2 marcadas</span>
      </div>
      <div class="sst-insp-list">
        ${order.map((it, i) => `
          <label class="sst-insp-item" data-insp-bad="${it.bad ? '1' : '0'}">
            <input type="checkbox" value="${i}" />
            <span>${esc(it.text)}</span>
          </label>`).join('')}
      </div>
      <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-insp-check style="margin-top:0.75rem;">Emitir dictamen de inspección</button>
      <div class="sst-game-fb" data-insp-fb aria-live="polite"></div>
    </section>`;
}

function bindInspectorGames(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-inspector-game]').forEach((card) => {
    if (card.dataset.boundInsp) return;
    card.dataset.boundInsp = '1';
    const scoreEl = card.querySelector('[data-insp-score]');
    const fb = card.querySelector('[data-insp-fb]');
    const boxes = card.querySelectorAll('input[type="checkbox"]');
    boxes.forEach((b) => b.addEventListener('change', () => {
      const checked = [...boxes].filter((x) => x.checked).length;
      if (scoreEl) scoreEl.textContent = `${checked} / 2 marcadas`;
    }));
    card.querySelector('[data-insp-check]')?.addEventListener('click', () => {
      const rows = [...card.querySelectorAll('.sst-insp-item')];
      let hits = 0;
      let mistakes = 0;
      rows.forEach((row) => {
        const isBad = row.dataset.inspBad === '1';
        const checked = row.querySelector('input').checked;
        row.classList.remove('ok', 'bad');
        if (checked && isBad) { hits++; row.classList.add('ok'); }
        else if (checked && !isBad) { mistakes++; row.classList.add('bad'); }
        else if (!checked && isBad) { mistakes++; row.classList.add('bad'); }
      });
      if (fb) {
        if (hits === 2 && mistakes === 0) {
          fb.className = 'sst-game-fb ok';
          fb.innerHTML = '<strong>¡Inspección aprobada!</strong> Detectaste exactamente las 2 condiciones que debían detener el trabajo.';
        } else {
          fb.className = 'sst-game-fb bad';
          fb.innerHTML = `<strong>Revisa tu inspección:</strong> acertaste ${hits} de 2 fallas. Marca únicamente las 2 condiciones inseguras (atajos sin verificar en sitio).`;
        }
      }
    });
  });
}
