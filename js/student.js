// Vistas del alumno y vitrina pública: portada, ficha del curso, panel, reproductor del curso y evaluación.
// Regla: el servidor decide (lecturas, respuestas, intentos, aprobación). El navegador solo muestra.
import { API } from './api.js';
import { APP_CONFIG } from './config.js';
import { COURSES, LEGAL_CATEGORIES } from './catalog.js';
import { esc, fmtCOP, fmtDate, fmtHours, richText, readSeconds, wordCount, cleanTitle, root, toast } from './dom.js';
import { addToCart, toggleCourseInCart, toggleBundleInCart, getCart, saveCart } from './store.js';
import { trackMedia } from './media-extras.js';
import { procedureFor, bindProcedures } from './procedures.js';
import { renderPano, bindPano } from './pano.js';
import { lockoutGalleryFor } from './lockout-devices.js';
import { figuresFor } from './figures.js';
import { textQualityError } from './text-quality.js';
import { ensureCourse, prefetchCourse } from './course-content.js';
const NO_PANO = /convivencia|copasst|comite|alimentos|bpm/;
import { renderCourseScene, renderModuleVisual, renderModuleVideo, renderModuleActivity, renderProblemSolution, renderMatchGame, renderInspectorGame, renderMiniGame, renderCourseSimulator, renderMasterySummary, bindInteractiveVisuals, coursePhoto } from './interactive-visuals.js';
import { renderPermitsGuide } from './permits-guide.js';

export const byId = Object.fromEntries(COURSES.map((c) => [c.id, c]));
const RETIRED_PUBLIC = new Set(['loto-operarios', 'aislamiento-energias-avanzado']);
const PUBLIC_COURSES = COURSES.filter((c) => !RETIRED_PUBLIC.has(c.id));

// Rutas de cursos complementarios para sugerir el siguiente curso lógico
const RELATED_COURSES = {
  'loto-bloqueo': ['trabajo-caliente', 'riesgo-electrico-no-electricistas', 'mecanica-basica'],
  'trabajo-caliente': ['observador-fuego', 'seguridad-soldadura-corte', 'loto-bloqueo'],
  'observador-fuego': ['trabajo-caliente', 'brigada-emergencias', 'seguridad-soldadura-corte'],
  'seguridad-soldadura-corte': ['trabajo-caliente', 'observador-fuego', 'loto-bloqueo'],
  'primeros-auxilios-svb': ['brigada-emergencias', 'observador-fuego', 'sustancias-quimicas'],
  'brigada-emergencias': ['primeros-auxilios-svb', 'observador-fuego', 'trabajo-caliente'],
  'sustancias-quimicas': ['manejo-amoniaco', 'primeros-auxilios-svb', 'manipulacion-alimentos'],
  'manejo-amoniaco': ['sustancias-quimicas', 'primeros-auxilios-svb', 'brigada-emergencias'],
  'manipulacion-alimentos': ['sustancias-quimicas', 'primeros-auxilios-svb', 'brigada-emergencias'],
  'riesgo-electrico-no-electricistas': ['loto-bloqueo', 'herramientas-electricas', 'trabajo-caliente'],
  'herramientas-electricas': ['mecanica-basica', 'riesgo-electrico-no-electricistas', 'loto-bloqueo'],
  'mecanica-basica': ['loto-bloqueo', 'herramientas-electricas', 'aparejador-cargas'],
  'aparejador-cargas': ['almacenamiento-apilamiento-cargas', 'andamiero', 'mecanica-basica'],
  'almacenamiento-apilamiento-cargas': ['aparejador-cargas', 'andamiero', 'sustancias-quimicas'],
  andamiero: ['aparejador-cargas', 'almacenamiento-apilamiento-cargas', 'primeros-auxilios-svb'],
  copasst: ['comite-convivencia-laboral', 'brigada-emergencias', 'primeros-auxilios-svb'],
  'comite-convivencia-laboral': ['copasst', 'brigada-emergencias', 'primeros-auxilios-svb']
};
const relatedFor = (id) => (RELATED_COURSES[id] || ['loto-bloqueo', 'primeros-auxilios-svb', 'brigada-emergencias']).map((x) => byId[x]).filter(Boolean);
const session = () => API.getSession();
const isAdmin = () => session()?.role === 'admin';
const isDemo = () => !APP_CONFIG.APPS_SCRIPT_URL;
const MIN_SCORE = 80;

export function hasAccess(courseId) {
  const s = session();
  if (!s) return false;
  return isAdmin() || s.allowedCourses?.includes('*') || s.allowedCourses?.includes(courseId);
}

// Precios: vienen del servidor (única fuente). Se guardan en memoria durante la visita.
let pricesCache = null;
async function prices() {
  if (pricesCache) return pricesCache;
  const cat = await API.getCatalog();
  if (cat) pricesCache = Object.fromEntries(cat.courses.map((c) => [c.id, c.price]));
  return pricesCache || {};
}

const categoryShort = (c) => ({ regimen_especial: 'Requiere práctica reglamentada', gestion_sst: 'Comités del SG-SST' }[c.category] || 'Prevención SST');
const categoryClass = (c) => LEGAL_CATEGORIES[c.category]?.badgeClass || 'iui-badge-neutral';
// Sigla corta de cada curso para la franja de color de la tarjeta (única por curso).
const COURSE_MARKS = {
  'loto-operarios': 'LO',
  'loto-bloqueo': 'LOTO',
  'trabajo-caliente': 'TC',
  'observador-fuego': 'OF',
  'sustancias-quimicas': 'SQ',
  'riesgo-electrico-no-electricistas': 'RE',
  'herramientas-electricas': 'HE',
  'mecanica-basica': 'MB',
  'aislamiento-energias-avanzado': 'AE',
  'seguridad-soldadura-corte': 'SC',
  'aparejador-cargas': 'AC',
  'almacenamiento-apilamiento-cargas': 'AL',
  andamiero: 'AN',
  'manejo-amoniaco': 'NH₃',
  'manipulacion-alimentos': 'BPM',
  copasst: 'CP',
  'comite-convivencia-laboral': 'CCL',
  'primeros-auxilios-svb': 'SVB',
  'brigada-emergencias': 'BE'
};
const iconFor = (c) => COURSE_MARKS[c.id] || esc(c.title.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter((w) => w.length > 3).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'SST');

function progressBar(pct, label) {
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  return `<div class="sst-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" aria-label="${esc(label || 'Avance')}"><span style="width:${v}%"></span></div>`;
}

// =====================================================================
// PORTADA PÚBLICA
// =====================================================================
export async function renderLanding() {
  const legal = APP_CONFIG.legalScopeStatement;
  root().innerHTML = `
    <section class="sst-hero sst-hero-pro">
      <div class="sst-hero-text">
        <span class="sst-eyebrow">Formación Virtual SST · Normativa Colombiana Vigente</span>
        <h1 class="sst-hero-title">Capacitación SST práctica e interactiva para equipos de <span class="sst-hl">alto desempeño</span></h1>
        <p class="sst-hero-sub">Su equipo practica con simuladores y casos reales de planta, desde el celular y a su ritmo. Al aprobar recibe una constancia con QR que cualquier auditor verifica en segundos.</p>
        <div class="sst-hero-cta">
          <button class="iui-btn iui-btn-primary sst-btn-lg" id="go-courses">Explorar los ${PUBLIC_COURSES.length} cursos</button>
          <a class="iui-btn iui-btn-secondary sst-btn-lg" href="#demo"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg> Probar 1 módulo gratis</a>
          <a class="iui-btn sst-btn-empresas sst-btn-lg" href="#empresas">Planes para empresas</a>
        </div>
      </div>
      <div class="sst-hero-visual">
        <img fetchpriority="high" decoding="async" src="./img/scenes/hero-sst.webp" alt="Especialista SST y operaria revisando capacitación desde la planta" class="sst-hero-cutout sst-hero-photo" />
        <div class="sst-hero-badge"><strong>Constancia con QR</strong><span>Verificable en segundos por cualquier auditor</span></div>
      </div>
    </section>

    <section class="sst-trust" aria-label="Cómo funciona">
      <div><strong>1. Elija su curso</strong><span>${PUBLIC_COURSES.length} cursos y paquetes · 12 meses de acceso</span></div>
      <div><strong>2. Practique en línea</strong><span>Escenas reales, simuladores y casos de planta</span></div>
      <div><strong>3. Presente el examen</strong><span>Aprueba con ${MIN_SCORE} % desde celular o PC</span></div>
      <div><strong>4. Constancia con QR</strong><span>PDF inmediato verificable por empresas</span></div>
    </section>

    <section class="sst-section" id="cursos">
      <div class="sst-section-head">
        <div>
          <span class="sst-kicker">Cursos más pedidos</span>
          <h2 class="sst-section-title" style="margin:0.35rem 0 0;">Explora nuestros cursos SST</h2>
          <span class="iui-small iui-muted">Los que más piden plantas y contratistas en Colombia.</span>
        </div>
      </div>
      <div class="sst-vitrina" id="course-grid">${VITRINA.map((id, i) => byId[id] ? vitrinaCard(byId[id], i === 0) : '').join('')}</div>
      <a class="sst-see-all" href="#todos">
        <span><strong>Ver todos los cursos (${PUBLIC_COURSES.length})</strong><small>Busque por tema, horas o precio</small></span>
        <b aria-hidden="true">→</b>
      </a>
    </section>

    <section class="sst-section" id="paquetes">
      <div class="sst-section-head">
        <div>
          <span class="sst-kicker">Rutas de formación por cargo</span>
          <h2 class="sst-section-title" style="margin:0.35rem 0 0;">¿Qué hace su equipo?</h2>
          <span class="iui-small iui-muted">Elija el cargo y vea la ruta de cursos que necesita, con el precio del paquete.</span>
        </div>
      </div>
      <div id="bundle-grid"><div class="iui-card iui-small iui-muted">Cargando rutas…</div></div>
    </section>

    <section class="sst-section sst-authority">
      <div class="sst-auth-grid">
        <div class="sst-auth-trainer">
          <div class="sst-auth-head">
            <span class="sst-brand-logo-wrap" style="width:52px;height:52px;border-radius:12px;">
              <img loading="lazy" decoding="async" src="./img/logo-cr.png" alt="Logo Carlos Ríos" style="width:46px;height:46px;object-fit:contain;" />
            </span>
            <div>
              <span class="sst-eyebrow">Especialista en SST</span>
              <h2 class="sst-section-title" style="margin:0.25rem 0 0;">${esc(APP_CONFIG.about?.trainerName || 'Carlos Andrés Ríos Castillo')}</h2>
            </div>
          </div>
          <p class="iui-small" style="margin:0.65rem 0 0.5rem; font-weight:600; color:var(--iui-text);">${esc(APP_CONFIG.about?.trainerRole || 'Especialista en Seguridad y Salud en el Trabajo')} · ${esc(APP_CONFIG.about?.trainerLicense || 'Licencia SST · Resolución No. 36688-2026')}</p>
          <p class="iui-small iui-muted" style="margin:0 0 0.85rem; line-height:1.6;">Formación teórica virtual de educación informal (Art. 2.6.6.8 Decreto 1075/2015) diseñada para plantas, contratistas y empresas en Colombia. Cada constancia sale firmada por un Especialista en SST, con intensidad horaria, temario detallado y código QR verificable en línea.</p>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
            <a class="iui-btn iui-btn-primary iui-btn-sm" href="#nosotros">Conoce más sobre el formador</a>
            <a class="iui-btn iui-btn-secondary iui-btn-sm" href="#verify">Verificar una constancia</a>
          </div>
        </div>
        <div class="sst-auth-lead">
          <h3 class="iui-h3" style="margin:0 0 0.35rem;">¿Capacita a su empresa o necesita propuesta formal?</h3>
          <p class="iui-xs iui-muted" style="margin:0 0 0.75rem;">Déjenos sus datos o <a href="#empresas" style="font-weight:700;">genere su cotización PDF inmediata aquí →</a> (10 % desde 10 cupos · 20 % desde 30 cupos).</p>
          <form id="b2b-lead-form" class="sst-lead-form">
            <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0;" />
            <div class="sst-lead-row">
              <input class="iui-input" name="fullName" required placeholder="Tu nombre *" aria-label="Nombre" />
              <input class="iui-input" name="company" placeholder="Empresa" aria-label="Empresa" />
            </div>
            <div class="sst-lead-row">
              <input class="iui-input" name="email" type="email" placeholder="Correo electrónico" aria-label="Correo" />
              <input class="iui-input" name="phone" type="tel" required placeholder="WhatsApp / Teléfono *" aria-label="WhatsApp" />
            </div>
            <div class="sst-lead-row">
              <select class="iui-select" name="teamSize" aria-label="Tamaño del equipo">
                <option value="2-9 personas">Equipo de 2 a 9 personas</option>
                <option value="10-29 personas" selected>10 a 29 personas (10 % desc.)</option>
                <option value="30+ personas">30 o más personas (20 % desc.)</option>
              </select>
              <button type="submit" class="iui-btn iui-btn-primary" id="btn-lead-send">Solicitar propuesta</button>
            </div>
            <label class="iui-checkbox-row" style="margin-top:0.5rem;"><input type="checkbox" name="dataConsent" required />
              <span class="iui-xs">Autorizo a ${esc(APP_CONFIG.responsable.razonSocial)} a tratar estos datos para enviarme la propuesta y contactarme por correo o WhatsApp, según la <a href="#legal-privacy" target="_blank" rel="noopener">Política de Privacidad</a> (Ley 1581 de 2012).</span></label>
            <div id="lead-status" class="iui-xs" aria-live="polite"></div>
          </form>
        </div>
      </div>
    </section>

    <section class="sst-section">
      <h2 class="sst-section-title">Preguntas frecuentes</h2>
      <div class="sst-faq">
        <details><summary>¿La constancia me habilita para hacer trabajos de alto riesgo?</summary><p>No. Es una constancia de formación teórica. Para ejecutar tareas de alto riesgo se requiere además el entrenamiento práctico en sitio, la aptitud médica, la autorización del empleador y el permiso de trabajo. En trabajo en alturas, la Res. 4272 de 2021 exige formación presencial en un centro avalado.</p></details>
        <details><summary>¿Cómo verifica una empresa que la constancia es real?</summary><p>Escaneando el código QR o escribiendo el código en la página <a href="#verify">Verificar constancia</a>. Verá el nombre, el curso, la fecha y los últimos dígitos del documento.</p></details>
        <details><summary>¿Cuánto tiempo tengo para hacer el curso?</summary><p>Cada curso queda habilitado 12 meses desde la compra. Puede pausar y continuar en cualquier equipo: el avance se guarda en el servidor.</p></details>
        <details><summary>¿Qué pasa si no apruebo la evaluación?</summary><p>Tiene un número limitado de intentos. Después de cada intento puede repasar los módulos. Si se agotan, el administrador puede habilitar intentos nuevos.</p></details>
        <details><summary>¿Cómo pago?</summary><p>En el checkout seguro de Wompi, con los medios que el comercio tenga habilitados. Esta plataforma no recibe ni guarda datos de tarjetas.</p></details>
        <details><summary>¿Puedo retractarme de la compra?</summary><p>Sí, dentro de los plazos de la Ley 1480 de 2011. Revise la <a href="#legal-refunds">política de devoluciones</a>.</p></details>
      </div>
    </section>

    <p class="sst-scope">${esc(legal)}</p>
    <div id="catalog-cart-bar"></div>
    ${waLink()}`;

  document.getElementById('go-courses').addEventListener('click', () => document.getElementById('cursos').scrollIntoView({ behavior: 'smooth' }));
  document.getElementById('b2b-lead-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const btn = document.getElementById('btn-lead-send');
    const stEl = document.getElementById('lead-status');
    btn.disabled = true;
    btn.textContent = 'Enviando…';
    try {
      await API.submitLead({
        fullName: fd.get('fullName'),
        company: fd.get('company'),
        email: fd.get('email'),
        phone: fd.get('phone'),
        teamSize: fd.get('teamSize'),
        website: fd.get('website'),
        dataConsent: fd.get('dataConsent') === 'on',
        interest: 'Portafolio y cotización empresarial SST'
      });
      form.reset();
      stEl.innerHTML = `<span class="sst-ok">✓ Recibido. Te contactaremos muy pronto con la propuesta para tu empresa.</span>`;
      toast('Solicitud enviada correctamente.', 'success');
    } catch (err) {
      const wa = String(APP_CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
      if (wa.length >= 10) {
        const msg = `Hola Carlos, solicito propuesta SST para ${fd.get('company') || 'mi empresa'}. Nombre: ${fd.get('fullName')}. Equipo: ${fd.get('teamSize')}. Correo: ${fd.get('email') || 'N/A'}. Tel: ${fd.get('phone')}.`;
        const waUrl = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
        stEl.innerHTML = `<span class="sst-ok">✓ Envía tu solicitud directo por WhatsApp: <a href="${waUrl}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;">Abrir WhatsApp con tus datos →</a></span>`;
      } else {
        stEl.innerHTML = `<span style="color:var(--iui-danger-600);">${esc(err.message)}</span>`;
      }
    } finally {
      btn.disabled = false;
      btn.textContent = 'Solicitar propuesta';
    }
  });

  // Precios y paquetes desde el servidor
  const catData = await API.getCatalog();
  const p = catData ? Object.fromEntries(catData.courses.map((c) => [c.id, c.price])) : await prices();
  if (!document.getElementById('course-grid')) return;
  document.querySelectorAll('#course-grid [data-price]').forEach((el) => {
    const v = p[el.dataset.price] || (el.dataset.price === 'loto-operarios' ? 60000 : 150000);
    el.textContent = v ? fmtCOP(v) : '';
  });

  let activeBundle = '';
  const renderBundles = () => {
    const host = document.getElementById('bundle-grid');
    if (!host) return;
    const bundles = catData?.bundles || [];
    if (!bundles.length) {
      host.innerHTML = `<div class="iui-card iui-small iui-muted">Rutas disponibles próximamente.</div>`;
      return;
    }
    if (!bundles.some((b) => b.id === activeBundle)) activeBundle = bundles[0].id;
    const b = bundles.find((x) => x.id === activeBundle);
    const cart = getCart();
    const selected = cart.bundleId === b.id;
    const subtotal = b.courses.reduce((sum, id) => sum + (p[id] || 150000), 0);
    const finalPrice = Math.round(subtotal * (1 - b.percent / 100));
    const hours = b.courses.reduce((sum, id) => sum + (byId[id]?.hours || 0), 0);
    host.innerHTML = `
      <div class="sst-ruta-roles" role="tablist" aria-label="Cargos">
        ${bundles.map((x) => `<button type="button" role="tab" class="sst-ruta-role${x.id === b.id ? ' active' : ''}" aria-selected="${x.id === b.id}" data-role="${esc(x.id)}">${esc(x.name.replace(/^Paquete\s+/i, ''))}</button>`).join('')}
      </div>
      <div class="sst-ruta" data-bundle-card="${esc(b.id)}">
        <ol class="sst-ruta-steps">
          ${b.courses.map((id, i) => {
            const c = byId[id];
            return `<li><span class="sst-ruta-n">${i + 1}</span><img src="${esc(coursePhoto(id))}" alt="" loading="lazy" />
              <div><a href="#info/${esc(id)}">${esc(c?.title || id)}</a><small>${c ? fmtHours(c.hours, true) : ''} · ${fmtCOP(p[id] || 0)}</small></div></li>`;
          }).join('')}
        </ol>
        <aside class="sst-ruta-sum">
          <span class="sst-kicker">Ruta recomendada</span>
          <h3>${esc(b.name.replace(/^Paquete\s+/i, ''))}</h3>
          <span class="sst-ruta-label">Precio de ruta</span>
          <strong class="sst-ruta-price">${fmtCOP(finalPrice)}</strong>
          <span class="sst-ruta-save">Ahorra ${fmtCOP(subtotal - finalPrice)} frente a comprarlos por separado (${fmtCOP(subtotal)})</span>
          <ul>
            <li>${b.courses.length} cursos · ${fmtHours(hours, true)}</li>
            <li>Constancia con QR por cada curso</li>
            <li>Acceso por 12 meses</li>
          </ul>
          <button type="button" class="iui-btn ${selected ? 'sst-btn-in-cart' : 'iui-btn-primary'} sst-btn-lg" data-bundle="${esc(b.id)}">${selected ? '✓ Ruta en el carrito' : 'Agregar la ruta completa'}</button>
          <a class="iui-xs" href="#empresas">¿Varios trabajadores? Cotice cupos para empresa →</a>
        </aside>
      </div>`;
    host.querySelectorAll('[data-role]').forEach((btn) => btn.addEventListener('click', () => { activeBundle = btn.dataset.role; renderBundles(); }));
    host.querySelectorAll('[data-bundle]').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (isDemo()) return toast('La tienda no está disponible en el modo demostración.', 'warning');
        const added = toggleBundleInCart(btn.dataset.bundle);
        syncCatalogCartUI(p, catData?.bundles || []);
        renderBundles();
        toast(added ? 'Ruta agregada al carrito.' : 'Ruta quitada del carrito.', added ? 'success' : 'info');
      })
    );
  };

  renderBundles();
  bindCartButtons(document.getElementById('course-grid'), () => {
    syncCatalogCartUI(p, catData?.bundles || []);
    renderBundles();
  });
  syncCatalogCartUI(p, catData?.bundles || []);
}

