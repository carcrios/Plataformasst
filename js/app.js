import { APP_CONFIG } from './config.js';
import { API } from './api.js';
import { Telemetry } from './telemetry.js';
import { COURSES, LEGAL_CATEGORIES } from './catalog.js';
import { ensureCourse } from './course-content.js';
import { esc, fmtCOP, fmtDate, fmtHours, root, toast } from './dom.js';
import { initMediaExtras } from './media-extras.js';
import { renderLanding, renderAllCourses, renderCourseInfo, renderPlayableDemo, renderDashboard, renderCourse, renderExam, byId } from './student.js';
import { buildVerifyUrl, generateCertificatePDF } from './certificate.js';
import { renderStore, renderCheckout, renderPaymentReturn, renderOrders, cartCount } from './store.js';
import { renderLegal } from './legal.js';
import { renderPermitsGuide } from './permits-guide.js';
import { renderCompanyStore, renderRedeem, renderCompanyPanel, renderAbout, renderPqr, generateCompanyExecutivePDF } from './company.js';
import { downloadWorkersTemplateXlsx, downloadReportXlsx, parseWorkersSpreadsheet } from './excel.js';

const nav = () => document.getElementById('main-nav');
const isDemo = () => !APP_CONFIG.APPS_SCRIPT_URL;
const session = () => API.getSession();
const isAdmin = () => session()?.role === 'admin';

// ----- Utilidades -----
function loading() {
  root().innerHTML = `<div class="iui-card" aria-busy="true"><span class="iui-spinner"></span> Cargando…</div>`;
}

function demoBanner() {
  return isDemo()
    ? `<div class="iui-alert iui-alert-warning">Modo demostración: no hay servidor conectado. Los cursos se pueden revisar, pero no hay tienda, examen ni constancias.</div>`
    : '';
}

