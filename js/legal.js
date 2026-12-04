import { APP_CONFIG } from './config.js';
import { API } from './api.js';
import { esc } from './dom.js';

const root = () => document.getElementById('app-root');
const R = APP_CONFIG.responsable; // Datos del responsable: se configuran antes de publicar

const page = (title, body) => `
  <article class="iui-card" style="max-width:820px; margin:0 auto; line-height:1.55;">
    <h1 class="iui-h2">${esc(title)}</h1>
    ${APP_CONFIG.legalReviewed ? '' : '<div class="iui-alert iui-alert-warning" style="margin-bottom:1rem;"><strong>Borrador.</strong> Este texto está pendiente de revisión jurídica.</div>'}
    ${body}
    <p class="iui-xs iui-muted" style="margin-top:1.5rem;">Versión de consentimiento ${esc(APP_CONFIG.consentVersion)}. Última actualización: ${esc(APP_CONFIG.legalUpdated || '[CONFIGURAR FECHA]')}.</p>
  </article>`;

const responsableBlock = `
  <ul>
    <li><strong>Titular / Responsable (Persona Natural):</strong> ${esc(R.razonSocial)}</li>
    <li><strong>NIT:</strong> ${esc(R.nit)} (No Responsable de IVA · RUT 49)</li>
    <li><strong>Domicilio:</strong> ${esc(R.domicilio)}</li>
    <li><strong>Correo para solicitudes de datos (ARCO):</strong> ${esc(R.correo)}</li>
    <li><strong>Teléfono:</strong> ${esc(R.telefono)}</li>
  </ul>`;