// Vitrina de la portada: el más pedido en grande y cuatro alrededor
const VITRINA = ['loto-bloqueo', 'trabajo-caliente', 'primeros-auxilios-svb', 'sustancias-quimicas', 'brigada-emergencias'];
function vitrinaCard(c, big) {
  const cart = getCart();
  const inCart = !cart.bundleId && cart.items.includes(c.id);
  const owned = hasAccess(c.id) && !isAdmin();
  return `
    <article class="sst-vit-card${big ? ' big' : ''}${inCart ? ' is-in-cart' : ''}" data-course-card="${esc(c.id)}">
      <img src="${esc(coursePhoto(c.id))}" alt="" loading="${big ? 'eager' : 'lazy'}" />
      ${big ? '<span class="sst-vit-flag">Más pedido</span>' : ''}
      <span class="sst-cart-selected-pill" ${inCart ? '' : 'hidden'}>✓ En el carrito</span>
      <div class="sst-vit-in">
        <span class="sst-vit-tag">${fmtHours(c.hours, true)} · ${c.modules.length} módulos</span>
        <h3><a href="#info/${esc(c.id)}">${esc(c.title)}</a></h3>
        ${big ? `<p>${esc(COURSE_SHORT_DESC[c.id] || c.summary)}</p>` : ''}
        <div class="sst-vit-foot">
          <strong class="sst-price" data-price="${esc(c.id)}"></strong>
          ${owned
            ? `<a class="iui-btn iui-btn-primary iui-btn-sm" href="#course/${esc(c.id)}">Ir al curso</a>`
            : `<span class="sst-vit-actions">${big ? `<a class="iui-btn iui-btn-ghost iui-btn-sm sst-vit-more" href="#info/${esc(c.id)}">Ver curso</a>` : ''}<button type="button" class="iui-btn ${inCart ? 'sst-btn-in-cart' : 'iui-btn-primary'} iui-btn-sm" data-add="${esc(c.id)}">${inCart ? '✓ En el carrito' : 'Agregar'}</button></span>`}
        </div>
      </div>
    </article>`;
}

// Catálogo completo con filtros (#todos)
const AREAS = [
  ['criticas', 'Alto riesgo y bloqueo', ['loto-bloqueo', 'trabajo-caliente', 'observador-fuego', 'loto-operarios', 'aislamiento-energias-avanzado', 'seguridad-soldadura-corte']],
  ['emergencias', 'Emergencias y comités', ['primeros-auxilios-svb', 'brigada-emergencias', 'copasst', 'comite-convivencia-laboral']],
  ['izaje', 'Izaje, alturas y eléctrico', ['andamiero', 'aparejador-cargas', 'riesgo-electrico-no-electricistas', 'herramientas-electricas', 'mecanica-basica']],
  ['quimicos', 'Químicos y alimentos', ['sustancias-quimicas', 'manejo-amoniaco', 'manipulacion-alimentos', 'almacenamiento-apilamiento-cargas']]
];
function shortRegulation(c) {
  const all = String(c.regulation || '').split(/;|referencias?:/i)[0].split(',').map((x) => x.trim()).filter(Boolean);
  const generic = /Decreto 1072|Res\. 0312/i;
  const specific = all.filter((x) => !generic.test(x));
  return (specific.length ? specific : all).slice(0, 2).join(' · ');
}
export async function renderAllCourses() {
  const hoursSet = [...new Set(PUBLIC_COURSES.map((c) => c.hours))].sort((x, y) => x - y);
  root().innerHTML = `
    <section class="sst-section sst-all" style="padding-top:1.5rem !important;">
      <a class="iui-xs" href="#catalog">← Volver al inicio</a>
      <h1 class="sst-section-title" style="margin:0.5rem 0 0.25rem;">Todos los cursos</h1>
      <p class="iui-small iui-muted" style="margin:0 0 1.25rem;">Filtre por área, duración o precio y compare norma, horas y valor.</p>
      <div class="sst-all-grid">
        <details class="sst-all-filters" id="f-box" open><summary>Filtros</summary>
          <label class="sst-all-search"><span class="iui-xs">Buscar</span><input class="iui-input" id="f-q" type="search" placeholder="LOTO, primeros auxilios, RETIE…" /></label>
          <fieldset><legend>Área</legend>
            ${AREAS.map(([k, n, ids]) => `<label class="sst-all-opt"><input type="checkbox" name="area" value="${k}" /> ${esc(n)} <em>${ids.filter((id) => PUBLIC_COURSES.some((c) => c.id === id)).length}</em></label>`).join('')}
          </fieldset>
          <fieldset><legend>Duración</legend>
            ${hoursSet.map((h) => `<label class="sst-all-opt"><input type="checkbox" name="hours" value="${h}" /> ${fmtHours(h, true)}</label>`).join('')}
          </fieldset>
          <fieldset><legend>Precio máximo</legend>
            <input type="range" id="f-max" min="40000" max="120000" step="10000" value="120000" aria-label="Precio máximo" />
            <span class="iui-xs" id="f-max-label"></span>
          </fieldset>
          <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" id="f-clear">Limpiar filtros</button>
        </details>
        <div>
          <div class="sst-all-head"><span id="f-count" class="iui-small"></span>
            <label class="iui-xs">Ordenar
              <select class="iui-select" id="f-sort"><option value="pop">Más pedidos</option><option value="price-asc">Menor precio</option><option value="price-desc">Mayor precio</option><option value="hours">Más horas</option></select>
            </label>
          </div>
          <div class="sst-all-list" id="course-grid">
            ${PUBLIC_COURSES.map((c) => `
              <article class="sst-all-row" data-course-card="${esc(c.id)}">
                <img src="${esc(coursePhoto(c.id))}" alt="" loading="lazy" />
                <div class="sst-all-t"><a href="#info/${esc(c.id)}">${esc(c.title)}</a><small>${esc(shortRegulation(c))}</small></div>
                <span class="sst-all-chip">${fmtHours(c.hours, true)}</span>
                <span class="sst-all-chip">${c.modules.length} módulos</span>
                <span class="sst-all-chip qr">QR</span>
                <strong class="sst-price" data-price="${esc(c.id)}"></strong>
                <span class="sst-cart-selected-pill" hidden>✓</span>
                ${hasAccess(c.id) && !isAdmin()
                  ? `<a class="iui-btn iui-btn-primary iui-btn-sm" href="#course/${esc(c.id)}">Ir al curso</a>`
                  : `<button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-add="${esc(c.id)}">Agregar</button>`}
              </article>`).join('')}
          </div>
          <p class="sst-empty-filter" id="no-results" hidden>No hay cursos con esos filtros.</p>
        </div>
      </div>
    </section>
    <div id="catalog-cart-bar"></div>`;
  const catData = await API.getCatalog();
  const p = catData ? Object.fromEntries(catData.courses.map((c) => [c.id, c.price])) : await prices();
  if (!document.getElementById('course-grid')) return;
  document.querySelectorAll('#course-grid [data-price]').forEach((el) => { el.textContent = p[el.dataset.price] ? fmtCOP(p[el.dataset.price]) : ''; });
  if (window.matchMedia('(max-width: 960px)').matches) document.getElementById('f-box').open = false;
  const order = PUBLIC_COURSES.map((c) => c.id);
  const list = document.getElementById('course-grid');
  const apply = () => {
    const q = document.getElementById('f-q').value.trim().toLowerCase();
    const areas = [...document.querySelectorAll('[name=area]:checked')].map((i) => i.value);
    const hrs = [...document.querySelectorAll('[name=hours]:checked')].map((i) => Number(i.value));
    const max = Number(document.getElementById('f-max').value);
    document.getElementById('f-max-label').textContent = 'Hasta ' + fmtCOP(max);
    const inArea = (id) => !areas.length || AREAS.some(([k, , ids]) => areas.includes(k) && ids.includes(id));
    const rows = [...list.children];
    const sort = document.getElementById('f-sort').value;
    rows.sort((x, y) => {
      const a = x.dataset.courseCard, b = y.dataset.courseCard;
      if (sort === 'price-asc') return (p[a] || 0) - (p[b] || 0);
      if (sort === 'price-desc') return (p[b] || 0) - (p[a] || 0);
      if (sort === 'hours') return (byId[b]?.hours || 0) - (byId[a]?.hours || 0);
      return order.indexOf(a) - order.indexOf(b);
    }).forEach((r) => list.appendChild(r));
    let shown = 0;
    rows.forEach((el) => {
      const c = byId[el.dataset.courseCard];
      const hay = (c.title + ' ' + c.summary + ' ' + c.regulation).toLowerCase();
      const ok = inArea(c.id) && (!hrs.length || hrs.includes(c.hours)) && (p[c.id] || 0) <= max && (!q || hay.includes(q));
      el.hidden = !ok;
      if (ok) shown++;
    });
    document.getElementById('f-count').textContent = `${shown} curso${shown === 1 ? '' : 's'} encontrado${shown === 1 ? '' : 's'}`;
    document.getElementById('no-results').hidden = shown > 0;
  };
  document.querySelectorAll('.sst-all-filters input, #f-sort').forEach((el) => el.addEventListener('input', apply));
  document.getElementById('f-clear').addEventListener('click', () => {
    document.querySelectorAll('.sst-all-filters input[type=checkbox]').forEach((i) => (i.checked = false));
    document.getElementById('f-q').value = '';
    document.getElementById('f-max').value = 120000;
    apply();
  });
  apply();
  bindCartButtons(list, () => syncCatalogCartUI(p, catData?.bundles || []));
  syncCatalogCartUI(p, catData?.bundles || []);
}