function setNav() {
  const s = session();
  const n = cartCount();
  const cart = `Carrito${n ? ` <span class="sst-cart-count" aria-label="${n} en el carrito">${n}</span>` : ''}`;
  let links;
  if (isAdmin()) links = [['#catalog', 'Cursos'], ['#admin', 'Administración'], ['#system-ops', 'Sistema']];
  else if (s) links = [['#catalog', 'Mis cursos'], ...(s.isCompanyManager ? [['#empresa', 'Mi empresa']] : []), ['#store', cart], ['#orders', 'Mis compras'], ['#certs', 'Constancias']];
  else links = [['#catalog', 'Cursos'], ['#empresas', 'Empresas'], ['#store', cart], ['#verify', 'Verificar']];
  const here = '#' + (window.location.hash.replace(/^#/, '').split('/')[0] || 'catalog');
  nav().innerHTML =
    links.map(([href, label]) => `<a href="${href}" class="iui-nav-link${href === here ? ' active' : ''}" ${href === here ? 'aria-current="page"' : ''}>${label}</a>`).join('') +
    (s
      ? `<button class="iui-btn iui-btn-ghost iui-btn-sm" id="btn-logout">Salir</button>`
      : `<a href="#login" class="iui-btn iui-btn-primary iui-btn-sm">Ingresar</a>`);
  document.getElementById('btn-logout')?.addEventListener('click', async () => {
    await API.logout();
    toast('Sesión cerrada.');
    // Si ya estaba en #catalog no hay cambio de hash: se vuelve a dibujar a mano
    if (window.location.hash === '#catalog') route();
    else window.location.hash = '#catalog';
  });
  const menuBadge = document.getElementById('menu-cart-badge');
  if (menuBadge) {
    menuBadge.textContent = String(n);
    menuBadge.hidden = !n;
  }
  closeMenu();
}

function closeMenu() {
  document.body.classList.remove('menu-open');
  document.getElementById('menu-btn')?.setAttribute('aria-expanded', 'false');
  const lbl = document.getElementById('menu-btn-label');
  if (lbl) lbl.textContent = 'Menú';
}

window.addEventListener('sst:cart', () => setNav());

// Sesión expirada en el servidor: se limpia y se pide ingresar otra vez
window.addEventListener('sst:session-expired', () => {
  localStorage.removeItem('sst_session_v1');
  toast('Su sesión expiró. Ingrese de nuevo.', 'warning');
  setNav();
  if (/^#(course|exam|certs|orders|admin|system-ops)/.test(window.location.hash)) window.location.hash = '#login';
});

// ----- Login -----
function renderLogin() {
  root().innerHTML = `
    <section style="max-width:420px; margin:2rem auto;">
      <div class="iui-card">
        <h1 class="iui-h2">Ingresar</h1>
        <p class="iui-small iui-muted">Use el correo y la contraseña que le dio el administrador SST o las que creó en la compra.</p>
        ${demoBanner()}
        <div id="login-error" class="iui-alert iui-alert-danger" style="display:none;"></div>
        <form id="login-form">
          <div class="iui-field"><label class="iui-label" for="l-email">Correo</label>
            <input class="iui-input" id="l-email" type="email" autocomplete="username" required /></div>
          <div class="iui-field"><label class="iui-label" for="l-pass">Contraseña</label>
            <input class="iui-input" id="l-pass" type="password" autocomplete="current-password" required /></div>
          <button class="iui-btn iui-btn-primary" style="width:100%;" type="submit">Ingresar</button>
        </form>
        <p class="iui-small" style="margin-top:0.5rem;"><a href="#forgot">¿Olvidó su contraseña?</a></p>
        <p class="iui-small" style="margin-top:1rem;">¿Aún no tiene cuenta? <a href="#store">Vea la tienda</a>.</p>
      </div>
    </section>`;

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('login-error');
    err.style.display = 'none';
    try {
      const s = await API.login({
        email: document.getElementById('l-email').value,
        password: document.getElementById('l-pass').value
      });
      setNav();
      toast(`Bienvenido, ${s.fullName}`, 'success');
      window.location.hash = s.role === 'admin' ? '#admin' : '#catalog';
    } catch (ex) {
      err.textContent = ex.message;
      err.style.display = 'block';
    }
  });
}

// ----- Constancias -----
async function renderCerts() {
  if (!session()) return (window.location.hash = '#login');
  loading();
  const certs = await API.getMyCertificates();
  root().innerHTML = `
    <section>
      <h1 class="iui-h1">Mis constancias</h1>
      ${certs.length === 0
        ? `<div class="iui-empty">Aún no tiene constancias. Apruebe una evaluación para emitir una.</div>`
        : `<p class="iui-muted">Descargue el PDF o comparta el enlace de verificación con su empleador o contratista.</p><div class="sst-dash-grid">${certs.map(certCard).join('')}</div>`}
    </section>`;
  root().querySelectorAll('.btn-copy').forEach((btn) =>
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.url);
        toast('Enlace copiado.', 'success');
      } catch {
        window.prompt('Copie el enlace de verificación:', btn.dataset.url);
      }
    })
  );
  root().querySelectorAll('.btn-pdf').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const cert = certs.find((c) => c.code === btn.dataset.code);
      const course = byId[cert.courseId];
      const syllabus = cert.syllabus || (course ? course.modules.map((m) => m.title) : []);
      const prevHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="iui-spinner"></span> Generando PDF…`;
      try {
        await generateCertificatePDF({ ...cert, syllabus });
      } catch (e) {
        toast(e.message, 'danger');
      } finally {
        btn.disabled = false;
        btn.innerHTML = prevHtml;
      }
    })
  );
}

function certCard(c) {
  const url = buildVerifyUrl(c.code);
  const dt = c.issuedAt ? new Date(c.issuedAt) : new Date();
  const liParams = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: c.courseTitle || 'Formación SST',
    organizationName: APP_CONFIG.platformName || 'Carlos Ríos · Formación SST',
    issueYear: String(dt.getFullYear()),
    issueMonth: String(dt.getMonth() + 1),
    certUrl: url,
    certId: c.code || ''
  });
  const liUrl = `https://www.linkedin.com/profile/add?${liParams.toString()}`;
  const waText = `Comparto mi constancia de formación teórica SST: ${c.courseTitle} (${fmtHours(c.hours)}).\nCódigo: ${c.code}\nVerificar en línea: ${url}`;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(waText)}`;
  return `
    <article class="sst-dash-card">
      <div class="sst-dash-top"><span class="sst-course-icon sm">✓</span><span class="iui-badge iui-badge-success">Puntaje ${esc(c.score)} %</span></div>
      <h3 class="sst-course-title">${esc(c.courseTitle)}</h3>
      <p class="iui-xs iui-muted" style="margin:0;">Emitida el ${fmtDate(c.issuedAt)} · ${fmtHours(c.hours)}</p>
      <p class="iui-xs" style="margin:0;">Código <strong style="font-family:var(--iui-font-mono);">${esc(c.code)}</strong></p>
      <div style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-top:0.65rem;">
        <button class="iui-btn iui-btn-primary iui-btn-sm btn-pdf" data-code="${esc(c.code)}">Descargar PDF</button>
        <a class="iui-btn iui-btn-secondary iui-btn-sm" href="${esc(waShareUrl)}" target="_blank" rel="noopener">Compartir WhatsApp</a>
        <a class="iui-btn iui-btn-secondary iui-btn-sm" href="${esc(liUrl)}" target="_blank" rel="noopener">Añadir a LinkedIn</a>
        <button class="iui-btn iui-btn-ghost iui-btn-sm btn-copy" data-url="${esc(url)}">Copiar enlace</button>
      </div>
    </article>`;
}

// ----- Verificación pública -----
async function renderVerify(initialCode) {
  root().innerHTML = `
    <section style="max-width:560px; margin:0 auto;">
      <h1 class="iui-h2">Verificar constancia</h1>
      <p class="iui-muted">Escriba el código que aparece en la constancia o escanee su código QR.</p>
      <form id="verify-form" class="iui-form">
        <input class="iui-input" id="v-code" placeholder="CERT-2026-XXXX-XXXXXXXX" value="${esc(initialCode || '')}" required />
        <button class="iui-btn iui-btn-primary" type="submit">Verificar</button>
      </form>
      <div id="verify-result" style="margin-top:1rem;"></div>
    </section>`;
  const check = async (code) => {
    const out = document.getElementById('verify-result');
    out.innerHTML = `<span class="iui-spinner"></span>`;
    const cert = await API.verifyCertificate(code.trim().toUpperCase());
    out.innerHTML = cert
      ? `<div class="sst-verify ${cert.vigente === false ? 'warn' : 'ok'}">
          <div class="sst-verify-head"><span class="sst-verify-icon">${cert.vigente === false ? '!' : '✓'}</span>
            <div><strong>${cert.vigente === false ? 'Constancia auténtica, curso no vigente' : 'Constancia auténtica y vigente'}</strong>
            <span>${cert.vigente === false ? 'Fue emitida por esta plataforma, pero la vigencia de 12 meses del curso terminó o el acceso fue retirado.' : 'Emitida y registrada por Carlos Andrés Ríos Castillo · Formación SST.'}</span></div></div>
          <dl class="sst-verify-data">
            <dt>Nombre</dt><dd>${esc(cert.studentName)}</dd>
            <dt>Documento</dt><dd>${esc(cert.documentId)}</dd>
            <dt>Curso</dt><dd>${esc(cert.courseTitle)}</dd>
            <dt>Intensidad</dt><dd>${fmtHours(cert.hours)} · formación teórica</dd>
            ${cert.score ? `<dt>Calificación</dt><dd>${esc(cert.score)} %</dd>` : ''}
            <dt>Fecha de emisión</dt><dd>${fmtDate(cert.issuedAt)}</dd>
            ${cert.trainerName ? `<dt>Formador</dt><dd>${esc(cert.trainerName)}${cert.trainerLicense ? ` · Licencia ${esc(cert.trainerLicense)}` : ''}</dd>` : ''}
            <dt>Código</dt><dd style="font-family:var(--iui-font-mono);">${esc(cert.code)}</dd>
          </dl>
          <p class="iui-xs iui-muted" style="margin:0.75rem 0 0;">Constancia de formación teórica. No reemplaza el entrenamiento práctico en sitio, la aptitud médica ni el permiso de trabajo.</p>
        </div>`
      : `<div class="iui-alert iui-alert-danger">No encontramos una constancia con ese código.</div>`;
  };
  document.getElementById('verify-form').addEventListener('submit', (e) => {
    e.preventDefault();
    check(document.getElementById('v-code').value);
  });
  if (initialCode) check(initialCode);
}

// ----- Mis compras -----
// (renderOrders viene de store.js)

// ----- Administración -----
function randomPassword() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = new Uint32Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

// La contraseña solo se muestra una vez, para entregarla por canal privado
function credentialCard(email, password, fullName) {
  return `
    <div class="iui-alert iui-alert-warning" id="cred-card">
      <strong>Credenciales de ${esc(fullName)}</strong><br/>
      Correo: <code>${esc(email)}</code><br/>
      Contraseña: <code>${esc(password)}</code><br/>
      <span class="iui-xs">Entréguelas por un canal privado. No se guardan en esta pantalla ni se envían por correo.</span>
    </div>`;
}

async function renderAdmin() {
  if (!isAdmin()) return (window.location.hash = session() ? '#catalog' : '#login');
  loading();
  let users = [];
  let listError = '';
  try {
    users = await API.adminListUsers();
  } catch (e) {
    listError = e.message;
  }
  setTimeout(loadMetrics, 0);
  setTimeout(loadAnalytics, 0);
  setTimeout(loadCompanies, 0);
  setTimeout(loadCoupons, 0);
  setTimeout(loadPqr, 0);
  setTimeout(loadReviews, 0);
  const activeCoursesBulk = COURSES.filter((c) => c.id !== 'loto-operarios' && c.id !== 'aislamiento-energias-avanzado');
  root().innerHTML = `
    <section>
      <h1 class="iui-h1">Administración</h1>
      ${demoBanner()}
      ${listError ? `<div class="iui-alert iui-alert-warning">No se pudo cargar la lista de alumnos: ${esc(listError)}</div>` : ''}
      <div class="iui-card" style="margin-bottom:1rem;" id="analytics-card"><h2 class="iui-h3" style="margin-top:0;">Tablero Gerencial y Toma de Decisiones</h2><p class="iui-small iui-muted">Cargando ingresos, CRM de leads y salud académica…</p></div>
      <div class="iui-card" style="margin-bottom:1rem;" id="metrics-card"><h2 class="iui-h3" style="margin-top:0;">Embudo de venta · últimos 30 días</h2><p class="iui-small iui-muted">Cargando…</p></div>
      ${adminInsightsHtml(users)}
      <div class="iui-card" style="margin-bottom:1rem;" id="reviews-card"><h2 class="iui-h3" style="margin-top:0;">Reseñas por aprobar</h2><p class="iui-small iui-muted">Cargando…</p></div>
      <div class="iui-card" style="margin-bottom:1rem;" id="companies-card"><h2 class="iui-h3" style="margin-top:0;">Empresas clientes (seguimiento y cupos)</h2><p class="iui-small iui-muted">Cargando empresas…</p></div>
      <div class="iui-card" style="margin-bottom:1rem;" id="bulk-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.65rem;">
          <div>
            <h2 class="iui-h3" style="margin:0;">Carga masiva de personal (Excel .xlsx)</h2>
            <p class="iui-xs iui-muted" style="margin:0.2rem 0 0;">Sube hasta 150 trabajadores desde un archivo de Excel en 1 clic (crea cuentas, habilita el curso y envía acceso por correo).</p>
          </div>
          <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" id="btn-bulk-tpl">Descargar plantilla Excel (.xlsx)</button>
        </div>
        <form id="adm-bulk-form" class="iui-form">
          <input class="iui-input" name="company" placeholder="Nombre de la empresa *" required />
          <select class="iui-select" name="courseId" required>
            <option value="">Selecciona el curso a habilitar…</option>
            ${activeCoursesBulk.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}
          </select>
          <input class="iui-input" type="file" id="adm-bulk-file" accept=".xlsx,.xls,.csv" required />
          <p class="iui-xs iui-muted" id="adm-bulk-preview" style="margin:0;">Columnas de Excel: <strong>NombreCompleto</strong> | <strong>Documento</strong> | <strong>Correo</strong></p>
          <button type="submit" class="iui-btn iui-btn-primary" id="adm-bulk-submit" disabled>Cargar personal masivamente</button>
        </form>
        <div id="adm-bulk-out" style="margin-top:0.65rem;"></div>
      </div>
      <div class="iui-card" style="margin-bottom:1rem;" id="coupons-card"><h2 class="iui-h3" style="margin-top:0;">Cupones y Aliados / Referidos</h2><p class="iui-small iui-muted">Cargando cupones…</p></div>
      <div class="iui-card" style="margin-bottom:1rem;" id="pqr-card"><h2 class="iui-h3" style="margin-top:0;">PQR</h2><p class="iui-small iui-muted">Cargando…</p></div>
      <div class="iui-card" style="margin-bottom:1rem;">
        <h2 class="iui-h3">Registrar alumno</h2>
        <form id="reg-form" class="iui-form">
          <input class="iui-input" name="fullName" placeholder="Nombre completo" required />
          <input class="iui-input" name="documentId" placeholder="Documento" required />
          <input class="iui-input" name="email" type="email" placeholder="Correo" required />
          <input class="iui-input" name="company" placeholder="Empresa" />
          <fieldset><legend class="iui-small">Cursos a habilitar</legend>
            ${COURSES.map((c) => `<label class="iui-checkbox-row"><input type="checkbox" name="courses" value="${esc(c.id)}" /> <span>${esc(c.title)}</span></label>`).join('')}
          </fieldset>
          <button class="iui-btn iui-btn-primary" type="submit">Crear y generar contraseña</button>
        </form>
        <div id="reg-card"></div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin:1.25rem 0 0.6rem;">
        <h2 class="iui-h3" style="margin:0;">Alumnos (${users.length})</h2>
        <input class="iui-input" id="adm-user-q" type="search" placeholder="Buscar por nombre, correo o empresa…" style="max-width:300px;" />
      </div>
      <div class="iui-table-wrap"><table class="iui-table" id="adm-users-table"><thead><tr><th>Nombre</th><th>Correo / Empresa</th><th>Cursos</th><th>Acciones</th></tr></thead><tbody>
        ${users
          .map(
            (u) => `<tr data-u-search="${esc(`${u.fullName} ${u.email} ${u.documentId || ''} ${u.company || ''}`).toLowerCase()}">
            <td>${esc(u.fullName)}</td><td>${esc(u.email)}${u.company ? `<br/><span class="iui-xs iui-muted">${esc(u.company)}</span>` : ''}</td>
            <td class="iui-small">${(u.allowedCourses || []).map((id) => `${esc(byId[id]?.title || id)}${byId[id]?.workshops?.length ? ` · <a href="#entregas/${esc(u.id)}/${esc(id)}">entregas</a>` : ''}`).join('<br/>')}</td>
            <td style="white-space:nowrap;">
              <button class="iui-btn iui-btn-secondary iui-btn-sm" data-act="add-course" data-id="${esc(u.id)}" data-name="${esc(u.fullName)}" data-courses="${esc((u.allowedCourses || []).join(','))}">+ Curso</button>
              <button class="iui-btn iui-btn-ghost iui-btn-sm" data-act="reset" data-id="${esc(u.id)}" data-email="${esc(u.email)}" data-name="${esc(u.fullName)}">Nueva contraseña</button>
              <button class="iui-btn iui-btn-ghost iui-btn-sm" data-act="mail" data-email="${esc(u.email)}" data-name="${esc(u.fullName)}" data-courses="${esc((u.allowedCourses || []).map((id) => byId[id]?.title || id).join('|'))}">Enviar correo</button>
              <button class="iui-btn iui-btn-ghost iui-btn-sm" data-act="attempts" data-id="${esc(u.id)}">Restablecer intentos</button>
            </td></tr>`
          )
          .join('')}
      </tbody></table></div>
    </section>`;

  document.getElementById('reg-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const password = randomPassword();
    const email = String(fd.get('email')).trim().toLowerCase();
    let res;
    try {
      res = await API.adminRegisterUser({
      fullName: fd.get('fullName'),
      documentId: fd.get('documentId'),
      email,
      company: fd.get('company'),
      password,
      allowedCourses: fd.getAll('courses')
      });
    } catch (err) {
      return toast(err.message, 'danger');
    }
    if (!res) return toast('No se pudo registrar.', 'danger');
    document.getElementById('reg-card').innerHTML = res.created
      ? credentialCard(email, password, fd.get('fullName'))
      : `<div class="iui-alert iui-alert-info">Cuenta existente: se añadieron los cursos. La contraseña no cambió.</div>`;
  });

  // Carga masiva de personal (plantilla Excel .xlsx + lector + envío)
  let parsedWorkers = [];
  document.getElementById('btn-bulk-tpl')?.addEventListener('click', async () => {
    try { await downloadWorkersTemplateXlsx(); } catch (err) { toast(err.message, 'danger'); }
  });

  document.getElementById('adm-bulk-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    const prev = document.getElementById('adm-bulk-preview');
    const btn = document.getElementById('adm-bulk-submit');
    parsedWorkers = [];
    if (!file) {
      if (btn) btn.disabled = true;
      return;
    }
    try {
      parsedWorkers = await parseWorkersSpreadsheet(file);
      if (prev) {
        prev.innerHTML = parsedWorkers.length
          ? `<strong style="color:#15803d;">✓ ${parsedWorkers.length} trabajador${parsedWorkers.length === 1 ? '' : 'es'} listo${parsedWorkers.length === 1 ? '' : 's'} para cargar</strong> (ej: ${esc(parsedWorkers[0].fullName)} · ${esc(parsedWorkers[0].email)}).`
          : `<strong style="color:#b91c1c;">No se encontraron filas válidas.</strong> Usa la plantilla de Excel con columnas NombreCompleto, Documento y Correo.`;
      }
      if (btn) btn.disabled = parsedWorkers.length === 0;
    } catch (err) {
      if (prev) prev.innerHTML = `<strong style="color:#b91c1c;">${esc(err.message)}</strong>`;
    }
  });

  // Buscador en vivo de la tabla de alumnos
  document.getElementById('adm-user-q')?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('#adm-users-table tbody tr').forEach((tr) => {
      tr.hidden = !!q && !(tr.dataset.uSearch || '').includes(q);
    });
  });

  document.getElementById('adm-bulk-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!parsedWorkers.length) return toast('Adjunta un archivo CSV/Excel válido.', 'warning');
    const fd = new FormData(e.target);
    const btn = document.getElementById('adm-bulk-submit');
    const out = document.getElementById('adm-bulk-out');
    btn.disabled = true;
    btn.innerHTML = `<span class="iui-spinner"></span> Cargando ${parsedWorkers.length} trabajadores…`;
    try {
      const res = await API.adminBulkEnroll({
        company: fd.get('company'),
        courseId: fd.get('courseId'),
        workers: parsedWorkers
      });
      out.innerHTML = `<div class="iui-alert iui-alert-success"><strong>✓ Carga masiva completada (${esc(res.courseTitle)} · ${esc(res.company)}):</strong> ${res.created} cuenta(s) nueva(s), ${res.updated} actualizada(s), ${res.skipped} omitida(s).${res.errors?.length ? `<br/><span class="iui-xs">${res.errors.map(esc).join('<br/>')}</span>` : ''}</div>`;
      toast(`Carga masiva lista: ${res.created + res.updated} trabajadores habilitados.`, 'success');
      setTimeout(loadCompanies, 600);
    } catch (err) {
      out.innerHTML = `<div class="iui-alert iui-alert-danger">${esc(err.message)}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Cargar personal masivamente';
    }
  });

  root().querySelectorAll('[data-act]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      if (btn.dataset.act === 'add-course') {
        const current = (btn.dataset.courses || '').split(',').filter(Boolean);
        const options = activeCoursesBulk.filter((c) => !current.includes(c.id));
        if (!options.length) return toast('Este alumno ya tiene todos los cursos activos.', 'info');
        const listTxt = options.map((c, i) => `${i + 1}. ${c.title}`).join('\n');
        const pick = window.prompt(`Agregar curso a ${btn.dataset.name}:\nEscribe el número del curso:\n\n${listTxt}`);
        const idx = Number(pick) - 1;
        if (!pick || Number.isNaN(idx) || !options[idx]) return;
        try {
          await API.adminUpdateUserCourses(btn.dataset.id, [...current, options[idx].id]);
          toast(`Curso "${options[idx].title}" habilitado para ${btn.dataset.name}.`, 'success');
          renderAdmin();
        } catch (err) {
          toast(err.message, 'danger');
        }
        return;
      }
      if (btn.dataset.act === 'reset') {
        if (!confirm('¿Generar una nueva contraseña? La anterior dejará de funcionar y las sesiones abiertas se cerrarán.')) return;
        const password = randomPassword();
        let res;
        try {
          res = await API.adminResetPassword(btn.dataset.id, password);
        } catch (err) {
          return toast(err.message, 'danger');
        }
        if (!res) return toast('No se pudo restablecer.', 'danger');
        toast('Contraseña restablecida.', 'success');
        root().insertAdjacentHTML('afterbegin', credentialCard(btn.dataset.email, password, btn.dataset.name));
      } else if (btn.dataset.act === 'attempts') {
        const courseId = (window.prompt('ID del curso (por ejemplo: andamiero)') || '').trim();
        if (!courseId) return;
        try {
          const r = await API.adminResetAttempts(btn.dataset.id, courseId);
          toast(r ? 'Intentos restablecidos.' : 'No se pudo restablecer.', r ? 'success' : 'danger');
        } catch (err) {
          toast(err.message, 'danger');
        }
      } else {
        const courses = btn.dataset.courses ? btn.dataset.courses.split('|') : [];
        const ok = await API.sendCredentialsEmail({ email: btn.dataset.email, fullName: btn.dataset.name, courseTitles: courses });
        toast(ok ? 'Correo enviado (sin contraseña).' : 'No se pudo enviar el correo.', ok ? 'success' : 'danger');
      }
    })
  );
}