const PAGES = {
  'legal-privacy': () =>
    page(
      'Política de Privacidad y Tratamiento de Datos',
      `<h2 class="iui-h3">1. Responsable del tratamiento</h2>
       ${responsableBlock}
       <h2 class="iui-h3">2. Datos que tratamos y de dónde vienen</h2>
       <ul>
         <li><strong>Alumnos:</strong> nombre, documento de identidad, correo, teléfono (opcional), empresa (opcional), cursos comprados, avance, respuestas de prácticas, talleres y evaluaciones, constancias emitidas y registros técnicos de acceso (fecha, hora, navegador).</li>
         <li><strong>Compradores:</strong> además, la referencia y el estado del pago que nos informa Wompi. No recibimos ni guardamos datos de tarjetas ni de cuentas bancarias.</li>
         <li><strong>Empresas con cupos:</strong> datos del responsable de la compra (nombre, documento, correo, empresa y NIT) y los datos de los trabajadores que la empresa asigna (nombre, documento y correo).</li>
         <li><strong>Interesados (prospectos):</strong> nombre, empresa, correo o WhatsApp y tamaño del equipo, solo si usted marca la autorización en el formulario.</li>
         <li><strong>PQR:</strong> los datos y el mensaje que usted escribe al radicar la solicitud.</li>
       </ul>
       <p>No recolectamos <strong>datos sensibles</strong> (salud, origen étnico, orientación política o religiosa, datos biométricos). La plataforma está dirigida a <strong>mayores de 18 años</strong>; no tratamos a sabiendas datos de niños, niñas o adolescentes. Si un aprendiz menor de edad requiere el curso, su representante legal debe autorizarlo y contactarnos antes de la compra.</p>
       <h2 class="iui-h3">3. Finalidades</h2>
       <ol>
         <li>Crear y administrar su cuenta, habilitar los cursos comprados o asignados y guardar su avance.</li>
         <li>Calificar las evaluaciones, emitir la constancia y permitir su <strong>verificación pública</strong>: quien escanea el código QR ve su nombre, el curso, la fecha, la vigencia y los últimos dígitos de su documento (el resto aparece enmascarado).</li>
         <li>Procesar pagos, cupos, cupones, devoluciones y reversiones.</li>
         <li>Enviar correos de servicio: activación de cuenta, recuperación de contraseña, confirmación de pago, recordatorio de vencimiento y respuesta a PQR.</li>
         <li>Informar a la <strong>empresa que asignó el cupo</strong> el avance, el estado de aprobación, el puntaje y el código de la constancia del trabajador, como soporte de su SG-SST.</li>
         <li>Publicar su <strong>reseña</strong> del curso, solo si usted la escribe, con su nombre y la inicial de su apellido; la empresa solo se muestra si usted lo autoriza. Toda reseña se revisa antes de publicarse.</li>
         <li>Atender PQR, prevenir fraude y uso indebido, y cumplir obligaciones legales, contables y tributarias.</li>
         <li>Enviarle información comercial y novedades, <strong>solo si usted lo autoriza por separado</strong> (casilla opcional).</li>
         <li>Medir de forma anónima y agregada el uso de la plataforma (visitas y pasos de compra por día), sin identificarle.</li>
       </ol>
       <h2 class="iui-h3">4. Datos de trabajadores cargados por una empresa</h2>
       <p>Cuando una empresa asigna cupos o carga trabajadores (uno a uno o con la plantilla de Excel), la empresa declara que informó a sus trabajadores y cuenta con su autorización para compartir esos datos con fines de capacitación. Frente a esos datos, ${esc(R.razonSocial)} actúa como responsable del tratamiento de la plataforma y la empresa como responsable de los datos de su personal. El trabajador puede ejercer sus derechos con cualquiera de los dos.</p>
       <h2 class="iui-h3">5. Comunicaciones comerciales (Ley 2300 de 2023)</h2>
       <p>Solo le contactamos con fines comerciales si nos autorizó, por el canal que eligió (correo o WhatsApp) y dentro de los horarios permitidos: <strong>lunes a viernes de 7:00 a. m. a 7:00 p. m. y sábados de 8:00 a. m. a 3:00 p. m.</strong>; nunca domingos ni festivos. Puede pedir que dejemos de contactarle en cualquier momento respondiendo al mensaje, escribiendo a ${esc(R.correo)} o desde el <a href="#pqr">formulario de PQR</a>. Los correos de servicio (pago, activación, vencimiento) no son comerciales y se envían aunque no haya autorizado publicidad.</p>
       <h2 class="iui-h3">6. Encargados y transferencia internacional</h2>
       <p>Usamos proveedores que tratan datos por nuestra cuenta: <strong>Wompi</strong> (Bancolombia) para los pagos y <strong>Google</strong> (Google Workspace y Apps Script) para la base de datos, el servidor y el correo. El alojamiento con Google implica la transmisión de datos a servidores fuera de Colombia, bajo contratos de confidencialidad y seguridad, conforme a la Ley 1581 de 2012 y al Decreto 1074 de 2015 (arts. 2.2.2.25.5.1 y 2.2.2.25.5.2). La página se publica en GitHub Pages, que solo entrega los archivos públicos de la plataforma. No vendemos ni cedemos sus datos a terceros.</p>
       <h2 class="iui-h3">7. Sus derechos y cómo ejercerlos</h2>
       <p>Como titular puede: conocer, actualizar y rectificar sus datos; pedir prueba de la autorización; ser informado del uso que les damos; revocar la autorización o pedir la supresión cuando no exista un deber legal o contractual de conservarlos; acceder gratis a sus datos, y presentar quejas ante la <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio (SIC)</a>, después de agotar el trámite con nosotros.</p>
       <p><strong>Cómo:</strong> radique la solicitud en el <a href="#pqr">formulario de PQR</a> (tipo "Datos personales") o escriba a ${esc(R.correo)} con su nombre, documento, lo que pide y un correo de respuesta. <strong>Plazos:</strong> consultas en máximo 10 días hábiles (art. 14) y reclamos en máximo 15 días hábiles, prorrogables 8 días hábiles más informándole el motivo (art. 15).</p>
       <p>Las constancias ya emitidas se conservan para que la verificación pública siga funcionando y como soporte de la formación; si usted pide la supresión, la constancia se marca como no verificable y se conservan solo los datos mínimos exigidos por la ley.</p>
       <h2 class="iui-h3">8. Seguridad y conservación</h2>
       <p>Las contraseñas se guardan cifradas (hash con sal), las respuestas correctas nunca se envían al navegador y el acceso a la información está limitado al administrador. Conservamos los datos mientras su cuenta esté activa y luego durante el plazo necesario para atender reclamos y obligaciones legales (por ejemplo, los soportes contables durante 10 años, art. 28 Ley 962 de 2005). Las autorizaciones quedan registradas con fecha y versión del texto aceptado.</p>
       <h2 class="iui-h3">9. Cookies y almacenamiento local</h2>
       <p>Ver la <a href="#legal-cookies">Política de cookies y almacenamiento local</a>.</p>
       <h2 class="iui-h3">10. Vigencia y cambios</h2>
       <p>Esta política rige desde la fecha indicada al pie. Si cambia de forma sustancial, se lo informaremos y le pediremos aceptarla de nuevo al ingresar.</p>`
    ),

  'legal-terms': () =>
    page(
      'Términos de Uso',
      `<h2 class="iui-h3">1. Objeto</h2>
       <p>Estos términos regulan la compra y el uso de cursos de formación en Seguridad y Salud en el Trabajo ofrecidos por ${esc(R.razonSocial)}.</p>
       <h2 class="iui-h3">2. Naturaleza de la formación</h2>
       <p>Los cursos son formación teórica complementaria y de sensibilización. <strong>No sustituyen</strong> la capacitación práctica en sitio, el entrenamiento certificado obligatorio, las evaluaciones médicas ni los permisos de trabajo exigidos por la empresa o la norma aplicable. Cada curso indica en su ficha el alcance normativo y su límite.</p>
       <h2 class="iui-h3">3. Constancias</h2>
       <p>La constancia se emite exclusivamente a quien aprueba la evaluación con al menos el puntaje mínimo y tiene el curso habilitado. Acredita formación teórica virtual y su aceptación frente a terceros depende de la empresa contratante y de la normatividad aplicable al riesgo específico.</p>
       <h2 class="iui-h3">4. Uso de la cuenta</h2>
       <p>La cuenta es personal. Las preguntas de evaluación y los escenarios son de uso individual; queda prohibido compartirlos, reproducirlos o usar herramientas para automatizar las respuestas.</p>
       <h2 class="iui-h3">5. Precios y pagos</h2>
       <p>Los precios están en pesos colombianos (COP). El titular es <strong>No Responsable de IVA</strong> (RUT responsabilidad 49). El pago se realiza en el checkout de Wompi. El acceso se habilita al confirmarse la transacción. Cada curso tiene una vigencia de 12 meses (365 días) contados desde la compra o la asignación; vencido el plazo, el acceso se suspende y puede renovarse.</p>
       <h2 class="iui-h3">6. Derecho de retracto y devoluciones</h2>
       <p>De conformidad con el artículo 47 de la Ley 1480 de 2011 (Estatuto del Consumidor), el comprador podrá ejercer el derecho de retracto dentro de los cinco (5) días hábiles siguientes a la compra, siempre que no haya iniciado la ejecución del curso virtual con su acuerdo previo y expreso. Consulte el detalle completo en la <a href="#legal-refunds">Política de Devoluciones</a>.</p>
       <h2 class="iui-h3">7. Empresas y cupos</h2>
       <p>La empresa que compra cupos responde por asignarlos a sus propios trabajadores o contratistas y por contar con su autorización para compartir sus datos. Los cupos no asignados no vencen mientras la vigencia de 12 meses del pedido no haya terminado. Un cupo liberado puede asignarse a otra persona, salvo que el trabajador ya haya aprobado el curso.</p>
       <h2 class="iui-h3">8. Reseñas</h2>
       <p>Solo puede calificar un curso quien lo aprobó. Las reseñas se revisan antes de publicarse; no se publican las que contengan insultos, datos personales de terceros, publicidad o información falsa. No editamos el contenido de una reseña para cambiar su sentido.</p>
       <h2 class="iui-h3">9. Constancias y verificación</h2>
       <p>La constancia es un documento electrónico con código de verificación y QR, válido conforme a la Ley 527 de 1999. Lleva la firma tipográfica del instructor responsable. Cualquier persona puede verificar su autenticidad en la página <a href="#verify">Verificar constancia</a>. Falsificar, alterar o usar una constancia ajena puede constituir un delito; detectado el caso, la constancia se anula.</p>
       <h2 class="iui-h3">10. Propiedad intelectual</h2>
       <p>Los contenidos son propiedad de ${esc(R.razonSocial)} y se licencian solo para uso personal del comprador. Ver <a href="#legal-ip">Propiedad intelectual</a>.</p>
       <h2 class="iui-h3">11. Disponibilidad y responsabilidad</h2>
       <p>Procuramos que la plataforma esté disponible todo el tiempo, pero puede haber interrupciones por mantenimiento o fallas de proveedores (Google, Wompi, internet). Si una falla atribuible a la plataforma le impide avanzar, extendemos la vigencia del curso por el tiempo afectado. La aplicación de lo aprendido en el puesto de trabajo es responsabilidad del empleador y del trabajador, dentro de sus procedimientos, permisos de trabajo y controles. Nada de lo anterior limita los derechos que le otorga la Ley 1480 de 2011.</p>
       <h2 class="iui-h3">12. Suspensión de cuentas</h2>
       <p>Podemos suspender una cuenta que comparta el acceso, automatice respuestas, intente vulnerar la plataforma o use constancias de forma fraudulenta, previa comunicación al titular, salvo urgencia por seguridad.</p>
       <h2 class="iui-h3">13. Cambios a estos términos</h2>
       <p>Los cambios se publican en esta página con su fecha. Los cambios sustanciales se le informan y se le pide aceptarlos de nuevo. Las compras ya realizadas se rigen por los términos vigentes al momento de la compra.</p>
       <h2 class="iui-h3">14. Ley aplicable, PQR y autoridad</h2>
       <p>Ley colombiana. Toda PQR radicada en el <a href="#pqr">formulario de PQR</a> recibe un número de radicado en pantalla y por correo, y se responde en máximo 15 días hábiles. También puede escribir a ${esc(R.correo)}. Autoridad de protección al consumidor: <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio (www.sic.gov.co)</a>. Ver también el <a href="#legal-notice">Aviso legal</a> con los datos del proveedor.</p>`
    ),

  'legal-refunds': () =>
    page(
      'Política de Devoluciones y Alcance Formativo',
      `<h2 class="iui-h3">Alcance formativo</h2>
       <p>Cada curso describe su norma de referencia, su duración y su límite. Un curso de formación teórica no habilita por sí solo a realizar tareas de alto riesgo: en ese caso la empresa debe cerrar la práctica en sitio.</p>
       <h2 class="iui-h3">Devoluciones y retracto (Art. 47 Ley 1480 de 2011)</h2>
       <p>Conforme al artículo 47 de la Ley 1480 de 2011, usted cuenta con cinco (5) días hábiles desde la fecha de compra para ejercer el derecho de retracto, siempre que el curso no haya sido iniciado con su acuerdo previo y expreso (apertura del primer módulo o intento de evaluación). Para solicitarlo, escriba a ${esc(R.correo)} indicando su nombre, documento y referencia de pago. La devolución del dinero se realizará en un plazo máximo de treinta (30) días calendario.</p>
       <h2 class="iui-h3">Reversión del pago (Art. 51 Ley 1480 de 2011 y Decreto 587 de 2016)</h2>
       <p>Cuando el pago se realice mediante tarjeta de crédito, débito o cualquier otro instrumento de pago electrónico, podrá solicitar la reversión dentro de los cinco (5) días hábiles siguientes a la fecha en que tuvo noticia de una operación fraudulenta o no solicitada, o en que el servicio no correspondió a lo adquirido o resultó defectuoso. Debe presentar la queja formal a ${esc(R.correo)} (indicando causal, valor e identificación de la transacción) y notificar simultáneamente al emisor de su medio de pago.</p>
       <h2 class="iui-h3">Pagos anulados o rechazados</h2>
       <p>Si una transacción se anula o se reembolsa, los cursos asociados se retiran de la cuenta. Si un curso también fue asignado por la empresa, se mantiene el acceso asignado.</p>
       <h2 class="iui-h3">Garantía</h2>
       <p>Durante los 12 meses de vigencia del curso damos soporte ante fallas técnicas de la plataforma y garantizamos la emisión y la verificación en línea de la constancia una vez aprobada la evaluación. Si una falla atribuible a la plataforma le impide avanzar, extendemos la vigencia del curso por el tiempo afectado.</p>
       <h2 class="iui-h3">PQR y autoridad competente</h2>
       <p>Peticiones, quejas y reclamos: radíquelas en el <a href="#pqr">formulario de PQR</a> (recibe número de radicado y respuesta en máximo 15 días hábiles), o escriba a ${esc(R.correo)} · ${esc(R.telefono)}. Autoridad de protección al consumidor: <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio (www.sic.gov.co)</a>.</p>`
    ),

  'legal-notice': () =>
    page(
      'Aviso legal e información del proveedor',
      `<p>En cumplimiento del artículo 50 de la Ley 1480 de 2011 (comercio electrónico) y de la Ley 527 de 1999, informamos:</p>
       <h2 class="iui-h3">Proveedor</h2>
       ${responsableBlock}
       <ul>
         <li><strong>Actividad:</strong> formación virtual teórica en Seguridad y Salud en el Trabajo (educación informal).</li>
         <li><strong>Instructor responsable:</strong> ${esc(APP_CONFIG.about?.trainerName || R.razonSocial)} · ${esc(APP_CONFIG.about?.trainerLicense || '')}</li>
         <li><strong>Atención:</strong> <a href="#pqr">formulario de PQR</a>, ${esc(R.correo)}, ${esc(R.telefono)}. Horario de respuesta: lunes a viernes de 8:00 a. m. a 5:00 p. m.</li>
       </ul>
       <h2 class="iui-h3">Qué compra</h2>
       <p>Acceso personal por 12 meses a un curso virtual, con prácticas, escenarios, evaluación y, si aprueba, una constancia de formación teórica verificable en línea. Antes de pagar, la ficha de cada curso muestra el precio total en pesos colombianos, la intensidad horaria, el temario, la norma de referencia y el alcance del curso.</p>
       <h2 class="iui-h3">Precio, pago y entrega</h2>
       <p>Los precios incluyen todos los cargos; el titular es No Responsable de IVA. El pago se hace en la pasarela de Wompi, que muestra el valor final antes de confirmar. El acceso se entrega de forma inmediata al aprobarse el pago, por correo y en "Mis cursos". Si el pago queda pendiente, el acceso se habilita apenas Wompi lo confirme. Recibe por correo la confirmación con la referencia de la compra.</p>
       <h2 class="iui-h3">Retracto, reversión y garantía</h2>
       <p>Ver la <a href="#legal-refunds">Política de devoluciones</a>: retracto en 5 días hábiles si no ha iniciado el curso, reversión del pago en los casos del artículo 51 de la Ley 1480 de 2011 y garantía de funcionamiento durante la vigencia del curso.</p>
       <h2 class="iui-h3">Alcance de la formación</h2>
       <p>${esc(APP_CONFIG.legalScopeStatement)}</p>
       <h2 class="iui-h3">Autoridades</h2>
       <p>Protección al consumidor y de datos personales: <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a>. Seguridad y salud en el trabajo: Ministerio del Trabajo.</p>`
    ),

  'legal-cookies': () =>
    page(
      'Política de cookies y almacenamiento local',
      `<p>Esta plataforma <strong>no usa cookies publicitarias ni de rastreo de terceros</strong> (no hay Google Analytics, píxeles de redes sociales ni anuncios).</p>
       <h2 class="iui-h3">Qué guardamos en su navegador</h2>
       <ul>
         <li><strong>Sesión:</strong> un identificador de sesión para que no tenga que ingresar en cada página. Se borra al cerrar sesión.</li>
         <li><strong>Carrito y preferencias:</strong> los cursos que agregó al carrito, la referencia de un pago en curso, el tema claro u oscuro y si ya vio avisos informativos.</li>
         <li><strong>Copia sin conexión:</strong> la plataforma es una aplicación web instalable (PWA) y guarda sus archivos públicos para abrir más rápido y funcionar con mala señal.</li>
         <li><strong>Origen de la visita:</strong> si llegó desde un enlace de campaña, o desde otro sitio, se guarda durante la visita la etiqueta del canal (por ejemplo "whatsapp" o el nombre del sitio) solo para saber qué canal funciona.</li>
       </ul>
       <p>Son técnicamente necesarios para que la plataforma funcione, por eso no piden autorización aparte. El conteo de visitas se hace en el servidor de forma anónima y agregada por día, sin identificarle.</p>
       <h2 class="iui-h3">Terceros</h2>
       <p>Al pagar, la pasarela de Wompi y, si usa el botón de WhatsApp, la aplicación de WhatsApp aplican sus propias políticas de cookies y privacidad.</p>
       <h2 class="iui-h3">Cómo borrarlos</h2>
       <p>Cierre sesión y borre los datos del sitio desde la configuración de su navegador. Si los borra, tendrá que ingresar de nuevo; su avance no se pierde porque está guardado en el servidor.</p>`
    ),

  'legal-ip': () =>
    page(
      'Propiedad Intelectual',
      `<p>Los textos, diapositivas, preguntas, escenarios, diseño y código de la plataforma son propiedad de ${esc(R.razonSocial)}. El comprador recibe una licencia personal, no exclusiva e intransferible para su propio aprendizaje.</p>
       <p>Queda prohibido copiar, redistribuir, revender o usar herramientas automáticas para extraer el contenido o las respuestas.</p>`
    ),

  'legal-security': () =>
    page(
      'Seguridad y Permisos',
      `<h2 class="iui-h3">Protección de la cuenta</h2>
       <p>Las contraseñas se guardan con hash y sal. Las sesiones expiran y se pueden cerrar desde la plataforma. Después de 5 intentos fallidos se bloquea el acceso durante 15 minutos.</p>
       <h2 class="iui-h3">Evaluaciones</h2>
       <p>Las respuestas correctas se califican en el servidor y nunca se envían al navegador. Las constancias solo se emiten a quien aprueba.</p>
       <h2 class="iui-h3">Permisos del navegador</h2>
       <p>La plataforma no pide permisos de cámara, micrófono ni ubicación. El almacenamiento local guarda solo la sesión y el progreso.</p>`
    ),

  'legal-consent': () =>
    page(
      'Registro de autorizaciones',
      `<p>Su autorización de tratamiento de datos y de aceptación de términos queda registrada en el servidor con fecha, versión del texto y lo que aceptó.</p>
       <form id="consent-form" class="iui-form">
         <label class="iui-checkbox-row"><input type="checkbox" name="privacyPolicy" /> <span>Autorizo el tratamiento de mis datos según la Política de Privacidad.</span></label>
         <label class="iui-checkbox-row"><input type="checkbox" name="termsOfUse" /> <span>Acepto los Términos de Uso y la política de devoluciones.</span></label>
         <label class="iui-checkbox-row"><input type="checkbox" name="marketing" /> <span>Opcional: quiero recibir comunicaciones comerciales.</span></label>
         <button class="iui-btn iui-btn-primary" type="submit">Guardar mis autorizaciones</button>
         <div id="consent-status" class="iui-small iui-muted"></div>
       </form>`
    )
};

export function renderLegal(route) {
  const make = PAGES[route];
  if (!make) {
    root().innerHTML = `<div class="iui-empty">Documento no encontrado.</div>`;
    return;
  }
  root().innerHTML = make();

  const form = document.getElementById('consent-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const status = document.getElementById('consent-status');
    // Las casillas de privacidad y términos no vienen marcadas: solo se envía lo que el usuario marcó
    const consent = {
      privacyPolicy: fd.get('privacyPolicy') === 'on',
      termsOfUse: fd.get('termsOfUse') === 'on',
      marketing: fd.get('marketing') === 'on'
    };
    if (!consent.privacyPolicy || !consent.termsOfUse) {
      status.textContent = 'Para continuar debe aceptar la política de privacidad y los términos.';
      return;
    }
    const res = await API.saveConsent(consent);
    status.textContent = res && res.ok ? 'Autorizaciones guardadas.' : 'No pudimos guardar sus autorizaciones. Intente más tarde.';
  });
}