// Botón de cotización para empresas: solo aparece si config.js tiene un número de WhatsApp real.
function waLink() {
  const n = String(APP_CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
  if (n.length < 10) return '';
  const msg = 'Hola, quiero cotizar cursos virtuales de SST para los trabajadores de mi empresa.';
  const waSvg = '<svg class="sst-wa-ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42zM12.07 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.9a9.85 9.85 0 0 1 2.9 7c0 5.47-4.45 9.88-9.91 9.88zm5.43-7.42c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>';
  return `<a class="sst-wa-float" href="https://wa.me/${n}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" aria-label="Cotizar para empresas por WhatsApp">${waSvg}<span>Cotizar para empresas</span></a>`;
}

// Cursos de tareas de alto riesgo que incluyen el paso de permiso de trabajo y ATS
const PERMIT_COURSES = new Set([
  'loto-bloqueo', 'trabajo-caliente', 'observador-fuego', 'sustancias-quimicas', 'riesgo-electrico-no-electricistas',
  'herramientas-electricas', 'mecanica-basica', 'aislamiento-energias-avanzado', 'seguridad-soldadura-corte',
  'aparejador-cargas', 'andamiero', 'manejo-amoniaco'
]);

const COURSE_SHORT_DESC = {
  'loto-operarios': 'Para operarios: por qué apagado no es seguro, qué significa el candado y qué hacer en un atasco.',
  'loto-bloqueo': 'Aprende a aislar, bloquear, etiquetar y verificar energía cero paso a paso.',
  'trabajo-caliente': 'Evalúa el área, mide atmósferas inflamables y controla chispas con permiso seguro.',
  'observador-fuego': 'Domina el rol del vigía, el uso de extintores y la guardia posterior de 60 minutos.',
  'sustancias-quimicas': 'Interpreta etiquetas SGA, fichas FDS, matriz de compatibilidad y atención a derrames.',
  'riesgo-electrico-no-electricistas': 'Identifica peligros eléctricos, respeta distancias seguras y actúa ante emergencias.',
  'herramientas-electricas': 'Inspecciona guardas, cables y EPP antes de operar pulidoras, taladros y sierras.',
  'mecanica-basica': 'Previene atrapamientos en partes móviles usando guardas, bloqueo y herramientas seguras.',
  'aislamiento-energias-avanzado': 'Aplica doble bloqueo y purga, bridas ciegas y cajas grupales en sistemas complejos.',
  'seguridad-soldadura-corte': 'Controla cilindros de gas, humos metálicos, radiación del arco y retroceso de llama.',
  'aparejador-cargas': 'Calcula ángulos de eslingas, controla el centro de gravedad y dirige izajes seguros.',
  'almacenamiento-apilamiento-cargas': 'Organiza estanterías, respeta capacidades máximas y mantén pasillos despejados.',
  andamiero: 'Verifica bases, barandas, plataformas completas y tarjeta verde antes de subir.',
  'manejo-amoniaco': 'Detecta fugas de NH₃, evacua según el viento y aplica descontaminación de emergencia.',
  'manipulacion-alimentos': 'Controla higiene, temperaturas seguras y prevención de contaminación cruzada (BPM).',
  copasst: 'Lidera inspecciones planeadas, investigación de accidentes y vigilancia del SG-SST.',
  'comite-convivencia-laboral': 'Gestiona quejas con confidencialidad, escucha imparcial y acuerdos de convivencia.',
  'primeros-auxilios-svb': 'Evalúa la escena, aplica RCP 30:2, usa el DEA (Ley 1831), controla hemorragias y atiende OVACE.',
  'brigada-emergencias': 'Organiza la brigada del SG-SST, dirige evacuaciones seguras, controla conatos y ejecuta simulacros.'
};

function courseCard(c, opts) {
  const shortDesc = COURSE_SHORT_DESC[c.id] || c.summary;
  const cart = getCart();
  const inCart = !cart.bundleId && cart.items.includes(c.id);
  return `
    <article class="sst-course${inCart ? ' is-in-cart' : ''}" data-course-card="${esc(c.id)}">
      <div class="sst-course-thumb">
        <img src="${esc(coursePhoto(c.id))}" alt="${esc(c.title)}" loading="lazy" />
        <span class="sst-cart-selected-pill" ${inCart ? '' : 'hidden'}>✓ En el carrito</span>
        <div class="sst-course-thumb-meta">
          <span class="sst-course-icon">${iconFor(c)}</span>
          <span class="sst-course-hours">${fmtHours(c.hours, true)} · ${c.modules.length} módulos</span>
        </div>
      </div>
      <div class="sst-course-body">
        <span class="iui-badge ${categoryClass(c)}">${esc(categoryShort(c))}</span>
        <h3 class="sst-course-title">${esc(c.title)}</h3>
        <p class="sst-course-summary">${esc(shortDesc)}</p>
        <div class="sst-course-foot">
          <strong class="sst-price" data-price="${esc(c.id)}"></strong>
          <div class="sst-course-actions">
            <a class="iui-btn iui-btn-secondary iui-btn-sm" href="#info/${esc(c.id)}">Ver temario</a>
            ${hasAccess(c.id) && !isAdmin()
              ? `<a class="iui-btn iui-btn-primary iui-btn-sm" href="#course/${esc(c.id)}">Ir al curso</a>`
              : `<button type="button" class="iui-btn ${inCart ? 'sst-btn-in-cart' : 'iui-btn-primary'} iui-btn-sm" data-add="${esc(c.id)}">${inCart ? '✓ En el carrito' : 'Agregar'}</button>`}
          </div>
        </div>
      </div>
    </article>`;
}

function syncCatalogCartUI(priceMap = {}, bundles = []) {
  const cart = getCart();
  document.querySelectorAll('[data-course-card]').forEach((card) => {
    const id = card.dataset.courseCard;
    const selected = !cart.bundleId && cart.items.includes(id);
    card.classList.toggle('is-in-cart', selected);
    const pill = card.querySelector('.sst-cart-selected-pill');
    if (pill) pill.hidden = !selected;
    const btn = card.querySelector('[data-add]');
    if (btn) {
      btn.classList.toggle('sst-btn-in-cart', selected);
      btn.classList.toggle('iui-btn-primary', !selected);
      btn.textContent = selected ? '✓ En el carrito' : 'Agregar';
    }
  });

  const bar = document.getElementById('catalog-cart-bar');
  const bundle = cart.bundleId ? bundles.find((b) => b.id === cart.bundleId) : null;
  const count = bundle ? bundle.courses.length : cart.items.length;
  document.body.classList.toggle('has-cart-bar', count > 0 && !!bar);
  if (!bar) return;
  if (!count) {
    bar.innerHTML = '';
    return;
  }
  const subtotal = (bundle ? bundle.courses : cart.items).reduce((s, id) => s + (priceMap[id] || 150000), 0);
  const total = bundle ? Math.round(subtotal * (1 - bundle.percent / 100)) : subtotal;
  bar.innerHTML = `
    <aside class="sst-cartbar" aria-label="Resumen del carrito">
      <div class="sst-cartbar-info">
        <strong>${bundle ? `🛒 ${esc(bundle.name)}` : `🛒 ${count} curso${count > 1 ? 's' : ''}`}</strong>
        <span>${bundle ? `<s>${fmtCOP(subtotal)}</s> ` : ''}${fmtCOP(total)} <small>COP</small></span>
      </div>
      <div class="sst-cartbar-actions">
        <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" id="cat-clear-cart" aria-label="Vaciar el carrito">Vaciar</button>
        <a class="iui-btn iui-btn-primary" href="#store">Pagar →</a>
      </div>
    </aside>`;
  document.getElementById('cat-clear-cart')?.addEventListener('click', () => {
    saveCart({ items: [], bundleId: '' });
    syncCatalogCartUI(priceMap, bundles);
    document.querySelectorAll('[data-bundle-card]').forEach((el) => el.classList.remove('is-in-cart'));
    document.querySelectorAll('[data-bundle]').forEach((b) => {
      b.classList.remove('sst-btn-in-cart');
      b.classList.add('iui-btn-primary');
      b.textContent = 'Agregar paquete';
    });
    toast('Carrito vaciado.', 'info');
  });
}

function bindCartButtons(scope, onChange) {
  scope.querySelectorAll('[data-add]').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (isDemo()) return toast('La tienda no está disponible en el modo demostración.', 'warning');
      const added = toggleCourseInCart(btn.dataset.add);
      btn.classList.toggle('sst-btn-in-cart', added);
      btn.classList.toggle('iui-btn-primary', !added);
      btn.textContent = added ? '✓ En el carrito' : 'Agregar al carrito';
      toast(added ? 'Curso agregado al carrito.' : 'Curso quitado del carrito.', added ? 'success' : 'info');
      if (onChange) onChange(added);
    })
  );
}

// =====================================================================
// DEMO JUGABLE GRATIS SIN REGISTRO (#demo)
// =====================================================================
export function renderPlayableDemo() {
  const c = byId['trabajo-caliente'] || COURSES[0];
  if (!c) return (window.location.hash = '#catalog');
  root().innerHTML = `
    <article class="sst-info" style="max-width:860px; margin:0 auto;">
      <a href="#catalog" class="iui-small">← Volver al catálogo</a>
      <div style="margin:0.85rem 0 1rem;">
        <span class="sst-eyebrow">Prueba gratuita sin registro · Muestra real</span>
        <h1 class="iui-h1" style="margin:0.45rem 0 0.25rem;">Así se aprende en ${esc(c.title)}</h1>
        <p class="iui-muted" style="margin:0;">Prueba el ejemplo interactivo, el Recap, el simulador de gases y el mini-juego tal como lo viven tus trabajadores desde el celular.</p>
      </div>
      ${renderProblemSolution(c)}
      ${renderModuleVideo(c, 0)}
      ${renderCourseSimulator(c.id)}
      ${renderMatchGame(c, 0)}
      ${renderInspectorGame(c, 0)}
      ${renderMiniGame(c)}
      <section class="iui-card" style="margin-top:1.25rem; text-align:center; padding:1.5rem;">
        <h2 class="iui-h2" style="margin-top:0;">¿Te gustó esta experiencia de aprendizaje?</h2>
        <p class="iui-muted" style="max-width:56ch; margin:0 auto 1.1rem;">Obtén acceso completo por 12 meses a todos los módulos, escenarios, permiso de trabajo y constancia verificable con código QR.</p>
        <div style="display:flex; gap:0.65rem; justify-content:center; flex-wrap:wrap;">
          <a class="iui-btn iui-btn-primary sst-btn-lg" href="#info/${esc(c.id)}">Inscribirme a este curso</a>
          <a class="iui-btn iui-btn-secondary sst-btn-lg" href="#empresas">Cotizar para mi empresa</a>
        </div>
      </section>
    </article>`;
  bindInteractiveVisuals(root());
}

// =====================================================================
// FICHA DEL CURSO (pública)
// =====================================================================
export async function renderCourseInfo(courseId) {
  const c = byId[courseId];
  if (!c) return (window.location.hash = '#catalog');
  const cat = LEGAL_CATEGORIES[c.category];
  root().innerHTML = `
    <article class="sst-info">
      <a href="#catalog" class="iui-small">← Todos los cursos</a>
      <div class="sst-info-head">
        <div>
          <span class="iui-badge ${categoryClass(c)}">${esc(categoryShort(c))}</span>
          <h1 class="iui-h1" style="margin-top:0.5rem;">${esc(c.title)}</h1>
          <p class="sst-hero-sub" style="margin:0 0 1.15rem;">${esc(COURSE_SHORT_DESC[c.id] || c.summary)}</p>

          <div class="sst-info-metrics">
            <div class="sst-metric-chip">
              <span class="sst-metric-label">Duración</span>
              <strong>${fmtHours(c.hours)}</strong>
            </div>
            <div class="sst-metric-chip">
              <span class="sst-metric-label">Contenido</span>
              <strong>${c.modules.length} módulos · ${(c.scenarios || []).length} casos</strong>
            </div>
            <div class="sst-metric-chip">
              <span class="sst-metric-label">Evaluación</span>
              <strong>${c.exam.length} preguntas (80 %)</strong>
            </div>
            <div class="sst-metric-chip">
              <span class="sst-metric-label">Incluye</span>
              <strong>${PERMIT_COURSES.has(c.id) ? 'Permiso + ATS + QR' : 'Constancia PDF + QR'}</strong>
            </div>
          </div>

          <p class="iui-small iui-muted" style="margin:0.85rem 0 0; line-height:1.6;">${esc(c.summary)}</p>
        </div>
        <aside class="sst-buy">
          <div class="sst-buy-price" data-price="${esc(c.id)}">&nbsp;</div>
          <p class="iui-xs iui-muted">Precio en COP · Pago seguro con PSE, Nequi o Tarjeta.</p>
          <ul class="iui-xs" style="margin:0.4rem 0 0.9rem; padding-left:1.1rem; color:var(--iui-text-secondary); line-height:1.6;">
            <li>Constancia PDF firmada con código QR verificable</li>
            <li>Acceso inmediato 24/7 durante 12 meses</li>
            ${PERMIT_COURSES.has(c.id) ? '<li>Guía y simulador de Permiso de Trabajo y ATS</li>' : ''}
            ${(c.workshops || []).length ? `<li>${c.workshops.length} talleres prácticos aplicados a planta</li>` : ''}
            <li>Escenas reales, práctica por módulo y guía de bolsillo</li>
          </ul>
          ${hasAccess(c.id) && !isAdmin()
            ? `<a class="iui-btn iui-btn-primary sst-btn-block" href="#course/${esc(c.id)}">Ir al curso</a>`
            : `<button type="button" class="iui-btn iui-btn-primary sst-btn-block" data-buy-now="${esc(c.id)}">Comprar ahora (Nequi / PSE)</button>
               <button type="button" class="iui-btn ${(!getCart().bundleId && getCart().items.includes(c.id)) ? 'sst-btn-in-cart' : 'iui-btn-secondary'} sst-btn-block" data-add="${esc(c.id)}">${(!getCart().bundleId && getCart().items.includes(c.id)) ? '✓ En el carrito' : 'Agregar al carrito'}</button>
               ${String(APP_CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '').length >= 10
                 ? `<a class="iui-btn iui-btn-ghost iui-btn-sm sst-btn-block" href="https://wa.me/${String(APP_CONFIG.WHATSAPP_NUMBER).replace(/\D/g, '')}?text=${encodeURIComponent(`Hola Carlos, tengo una duda sobre el curso "${c.title}".`)}" target="_blank" rel="noopener">¿Dudas sobre este curso? WhatsApp</a>`
                 : ''}`}
        </aside>
      </div>

      ${(!hasAccess(c.id) || isAdmin()) ? `
      <div class="sst-mobile-buybar" aria-label="Compra rápida móvil">
        <div>
          <span class="iui-xs iui-muted" style="display:block;">${fmtHours(c.hours)} · Sin IVA</span>
          <strong data-price="${esc(c.id)}">&nbsp;</strong>
        </div>
        <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-buy-now="${esc(c.id)}">Comprar ahora</button>
      </div>` : ''}

      ${renderCourseScene(c.id)}

      <section class="sst-section">
        <div class="sst-section-head">
          <h2 class="sst-section-title" style="margin:0;">Temario del curso (${c.modules.length} módulos)</h2>
          <span class="iui-xs iui-muted">Cada módulo incluye lectura completa, puntos clave y práctica</span>
        </div>
        <ol class="sst-syllabus-grid">${c.modules.map((m, i) => `
          <li class="sst-syl-card">
            <span class="sst-syl-num">${String(i + 1).padStart(2, '0')}</span>
            <div class="sst-syl-body">
              <strong>${esc(cleanTitle(m.title))}</strong>
              ${m.keyPoints?.[0] ? `<p>${esc(m.keyPoints[0])}</p>` : ''}
            </div>
          </li>`).join('')}</ol>
      </section>

      ${c.fieldCase ? `
      <section class="sst-section">
        <h2 class="sst-section-title">El caso real con el que empieza el curso</h2>
        <div class="sst-case-split">
          <div class="sst-case-pane sst-case-story">
            <span class="sst-case-tag">Situación en planta</span>
            <p>${esc(c.fieldCase)}</p>
          </div>
          ${c.failureAnalysis ? `
          <div class="sst-case-pane sst-case-root">
            <span class="sst-case-tag">¿Qué falló?</span>
            <p>${esc((() => { const t = c.failureAnalysis.replace(/^Falla raíz:\s*/i, '').trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; })())}</p>
          </div>` : ''}
        </div>
      </section>` : ''}


      <section class="sst-section">
        <h2 class="sst-section-title">Normativa de referencia</h2>
        <p>${esc(c.regulation)}</p>
        <div class="iui-alert ${c.category === 'regimen_especial' ? 'iui-alert-warning' : 'iui-alert-info'}">${esc(c.legalNotice)}${cat ? `<br/><span class="iui-xs">${esc(cat.description)}</span>` : ''}</div>
        ${c.onSiteClosure ? `<p class="iui-small"><strong>Cierre práctico recomendado en su empresa:</strong> ${esc(c.onSiteClosure)}</p>` : ''}
      </section>

      <section class="sst-section" id="info-reviews-box" hidden></section>

      <section class="sst-section" id="info-related-section">
        <div id="info-bundle-upsell"></div>
        <div class="sst-section-head" style="margin-top:1.25rem;">
          <div>
            <h2 class="sst-section-title" style="margin:0;">Completa tu ruta SST · Cursos recomendados</h2>
            <span class="iui-xs iui-muted">Quienes toman este curso suelen complementar su formación con estos temas</span>
          </div>
        </div>
        <div class="sst-course-grid" id="info-related-grid">
          ${relatedFor(c.id).map((rc) => courseCard(rc, {})).join('')}
        </div>
      </section>
    </article>`;
  bindCartButtons(root());
  root().querySelectorAll('[data-buy-now]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.buyNow);
      window.location.hash = '#checkout';
    });
  });
  bindInteractiveVisuals(root());
  API.getReviews(c.id).then((rev) => {
    const host = document.getElementById('info-reviews-box');
    if (!host || !rev?.count) return;
    host.hidden = false;
    host.innerHTML = `
      <div class="sst-section-head">
        <h2 class="sst-section-title" style="margin:0;">Opiniones de estudiantes (${rev.avg.toFixed(1)} / 5)</h2>
        <span class="iui-xs iui-muted">${rev.count} calificación${rev.count > 1 ? 'es' : ''} verificada${rev.count > 1 ? 's' : ''}</span>
      </div>
      <div class="sst-reviews-grid">
        ${rev.reviews.filter((r) => r.comment).slice(0, 3).map((r) => `
          <article class="sst-review-card">
            <div class="sst-review-stars" aria-label="${r.stars} de 5">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
            <p class="iui-small" style="margin:0.4rem 0 0.5rem;">"${esc(r.comment)}"</p>
            <span class="iui-xs iui-muted"><strong>${esc(r.studentName)}</strong>${r.company ? ` · ${esc(r.company)}` : ''}</span>
          </article>`).join('')}
      </div>`;
  }).catch(() => {});
  const catData = await API.getCatalog();
  const p = catData ? Object.fromEntries(catData.courses.map((x) => [x.id, x.price])) : await prices();
  const priceText = fmtCOP(p[c.id] || 79000);
  root().querySelectorAll(`.sst-buy-price, .sst-mobile-buybar [data-price="${c.id}"]`).forEach((el) => {
    el.textContent = priceText;
  });
  root().querySelectorAll('#info-related-grid [data-price]').forEach((pr) => {
    pr.textContent = fmtCOP(p[pr.dataset.price] || 150000);
  });
  const matchingBundle = (catData?.bundles || []).find((b) => b.courses.includes(c.id));
  const upsellHost = document.getElementById('info-bundle-upsell');
  if (matchingBundle && upsellHost) {
    const sub = matchingBundle.courses.reduce((s, id) => s + (p[id] || 150000), 0);
    const fin = Math.round(sub * (1 - matchingBundle.percent / 100));
    upsellHost.innerHTML = `
      <div class="sst-upsell-banner">
        <div>
          <span class="iui-badge iui-badge-success">Ahorra ${matchingBundle.percent} % con paquete</span>
          <strong style="display:block; margin-top:0.35rem;">Este curso hace parte del ${esc(matchingBundle.name)}</strong>
          <p class="iui-xs iui-muted" style="margin:0.2rem 0 0;">Lleva ${matchingBundle.courses.length} cursos completos por <strong>${fmtCOP(fin)}</strong> (en vez de <s>${fmtCOP(sub)}</s>).</p>
        </div>
        <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" id="btn-info-bundle">Elegir paquete →</button>
      </div>`;
    document.getElementById('btn-info-bundle')?.addEventListener('click', () => {
      if (isDemo()) return toast('La tienda no está disponible en el modo demostración.', 'warning');
      toggleBundleInCart(matchingBundle.id);
      toast('Ruta agregada al carrito con su precio de ruta.', 'success');
      window.location.hash = '#store';
    });
  }
}