// ----- Moderación de reseñas -----
async function loadReviews() {
  const box = document.getElementById('reviews-card');
  if (!box) return;
  let r;
  try {
    r = await API.adminListReviews();
  } catch (e) {
    box.innerHTML = `<h2 class="iui-h3" style="margin-top:0;">Reseñas</h2><p class="iui-small iui-muted">${esc(e.message)}</p>`;
    return;
  }
  const pend = r.reviews.filter((x) => x.approved !== 'TRUE' && x.approved !== 'FALSE');
  box.innerHTML = `
    <h2 class="iui-h3" style="margin-top:0;">Reseñas · ${pend.length} por aprobar</h2>
    <p class="iui-xs iui-muted">Solo pueden calificar quienes aprobaron el curso. Nada se publica sin su aprobación.</p>
    ${pend.length ? pend.map((x) => `
      <div class="sst-pqr">
        <p class="iui-small" style="margin:0;"><strong>${'★'.repeat(x.stars)}${'☆'.repeat(5 - x.stars)}</strong> · ${esc(x.studentName)}${x.company ? ' · ' + esc(x.company) : ''} · ${esc(byId[x.courseId]?.title || x.courseId)}</p>
        ${x.comment ? `<p class="iui-small" style="margin:0.3rem 0;">“${esc(x.comment)}”</p>` : ''}
        <button class="iui-btn iui-btn-primary iui-btn-sm" data-rev="${esc(x.id)}" data-d="TRUE">Publicar</button>
        <button class="iui-btn iui-btn-ghost iui-btn-sm" data-rev="${esc(x.id)}" data-d="FALSE">No publicar</button>
      </div>`).join('') : '<p class="iui-small iui-muted">No hay reseñas pendientes.</p>'}`;
  box.querySelectorAll('[data-rev]').forEach((b) =>
    b.addEventListener('click', async () => {
      try {
        await API.adminModerateReview(b.dataset.rev, b.dataset.d);
        loadReviews();
      } catch (e) {
        toast(e.message, 'danger');
      }
    })
  );
}

