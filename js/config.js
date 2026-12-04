export const APP_CONFIG = {
  platformName: 'Carlos Ríos · Formación SST',
  version: '4.2.0',

  // URL de la Web App de Apps Script (backend/Code.gs). Vacía = modo demostración:
  // se ve el catálogo, pero no hay tienda, examen ni constancias.
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbyMNbX0Acu5s8mphx9tp9cYRbIbg-U638iBMmgtQe1GytVJEhWpjkhKc-MuybZyKiwa/exec',

  // Responsable del tratamiento de datos (Ley 1581 de 2012).
  responsable: {
    razonSocial: 'Carlos Andrés Ríos Castillo',
    nit: '1018455016-7',
    domicilio: 'Bogotá D.C., Colombia',
    correo: 'carcrios@gmail.com',
    telefono: '+57 311 444 6425'
  },

  // Versión de la Política de Privacidad y de los Términos. Subirla obliga a aceptar de nuevo.
  consentVersion: '2026-12',
  legalUpdated: '2026-12-04',

  // Número de WhatsApp para cotizaciones de empresas, con indicativo (ej. '573001234567').
  // Vacío = no se muestra el botón.
  WHATSAPP_NUMBER: '573114446425',

  // Póngalo en true solo cuando se haya revisado la política de datos, los términos,
  // el retracto y la garantía.
  legalReviewed: true,

  // Página "Quiénes somos" (#nosotros). Una academia con rostro vende más: complete estos datos.
  about: {
    trainerName: 'Carlos Andrés Ríos Castillo',
    trainerRole: 'Ingeniero Industrial · Tecnólogo en Sistemas Integrados de Gestión',
    trainerLicense: 'Licencia SST · Resolución No. 36688-2026',
    bio: 'Ingeniero Industrial y Tecnólogo en Sistemas Integrados de Gestión con experiencia desde 2021 en el sector metalmecánico e industrial. Acompaño a empresas y trabajadores en la prevención de tareas de alto riesgo y el fortalecimiento del SG-SST, con un enfoque práctico orientado a que cada operario comprenda el riesgo, adopte los conceptos y tome decisiones seguras con criterio propio en planta.',
    photo: '', // ruta a una foto propia, por ejemplo './img/formador.jpg'
    mission: 'Formación en Seguridad y Salud en el Trabajo pensada para plantas colombianas: casos reales, simuladores prácticos y lenguaje claro para que cada trabajador tome decisiones con criterio propio.'
  },

  // Solo para pruebas locales sin servidor. Déjelas vacías en producción.
  DEMO_ADMIN_PASSWORD: '',
  adminAccount: { email: 'carcrios@gmail.com', fullName: 'Carlos Andrés Ríos Castillo' },
  DEMO_STUDENT_PASSWORD: '',
  studentDemoAccount: { email: 'estudiante@academiasst.co', fullName: 'Estudiante Demo' },

  legalScopeStatement:
    'Esta plataforma ofrece capacitación virtual teórica de educación informal (Art. 2.6.6.8 del Decreto 1075 de 2015) de apoyo al SG-SST y emite CONSTANCIAS DE FORMACIÓN TEÓRICA que no conducen a título ni certificado de aptitud ocupacional. No sustituye certificaciones obligatorias reguladas (Trabajo en Alturas Res. 4272 de 2021, Espacios Confinados Res. 0491 de 2020, curso 50/20 h SG-SST Res. 4927 de 2016, Manipulación de Alimentos Res. 2674 de 2013 ni Brigadas Contraincendio Res. 0256 de 2014), ni habilita por sí sola para ejecutar tareas de alto riesgo sin entrenamiento práctico en sitio, aptitud médica, autorización del empleador y permiso de trabajo.'
};