function keyLine(m) {
  const k = (m.keyPoints || []).find((x) => !/^Referencia normativa/i.test(x));
  return k ? `<span>${esc(k.replace(/^Control crítico en campo:\s*/i, ''))}</span>` : '';
}

// =====================================================================
// PANEL DEL ALUMNO
// =====================================================================
function courseUnits(c) {
  return c.modules.length * 2 + (c.scenarios || []).length + (c.workshops || []).length + (c.project ? 1 : 0) + 1;
}

function unitsDone(c, st) {
  if (!st) return 0;
  const read = new Set(st.modulesRead || []);
  const checked = new Set(st.checked || []);
  let n = 0;
  c.modules.forEach((_, i) => {
    if (read.has(i)) n++;
    if (checked.has('practice:' + i)) n++;
  });
  (c.scenarios || []).forEach((_, i) => checked.has('scenario:' + i) && n++);
  const works = st.works || {};
  (c.workshops || []).forEach((_, i) => works['workshop:' + i] && n++);
  if (c.project && works.project) n++;
  if (st.exam?.passed) n++;
  return n;
}

function readyForExam(c, st) {
  return unitsDone(c, st) >= courseUnits(c) - 1;
}

export async function renderDashboard() {
  const s = session();
  if (isAdmin()) return renderAdminCourses();
  root().innerHTML = `<div class="iui-card" aria-busy="true"><span class="iui-spinner"></span> Cargando sus cursos…</div>`;
  const list = await API.dashboard();
  const items = (list || (s.allowedCourses || []).map((id) => ({ id, active: true }))).filter((x) => byId[x.id]);
  const active = items.filter((x) => x.active);
  const expired = items.filter((x) => !x.active);

  root().innerHTML = `
    <section>
      <div class="sst-dash-head">
        <div>
          <h1 class="iui-h1">Hola, ${esc((s.fullName || '').split(' ')[0])}</h1>
          <p class="iui-muted" style="margin:0;">${active.length ? `Tiene ${active.length} curso${active.length > 1 ? 's' : ''} activo${active.length > 1 ? 's' : ''}.` : 'Aún no tiene cursos activos.'}</p>
        </div>
        <a class="iui-btn iui-btn-secondary" href="#todos">Comprar más cursos</a>
      </div>
      ${list === null ? `<div class="iui-alert iui-alert-warning">No pudimos consultar su avance en el servidor. Revise su conexión.</div>` : ''}
      ${active.length
        ? `<div class="sst-dash-grid">${active.map((x) => dashCard(byId[x.id], x)).join('')}</div>`
        : `<div class="iui-empty">Cuando compre un curso aparecerá aquí.<br/><a href="#todos" class="iui-btn iui-btn-primary" style="margin-top:1rem;">Explorar cursos</a></div>`}

      ${(() => {
        const passedSet = new Set(items.filter((x) => x.exam?.passed).map((x) => x.id));
        const ownedSet = new Set(active.map((x) => x.id));
        const ROLE_ROUTES = [
          { name: 'Ruta Operario de Planta', ids: ['loto-bloqueo', 'trabajo-caliente', 'riesgo-electrico-no-electricistas', 'herramientas-electricas'] },
          { name: 'Ruta Brigada de Emergencias', ids: ['brigada-emergencias', 'primeros-auxilios-svb', 'observador-fuego'] },
          { name: 'Ruta Mantenimiento Industrial', ids: ['loto-bloqueo', 'mecanica-basica', 'herramientas-electricas', 'aparejador-cargas'] },
          { name: 'Ruta Comités del SG-SST', ids: ['copasst', 'comite-convivencia-laboral'] }
        ];
        const relevant = ROLE_ROUTES.filter((r) => r.ids.some((id) => ownedSet.has(id) || passedSet.has(id)));
        const routesToShow = relevant.length ? relevant : ROLE_ROUTES.slice(0, 2);
        return `
          <section class="sst-section" style="margin-top:2rem;">
            <h2 class="sst-section-title">Tu progreso por ruta de cargo</h2>
            <div class="sst-routes-grid">
              ${routesToShow.map((r) => {
                const done = r.ids.filter((id) => passedSet.has(id)).length;
                const pct = Math.round((done / r.ids.length) * 100);
                const nextId = r.ids.find((id) => !passedSet.has(id));
                const nextCourse = nextId ? byId[nextId] : null;
                return `
                  <article class="iui-card sst-route-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                      <strong>${esc(r.name)}</strong>
                      <span class="iui-xs iui-muted">${done} de ${r.ids.length} aprobados</span>
                    </div>
                    ${progressBar(pct, r.name)}
                    ${nextCourse
                      ? `<a class="iui-xs" href="${ownedSet.has(nextCourse.id) ? `#course/${esc(nextCourse.id)}` : `#info/${esc(nextCourse.id)}`}" style="font-weight:600; color:var(--iui-primary-600); text-decoration:none;">Siguiente: ${esc(nextCourse.title)} →</a>`
                      : `<span class="iui-xs sst-ok">✓ ¡Ruta completada al 100 %!</span>`}
                  </article>`;
              }).join('')}
            </div>
          </section>`;
      })()}
      ${expired.length ? `
        <h2 class="iui-h2" style="margin-top:2rem;">Cursos vencidos</h2>
        <p class="iui-small iui-muted">La vigencia de 12 meses terminó. Su constancia sigue registrada; para volver a estudiar o presentar la evaluación, renueve el curso.</p>
        <div class="sst-dash-grid">${expired.map((x) => expiredCard(byId[x.id], x)).join('')}</div>` : ''}
    </section>`;
  root().querySelectorAll('[data-renew]').forEach((b) =>
    b.addEventListener('click', () => {
      addToCart(b.dataset.renew);
      window.location.hash = '#store';
    })
  );
}

function dashCard(c, st) {
  const total = courseUnits(c);
  const done = unitsDone(c, st);
  const pct = (done / total) * 100;
  let label = 'Sin empezar';
  let cta = `<a class="iui-btn iui-btn-primary" href="#course/${esc(c.id)}">Empezar</a>`;
  if (st.exam?.passed) {
    label = `Aprobado · ${st.exam.score} %`;
    cta = st.certificateCode
      ? `<a class="iui-btn iui-btn-primary" href="#certs">Ver constancia</a>`
      : `<a class="iui-btn iui-btn-primary" href="#course/${esc(c.id)}/evaluacion">Emitir constancia</a>`;
  } else if (readyForExam(c, st)) {
    label = 'Listo para la evaluación';
    cta = `<a class="iui-btn iui-btn-primary" href="#course/${esc(c.id)}/evaluacion">Ir a la evaluación</a>`;
  } else if (done > 0) {
    label = 'En curso';
    cta = `<a class="iui-btn iui-btn-primary" href="#course/${esc(c.id)}">Continuar</a>`;
  }
  const daysLeft = st.expiresAt ? Math.ceil((new Date(st.expiresAt).getTime() - Date.now()) / 86400000) : null;
  const expiringSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 45;
  return `
    <article class="sst-dash-card">
      <div class="sst-dash-top"><span class="sst-course-icon sm">${iconFor(c)}</span><span class="iui-badge ${st.exam?.passed ? 'iui-badge-success' : 'iui-badge-neutral'}">${esc(label)}</span></div>
      <h3 class="sst-course-title">${esc(c.title)}</h3>
      ${progressBar(pct, 'Avance del curso')}
      <p class="iui-xs iui-muted" style="margin:0.35rem 0 0;">${Math.round(pct)} % completado${st.expiresAt ? ` · Vigente hasta ${fmtDate(st.expiresAt)}` : ''}</p>
      ${expiringSoon ? `<span class="iui-badge iui-badge-warning" style="margin-top:0.45rem; width:fit-content;">Vence en ${daysLeft} día${daysLeft === 1 ? '' : 's'} · Renovar</span>` : ''}
      <div style="margin-top:0.85rem; display:flex; gap:0.5rem; flex-wrap:wrap;">${cta}${expiringSoon ? `<button class="iui-btn iui-btn-secondary iui-btn-sm" data-renew="${esc(c.id)}">Renovar</button>` : ''}</div>
    </article>`;
}

function expiredCard(c, st) {
  return `
    <article class="sst-dash-card is-expired">
      <div class="sst-dash-top"><span class="sst-course-icon sm">${iconFor(c)}</span><span class="iui-badge iui-badge-warning">Vencido${st.expiresAt ? ` el ${fmtDate(st.expiresAt)}` : ''}</span></div>
      <h3 class="sst-course-title">${esc(c.title)}</h3>
      <button class="iui-btn iui-btn-secondary" data-renew="${esc(c.id)}">Renovar por 12 meses</button>
    </article>`;
}

function renderAdminCourses() {
  root().innerHTML = `
    <section>
      <div class="sst-dash-head"><div><h1 class="iui-h1">Cursos</h1><p class="iui-muted" style="margin:0;">Vista de administrador: puede revisar el contenido. Nada de lo que haga aquí se registra para un alumno.</p></div>
      <a class="iui-btn iui-btn-primary" href="#admin">Ir a administración</a></div>
      <div class="sst-dash-grid">${COURSES.map((c) => `
        <article class="sst-dash-card">
          <div class="sst-dash-top"><span class="sst-course-icon sm">${iconFor(c)}</span><span class="iui-badge ${categoryClass(c)}">${esc(categoryShort(c))}</span></div>
          <h3 class="sst-course-title">${esc(c.title)}</h3>
          <a class="iui-btn iui-btn-secondary" href="#course/${esc(c.id)}">Revisar contenido</a>
        </article>`).join('')}</div>
    </section>`;
}

// =====================================================================
// REPRODUCTOR DEL CURSO
// =====================================================================
function stepsOf(c) {
  const steps = [{ id: 'caso', title: 'Caso real' }];
  c.modules.forEach((m, i) => steps.push({ id: 'm' + i, title: cleanTitle(m.title), module: i }));
  if ((c.scenarios || []).length) steps.push({ id: 'escenarios', title: 'Escenarios de decisión' });
  if (c.project) steps.push({ id: 'proyecto', title: 'Proyecto final' });
  if (PERMIT_COURSES.has(c.id)) steps.push({ id: 'permiso', title: 'Permiso de trabajo y ATS' });
  steps.push({ id: 'cierre', title: 'Lista de verificación' });
  steps.push({ id: 'evaluacion', title: 'Evaluación final' });
  return steps;
}

function stepDone(c, step, st) {
  const read = new Set(st.modulesRead || []);
  const checked = new Set(st.checked || []);
  if (step.module !== undefined) {
    const works = st.works || {};
    return read.has(step.module) && checked.has('practice:' + step.module) && (!c.workshops?.[step.module] || !!works['workshop:' + step.module]);
  }
  if (step.id === 'proyecto') return !!st.works?.project;
  if (step.id === 'escenarios') return (c.scenarios || []).every((_, i) => checked.has('scenario:' + i));
  if (step.id === 'evaluacion') return !!st.exam?.passed;
  return !!st.visited?.[step.id];
}

// Talleres obligatorios para avanzar: no se puede pasar del módulo sin entregar su taller
function workshopDone(c, step, st) {
  if (step.module === undefined || !c.workshops?.[step.module]) return true;
  return !!st.works?.['workshop:' + step.module];
}
function firstLockedIdx(c, steps, st) {
  if (isAdmin()) return steps.length;
  const i = steps.findIndex((s) => !workshopDone(c, s, st));
  return i < 0 ? steps.length : i;
}

const LOCAL_VISITED = 'sst_visited_v1';
function visitedMap(courseId) {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_VISITED) || '{}')[courseId] || {};
  } catch {
    return {};
  }
}
function markVisited(courseId, stepId) {
  try {
    const all = JSON.parse(localStorage.getItem(LOCAL_VISITED) || '{}');
    all[courseId] = { ...(all[courseId] || {}), [stepId]: true };
    localStorage.setItem(LOCAL_VISITED, JSON.stringify(all));
  } catch {
    /* almacenamiento no disponible: no afecta la aprobación */
  }
}

// Lista de lo que falta, con enlace directo a cada pendiente
function pendingRows(c, st, read, checked) {
  const rows = [];
  c.modules.forEach((m, i) => {
    const miss = [];
    if (!read.has(i)) miss.push('completar la lectura');
    if (!checked.has('practice:' + i)) miss.push('responder la práctica');
    if (c.workshops?.[i] && !st.works?.['workshop:' + i]) miss.push('entregar el taller');
    if (miss.length) rows.push({ id: 'm' + i, label: `Módulo ${i + 1}. ${cleanTitle(m.title)}`, miss });
  });
  const sc = (c.scenarios || []).map((_, i) => i).filter((i) => !checked.has('scenario:' + i));
  if (sc.length) rows.push({ id: 'escenarios', label: 'Escenarios de decisión', miss: [`responder ${sc.length === 1 ? 'el escenario' : 'los escenarios'} ${sc.map((i) => i + 1).join(', ')}`] });
  if (c.project && !st.works?.project) rows.push({ id: 'proyecto', label: 'Proyecto final', miss: ['entregarlo'] });
  return rows;
}
function pendingHtml(c, st, read, checked) {
  const go = (id, label) => `<a href="#course/${esc(c.id)}/${esc(id)}">${esc(label)}</a>`;
  const rows = pendingRows(c, st, read, checked);
  if (!rows.length) return '';
  // El modo repaso solo se activa cuando ya recorrió el curso hasta el final (no la primera vez)
  const mods = c.modules.length;
  const reachedEnd = read.has(mods - 1) || checked.has('practice:' + (mods - 1)) || (st.exam?.attemptsUsed || 0) > 0;
  if (reachedEnd) pendMode(c.id, true);
  return `
    <div class="sst-pending">
      <strong>Le falta esto (${rows.length}):</strong>
      <ul>${rows.map((r) => `<li>${go(r.id, r.label)}<small>Falta: ${esc(r.miss.join(' · '))}</small></li>`).join('')}</ul>
      <a class="iui-btn iui-btn-primary" data-pend-start href="#course/${esc(c.id)}/${esc(rows[0].id)}">Ir al primer pendiente →</a>
    </div>`;
}