// ----- PQR radicadas -----
async function loadPqr() {
  const box = document.getElementById('pqr-card');
  if (!box) return;
  let r;
  try {
    r = await API.adminListPqr();
  } catch (e) {
    box.innerHTML = `<h2 class="iui-h3" style="margin-top:0;">PQR</h2><p class="iui-small iui-muted">${esc(e.message)}</p>`;
    return;
  }
  const open = r.items.filter((x) => x.estado !== 'RESPONDIDA');
  const late = (x) => x.estado !== 'RESPONDIDA' && x.vence && Date.parse(x.vence) < Date.now();
  box.innerHTML = `
    <h2 class="iui-h3" style="margin-top:0;">PQR · ${open.length} abierta${open.length === 1 ? '' : 's'}${open.some(late) ? ' · <span style="color:#b91c1c;">hay vencidas</span>' : ''}</h2>
    ${r.items.length ? r.items.slice(0, 30).map((x) => `
      <details class="sst-pqr" ${x.estado !== 'RESPONDIDA' ? 'open' : ''}>
        <summary><strong>${esc(x.radicado)}</strong> · ${esc(x.tipo)} · ${esc(x.fullName)} · <span class="sst-st ${x.estado === 'RESPONDIDA' ? 'sst-st-ok' : late(x) ? 'sst-st-idle' : 'sst-st-progress'}">${esc(x.estado)}</span> · vence ${esc(fmtDate(x.vence))}</summary>
        <p class="iui-small"><strong>${esc(x.asunto)}</strong> — ${esc(x.email)}</p>
        <p class="iui-small" style="white-space:pre-wrap;">${esc(x.mensaje)}</p>
        ${x.estado === 'RESPONDIDA'
          ? `<p class="iui-small" style="white-space:pre-wrap;background:#f0fdf4;padding:0.6rem;border-radius:0.5rem;"><strong>Respuesta (${esc(fmtDate(x.respondidoAt))}):</strong> ${esc(x.respuesta)}</p>`
          : `<form data-pqr="${esc(x.radicado)}"><textarea class="iui-input" name="respuesta" rows="4" required placeholder="Respuesta que recibirá el usuario por correo"></textarea>
             <button class="iui-btn iui-btn-primary iui-btn-sm" type="submit" style="margin-top:0.4rem;">Enviar respuesta</button></form>`}
      </details>`).join('') : '<p class="iui-small iui-muted">No hay solicitudes.</p>'}`;
  box.querySelectorAll('form[data-pqr]').forEach((f) =>
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await API.adminAnswerPqr(f.dataset.pqr, new FormData(f).get('respuesta'));
        toast('Respuesta enviada al correo del usuario.', 'success');
        loadPqr();
      } catch (ex) {
        toast(ex.message, 'danger');
      }
    })
  );
}