// Barra fija en cada paso mientras queden pendientes: qué falta aquí y cuál sigue
// Modo repaso: se activa cuando la persona llega a la evaluación y aún le faltan cosas
const LOCAL_PEND = 'sst-pend-mode-v2';
function pendMode(courseId, on) {
  try {
    const all = JSON.parse(localStorage.getItem(LOCAL_PEND) || '{}');
    if (on === undefined) return !!all[courseId];
    if (on) all[courseId] = 1; else delete all[courseId];
    localStorage.setItem(LOCAL_PEND, JSON.stringify(all));
  } catch { /* sin almacenamiento */ }
  return !!on;
}
function pendingBar(c, st, read, checked, stepId) {
  const rows = pendingRows(c, st, read, checked);
  if (!rows.length) { pendMode(c.id, false); return ''; }
  const here = rows.find((r) => r.id === stepId);
  const order = stepsOf(c).map((x) => x.id);
  const pos = order.indexOf(stepId);
  // También se muestra cuando vuelve a un paso incompleto y ya avanzó más adelante
  if (!pendMode(c.id)) return '';
  const next = rows.find((r) => order.indexOf(r.id) > pos && r.id !== stepId) || rows.find((r) => r.id !== stepId);
  const total = rows.length;
  return `
    <div class="sst-pendbar ${here ? '' : 'is-ok'}" role="status">
      <div>
        ${here ? `<strong>Aquí le falta:</strong> ${esc(here.miss.join(' · '))}` : '<strong>✓ Este paso está completo.</strong>'}
        <small>Pendientes para la evaluación: ${total}</small>
      </div>
      ${next ? `<a class="iui-btn iui-btn-sm ${here ? 'iui-btn-ghost' : 'iui-btn-primary'}" href="#course/${esc(c.id)}/${esc(next.id)}">Siguiente pendiente →</a>` : `<a class="iui-btn iui-btn-sm iui-btn-primary" href="#course/${esc(c.id)}/evaluacion">Ir a la evaluación →</a>`}
    </div>`;
}

function pendingMini(c, st, stepId) {
  const html = pendingBar(c, st, new Set(st.modulesRead || []), new Set(st.checked || []), stepId);
  if (!html) return '';
  const rows = pendingRows(c, st, new Set(st.modulesRead || []), new Set(st.checked || []));
  const here = rows.find((r) => r.id === stepId);
  return `<div class="sst-pendmini ${here ? '' : 'is-ok'}">${here ? `Falta aquí: ${esc(here.miss.join(' · '))}` : '✓ Paso completo'} · <b>${rows.length}</b> pendiente${rows.length > 1 ? 's' : ''}</div>`;
}

export function refreshPendBar(c, st, stepId) {
  const bar = document.querySelector('.sst-pendbar');
  const html = pendingBar(c, st, new Set(st.modulesRead || []), new Set(st.checked || []), stepId);
  if (bar) bar.outerHTML = html || '';
  const mini = document.querySelector('.sst-pendmini');
  const m2 = pendingMini(c, st, stepId);
  if (mini) mini.outerHTML = m2 || '';
}

// Tiempo de lectura ya acumulado por módulo (en este dispositivo)
const LOCAL_READT = 'sst-read-elapsed';
function readElapsed(courseId, i) {
  try { return JSON.parse(localStorage.getItem(LOCAL_READT) || '{}')[courseId]?.[i] || 0; } catch { return 0; }
}
function saveReadElapsed(courseId, i, sec) {
  try {
    const all = JSON.parse(localStorage.getItem(LOCAL_READT) || '{}');
    all[courseId] = { ...(all[courseId] || {}), [i]: sec };
    localStorage.setItem(LOCAL_READT, JSON.stringify(all));
  } catch { /* sin almacenamiento */ }
}

// Último paso abierto por curso (en este dispositivo)
const LOCAL_LAST = 'sst-last-step';
function lastStep(courseId) {
  try { return JSON.parse(localStorage.getItem(LOCAL_LAST) || '{}')[courseId] || null; } catch { return null; }
}
function saveLastStep(courseId, stepId) {
  try {
    const all = JSON.parse(localStorage.getItem(LOCAL_LAST) || '{}');
    all[courseId] = stepId;
    localStorage.setItem(LOCAL_LAST, JSON.stringify(all));
  } catch { /* sin almacenamiento */ }
}
// Algo de avance en el paso (aunque no esté completo)
function stepTouched(c, step, st) {
  if (stepDone(c, step, st)) return true;
  const checked = st.checked || [];
  if (step.module !== undefined) return (st.modulesRead || []).includes(step.module) || checked.includes('practice:' + step.module);
  if (step.id === 'escenarios') return checked.some((k) => String(k).startsWith('scenario:'));
  if (step.id === 'evaluacion') return (st.exam?.attemptsUsed || 0) > 0;
  return false;
}
// En otro celular o con la caché borrada se pierden los pasos de solo lectura
// (presentación, caso, cierre): si ya hay avance más adelante, se dan por vistos.
function inferVisited(c, steps, st) {
  let last = -1;
  steps.forEach((s, i) => { if (s.module !== undefined || s.id === 'escenarios' || s.id === 'proyecto' || s.id === 'evaluacion') { if (stepTouched(c, s, st)) last = i; } });
  st.visited = { ...(st.visited || {}) };
  steps.forEach((s, i) => {
    if (i < last && s.module === undefined && !['escenarios', 'proyecto', 'evaluacion'].includes(s.id)) st.visited[s.id] = true;
  });
}
// Dónde retomar: el paso más avanzado entre el último abierto y el siguiente al último con avance
function resumeStep(c, steps, st) {
  let far = -1;
  steps.forEach((s, i) => { if (stepTouched(c, s, st)) far = i; });
  let target = far < 0 ? 0 : (stepDone(c, steps[far], st) ? Math.min(far + 1, steps.length - 1) : far);
  const li = steps.findIndex((s) => s.id === lastStep(c.id));
  if (li > target) target = li;
  if (far < 0 && li < 0) return steps.find((s) => !stepDone(c, s, st)) || steps[0];
  return steps[target];
}

let readTimer = null;
const fmtSecs = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
let lastStepKey = '';

export async function renderCourse(courseId, stepId) {
  clearInterval(readTimer);
  const c = byId[courseId];
  if (!c) return (root().innerHTML = `<div class="iui-empty">Curso no encontrado.</div>`);
  if (!session()) return (window.location.hash = '#login');
  if (!hasAccess(courseId)) {
    root().innerHTML = `<div class="iui-empty">No tiene este curso habilitado o su vigencia terminó.<br/><a href="#info/${esc(courseId)}" class="iui-btn iui-btn-primary" style="margin-top:1rem;">Ver el curso</a></div>`;
    return;
  }

  prefetchCourse(courseId);
  let st;
  if (isAdmin()) {
    st = { modulesRead: [], checked: [], works: {}, exam: { attemptsUsed: 0, maxAttempts: 3, passed: false } };
  } else {
    if (!root().querySelector('.sst-player')) root().innerHTML = `<div class="iui-card" aria-busy="true"><span class="iui-spinner"></span> Cargando el curso…</div>`;
    st = await API.courseStatus(courseId);
    if (!st) {
      root().innerHTML = `<div class="iui-alert iui-alert-danger">No pudimos cargar su avance desde el servidor. Revise su conexión e intente de nuevo.</div>
        <button class="iui-btn iui-btn-primary" onclick="location.reload()">Reintentar</button>`;
      return;
    }
  }
  try {
    await ensureCourse(c, st.contentKey);
  } catch (err) {
    root().innerHTML = `<div class="iui-alert iui-alert-danger">${esc(err.message)}</div>
      <button class="iui-btn iui-btn-primary" onclick="location.reload()">Reintentar</button>`;
    return;
  }
  st.visited = visitedMap(courseId);
  const steps = stepsOf(c);
  inferVisited(c, steps, st);
  let current = steps.find((s) => s.id === stepId);
  let resumed = false;
  if (!current) { current = resumeStep(c, steps, st); resumed = true; }
  // No se puede saltar más allá de un módulo con el taller sin entregar
  const lockAt = firstLockedIdx(c, steps, st);
  if (steps.indexOf(current) > lockAt) {
    current = steps[lockAt];
    toast(`Primero entregue el taller de «${cleanTitle(current.title)}» para seguir avanzando.`, 'warning');
    history.replaceState(null, '', `#course/${courseId}/${current.id}`);
  }
  const idx = steps.indexOf(current);
  const nextLocked = idx >= lockAt;
  if (current.id === 'caso' || current.id === 'cierre' || current.id === 'permiso') markVisited(courseId, current.id);
  st.visited = { ...st.visited, ...visitedMap(courseId) };
  saveLastStep(courseId, current.id);
  const pending = resumed ? steps.slice(0, idx).find((s) => !stepDone(c, s, st)) : null;

  const pct = (unitsDone(c, st) / courseUnits(c)) * 100;

  root().innerHTML = `
    <section class="sst-player">
      <header class="sst-player-head">
        <a href="#catalog" class="iui-small">← Mis cursos</a>
        <h1 class="sst-player-title">${esc(c.title)}</h1>
        <div class="sst-player-meta">
          ${progressBar(pct, 'Avance del curso')}
          <span class="iui-xs iui-muted">${Math.round(pct)} % del curso${st.expiresAt ? ` · Vigente hasta ${fmtDate(st.expiresAt)}` : ''}</span>
        </div>
        ${isAdmin() ? `<div class="iui-alert iui-alert-info" style="margin-top:0.75rem;">Vista de administrador: puede recorrer el curso, pero no se registra avance.</div>` : ''}
      </header>

      <div class="sst-player-body">
        <nav class="sst-steps-nav" aria-label="Pasos del curso">
          <label class="sst-steps-select-label" for="step-select">Paso ${idx + 1} de ${steps.length}${current.module !== undefined ? ` · Módulo ${current.module + 1} de ${c.modules.length}` : ''}</label>
          <select id="step-select" class="iui-select sst-steps-select">
            ${steps.map((s, i) => `<option value="${esc(s.id)}" ${s === current ? 'selected' : ''} ${i > lockAt ? 'disabled' : ''}>${i > lockAt ? '🔒 ' : ''}${i + 1}. ${esc(s.title)}${stepDone(c, s, st) ? ' ✓' : ''}</option>`).join('')}
          </select>
          <ol class="sst-steps-list">
            ${steps.map((s, i) => `
              <li>${i > lockAt ? `<span class="sst-step-locked" aria-disabled="true"><span class="sst-step-dot" aria-hidden="true">🔒</span><span>${esc(s.title)}</span></span>` : `<a href="#course/${esc(courseId)}/${esc(s.id)}" class="${s === current ? 'current' : ''} ${stepDone(c, s, st) ? 'done' : ''}" ${s === current ? 'aria-current="step"' : ''}>
                <span class="sst-step-dot" aria-hidden="true">${stepDone(c, s, st) ? '✓' : i + 1}</span><span>${esc(s.title)}</span></a>`}</li>`).join('')}
          </ol>
        </nav>

        <div class="sst-step-panel" id="step-panel">
          ${resumed && idx > 0 ? `<div class="iui-alert iui-alert-info sst-resume">Continúa donde iba: <b>paso ${idx + 1}. ${esc(current.title)}</b>.${pending ? ` Le falta terminar <a href="#course/${esc(courseId)}/${esc(pending.id)}">${esc(pending.title)}</a>.` : ''}</div>` : ''}
          ${current.id !== 'evaluacion' && !isAdmin() ? pendingBar(c, st, new Set(st.modulesRead || []), new Set(st.checked || []), current.id) : ''}
          ${stepHtml(c, current, st)}
          <div class="sst-step-nav">
            ${current.id !== 'evaluacion' && !isAdmin() ? pendingMini(c, st, current.id) : ''}
            ${idx > 0 ? `<a class="iui-btn iui-btn-ghost" href="#course/${esc(courseId)}/${esc(steps[idx - 1].id)}">← Anterior</a>` : '<span></span>'}
            ${idx < steps.length - 1 ? (nextLocked
              ? `<button type="button" class="iui-btn iui-btn-primary is-locked" id="btn-locked" aria-describedby="lock-why">🔒 Siguiente</button><span id="lock-why" class="sst-lock-why">Entregue el taller para continuar</span>`
              : `<a class="iui-btn iui-btn-primary" id="btn-next" href="#course/${esc(courseId)}/${esc(steps[idx + 1].id)}">Siguiente →</a>`) : ''}
          </div>
        </div>
      </div>
    </section>`;

  document.getElementById('step-select').addEventListener('change', (e) => {
    window.location.hash = `#course/${courseId}/${e.target.value}`;
  });
  // En modo repaso, el botón principal lleva al siguiente pendiente
  const pendLink = root().querySelector('.sst-pendbar a');
  const nextEl = document.getElementById('btn-next');
  if (pendLink && !document.getElementById('btn-locked')) {
    if (nextEl) { nextEl.href = pendLink.getAttribute('href'); nextEl.textContent = 'Siguiente →'; }
    else root().querySelector('.sst-step-nav')?.insertAdjacentHTML('beforeend', `<a class="iui-btn iui-btn-primary" id="btn-next" href="${pendLink.getAttribute('href')}">Siguiente →</a>`);
  }
  bindStep(c, current, st);
  const stepKey = `${courseId}/${current.id}`;
  if (lastStepKey !== stepKey) window.scrollTo({ top: 0, behavior: 'instant' });
  lastStepKey = stepKey;
  document.getElementById('step-panel').focus?.({ preventScroll: true });
}