// ----- Tablero Gerencial y Toma de Decisiones (Ingresos, UTM, Salud Académica, CRM Leads, Renovaciones) -----
async function loadAnalytics() {
  const box = document.getElementById('analytics-card');
  if (!box) return;
  let a;
  try {
    a = await API.adminAnalytics();
  } catch (e) {
    box.innerHTML = `<h2 class="iui-h3" style="margin-top:0;">Tablero Gerencial</h2><p class="iui-small iui-muted">${esc(e.message)} (publica la nueva versión de Code.gs en Apps Script).</p>`;
    return;
  }
  const rev = a.revenue || {};
  const health = a.health || {};
  const crm = a.crm || {};
  const waBtn = (phone, text) => {
    const clean = String(phone || '').replace(/\D/g, '');
    if (clean.length < 7) return '';
    const full = clean.length === 10 ? '57' + clean : clean;
    return `<a class="iui-btn iui-btn-secondary iui-btn-sm" href="https://wa.me/${full}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp</a>`;
  };

  box.innerHTML = `
    <h2 class="iui-h3" style="margin-top:0;">Tablero Gerencial y Toma de Decisiones</h2>
    <div class="sst-kpis">
      <div><strong>${fmtCOP(rev.total || 0)}</strong><span>Ingresos totales</span></div>
      <div><strong>${fmtCOP(rev.b2c || 0)}</strong><span>Personas (${rev.b2cCount || 0})</span></div>
      <div><strong>${fmtCOP(rev.b2b || 0)}</strong><span>Empresas (${rev.b2bCount || 0})</span></div>
      <div><strong>${fmtCOP(rev.renewalPotentialCop || 0)}</strong><span>Renovaciones 60d (${rev.renewalCount || 0})</span></div>
      <div><strong>${crm.closeRatePct || 0} %</strong><span>Cierre Leads (${crm.closed || 0}/${crm.total || 0})</span></div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:0.85rem; margin-top:0.9rem;">
      <div style="padding:0.8rem; border:1px solid var(--iui-border); border-radius:10px; background:var(--iui-surface-alt);">
        <strong class="iui-small">Top cursos por ingresos</strong>
        <ul class="iui-xs" style="margin:0.4rem 0 0; padding-left:1.1rem; line-height:1.6;">
          ${(rev.topCourses || []).length ? rev.topCourses.map((c) => `<li>${esc(c.title)}: <strong>${fmtCOP(c.revenue)}</strong></li>`).join('') : '<li class="iui-muted">Sin ventas registradas aún.</li>'}
        </ul>
      </div>
      <div style="padding:0.8rem; border:1px solid var(--iui-border); border-radius:10px; background:var(--iui-surface-alt);">
        <strong class="iui-small">Origen de ventas (UTM / Canal)</strong>
        <ul class="iui-xs" style="margin:0.4rem 0 0; padding-left:1.1rem; line-height:1.6;">
          ${(rev.sources || []).length ? rev.sources.map((s) => `<li><code>${esc(s.source)}</code>: <strong>${fmtCOP(s.revenue)}</strong></li>`).join('') : '<li class="iui-muted">Usa enlaces como <code>?utm_source=linkedin</code> o <code>?utm_source=instagram</code>.</li>'}
        </ul>
      </div>
      <div style="padding:0.8rem; border:1px solid var(--iui-border); border-radius:10px; background:var(--iui-surface-alt);">
        <strong class="iui-small">Alertas de acción hoy</strong>
        <ul class="iui-xs" style="margin:0.4rem 0 0; padding-left:1.1rem; line-height:1.6;">
          <li>Alumnos estancados / en riesgo: <strong>${(health.stalled || []).length}</strong></li>
          <li>Empresas con cupos sin canjear (&gt;15d): <strong>${(health.unusedSeats || []).length}</strong></li>
          ${(health.unusedSeats || []).slice(0, 3).map((u) => `<li>${esc(u.company)}: <strong>${u.count} cupos</strong> sin usar (${u.maxDays}d)</li>`).join('')}
        </ul>
      </div>
    </div>

    ${(health.courses || []).length ? `
    <details class="sst-co-pass-toggle" style="margin-top:0.85rem;">
      <summary>Salud académica por curso (Finalización, Aprobación y Estrellas)</summary>
      <div class="iui-table-wrap" style="margin-top:0.6rem;">
        <table class="iui-table">
          <thead><tr><th>Curso</th><th>Inscritos</th><th>Finalizan</th><th>Aprueban</th><th>Prom.</th><th>Estrellas</th></tr></thead>
          <tbody>
            ${health.courses.map((c) => `
              <tr>
                <td class="iui-small">${esc(c.title)}</td>
                <td>${c.enrolled}</td>
                <td>${c.completionPct} %</td>
                <td>${c.passPct} %</td>
                <td>${c.avgScore ? c.avgScore + ' %' : '—'}</td>
                <td>${c.avgStars !== null ? `★ ${c.avgStars} (${c.reviewsCount})` : '—'}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </details>` : ''}

    ${(health.stalled || []).length ? `
    <details class="sst-co-pass-toggle" style="margin-top:0.55rem;">
      <summary>Alumnos estancados o con intentos fallidos (${health.stalled.length})</summary>
      <div class="iui-table-wrap" style="margin-top:0.6rem;">
        <table class="iui-table">
          <thead><tr><th>Alumno</th><th>Empresa</th><th>Curso</th><th>Alerta</th><th>Acción</th></tr></thead>
          <tbody>
            ${health.stalled.map((s) => `
              <tr>
                <td class="iui-small"><strong>${esc(s.fullName)}</strong><br/><span class="iui-xs iui-muted">${esc(s.email)}</span></td>
                <td class="iui-small">${esc(s.company)}</td>
                <td class="iui-small">${esc(s.courseTitle)}</td>
                <td><span class="iui-badge iui-badge-warning">${esc(s.reason)}</span></td>
                <td>${waBtn(s.phone, `Hola ${s.fullName}, soy Carlos Ríos de Formación SST. Vi que tienes pendiente tu curso "${s.courseTitle}". ¿Necesitas ayuda para terminarlo y sacar tu constancia?`) || `<a class="iui-xs" href="mailto:${esc(s.email)}">Correo</a>`}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </details>` : ''}

    <details class="sst-co-pass-toggle" style="margin-top:0.55rem;" open>
      <summary>CRM de Leads y Cotizaciones B2B (${(crm.leads || []).length})</summary>
      ${(crm.leads || []).length ? `
      <div class="iui-table-wrap" style="margin-top:0.6rem;">
        <table class="iui-table">
          <thead><tr><th>Fecha</th><th>Empresa / Contacto</th><th>Detalle</th><th>Estado</th><th>Contactar</th></tr></thead>
          <tbody>
            ${crm.leads.map((l) => `
              <tr>
                <td class="iui-xs">${fmtDate(l.timestamp)}</td>
                <td class="iui-small"><strong>${esc(l.company || l.fullName)}</strong><br/><span class="iui-xs iui-muted">${esc(l.fullName)} · ${esc(l.email || l.phone)}</span></td>
                <td class="iui-xs">${esc(l.teamSize || '')}${l.interest ? ` · ${esc(l.interest)}` : ''}</td>
                <td>
                  <select class="iui-select" data-lead-status="${esc(l.id)}" style="font-size:0.76rem; padding:0.25rem 0.45rem; min-width:112px;">
                    ${['NUEVO', 'CONTACTADO', 'COTIZADO', 'CERRADO', 'PERDIDO'].map((st) => `<option value="${st}" ${l.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                  </select>
                </td>
                <td>${waBtn(l.phone, `Hola ${l.fullName}, soy Carlos Ríos de Formación SST. Te escribo para hacer seguimiento a la cotización de ${l.company || 'tu equipo'}. ¿Tienes alguna duda?`) || (l.email ? `<a class="iui-xs" href="mailto:${esc(l.email)}">Correo</a>` : '—')}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>` : '<p class="iui-xs iui-muted" style="margin:0.5rem 0 0;">Aún no hay leads B2B registrados.</p>'}
    </details>`;

  box.querySelectorAll('[data-lead-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      try {
        await API.adminUpdateLeadStatus(sel.dataset.leadStatus, sel.value);
        toast('Estado del lead actualizado.', 'success');
      } catch (err) {
        toast(err.message, 'danger');
      }
    });
  });
}

// ----- Empresas clientes (seguimiento por empresa + generación manual de cupos) -----
async function loadCompanies() {
  const box = document.getElementById('companies-card');
  if (!box) return;
  let data;
  try {
    data = await API.adminCompanies();
  } catch (e) {
    box.innerHTML = `<h2 class="iui-h3" style="margin-top:0;">Empresas clientes</h2><p class="iui-small iui-muted">${esc(e.message)} (recuerda publicar la nueva versión de Code.gs en Apps Script).</p>`;
    return;
  }
  const companies = data.companies || [];
  const activeCourses = COURSES.filter((c) => c.id !== 'loto-operarios' && c.id !== 'aislamiento-energias-avanzado');

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem;">
      <h2 class="iui-h3" style="margin:0;">Empresas clientes (${companies.length})</h2>
      <span class="iui-xs iui-muted">Haz clic en cualquier empresa para ver sus trabajadores y descargar su Excel</span>
    </div>

    <details class="sst-co-pass-toggle" style="margin-bottom:1rem;">
      <summary>+ Generar cupos para una empresa (pago por transferencia / Cuenta de Cobro)</summary>
      <form id="adm-seats-form" class="iui-form" style="margin-top:0.75rem;">
        <input class="iui-input" name="company" placeholder="Nombre de la empresa *" required />
        <input class="iui-input" name="fullName" placeholder="Nombre del responsable SST / RRHH *" required />
        <input class="iui-input" name="documentId" placeholder="NIT o Cédula del responsable" />
        <input class="iui-input" name="email" type="email" placeholder="Correo del responsable *" required />
        <select class="iui-select" name="courseId" required>
          <option value="">Selecciona el curso…</option>
          ${activeCourses.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}
        </select>
        <input class="iui-input" name="qty" type="number" min="1" max="200" value="10" placeholder="Cantidad de cupos *" required />
        <input class="iui-input" name="amountCop" type="number" min="0" step="1000" placeholder="Valor cobrado COP (opcional, para sumar a ingresos)" />
        <button type="submit" class="iui-btn iui-btn-primary">Generar cupos y enviar al correo</button>
      </form>
      <div id="adm-seats-out" style="margin-top:0.6rem;"></div>
    </details>

    ${companies.length ? `
      <div style="display:flex; flex-direction:column; gap:0.75rem;">
        ${companies.map((co, idx) => `
          <div style="border:1px solid var(--iui-border); border-radius:10px; padding:0.85rem; background:var(--iui-surface-alt);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap;">
              <div>
                <strong style="font-size:1rem;">${esc(co.company)}</strong>
                ${co.managerEmail ? `<div class="iui-xs iui-muted">Responsable: ${esc(co.managerName || '')} · ${esc(co.managerEmail)}</div>` : ''}
                <div class="iui-xs" style="margin-top:0.35rem; display:flex; gap:0.65rem; flex-wrap:wrap;">
                  <span><strong>${co.summary.seats}</strong> cupos</span>
                  <span><strong>${co.summary.assigned}</strong> asignados</span>
                  <span><strong>${co.summary.inProgress}</strong> en curso</span>
                  <span><strong>${co.summary.passed}</strong> aprobados</span>
                  <span><strong>${co.summary.certificates}</strong> constancias</span>
                </div>
              </div>
              <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" data-co-toggle="${idx}">Ver trabajadores</button>
                <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" data-co-pdf="${idx}">Informe PDF</button>
                <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-co-export="${idx}">Excel (.xlsx)</button>
              </div>
            </div>
            <div id="adm-co-detail-${idx}" hidden style="margin-top:0.75rem;">
              <div class="iui-table-wrap">
                <table class="iui-table">
                  <thead><tr><th>Estado</th><th>Trabajador</th><th>Curso</th><th>Código</th><th>Avance</th><th>Constancia / Acción</th></tr></thead>
                  <tbody>
                    ${co.rows.map((r) => `
                      <tr>
                        <td><span class="iui-badge ${r.passed ? 'iui-badge-success' : r.status === 'ASIGNADO' ? 'iui-badge-primary' : 'iui-badge-neutral'}">${r.passed ? 'Aprobado' : r.status === 'ASIGNADO' ? 'En curso' : 'Disponible'}</span></td>
                        <td>${r.worker ? `${esc(r.worker.fullName)}<br/><span class="iui-xs iui-muted">${esc(r.worker.documentId)} · ${esc(r.worker.email)}</span>` : '<span class="iui-muted">Sin asignar</span>'}</td>
                        <td class="iui-small">${esc(r.courseTitle)}</td>
                        <td><code>${esc(r.code)}</code></td>
                        <td class="iui-small">${r.worker ? `${r.modulesRead}/${r.modulesTotal} mód.${r.passed ? ` · <strong>${r.score}%</strong>` : ''}` : '—'}</td>
                        <td class="iui-small">${r.certificateCode ? `<a href="${esc(buildVerifyUrl(r.certificateCode))}" target="_blank" rel="noopener">${esc(r.certificateCode)}</a>` : (r.status === 'ASIGNADO' && !r.passed && r.code !== 'DIRECTO' ? `<button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-seat-release="${esc(r.code)}">Liberar cupo</button>` : '—')}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>`).join('')}
      </div>
    ` : '<p class="iui-small iui-muted">Aún no hay empresas registradas con cupos o alumnos.</p>'}`;

  box.querySelectorAll('[data-co-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const det = document.getElementById(`adm-co-detail-${btn.dataset.coToggle}`);
      if (!det) return;
      det.hidden = !det.hidden;
      btn.textContent = det.hidden ? 'Ver trabajadores' : 'Ocultar';
    });
  });

  box.querySelectorAll('[data-co-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const co = companies[Number(btn.dataset.coPdf)];
      if (co) generateCompanyExecutivePDF(co);
    });
  });

  box.querySelectorAll('[data-seat-release]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.seatRelease;
      if (!confirm(`¿Liberar el cupo ${code}? Se quitará el curso al trabajador actual y el código volverá a quedar disponible.`)) return;
      btn.disabled = true;
      try {
        await API.adminReleaseSeat(code);
        toast(`Cupo ${code} liberado.`, 'success');
        loadCompanies();
      } catch (err) {
        toast(err.message, 'danger');
        btn.disabled = false;
      }
    });
  });

  box.querySelectorAll('[data-co-export]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const co = companies[Number(btn.dataset.coExport)];
      if (!co) return;
      try {
        const header = ['Empresa', 'Estado', 'Trabajador', 'Documento', 'Correo', 'Curso', 'Código', 'Módulos leídos', 'Total módulos', 'Puntaje', 'Constancia'];
        const dataRows = co.rows.map((r) => [
          co.company,
          r.passed ? 'Aprobado' : r.status === 'ASIGNADO' ? 'En curso' : 'Disponible',
          r.worker?.fullName || '',
          r.worker?.documentId || '',
          r.worker?.email || '',
          r.courseTitle,
          r.code,
          r.worker ? r.modulesRead : '',
          r.worker ? r.modulesTotal : '',
          r.passed ? r.score + '%' : '',
          r.certificateCode || ''
        ]);
        await downloadReportXlsx(
          `Reporte-${co.company.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 24)}-${new Date().toISOString().slice(0, 10)}.xlsx`,
          'Reporte Empresa',
          header,
          dataRows
        );
        toast('Reporte Excel (.xlsx) descargado.', 'success');
      } catch (err) {
        toast(err.message, 'danger');
      }
    });
  });

  document.getElementById('adm-seats-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const out = document.getElementById('adm-seats-out');
    const fd = new FormData(e.target);
    btn.disabled = true;
    btn.innerHTML = `<span class="iui-spinner"></span> Generando cupos…`;
    try {
      const res = await API.adminCreateSeats({
        company: fd.get('company'),
        fullName: fd.get('fullName'),
        documentId: fd.get('documentId'),
        email: fd.get('email'),
        courseId: fd.get('courseId'),
        qty: Number(fd.get('qty')),
        amountCop: Number(fd.get('amountCop') || 0)
      });
      out.innerHTML = `<div class="iui-alert iui-alert-success"><strong>¡Listo!</strong> Se crearon <strong>${res.codes.length} cupos</strong> de ${esc(res.courseTitle)} para <strong>${esc(res.company)}</strong> y se enviaron a <code>${esc(res.email)}</code>.<br/><code style="display:block;margin-top:0.4rem;white-space:pre-wrap;">${esc(res.codes.join(', '))}</code></div>`;
      toast('Cupos empresariales generados.', 'success');
      setTimeout(loadCompanies, 600);
    } catch (err) {
      out.innerHTML = `<div class="iui-alert iui-alert-danger">${esc(err.message)}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Generar cupos y enviar al correo';
    }
  });
}

// ----- Cupones y Códigos de Aliados / Referidos -----
async function loadCoupons() {
  const box = document.getElementById('coupons-card');
  if (!box) return;
  let data;
  try {
    data = await API.adminCoupons();
  } catch (e) {
    box.innerHTML = `<h2 class="iui-h3" style="margin-top:0;">Cupones y Aliados / Referidos</h2><p class="iui-small iui-muted">${esc(e.message)} (publica la nueva versión de Code.gs en Apps Script).</p>`;
    return;
  }
  const list = data.coupons || [];
  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem;">
      <div>
        <h2 class="iui-h3" style="margin:0;">Cupones y Códigos de Aliados (${list.length})</h2>
        <p class="iui-xs iui-muted" style="margin:0.2rem 0 0;">Crea códigos para consultores SST, referidos o campañas y mide cuántas ventas e ingresos genera cada uno.</p>
      </div>
    </div>
    <form id="adm-coupon-form" class="iui-form" style="margin-bottom:0.85rem;">
      <input class="iui-input" name="code" placeholder="Código (ej. ALIADO10)" style="text-transform:uppercase;" required />
      <input class="iui-input" name="percent" type="number" min="1" max="80" value="10" placeholder="% descuento" required />
      <input class="iui-input" name="maxUses" type="number" min="0" placeholder="Límite usos (0 = ilimitado)" />
      <input class="iui-input" name="expiresAt" type="date" aria-label="Fecha de vencimiento (opcional)" />
      <button type="submit" class="iui-btn iui-btn-primary">Guardar cupón</button>
    </form>
    ${list.length ? `
    <div class="iui-table-wrap">
      <table class="iui-table">
        <thead><tr><th>Código</th><th>Dto.</th><th>Estado</th><th>Usos / Ventas</th><th>Ingresos generados</th><th>Acción</th></tr></thead>
        <tbody>
          ${list.map((c) => `
            <tr>
              <td><strong><code>${esc(c.code)}</code></strong>${c.expiresAt ? `<br/><span class="iui-xs iui-muted">Vence ${esc(c.expiresAt)}</span>` : ''}</td>
              <td>${c.percent} %</td>
              <td><span class="iui-badge ${c.active ? 'iui-badge-success' : 'iui-badge-neutral'}">${c.active ? 'Activo' : 'Pausado'}</span></td>
              <td class="iui-small">${c.usedCount}${c.maxUses ? '/' + c.maxUses : ''} usos · <strong>${c.sales}</strong> pagas</td>
              <td><strong>${fmtCOP(c.revenue)}</strong></td>
              <td><button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-cp-toggle="${esc(c.code)}" data-cp-pct="${c.percent}" data-cp-act="${c.active ? 'NO' : 'SI'}" data-cp-exp="${esc(c.expiresAt)}" data-cp-max="${c.maxUses}">${c.active ? 'Pausar' : 'Activar'}</button></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>` : '<p class="iui-xs iui-muted">Aún no hay cupones creados. Crea el primero arriba (ej. <code>ALIADO10</code>).</p>'}`;

  document.getElementById('adm-coupon-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      await API.adminSaveCoupon({
        code: fd.get('code'),
        percent: Number(fd.get('percent')),
        maxUses: Number(fd.get('maxUses') || 0),
        expiresAt: fd.get('expiresAt'),
        active: 'SI'
      });
      toast('Cupón guardado y activado.', 'success');
      loadCoupons();
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  });

  box.querySelectorAll('[data-cp-toggle]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await API.adminSaveCoupon({
          code: btn.dataset.cpToggle,
          percent: Number(btn.dataset.cpPct),
          active: btn.dataset.cpAct,
          expiresAt: btn.dataset.cpExp,
          maxUses: Number(btn.dataset.cpMax || 0)
        });
        toast('Estado del cupón actualizado.', 'success');
        loadCoupons();
      } catch (err) {
        toast(err.message, 'danger');
      }
    });
  });
}

// ----- Embudo de venta (conteos anónimos por día) -----
async function loadMetrics() {
  const box = document.getElementById('metrics-card');
  if (!box) return;
  let m;
  try {
    m = await API.adminMetrics();
  } catch (e) {
    box.innerHTML = `<h2 class="iui-h3" style="margin-top:0;">Embudo de venta</h2><p class="iui-small iui-muted">${esc(e.message)}</p>`;
    return;
  }
  const t = m.days.reduce((a, d) => ({ visitas: a.visitas + d.visitas, fichas: a.fichas + d.fichas, carrito: a.carrito + d.carrito, checkout: a.checkout + d.checkout, pagos: a.pagos + d.pagos, ventas: a.ventas + d.ventas }), { visitas: 0, fichas: 0, carrito: 0, checkout: 0, pagos: 0, ventas: 0 });
  const step = (label, n, base) => `<div><strong>${n}</strong><span>${label}</span>${base ? `<em>${base ? Math.round((n / base) * 100) : 0} %</em>` : ''}</div>`;
  const max = Math.max(1, ...m.days.map((d) => d.visitas));
  box.innerHTML = `
    <h2 class="iui-h3" style="margin-top:0;">Embudo de venta · últimos 30 días</h2>
    <div class="sst-kpis sst-funnel">
      ${step('Visitas', t.visitas)}${step('Vieron un curso', t.fichas, t.visitas)}${step('Agregaron al carrito', t.carrito, t.visitas)}${step('Fueron a pagar', t.checkout, t.visitas)}${step('Pagos aprobados', t.pagos, t.visitas)}
      <div><strong>${fmtCOP(t.ventas)}</strong><span>Ventas</span></div>
    </div>
    <div class="sst-spark" aria-label="Visitas por día">${m.days.map((d) => `<i title="${esc(d.date)}: ${d.visitas} visitas, ${d.pagos} pagos" style="height:${Math.max(4, Math.round((d.visitas / max) * 100))}%"></i>`).join('')}</div>
    <p class="iui-xs iui-muted" style="margin:0.5rem 0 0;">Conteos anónimos por día: no se guardan datos personales ni cookies de seguimiento. Los pagos salen de la hoja de pedidos.</p>
    ${mediaUsageHtml(m.media)}`;
}

// Uso de lo multimedia (visitas que usaron cada función al menos una vez)
function mediaUsageHtml(media) {
  if (!media) return '';
  const names = { recap: 'Recap del módulo', lectura: 'Escuchar el módulo', dictado: 'Dictado en talleres', simulador: 'Simuladores dominados', escena: 'Escenas con fotos', procedimiento: 'Procedimientos animados', panoramica: 'Recorrido de planta', accesibilidad: 'Opciones de accesibilidad' };
  const rows = Object.entries(names).map(([k, n]) => [n, Number(media[k]) || 0]).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return `
    <h3 class="iui-h3" style="margin:1.4rem 0 0.6rem;">Uso de lo multimedia · últimos 30 días</h3>
    <div class="sst-mm-usage">
      ${rows.map(([n, v]) => `<div class="sst-mm-row"><span>${esc(n)}</span><span class="sst-mm-bar"><i style="width:${Math.round((v / max) * 100)}%"></i></span><strong>${v}</strong></div>`).join('')}
    </div>
    <p class="iui-xs iui-muted" style="margin:0.5rem 0 0;">Cuenta las visitas que usaron cada función al menos una vez. Lo que casi nadie usa no merece más inversión; lo más usado, sí.</p>`;
}

// ----- Panel de inteligencia comercial y renovaciones -----
function adminInsightsHtml(users) {
  const list = Array.isArray(users) ? users : [];
  const courseCounts = {};
  const companyCounts = {};
  const expiring = [];
  const now = Date.now();
  const in45d = now + 45 * 86400000;
  let totalEnrollments = 0;

  list.forEach((u) => {
    const comp = String(u.company || '').trim();
    if (comp && !/^independiente$/i.test(comp)) {
      companyCounts[comp] = (companyCounts[comp] || 0) + 1;
    }
    const allowed = Array.isArray(u.allowedCourses) ? u.allowedCourses : [];
    const expMap = u.courseExpiry && typeof u.courseExpiry === 'object' ? u.courseExpiry : {};
    allowed.forEach((cid) => {
      if (cid === '*') return;
      totalEnrollments++;
      courseCounts[cid] = (courseCounts[cid] || 0) + 1;
      const expTs = expMap[cid] ? Date.parse(expMap[cid]) : 0;
      if (expTs && expTs >= now && expTs <= in45d) {
        expiring.push({ fullName: u.fullName, email: u.email, company: comp || 'Independiente', course: byId[cid]?.title || cid, expiresAt: expMap[cid] });
      }
    });
  });

  const topCourses = Object.entries(courseCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const topCompanies = Object.entries(companyCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

  setTimeout(() => {
    document.getElementById('btn-export-expiring')?.addEventListener('click', () => {
      const rows = expiring.length ? expiring : list.map((u) => ({ fullName: u.fullName, email: u.email, company: u.company || 'Independiente', course: (u.allowedCourses || []).join(' | '), expiresAt: '' }));
      const csv = '\uFEFF' + ['Nombre;Correo;Empresa;Curso;Vencimiento', ...rows.map((r) => [r.fullName, r.email, r.company, r.course, r.expiresAt].map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(';'))].join('\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = expiring.length ? 'renovaciones-45-dias.csv' : 'clientes-academia-sst.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast('Reporte CSV descargado para Excel.', 'success');
    });
  }, 0);

  return `
    <div class="iui-card" style="margin-bottom:1rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-bottom:0.85rem;">
        <div>
          <h2 class="iui-h3" style="margin:0;">Tablero de decisiones comerciales</h2>
          <p class="iui-xs iui-muted" style="margin:0.2rem 0 0;">Resumen automático para renovaciones, venta cruzada y priorización de cursos.</p>
        </div>
        <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" id="btn-export-expiring">⬇ ${expiring.length ? `Exportar ${expiring.length} por vencer` : 'Exportar clientes (Excel)'}</button>
      </div>
      <div class="sst-kpis">
        <div><strong>${list.length}</strong><span>Alumnos</span></div>
        <div><strong>${Object.keys(companyCounts).length}</strong><span>Empresas</span></div>
        <div><strong>${totalEnrollments}</strong><span>Cupos activos</span></div>
        <div><strong style="color:${expiring.length ? '#b45309' : 'inherit'};">${expiring.length}</strong><span>Vencen en ≤ 45 días</span></div>
      </div>
      ${topCourses.length || topCompanies.length ? `
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:1rem; margin-top:1rem;">
          <div>
            <strong class="iui-small">Cursos más demandados</strong>
            <ul class="iui-xs" style="margin:0.4rem 0 0; padding-left:1.1rem; line-height:1.6;">
              ${topCourses.length ? topCourses.map(([cid, n]) => `<li>${esc(byId[cid]?.title || cid)}: <strong>${n}</strong></li>`).join('') : '<li class="iui-muted">Sin inscripciones aún.</li>'}
            </ul>
          </div>
          <div>
            <strong class="iui-small">Empresas con más alumnos (Upsell)</strong>
            <ul class="iui-xs" style="margin:0.4rem 0 0; padding-left:1.1rem; line-height:1.6;">
              ${topCompanies.length ? topCompanies.map(([comp, n]) => `<li>${esc(comp)}: <strong>${n} alumno${n === 1 ? '' : 's'}</strong></li>`).join('') : '<li class="iui-muted">Sin empresas registradas aún.</li>'}
            </ul>
          </div>
        </div>` : ''}
    </div>`;
}

// ----- Expediente del alumno: talleres y proyecto final -----
async function renderStudentWork(userId, courseId) {
  if (!isAdmin()) return (window.location.hash = session() ? '#catalog' : '#login');
  const c = byId[courseId];
  if (!c) return (window.location.hash = '#admin');
  loading();
  let r;
  try {
    r = await API.adminStudentWork(userId, courseId);
    await ensureCourse(c);
  } catch (e) {
    root().innerHTML = `<div class="iui-alert iui-alert-danger">${esc(e.message)}</div><a href="#admin">← Administración</a>`;
    return;
  }
  const w = r.works || {};
  const block = (title, fields, saved) => `
    <article class="iui-card" style="margin-bottom:1rem;">
      <h2 class="iui-h3">${esc(title)}</h2>
      ${saved
        ? `<p class="iui-xs iui-muted">Entregado el ${esc(new Date(saved.savedAt).toLocaleString('es-CO'))}</p>
           ${fields.map((f, j) => `<p class="iui-small" style="margin-bottom:0.25rem;"><strong>${esc(f.label)}</strong></p><p style="white-space:pre-wrap; margin-top:0;">${esc(saved.answers[j] || '')}</p>`).join('')}`
        : `<p class="iui-small iui-muted">Sin entregar.</p>`}
    </article>`;
  root().innerHTML = `
    <section style="max-width:900px; margin:0 auto;">
      <a href="#admin" class="iui-small">← Administración</a>
      <h1 class="iui-h1">Entregas de ${esc(r.student.fullName)}</h1>
      <p class="iui-muted">${esc(c.title)} · Documento ${esc(r.student.documentId)}${r.student.company ? ' · ' + esc(r.student.company) : ''}</p>
      <button class="iui-btn iui-btn-secondary iui-btn-sm" onclick="window.print()" style="margin-bottom:1rem;">Imprimir o guardar en PDF</button>
      ${c.project ? block(c.project.title, c.project.sections, w.project) : ''}
      ${(c.workshops || []).map((t, i) => block(t.title, t.fields, w['workshop:' + i])).join('')}
    </section>`;
}

// ----- Sistema: telemetría opt-in y registros técnicos -----
function renderSystemOps() {
  if (!isAdmin()) return (window.location.hash = session() ? '#catalog' : '#login');
  const on = Telemetry.isOptedIn();
  const logs = on ? Telemetry.getLogs() : [];
  root().innerHTML = `
    <section>
      <h1 class="iui-h1">Sistema</h1>
      <div class="iui-card">
        <label class="iui-checkbox-row"><input type="checkbox" id="tel-opt" ${on ? 'checked' : ''} />
          <span>Registrar errores técnicos en este navegador para diagnóstico (opcional).</span></label>
        <p class="iui-xs iui-muted">Por defecto no se registra nada. Los registros no incluyen contraseñas ni respuestas.</p>
        ${on ? `<button class="iui-btn iui-btn-ghost iui-btn-sm" id="tel-clear">Borrar registros</button>` : ''}
      </div>
      ${on
        ? `<div class="iui-card" style="margin-top:1rem;"><pre class="iui-xs" style="white-space:pre-wrap;">${esc(JSON.stringify(logs.slice(-50), null, 2))}</pre></div>`
        : ''}
    </section>`;
  document.getElementById('tel-opt').addEventListener('change', (e) => {
    Telemetry.setOptIn(e.target.checked);
    renderSystemOps();
  });
  document.getElementById('tel-clear')?.addEventListener('click', () => {
    Telemetry.clearLogs();
    renderSystemOps();
  });
}

// ----- Router -----
const PUBLIC = new Set(['login', 'catalog', 'todos', 'info', 'store', 'checkout', 'verify', 'legal-privacy', 'legal-terms', 'legal-refunds', 'legal-ip', 'legal-security', 'legal-consent', 'legal-notice', 'legal-cookies']);

// ----- Recuperar acceso / crear contraseña -----
function renderForgot() {
  root().innerHTML = `
    <section style="max-width:420px; margin:2rem auto;">
      <div class="iui-card">
        <h1 class="iui-h2">Recuperar acceso</h1>
        <p class="iui-small iui-muted">Escriba el correo de su cuenta. Si existe, le enviaremos un enlace para crear o cambiar su contraseña (vence en 48 horas).</p>
        <div id="forgot-msg" class="iui-alert" style="display:none;"></div>
        <form id="forgot-form">
          <div class="iui-field"><label class="iui-label" for="f-email">Correo</label>
            <input class="iui-input" id="f-email" type="email" autocomplete="username" required /></div>
          <button class="iui-btn iui-btn-primary" style="width:100%;" type="submit">Enviar enlace</button>
        </form>
        <p class="iui-small" style="margin-top:1rem;"><a href="#login">Volver a ingresar</a></p>
      </div>
    </section>`;

  document.getElementById('forgot-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const msg = document.getElementById('forgot-msg');
    btn.disabled = true;
    try {
      await API.requestSetup(document.getElementById('f-email').value);
      msg.className = 'iui-alert iui-alert-success';
      msg.textContent = 'Si el correo está registrado, recibirá el enlace en unos minutos. Revise también la carpeta de spam.';
    } catch (ex) {
      msg.className = 'iui-alert iui-alert-danger';
      msg.textContent = ex.message;
    }
    msg.style.display = 'block';
    btn.disabled = false;
  });
}

function renderSetPassword(token) {
  root().innerHTML = `
    <section style="max-width:420px; margin:2rem auto;">
      <div class="iui-card">
        <h1 class="iui-h2">Crear contraseña</h1>
        <p class="iui-small iui-muted">Elija una contraseña de al menos 8 caracteres. El enlace solo sirve una vez.</p>
        <div id="sp-error" class="iui-alert iui-alert-danger" style="display:none;"></div>
        ${token ? `<form id="sp-form">
          <div class="iui-field"><label class="iui-label" for="sp-pass">Nueva contraseña</label>
            <input class="iui-input" id="sp-pass" type="password" minlength="8" autocomplete="new-password" required /></div>
          <div class="iui-field"><label class="iui-label" for="sp-pass2">Repita la contraseña</label>
            <input class="iui-input" id="sp-pass2" type="password" minlength="8" autocomplete="new-password" required /></div>
          <button class="iui-btn iui-btn-primary" style="width:100%;" type="submit">Guardar contraseña</button>
        </form>` : '<p class="iui-small">El enlace no es válido. Solicite uno nuevo.</p>'}
        <p class="iui-small" style="margin-top:1rem;"><a href="#forgot">Solicitar un enlace nuevo</a></p>
      </div>
    </section>`;

  const form = document.getElementById('sp-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('sp-error');
    err.style.display = 'none';
    const p1 = document.getElementById('sp-pass').value;
    if (p1 !== document.getElementById('sp-pass2').value) {
      err.textContent = 'Las contraseñas no coinciden.';
      err.style.display = 'block';
      return;
    }
    try {
      await API.setPassword(token, p1);
      toast('Contraseña creada. Ya puede ingresar.', 'success');
      window.location.hash = '#login';
    } catch (ex) {
      err.textContent = ex.message;
      err.style.display = 'block';
    }
  });
}

function route() {
  setNav();
  const hash = window.location.hash.replace(/^#/, '') || 'catalog';
  const [name, arg, arg2] = hash.split('/');
  window.scrollTo(0, 0);

  // Retorno desde Wompi: la URL trae ?id=
  const params = new URLSearchParams(window.location.search);
  if (params.has('id') && !params.has('verify')) return renderPaymentReturn();

  if (name === 'demo') return renderPlayableDemo();
  if (name === 'permisos') return renderPermitsGuide();
  if (name === 'empresas') return renderCompanyStore();
  if (name === 'canjear') return renderRedeem();
  if (name === 'pqr') return renderPqr();
  if (name === 'nosotros') return renderAbout(APP_CONFIG);
  if (name === 'empresa') return session() ? renderCompanyPanel() : (window.location.hash = '#login');
  if (name === 'verify') {
    return renderVerify(params.get('verify') || '');
  }
  if (hash.startsWith('forgot')) return renderForgot();
  if (hash.startsWith('set-password')) {
    return renderSetPassword(new URLSearchParams(hash.split('?')[1] || '').get('token') || '');
  }
  if (name.startsWith('legal-')) return renderLegal(name);

  if (!PUBLIC.has(name) && !['course', 'exam', 'certs', 'orders', 'admin', 'system-ops', 'entregas'].includes(name)) {
    return (window.location.hash = '#catalog');
  }
  if (!session() && ['course', 'exam', 'certs', 'orders', 'admin', 'system-ops', 'entregas'].includes(name)) {
    return (window.location.hash = '#login');
  }

  switch (name) {
    case 'login': return renderLogin();
    case 'catalog':
      if (!session()) API.track('visita', 'visita');
      return session() ? renderDashboard() : renderLanding();
    case 'todos': return renderAllCourses();
    case 'info':
      API.track('ficha', 'ficha-' + arg);
      return renderCourseInfo(arg);
    case 'store': return renderStore();
    case 'checkout': return renderCheckout();
    case 'orders': return renderOrders();
    case 'course': return renderCourse(arg, arg2);
    case 'exam': return renderExam(arg);
    case 'certs': return renderCerts();
    case 'admin': return renderAdmin();
    case 'system-ops': return renderSystemOps();
    case 'entregas': return renderStudentWork(arg, arg2);
    default: return session() ? renderDashboard() : renderLanding();
  }
}

function boot() {
  Telemetry.init();
  initMediaExtras();
  // Datos del proveedor visibles en toda la página (art. 50 Ley 1480 de 2011)
  const fp = document.getElementById('footer-provider');
  const R = APP_CONFIG.responsable || {};
  if (fp) fp.textContent = `${R.razonSocial} · NIT ${R.nit} · ${R.domicilio} · ${R.correo} · ${R.telefono}`;
  // Modo oscuro (ideal para turnos nocturnos)
  const applyTheme = (dark) => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const tb = document.getElementById('theme-toggle');
    const MOON_SVG = '<svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const SUN_SVG = '<svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  if (tb) tb.innerHTML = dark ? SUN_SVG : MOON_SVG;
  };
  try { applyTheme(localStorage.getItem('sst_theme_v1') === 'dark'); } catch { /* noop */ }
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme !== 'dark';
    applyTheme(next);
    try { localStorage.setItem('sst_theme_v1', next ? 'dark' : 'light'); } catch { /* noop */ }
  });
  if ('serviceWorker' in navigator) {
    // Cuando se publica una versión nueva, la página se recarga sola una vez para usarla
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js').then((r) => r.update?.()).catch(() => {});
  }
  setNav();
  document.getElementById('menu-btn')?.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    document.getElementById('menu-btn').setAttribute('aria-expanded', String(open));
    const lbl = document.getElementById('menu-btn-label');
    if (lbl) lbl.textContent = open ? 'Cerrar' : 'Menú';
  });
  window.addEventListener('hashchange', route);
  route();
}

boot();