function stepHtml(c, step, st) {
  const read = new Set(st.modulesRead || []);
  const checked = new Set(st.checked || []);

  if (step.id === 'caso') {
    return `
      <span class="sst-step-kicker">Para empezar</span>
      <h2 class="sst-step-title">Un caso real</h2>
      <div class="sst-case-box"><p>${esc(c.fieldCase || '')}</p>${c.failureAnalysis ? `<p class="sst-case-why"><strong>¿Qué falló?</strong> ${esc(c.failureAnalysis.replace(/^Falla raíz:\s*/i, ''))}</p>` : ''}</div>
      ${renderProblemSolution(c)}
      ${renderCourseScene(c.id)}
      <p>Tenga este caso presente mientras estudia: cada módulo explica una de las barreras que habrían evitado el accidente.</p>
      <div class="iui-alert ${c.category === 'regimen_especial' ? 'iui-alert-warning' : 'iui-alert-info'}">${esc(c.legalNotice)}</div>`;
  }

  if (step.module !== undefined) {
    const i = step.module;
    const m = c.modules[i];
    const isRead = read.has(i);
    const answered = checked.has('practice:' + i);
    return `
      <span class="sst-step-kicker">Módulo ${i + 1} de ${c.modules.length}</span>
      <h2 class="sst-step-title">${esc(cleanTitle(m.title))}</h2>
      <div class="sst-mod-meta">
        <span><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Unos ${Math.max(2, Math.round(wordCount(m.content) / 150))} min de lectura</span>
        <button type="button" class="sst-listen" id="btn-listen" aria-pressed="false"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg> Escuchar el módulo</button>
      </div>
      ${i === 0 ? renderPretestCard(c, st) : ''}
      ${m.keyPoints?.length ? `
        <section class="sst-essentials" aria-label="Lo esencial">
          <h3>Lo esencial de este módulo</h3>
          <ol>${m.keyPoints.map((k) => `<li>${esc(k)}</li>`).join('')}</ol>
        </section>` : ''}
      <div class="sst-reading" id="mod-reading">${readingCards(richText(m.content))}</div>
      ${lockoutGalleryFor(c, i)}
      ${figuresFor(c, i)}
      ${procedureFor(c, i)}
      ${i === 0 && !NO_PANO.test(c.id) ? renderPano() : ''}
      <div class="sst-mod-divider"><span>Repase y practique</span></div>
      ${renderModuleVideo(c, i)}
      ${renderModuleActivity(c, i)}
      ${m.practice ? `
        <div class="sst-practice" id="practice-box">
          <span class="sst-step-kicker">Pregunta de práctica · No afecta tu nota (solo para aprender)</span>
          <p class="sst-q">${esc(m.practice.q)}</p>
          ${answered
            ? `<p class="iui-small sst-ok">✓ Práctica respondida.</p>`
            : `<div class="sst-options">${m.practice.options.map((o, j) => `<label class="sst-option"><input type="radio" name="practice" value="${j}" /><span>${esc(o)}</span></label>`).join('')}</div>
               <button class="iui-btn iui-btn-primary iui-btn-sm" id="btn-practice">Verificar respuesta</button>`}
          <div id="practice-result" aria-live="polite"></div>
        </div>` : ''}
      ${c.workshops?.[i] ? workHtml(c.workshops[i], st.works?.['workshop:' + i], 'workshop', i) : ''}
      <div class="sst-read-row">
        ${isRead
          ? `<span class="sst-ok">✓ Módulo leído</span>`
          : `<div class="sst-autoread" id="auto-read" data-total="${readSeconds(m.content)}">
               <div class="sst-autoread-bar"><i id="read-fill"></i></div>
               <span id="read-label">Lectura: 0:00 de ${fmtSecs(readSeconds(m.content))}</span>
               <small class="iui-muted">El módulo queda leído solo al cumplir el tiempo mínimo y llegar hasta aquí.</small>
             </div>`}
      </div>`;
  }

  if (step.id === 'escenarios') {
    return `
      <span class="sst-step-kicker">Aplique lo aprendido</span>
      <h2 class="sst-step-title">Escenarios de decisión</h2>
      ${renderCourseSimulator(c.id)}
      <p class="iui-muted">Situaciones de planta. Elija lo que haría usted. Cada escenario se responde una sola vez y recibe retroalimentación.</p>
      ${(c.scenarios || []).map((sc, i) => `
        <div class="sst-practice">
          <span class="sst-step-kicker">Escenario ${i + 1}</span>
          <p class="sst-q">${esc(sc.scenario)}</p>
          ${checked.has('scenario:' + i)
            ? `<p class="iui-small sst-ok">✓ Escenario respondido.</p>`
            : `<div class="sst-options">${sc.options.map((o, j) => `<label class="sst-option"><input type="radio" name="sc-${i}" value="${j}" /><span>${esc(o)}</span></label>`).join('')}</div>
               <button class="iui-btn iui-btn-primary iui-btn-sm" data-scenario="${i}">Responder</button>`}
          <div id="sc-result-${i}" aria-live="polite"></div>
        </div>`).join('')}`;
  }

  if (step.id === 'proyecto') {
    const p = c.project;
    return `
      <span class="sst-step-kicker">Aplicación en su planta</span>
      <h2 class="sst-step-title">${esc(p.title)}</h2>
      <p>${esc(p.intro)}</p>
      ${workHtml({ title: '', prompt: '', fields: p.sections }, st.works?.project, 'project', 0, p.rubric)}`;
  }

  if (step.id === 'permiso') {
    return `
      <span class="sst-step-kicker">Herramienta práctica incluida en el curso</span>
      <h2 class="sst-step-title">Permiso de trabajo y ATS</h2>
      <div id="course-permit-host"></div>`;
  }

  if (step.id === 'cierre') {
    return `
      <span class="sst-step-kicker">Para su puesto de trabajo</span>
      <h2 class="sst-step-title">Lista de verificación</h2>
      ${renderMasterySummary(c, st)}
      <p class="iui-muted">Esta lista es un repaso para tu trabajo diario (no afecta tu avance para el examen).</p>
      <ul class="sst-checklist">${(c.checklist || []).map((k, i) => `<li><label><input type="checkbox" id="ck-${i}" /> <span>${esc(k)}</span></label></li>`).join('')}</ul>
      ${c.onSiteClosure ? `<div class="iui-alert iui-alert-info"><strong>Cierre práctico en su empresa:</strong> ${esc(c.onSiteClosure)}</div>` : ''}`;
  }

  // Evaluación
  const reqs = [
    [`Módulos leídos`, read.size, c.modules.length],
    [`Prácticas respondidas`, c.modules.filter((_, i) => checked.has('practice:' + i)).length, c.modules.length],
    [`Escenarios respondidos`, (c.scenarios || []).filter((_, i) => checked.has('scenario:' + i)).length, (c.scenarios || []).length]
  ];
  if ((c.workshops || []).length) reqs.push([`Talleres entregados`, c.workshops.filter((_, i) => st.works?.['workshop:' + i]).length, c.workshops.length]);
  if (c.project) reqs.push([`Proyecto final entregado`, st.works?.project ? 1 : 0, 1]);
  const complete = reqs.every(([, a, b]) => a >= b);
  const ex = st.exam || {};
  const left = Math.max(0, (ex.maxAttempts || 3) - (ex.attemptsUsed || 0));
  if (ex.passed) {
    const savedFb = (() => { try { return JSON.parse(localStorage.getItem('sst_course_fb_' + c.id) || 'null'); } catch { return null; } })();
    const pre = st.pretest || null;
    const gain = pre ? Math.round(Number(ex.score || 0) - Number(pre.score || 0)) : null;
    const nextCourses = relatedFor(c.id).filter((rc) => !hasAccess(rc.id)).slice(0, 2);
    return `
      <span class="sst-step-kicker">Evaluación final</span>
      <h2 class="sst-step-title">¡Aprobado!</h2>
      <div class="sst-result ok"><strong>${esc(ex.score)} %</strong><span>Puntaje registrado en el servidor</span></div>
      ${pre ? `
        <div class="sst-efficacy-box" role="status">
          <div><span class="iui-xs iui-muted">Diagnóstico inicial (Pre-test)</span><strong>${esc(pre.score)} %</strong></div>
          <span class="sst-efficacy-arrow" aria-hidden="true">→</span>
          <div><span class="iui-xs iui-muted">Evaluación final (Post-test)</span><strong>${esc(ex.score)} %</strong></div>
          <div class="sst-efficacy-gain ${gain >= 0 ? 'ok' : ''}"><strong>${gain >= 0 ? '+' : ''}${gain} pts</strong><span>Mejora de conocimiento</span></div>
        </div>` : ''}
      ${st.certificateCode
        ? `<p>Su constancia ya fue emitida con el código <strong>${esc(st.certificateCode)}</strong>.</p><a class="iui-btn iui-btn-primary" href="#certs">Ver y descargar constancia</a>`
        : `<p>Emita su constancia. Quedará registrada con un código de verificación único.</p><button class="iui-btn iui-btn-primary" id="btn-issue">Emitir constancia</button>`}

      <section class="sst-feedback-box" id="course-feedback-box">
        <h3>¿Qué te pareció este curso?</h3>
        ${savedFb ? `<p class="iui-small sst-ok">✓ ¡Gracias por tu calificación de ${savedFb.stars}/5! Tu opinión nos ayuda a mejorar.</p>` : `
          <p class="iui-xs iui-muted" style="margin:0 0 0.6rem;">Tu calificación nos ayuda a mejorar y orienta a otros trabajadores.</p>
          <div class="sst-stars" id="fb-stars" role="radiogroup" aria-label="Calificación del curso">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="sst-star-btn" data-star="${n}" aria-label="${n} estrellas"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></button>`).join('')}
          </div>
          <textarea class="iui-input" id="fb-comment" rows="2" placeholder="¿Qué fue lo más útil o qué mejorarías? (opcional)" style="margin-top:0.65rem;"></textarea>
          <label class="iui-checkbox-row" style="margin-top:0.5rem;"><input type="checkbox" id="fb-company" /> <span class="iui-xs">Autorizo mostrar el nombre de mi empresa junto a mi opinión (se publica como "Nombre + inicial").</span></label>
          <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" id="btn-send-fb" style="margin-top:0.55rem;">Enviar calificación</button>
        `}
      </section>

      ${nextCourses.length ? `
      <section class="sst-next-route">
        <h3>Siguiente paso recomendado en tu ruta SST</h3>
        <div class="sst-next-grid">
          ${nextCourses.map((rc) => `
            <a class="sst-next-card" href="#info/${esc(rc.id)}">
              <strong>${esc(rc.title)}</strong>
              <span class="iui-xs iui-muted">${fmtHours(rc.hours)} · Ver temario y precio →</span>
            </a>`).join('')}
        </div>
      </section>` : ''}`;
  }
  return `
    <span class="sst-step-kicker">Evaluación final</span>
    <h2 class="sst-step-title">Antes de presentar la evaluación</h2>
    <ul class="sst-reqs">${reqs.map(([t, a, b]) => `<li class="${a >= b ? 'ok' : ''}"><span>${a >= b ? '✓' : '○'}</span>${esc(t)}: ${a} de ${b}</li>`).join('')}</ul>
    ${!complete ? pendingHtml(c, st, read, checked) : ''}
    <p>${c.exam.length} preguntas. Aprueba con ${MIN_SCORE} %. Intentos disponibles: <strong>${left} de ${ex.maxAttempts || 3}</strong>. Cada intento trae preguntas distintas, sacadas al azar del banco del curso.</p>
    ${left === 0
      ? `<div class="iui-alert iui-alert-warning">Agotó los intentos. Solicite al administrador SST que habilite intentos nuevos.</div>`
      : complete || isAdmin()
        ? `<a class="iui-btn iui-btn-primary sst-btn-lg" href="#exam/${esc(c.id)}">Presentar evaluación</a>`
        : `<button class="iui-btn iui-btn-primary sst-btn-lg" disabled>Presentar evaluación</button><p class="iui-xs iui-muted">Complete los pasos pendientes para habilitar la evaluación.</p>`}`;
}

function bindStep(c, step, st) {
  document.getElementById('btn-locked')?.addEventListener('click', () => {
    const form = document.querySelector('form.sst-work');
    form?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('Para seguir, responda y entregue el taller de este módulo.', 'warning');
  });
  document.querySelector('[data-pend-start]')?.addEventListener('click', () => pendMode(c.id, true));
  bindInteractiveVisuals(document.getElementById('step-panel'));
  const permitHost = document.getElementById('course-permit-host');
  if (permitHost) renderPermitsGuide(permitHost);

  // Retroalimentación rápida de 5 estrellas al aprobar
  const fbBox = document.getElementById('course-feedback-box');
  if (fbBox && document.getElementById('btn-send-fb')) {
    let pickedStars = 5;
    const paintStars = (n) => {
      pickedStars = n;
      fbBox.querySelectorAll('[data-star]').forEach((b) => b.classList.toggle('active', Number(b.dataset.star) <= n));
    };
    paintStars(5);
    fbBox.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', () => paintStars(Number(b.dataset.star))));
    document.getElementById('btn-send-fb').addEventListener('click', async () => {
      const comment = (document.getElementById('fb-comment')?.value || '').trim().slice(0, 300);
      try { localStorage.setItem('sst_course_fb_' + c.id, JSON.stringify({ stars: pickedStars, comment, at: new Date().toISOString() })); } catch { /* noop */ }
      try {
        await API.submitReview({ courseId: c.id, stars: pickedStars, comment, showCompany: !!document.getElementById('fb-company')?.checked });
      } catch (err) {
        return toast(err.message || 'No se pudo enviar la calificación.', 'warning');
      }
      fbBox.innerHTML = `<h3>¿Qué te pareció este curso?</h3><p class="iui-small sst-ok">✓ ¡Gracias por tu calificación de ${pickedStars}/5! Se publicará después de revisarla.</p>`;
      toast('¡Gracias por tu calificación!', 'success');
    });
  }
  // Lectura: el temporizador empieza cuando el módulo se abre
  // Lectura automática: el módulo queda leído al cumplir el tiempo mínimo (con la página visible)
  // y llegar al final del módulo. Sin botón que tocar.
  const auto = document.getElementById('auto-read');
  if (auto && !isAdmin()) {
    const total = Number(auto.dataset.total) || 60;
    const ck = new Set(st.checked || []);
    const worked = ck.has('practice:' + step.module) || !!st.works?.['workshop:' + step.module];
    let spent = worked ? total : readElapsed(c.id, step.module);
    let reachedEnd = false;
    let saving = false;
    const fill = document.getElementById('read-fill');
    const label = document.getElementById('read-label');
    const paint = () => {
      const pct = Math.min(100, Math.round((spent / total) * 100));
      if (fill) fill.style.width = pct + '%';
      if (!label) return;
      if (spent < total) label.textContent = `Lectura: ${fmtSecs(spent)} de ${fmtSecs(total)}`;
      else if (!reachedEnd) label.textContent = 'Tiempo cumplido · baje hasta el final del módulo';
      else label.textContent = 'Guardando lectura…';
    };
    const tryComplete = async () => {
      if (saving || spent < total || !reachedEnd) return;
      saving = true;
      clearInterval(readTimer);
      saveReadElapsed(c.id, step.module, spent);
      paint();
      const list = [...new Set([...(st.modulesRead || []), step.module])];
      const res = await API.syncProgress(c.id, { modulesRead: list });
      if (!res || !res.ok) {
        saving = false;
        if (label) label.textContent = 'No se pudo guardar la lectura. Revise su conexión.';
        setTimeout(tryComplete, 5000);
        return;
      }
      st.modulesRead = list;
      auto.outerHTML = '<span class="sst-ok">✓ Módulo leído</span>';
      toast('Módulo leído.', 'success');
      refreshPendBar(c, st, step.id);
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { reachedEnd = true; io.disconnect(); paint(); tryComplete(); }
    }, { threshold: 0.5 });
    io.observe(auto);
    paint();
    readTimer = setInterval(() => {
      if (!document.body.contains(auto)) { clearInterval(readTimer); io.disconnect(); return; }
      if (document.visibilityState !== 'visible' || spent >= total) return;
      spent += 1;
      if (spent % 5 === 0) saveReadElapsed(c.id, step.module, spent);
      paint();
      if (spent >= total) tryComplete();
    }, 1000);
  }

  const answer = async (kind, index, name, resultId, btn) => {
    if (isAdmin()) return toast('Vista de administrador: las respuestas no se registran.', 'info');
    const picked = document.querySelector(`input[name="${name}"]:checked`);
    if (!picked) return toast('Seleccione una respuesta.', 'warning');
    btn.disabled = true;
    // Respuesta visual inmediata mientras califica el servidor
    const btnText = btn.innerHTML;
    btn.innerHTML = '<span class="iui-spinner"></span> Calificando…';
    document.querySelectorAll(`input[name="${name}"]`).forEach((r) => (r.disabled = true));
    picked.closest('.sst-option')?.classList.add('is-pending');
    let res;
    try {
      res = await API.checkAnswer({ courseId: c.id, kind, index, choice: Number(picked.value) });
    } catch (e) {
      res = { ok: false, error: e.message };
    }
    btn.innerHTML = btnText;
    picked.closest('.sst-option')?.classList.remove('is-pending');
    if (!res || !res.ok) {
      btn.disabled = false;
      document.querySelectorAll(`input[name="${name}"]`).forEach((r) => (r.disabled = false));
      return toast(res?.error || 'No se pudo verificar. Intente de nuevo.', 'danger');
    }
    st.checked = [...(st.checked || []), `${kind}:${index}`];
    document.querySelectorAll(`input[name="${name}"]`).forEach((r) => (r.disabled = true));
    picked.closest('.sst-option')?.classList.add(res.correct ? 'is-right' : 'is-wrong');
    if (!res.correct && Number.isInteger(res.correctIndex)) {
      document.querySelector(`input[name="${name}"][value="${res.correctIndex}"]`)?.closest('.sst-option')?.classList.add('is-right');
    }
    btn.remove();
    document.getElementById(resultId).innerHTML = `<div class="sst-feedback ${res.correct ? 'ok' : 'bad'}"><strong>${res.correct ? 'Correcto.' : 'No es la mejor decisión.'}</strong> ${esc(res.feedback || '')}</div>`;
    refreshPendBar(c, st, step.id);
  };

  document.getElementById('btn-practice')?.addEventListener('click', (e) => answer('practice', step.module, 'practice', 'practice-result', e.currentTarget));
  root().querySelectorAll('[data-scenario]').forEach((b) =>
    b.addEventListener('click', () => answer('scenario', Number(b.dataset.scenario), `sc-${b.dataset.scenario}`, `sc-result-${b.dataset.scenario}`, b))
  );
  document.getElementById('btn-issue')?.addEventListener('click', (e) => requestCertificate(c.id, e.currentTarget));
  bindWork(c, step);
  bindListen();
  bindPretest(c, st);
  bindProcedures(document.getElementById("app-root"));
  bindPano(document.getElementById("app-root"));
}

// Diagnóstico inicial (pre-test): 5 preguntas objetivas del banco del curso, calificadas y guardadas
// en el servidor. Se compara con la evaluación final para medir la eficacia de la formación.
function renderPretestCard(c, st) {
  if (isAdmin() || !c.exam?.length) return '';
  if (st?.pretest) {
    return `<div class="sst-pretest-done"><span>✓ <strong>Diagnóstico inicial: ${esc(st.pretest.score)} %</strong> · Al aprobar la evaluación final verá cuánto mejoró.</span></div>`;
  }
  if ((st?.exam?.attemptsUsed || 0) > 0) return '';
  return `
    <section class="sst-pretest-card" id="pretest-box">
      <div>
        <strong>Diagnóstico inicial · 5 preguntas · 2 minutos</strong>
        <span class="iui-xs iui-muted">Mide lo que sabe antes del curso. No afecta su nota y se presenta una sola vez.</span>
      </div>
      <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" id="pretest-start">Presentar diagnóstico</button>
    </section>`;
}

function bindPretest(c, st) {
  const box = document.getElementById('pretest-box');
  const start = document.getElementById('pretest-start');
  if (!box || !start) return;
  start.addEventListener('click', async () => {
    start.disabled = true;
    start.innerHTML = '<span class="iui-spinner"></span> Cargando…';
    let r;
    try { r = await API.getPretest(c.id); } catch (err) { r = { ok: false, error: err.message }; }
    if (!r || !r.ok) { start.disabled = false; start.textContent = 'Presentar diagnóstico'; return toast(r?.error || 'No se pudo cargar el diagnóstico.', 'danger'); }
    if (r.done) { st.pretest = { score: r.score }; box.outerHTML = renderPretestCard(c, st); return; }
    const items = r.items;
    box.innerHTML = `
      <form id="pretest-form" class="sst-pretest-form">
        <strong>Diagnóstico inicial</strong>
        <p class="iui-xs iui-muted">Responda con lo que sabe hoy. No se muestran las respuestas correctas.</p>
        ${items.map((it, j) => { const q = c.exam[it.i]; return `
          <fieldset class="sst-question">
            <legend><span class="sst-qn">${j + 1}</span> ${esc(q.q)}</legend>
            <div class="sst-options">${it.o.map((k, n) => `<label class="sst-option"><input type="radio" name="pt-${j}" value="${n}" required /><span>${esc(q.options[k])}</span></label>`).join('')}</div>
          </fieldset>`; }).join('')}
        <button type="submit" class="iui-btn iui-btn-primary">Enviar diagnóstico</button>
      </form>`;
    const form = document.getElementById('pretest-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const answers = items.map((_, j) => Number(form.querySelector(`input[name="pt-${j}"]:checked`)?.value));
      if (answers.some((v) => Number.isNaN(v))) return toast('Responda las 5 preguntas.', 'warning');
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerHTML = '<span class="iui-spinner"></span> Calificando…';
      let res;
      try { res = await API.submitPretest(c.id, answers); } catch (err) { res = { ok: false, error: err.message }; }
      if (!res || !res.ok) { btn.disabled = false; btn.textContent = 'Enviar diagnóstico'; return toast(res?.error || 'No se pudo enviar.', 'danger'); }
      st.pretest = { score: res.score };
      const fresh = document.createElement('div');
      fresh.innerHTML = renderPretestCard(c, st);
      document.getElementById('pretest-box')?.replaceWith(fresh.firstElementChild);
      toast(`Diagnóstico inicial registrado: ${res.score} %.`, 'success');
    });
  });
}

// ---------------------------------------------------------------------
// Talleres aplicados y proyecto final
// ---------------------------------------------------------------------
// Divide el texto del módulo en tarjetas: cada párrafo que empieza en negrita abre una sección nueva
// con esa negrita como título. Así la lectura se ve por partes cortas, también en el celular.
function readingCards(html) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const sections = [];
  let cur = { title: '', parts: [] };
  [...doc.body.firstChild.children].forEach((el) => {
    const first = el.firstChild;
    const lead = el.tagName === 'P' && first && first.nodeType === 1 && first.tagName === 'STRONG' ? first.textContent.trim() : '';
    const after = lead ? (first.nextSibling?.textContent || '') : '';
    const isNorm = /^(Decreto|Resoluci[oó]n|Ley|RETIE|OSHA|ANSI|NFPA|ISO|NTC|ASME|EN )/.test(lead);
    if (lead && lead.length <= 90 && (/[.:?]$/.test(lead) || (isNorm && /^\s*[(.:,]/.test(after)))) {
      if (cur.title || cur.parts.length) sections.push(cur);
      first.remove();
      const rest = el.innerHTML.trim();
      cur = { title: lead.replace(/[.:]$/, ''), parts: rest ? [`<p>${rest.replace(/^\s*[.:,]\s*/, '').replace(/^([a-záéíóúñ])/, (m) => m.toUpperCase())}</p>`] : [] };
    } else {
      cur.parts.push(el.outerHTML);
    }
  });
  if (cur.title || cur.parts.length) sections.push(cur);
  return sections
    .map((sec) => `<section class="sst-read-card">${sec.title ? `<h3>${esc(sec.title)}</h3>` : ''}<div class="sst-prose">${sec.parts.join('')}</div></section>`)
    .join('');
}

// Lectura en voz alta del módulo completo (voz del navegador, en español).
// Se lee por frases; cada frase lleva un número de "sesión" para ignorar los eventos
// tardíos de frases canceladas (causa de que el botón funcionara una sola vez en iPhone y Chrome).
export function bindListen() {
  const btn = document.getElementById('btn-listen');
  const box = document.getElementById('mod-reading');
  if (!btn || !box) return;
  if (!('speechSynthesis' in window)) {
    btn.hidden = true;
    return;
  }
  const synth = window.speechSynthesis;
  try { synth.cancel(); } catch { /* noop */ }
  let state = 'idle'; // idle | playing | paused
  let rate = 1;
  let idx = 0;
  let gen = 0;
  let chunks = []; // { text, card }
  let timer = 0;

  const VOL_SVG = '<svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
  const PAUSE_SVG = '<svg class="sst-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  const PLAY_SVG = '<svg class="sst-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const STOP_SVG = '<svg class="sst-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>';

  // Barra de control: detener, velocidad y avance (se muestra mientras se escucha)
  btn.parentElement.querySelectorAll('.sst-listen-bar, #btn-listen-rate').forEach((el) => el.remove());
  const bar = document.createElement('div');
  bar.className = 'sst-listen-bar';
  bar.hidden = true;
  bar.innerHTML = `
    <button type="button" class="sst-listen-stop" aria-label="Detener lectura">${STOP_SVG} Detener</button>
    <button type="button" class="sst-listen-rate" aria-label="Cambiar velocidad de lectura">1×</button>
    <span class="sst-listen-status" aria-live="polite"></span>
    <span class="sst-listen-track" aria-hidden="true"><i></i></span>`;
  btn.insertAdjacentElement('afterend', bar);
  const stopBtn = bar.querySelector('.sst-listen-stop');
  const rateBtn = bar.querySelector('.sst-listen-rate');
  const status = bar.querySelector('.sst-listen-status');
  const fill = bar.querySelector('.sst-listen-track i');

  try { synth.getVoices(); } catch { /* noop */ }

  const cards = () => [...box.querySelectorAll('.sst-read-card')];
  const clearHighlight = () => cards().forEach((c) => c.classList.remove('sst-reading-now'));

  const paint = () => {
    btn.classList.toggle('is-on', state !== 'idle');
    btn.setAttribute('aria-pressed', state === 'playing' ? 'true' : 'false');
    btn.innerHTML = state === 'playing' ? `${PAUSE_SVG} Pausar` : state === 'paused' ? `${PLAY_SVG} Continuar` : `${VOL_SVG} Escuchar el módulo`;
    bar.hidden = state === 'idle';
    const n = Math.min(idx, chunks.length);
    status.textContent = state === 'paused' ? `En pausa · ${Math.max(1, n)} de ${chunks.length}` : `Leyendo ${Math.max(1, n)} de ${chunks.length}`;
    fill.style.width = chunks.length ? `${Math.round((n / chunks.length) * 100)}%` : '0%';
  };

  const hardCancel = () => {
    gen++;
    clearTimeout(timer);
    try { synth.cancel(); } catch { /* noop */ }
  };

  const stop = (finished) => {
    hardCancel();
    state = 'idle';
    idx = 0;
    clearHighlight();
    paint();
    if (finished) toast('Terminó la lectura del módulo.', 'success');
  };

  const speakNext = () => {
    if (state !== 'playing') return;
    if (idx >= chunks.length) return stop(true);
    const { text, card } = chunks[idx++];
    const my = gen;
    const all = cards();
    if (all[card] && !all[card].classList.contains('sst-reading-now')) {
      clearHighlight();
      all[card].classList.add('sst-reading-now');
      const r = all[card].getBoundingClientRect();
      if (r.top < 70 || r.top > window.innerHeight * 0.6) all[card].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    paint();
    const voices = synth.getVoices() || [];
    const voice =
      voices.find((v) => /^es[-_](CO|419|MX|US)/i.test(v.lang)) ||
      voices.find((v) => /^es[-_]ES/i.test(v.lang)) ||
      voices.find((v) => /^es/i.test(v.lang));
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice?.lang || 'es-CO';
    if (voice) u.voice = voice;
    u.rate = rate;
    u.onend = () => { if (my === gen) speakNext(); };
    u.onerror = (e) => {
      if (my !== gen || e.error === 'interrupted' || e.error === 'canceled') return;
      stop(false);
      toast('El navegador detuvo la voz. Toque "Escuchar el módulo" para intentar de nuevo.', 'warning');
    };
    if (synth.paused) synth.resume();
    synth.speak(u);
  };

  // Tras cancelar, algunos navegadores ignoran un speak() inmediato: se espera un instante
  const startFrom = (i) => {
    hardCancel();
    idx = Math.max(0, i);
    state = 'playing';
    paint();
    const my = gen;
    timer = setTimeout(() => { if (my === gen) speakNext(); }, 120);
  };

  btn.addEventListener('click', () => {
    if (state === 'playing') {
      hardCancel();
      idx = Math.max(0, idx - 1);
      state = 'paused';
      return paint();
    }
    if (state === 'paused') return startFrom(idx);
    const title = document.querySelector('.sst-step-title')?.textContent || '';
    chunks = [{ text: title, card: 0 }];
    cards().forEach((c, ci) => {
      const t = c.innerText.replace(/\s+/g, ' ');
      (t.match(/[^.!?:;]+[.!?:;]*/g) || [t]).forEach((x) => { if (x.trim().length > 1) chunks.push({ text: x.trim(), card: ci }); });
    });
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) toast('En iPhone, quite el modo silencio para escuchar la voz.', 'info');
    trackMedia('lectura');
    startFrom(0);
  });
  stopBtn.addEventListener('click', () => stop(false));
  rateBtn.addEventListener('click', () => {
    rate = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : rate === 1.5 ? 0.85 : 1;
    rateBtn.textContent = `${rate}×`;
    if (state === 'playing') startFrom(idx - 1);
  });
  const leave = () => { if (state !== 'idle') stop(false); };
  window.addEventListener('hashchange', leave, { once: true });
  window.addEventListener('pagehide', leave, { once: true });
  // Si el módulo se cambia sin cambiar la dirección, el botón desaparece: se detiene la voz
  const obs = new MutationObserver(() => { if (!document.body.contains(btn)) { leave(); obs.disconnect(); } });
  obs.observe(document.body, { childList: true, subtree: true });
}

// Dictado por voz para los talleres (Chrome en Android y en computador; Safari en iPhone).
// Un toque empieza, otro toque termina. Muestra lo que va entendiendo mientras se habla y
// se reinicia solo si el navegador corta por un silencio corto.
const MIC_SVG = '<svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>';
const STOP_SQ = '<svg class="sst-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
// Un solo reconocedor de voz para toda la página: iPhone no permite abrir otro
// mientras el anterior no se haya cerrado del todo.
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let sharedRec = null;
let recBusy = false;
function getRec(SR) {
  if (!sharedRec) sharedRec = new SR();
  return sharedRec;
}
function whenRecFree(fn) {
  if (!recBusy) return fn();
  try { sharedRec?.abort(); } catch { /* noop */ }
  let tries = 0;
  const wait = () => { if (!recBusy || tries++ > 10) { recBusy = false; fn(); } else setTimeout(wait, 60); };
  setTimeout(wait, 60);
}
let activeDictation = null;
// Une textos del dictado sin repetir: iPhone a veces envía la frase acumulada varias veces
function mergeSpeech(acc, seg) {
  const a = String(acc || '').trim();
  const b = String(seg || '').trim();
  if (!a) return b;
  if (!b) return a;
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  if (lb.startsWith(la)) return b; // la nueva versión ya incluye lo anterior
  if (la.endsWith(lb) || la.includes(lb)) return a; // ya estaba
  // traslape: el final de lo anterior coincide con el inicio de lo nuevo
  const wa = a.split(/\s+/);
  const wb = b.split(/\s+/);
  for (let k = Math.min(wa.length, wb.length); k > 0; k--) {
    if (wa.slice(-k).join(' ').toLowerCase() === wb.slice(0, k).join(' ').toLowerCase()) return [...wa, ...wb.slice(k)].join(' ');
  }
  return `${a} ${b}`;
}
export function __micButton(name) { return micButton(name); }
function micButton(name) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SR ? `<button type="button" class="sst-mic" data-mic="${name}" aria-pressed="false">${MIC_SVG} Dictar</button><span class="sst-mic-status" data-mic-status="${name}" aria-live="polite" hidden></span>` : '';
}
export function __bindMics(f, u) { return bindMics(f, u); }
function bindMics(form, update) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  form.querySelectorAll('[data-mic]').forEach((b) => {
    const name = b.dataset.mic;
    const ta = form.querySelector(`textarea[name="${name}"]`);
    const st = form.querySelector(`[data-mic-status="${name}"]`);
    let rec = null;
    let on = false;
    let base = '';
    let finalText = '';
    let interimText = '';
    let heard = false;
    let noResTimer = 0;
    let secs = 0;
    let tick = 0;
    let silenceTimer = 0;

    const paint = (msg) => {
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.innerHTML = on ? `${STOP_SQ} Terminar dictado` : `${MIC_SVG} Dictar`;
      ta.classList.toggle('sst-dictating', on);
      if (st) {
        st.hidden = !on && !msg;
        st.innerHTML = on ? `<i class="sst-mic-dot"></i> Escuchando… hable ahora · ${secs}s` : esc(msg || '');
      }
    };
    const join = (...parts) => parts.map((x) => x.trim()).filter(Boolean).join(' ');
    const capital = (t) => t.replace(/(^|[.!?]\s+)([a-záéíóúñ])/g, (m, p1, c) => p1 + c.toUpperCase());

    const stop = (msg) => {
      if (!on) return;
      on = false;
      clearInterval(tick);
      clearTimeout(silenceTimer);
      clearTimeout(noResTimer);
      try { rec && rec.stop(); } catch { /* noop */ }
      // Algunos celulares (iPhone) nunca marcan el resultado como «final»: se guarda lo último escuchado
      if (interimText) { finalText = mergeSpeech(finalText, interimText); interimText = ''; }
      ta.value = capital(join(base, finalText));
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      update();
      if (activeDictation === stop) activeDictation = null;
      paint(msg ?? (finalText.trim() ? '✓ Texto agregado. Puede corregirlo con el teclado.' : 'No se escuchó nada. Intente de nuevo más cerca del micrófono.'));
      setTimeout(() => { if (!on && st) st.hidden = true; }, 5000);
    };

    const keyboardHint = () => {
      if (st) {
        st.hidden = false;
        st.innerHTML = 'Este navegador no está convirtiendo su voz en texto. Toque el cuadro de texto y use el <b>micrófono del teclado</b> 🎤 (al lado de la barra espaciadora).';
      }
      ta.focus();
    };
    const armSilence = () => {
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => stop(), 12000); // 12 s sin hablar: termina solo
    };

    const startRec = () => {
      rec = getRec(SR);
      rec.lang = 'es-CO';
      rec.interimResults = true;
      rec.continuous = !IS_IOS; // en iPhone el modo continuo repite frases
      let sessionFinal = '';
      rec.onresult = (e) => {
        heard = true;
        clearTimeout(noResTimer);
        // Se reconstruye todo lo de esta sesión: evita duplicados y pérdidas en iPhone y Android
        let fin = '';
        let interim = '';
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) fin = mergeSpeech(fin, r[0].transcript);
          else interim = mergeSpeech(interim, r[0].transcript);
        }
        sessionFinal = fin;
        interimText = mergeSpeech(fin, interim);
        ta.value = capital(join(base, mergeSpeech(finalText, interimText)));
        ta.scrollTop = ta.scrollHeight;
        update();
        armSilence();
      };
      rec.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          stop('');
          toast('El navegador no dio permiso al micrófono. Actívelo en la configuración del sitio o use el micrófono del teclado.', 'warning');
          return;
        }
        if (e.error === 'network' || e.error === 'audio-capture' || e.error === 'language-not-supported') {
          stop('');
          keyboardHint();
        }
      };
      // Chrome y Safari cortan solos tras un silencio: si el alumno no ha terminado, se reinicia
      rec.onend = () => {
        recBusy = false;
        // Guardar lo de esta sesión antes de reiniciar o terminar
        if (interimText || sessionFinal) { finalText = mergeSpeech(finalText, interimText || sessionFinal); interimText = ''; sessionFinal = ''; }
        if (!on) return;
        // En iPhone no se puede reabrir el micrófono sin que la persona toque: se termina y se guarda
        if (IS_IOS) return stop(heard ? '✓ Texto agregado. Toque «Dictar» para seguir hablando.' : undefined);
        try { recBusy = true; rec.start(); } catch { recBusy = false; stop(); }
      };
      rec.onstart = () => { recBusy = true; };
      recBusy = true;
      rec.start();
    };

    b.addEventListener('click', () => {
      if (on) return stop();
      if (activeDictation) activeDictation(); // solo un campo dictando a la vez
      on = true;
      trackMedia('dictado');
      activeDictation = stop;
      base = ta.value;
      finalText = '';
      interimText = '';
      heard = false;
      secs = 0;
      // Si en 8 s el navegador no transcribe nada, se ofrece el micrófono del teclado
      noResTimer = setTimeout(() => { if (on && !heard) { stop(''); keyboardHint(); } }, 8000);
      paint();
      tick = setInterval(() => { secs++; if (on) paint(); if (secs >= 180) stop(); }, 1000);
      armSilence();
      whenRecFree(() => {
        if (!on) return;
        try { startRec(); } catch { recBusy = false; stop(''); keyboardHint(); }
      });
    });
    const leave = () => stop('');
    window.addEventListener('hashchange', leave, { once: true });
    window.addEventListener('pagehide', leave, { once: true });
  });
}

const countWords = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;

function workHtml(w, saved, kind, index, rubric) {
  const answers = saved?.answers || [];
  return `
    <form class="sst-work" data-kind="${kind}" data-index="${index}">
      ${w.title ? `<span class="sst-step-kicker">Taller aplicado · se guarda en su expediente</span><h3 class="sst-work-title">${esc(w.title)}</h3>` : ''}
      ${w.prompt ? `<p class="iui-small iui-muted" style="margin:0;">${esc(w.prompt)}</p>` : ''}
      <p class="sst-work-help">Escriba como lo diría en una charla de seguridad, con ejemplos de su trabajo. No se califica la ortografía. Si le resulta más fácil, toque «Dictar», hable y toque «Terminar dictado» al acabar. También sirve el micrófono del teclado del celular.</p>
      ${saved ? `<p class="iui-small sst-ok">✓ Entregado el ${esc(fmtDate(saved.savedAt))}. Puede corregirlo y guardarlo de nuevo.</p>` : ''}
      ${saved && w.reference?.length ? `
        <div class="sst-work-ref">
          <strong>Compare su respuesta. Una buena respuesta considera:</strong>
          <ul>${w.reference.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          <span class="iui-xs">Si le faltó algo, complételo y guarde de nuevo: su expediente queda con la última versión.</span>
        </div>` : ''}
      ${w.fields.map((f, j) => `
        <label class="sst-work-field">
          <span class="sst-work-label">${esc(f.label)}</span>
          ${f.help ? `<span class="iui-xs iui-muted">${esc(f.help)}</span>` : ''}
          <textarea class="iui-input" rows="${f.minWords >= 40 ? 6 : 4}" data-min="${f.minWords}" name="f${j}">${esc(answers[j] || '')}</textarea>
          <span class="sst-work-tools"><span class="sst-wordcount iui-xs" data-for="f${j}"></span>${micButton('f' + j)}</span>
        </label>`).join('')}
      ${rubric ? `
        <fieldset class="sst-rubric">
          <legend class="sst-work-label">Antes de entregar, revise su proyecto con esta lista</legend>
          ${rubric.map((r, j) => `<label class="iui-checkbox-row"><input type="checkbox" name="r${j}" ${saved?.rubric?.[j] ? 'checked' : ''} /> <span class="iui-small">${esc(r)}</span></label>`).join('')}
        </fieldset>` : ''}
      <div class="sst-work-actions">
        <button class="iui-btn iui-btn-primary" type="submit">${saved ? 'Guardar cambios' : kind === 'project' ? 'Entregar proyecto' : 'Entregar taller'}</button>
        <span class="iui-xs iui-muted" aria-live="polite" data-status></span>
      </div>
    </form>`;
}

function bindWork(c, step) {
  root().querySelectorAll('form.sst-work').forEach((form) => {
    const update = () =>
      form.querySelectorAll('textarea').forEach((ta) => {
        const n = countWords(ta.value);
        const min = Number(ta.dataset.min);
        const el = form.querySelector(`[data-for="${ta.name}"]`);
        const q = n >= min ? textQualityError(ta.value) : '';
        el.textContent = q ? `⚠ ${q}` : `${n} de ${min} palabras mínimas`;
        el.classList.toggle('ok', n >= min && !q);
        el.classList.toggle('bad', !!q);
        ta.classList.toggle('is-invalid', !!q);
      });
    update();
    form.addEventListener('input', update);
    bindMics(form, update);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isAdmin()) return toast('Vista de administrador: las entregas no se registran.', 'info');
      const answers = [...form.querySelectorAll('textarea')].map((t) => t.value.trim());
      const short = [...form.querySelectorAll('textarea')].find((t) => countWords(t.value) < Number(t.dataset.min));
      if (short) {
        short.focus();
        return toast('Hay campos con menos palabras de las requeridas.', 'warning');
      }
      const tas = [...form.querySelectorAll('textarea')];
      const junk = tas.find((t) => textQualityError(t.value));
      if (junk) {
        junk.focus();
        return toast(textQualityError(junk.value), 'warning');
      }
      // La misma respuesta pegada en varios campos no vale
      const norm = (t) => t.value.trim().toLowerCase().replace(/\s+/g, ' ');
      const dup = tas.find((t, i) => norm(t).length > 15 && tas.some((o, k) => k < i && norm(o) === norm(t)));
      if (dup) {
        dup.focus();
        return toast('Esta respuesta es igual a otra del mismo taller. Responda cada pregunta por separado.', 'warning');
      }
      const rubric = [...form.querySelectorAll('.sst-rubric input')].map((x) => x.checked);
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true;
      try {
        await API.saveWork({ courseId: c.id, kind: form.dataset.kind, index: Number(form.dataset.index), answers, rubric });
        toast(form.dataset.kind === 'project' ? 'Proyecto entregado.' : 'Taller entregado.', 'success');
        renderCourse(c.id, step.id);
      } catch (err) {
        btn.disabled = false;
        toast(err.message, 'danger');
      }
    });
  });
}

export async function requestCertificate(courseId, btn) {
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<span class="iui-spinner"></span> Emitiendo constancia…`;
  }
  try {
    await API.issueCertificate(courseId);
    toast('¡Constancia emitida con código QR!', 'success');
    window.location.hash = `#course/${courseId}/evaluacion`;
  } catch (e) {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Emitir constancia';
    }
    toast(e.message || 'No se pudo emitir la constancia.', 'danger');
  }
}

// =====================================================================
// EVALUACIÓN
// =====================================================================
// Repaso dirigido: los temas donde falló, con enlace al módulo (sin mostrar respuestas)
function reviewHtml(c, review) {
  if (!Array.isArray(review) || !review.length) return '';
  const rows = review.filter((r) => c.modules[r.module]).slice(0, 6);
  return `
    <div class="sst-review">
      <h2 class="iui-h3">Temas para repasar</h2>
      <p class="iui-small iui-muted">Estos son los módulos donde más falló. Repáselos antes de volver a intentarlo.</p>
      <ol>${rows.map((r) => `
        <li>
          <a href="#course/${esc(c.id)}/m${r.module}"><strong>Módulo ${r.module + 1}. ${esc(cleanTitle(c.modules[r.module].title))}</strong></a>
          <span class="sst-review-bar" aria-hidden="true"><i style="width:${Math.round((r.wrong / r.total) * 100)}%"></i></span>
          <small>Falló ${r.wrong} de ${r.total} pregunta${r.total > 1 ? 's' : ''} de este tema</small>
        </li>`).join('')}</ol>
    </div>`;
}

export async function renderExam(courseId) {
  clearInterval(readTimer);
  const c = byId[courseId];
  if (!c || !hasAccess(courseId)) return (window.location.hash = '#catalog');
  root().innerHTML = `<div class="iui-card" aria-busy="true"><span class="iui-spinner"></span> Preparando la evaluación…</div>`;
  try {
    await ensureCourse(c);
  } catch (err) {
    root().innerHTML = `<div class="iui-alert iui-alert-danger">${esc(err.message)}</div><a class="iui-btn iui-btn-secondary" href="#course/${esc(courseId)}">Volver al curso</a>`;
    return;
  }
  // Preguntas del intento: el servidor las saca al azar del banco (examen + prácticas)
  let items = c.exam.map((q, i) => ({ k: 'e', i, o: q.options.map((_, j) => j) }));
  let st = null;
  if (!isAdmin()) {
    root().innerHTML = `<div class="iui-card" aria-busy="true"><span class="iui-spinner"></span> Preparando la evaluación…</div>`;
    st = await API.courseStatus(courseId);
    if (st?.exam?.passed) return (window.location.hash = `#course/${courseId}/evaluacion`);
    try {
      const r = await API.getExamOrder(courseId);
      // Compatibilidad: si el servidor aún no tiene el banco de preguntas, usa el examen completo
      items = Array.isArray(r.items) ? r.items : (r.order || []).map((o, i) => ({ k: 'e', i, o }));
    } catch (err) {
      root().innerHTML = `<div class="iui-alert iui-alert-danger">${esc(err.message)}</div><a class="iui-btn iui-btn-secondary" href="#course/${esc(courseId)}">Volver al curso</a>`;
      return;
    }
  }
  const qOf = (it) => (it.k === 'p' ? c.modules[it.i]?.practice : c.exam[it.i]) || { q: '', options: [] };
  const N = items.length;
  const left = st ? Math.max(0, st.exam.maxAttempts - st.exam.attemptsUsed) : 3;
  const draftKey = `sst_exam_draft_${courseId}`;

  root().innerHTML = `
    <section class="sst-exam">
      <a href="#course/${esc(courseId)}/evaluacion" class="iui-small">← Volver al curso</a>
      <h1 class="iui-h2">Evaluación: ${esc(c.title)}</h1>
      <p class="iui-muted">${N} preguntas al azar del banco del curso · aprueba con ${MIN_SCORE} % · este es su intento ${st ? st.exam.attemptsUsed + 1 : 1} de ${st ? st.exam.maxAttempts : 3}. La calificación la hace el servidor.</p>
      <div class="sst-exam-bar" id="exam-bar">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.35rem;">
          <span><strong id="answered">0</strong> de ${N} respondidas</span>
          <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" id="btn-first-missing">Ir a la primera sin responder</button>
        </div>
        ${progressBar(0, 'Preguntas respondidas')}
      </div>
      <form id="exam-form">
        ${items.map((it, i) => { const q = qOf(it); return `
          <fieldset class="sst-question" data-q-idx="${i}">
            <legend><span class="sst-qn">${i + 1}</span> ${esc(q.q)}</legend>
            <div class="sst-options">${it.o.map((k, j) => `<label class="sst-option"><input type="radio" name="q-${i}" value="${j}" required /><span>${esc(q.options[k])}</span></label>`).join('')}</div>
          </fieldset>`; }).join('')}
        <div class="sst-submit-box" id="submit-box">
          <button class="iui-btn iui-btn-primary sst-btn-lg" type="button" id="btn-review" disabled>Entregar evaluación</button>
        </div>
      </form>
      <div id="exam-result" aria-live="polite"></div>
    </section>`;

  const form = document.getElementById('exam-form');
  const count = () => items.filter((_, i) => form.querySelector(`input[name="q-${i}"]:checked`)).length;

  const syncExamProgress = () => {
    const n = count();
    document.getElementById('answered').textContent = n;
    document.querySelector('#exam-bar .sst-progress span').style.width = `${(n / N) * 100}%`;
    const b = document.getElementById('btn-review');
    if (b) b.disabled = n < N;
    const missBtn = document.getElementById('btn-first-missing');
    if (missBtn) missBtn.hidden = n >= N;
  };

  // Restaurar borrador guardado en sesión (protege contra recargas accidentales en celular)
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) || '{}');
    Object.entries(saved).forEach(([k, val]) => {
      const inp = form.querySelector(`input[name="${k}"][value="${val}"]`);
      if (inp) inp.checked = true;
    });
  } catch { /* noop */ }

  form.addEventListener('change', () => {
    const draft = {};
    items.forEach((_, i) => {
      const checked = form.querySelector(`input[name="q-${i}"]:checked`);
      if (checked) draft[`q-${i}`] = checked.value;
    });
    try { sessionStorage.setItem(draftKey, JSON.stringify(draft)); } catch { /* noop */ }
    syncExamProgress();
  });

  document.getElementById('btn-first-missing')?.addEventListener('click', () => {
    const idx = items.findIndex((_, i) => !form.querySelector(`input[name="q-${i}"]:checked`));
    if (idx >= 0) {
      form.querySelector(`[data-q-idx="${idx}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  function showSubmitButton() {
    const box = document.getElementById('submit-box');
    box.innerHTML = `<button class="iui-btn iui-btn-primary sst-btn-lg" type="button" id="btn-review" ${count() < N ? 'disabled' : ''}>Entregar evaluación</button>`;
    document.getElementById('btn-review').addEventListener('click', showConfirm);
  }

  function showConfirm() {
    if (isAdmin()) return toast('Vista de administrador: la evaluación no se registra.', 'info');
    document.getElementById('submit-box').innerHTML = `
      <div class="sst-confirm">
        <p><strong>¿Entregar ahora?</strong> Este intento cuenta. ${left - 1 > 0 ? `Si no aprueba, le quedarán ${left - 1} intento${left - 1 > 1 ? 's' : ''}.` : 'Es su último intento.'}</p>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button class="iui-btn iui-btn-primary" type="button" id="btn-submit">Sí, entregar</button>
          <button class="iui-btn iui-btn-ghost" type="button" id="btn-cancel">Revisar respuestas</button>
        </div>
      </div>`;
    document.getElementById('btn-cancel').addEventListener('click', showSubmitButton);
    document.getElementById('btn-submit').addEventListener('click', submit);
  }

  showSubmitButton();
  syncExamProgress();

  async function submit(e) {
    e.currentTarget.disabled = true;
    e.currentTarget.innerHTML = '<span class="iui-spinner"></span> Calificando…';
    const answers = items.map((_, i) => Number(form.querySelector(`input[name="q-${i}"]:checked`)?.value));
    let res;
    try {
      res = await API.submitExam(courseId, answers);
    } catch (err) {
      res = { ok: false, error: err.message };
    }
    if (!res || !res.ok) {
      toast(res?.error || 'No se pudo entregar la evaluación.', 'danger');
      return showSubmitButton();
    }
    try { sessionStorage.removeItem(draftKey); } catch { /* noop */ }
    form.remove();
    document.getElementById('exam-bar').remove();
    const reveal = (res.reveal || [])
      .map((r) => {
        const it = items[r.question - 1];
        const q = it ? qOf(it) : null;
        return `<li><span>${esc(q?.q || '')}</span><strong>${esc(q?.options?.[it?.o?.[r.correctIndex]] || '')}</strong></li>`;
      })
      .join('');
    const out = document.getElementById('exam-result');
    if (res.passed) {
      out.innerHTML = `
        <div class="sst-result ok"><strong>${esc(res.score)} %</strong><span>¡Aprobó la evaluación!</span></div>
        <p>Emita su constancia: queda registrada en el servidor con un código de verificación único.</p>
        <button class="iui-btn iui-btn-primary sst-btn-lg" id="btn-issue">Emitir constancia</button>
        ${reveal ? `<h2 class="iui-h3" style="margin-top:1.5rem;">Preguntas que falló</h2><ul class="sst-reveal">${reveal}</ul>` : ''}`;
      document.getElementById('btn-issue').addEventListener('click', (ev) => requestCertificate(courseId, ev.currentTarget));
    } else {
      out.innerHTML = `
        <div class="sst-result bad"><strong>${esc(res.score)} %</strong><span>No aprobó (mínimo ${esc(res.minPassingScore)} %)</span></div>
        <p>${res.attemptsLeft > 0
          ? `Le quedan <strong>${res.attemptsLeft}</strong> intento${res.attemptsLeft > 1 ? 's' : ''}. En el próximo intento las preguntas serán otras, sacadas al azar del banco del curso.`
          : 'Agotó los intentos. Solicite al administrador SST que habilite intentos nuevos.'}</p>
        ${reviewHtml(c, res.review)}
        ${reveal ? `<h2 class="iui-h3" style="margin-top:1.5rem;">Respuestas correctas de las preguntas que falló</h2><ul class="sst-reveal">${reveal}</ul>` : ''}
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          ${res.review?.length ? '' : `<a class="iui-btn iui-btn-secondary" href="#course/${esc(courseId)}/m0">Repasar el curso</a>`}
          ${res.attemptsLeft > 0 ? `<button class="iui-btn iui-btn-primary" id="btn-retry">Presentar de nuevo</button>` : ''}
        </div>`;
      document.getElementById('btn-retry')?.addEventListener('click', () => renderExam(courseId));
    }
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
