import { API } from './api.js';
import { APP_CONFIG } from './config.js';
import { COURSES as CATALOG_COURSES, LEGAL_CATEGORIES } from './catalog.js';
import { buildWompiCheckoutUrl, readTransactionIdFromUrl } from './payments.js';
import { esc, fmtCOP, fmtDate, fmtHours } from './dom.js';

const BUMP_MAP = {
  'trabajo-caliente': 'observador-fuego',
  'observador-fuego': 'trabajo-caliente',
  'seguridad-soldadura-corte': 'trabajo-caliente',
  'loto-bloqueo': 'riesgo-electrico-no-electricistas',
  'riesgo-electrico-no-electricistas': 'loto-bloqueo',
  'herramientas-electricas': 'riesgo-electrico-no-electricistas',
  'mecanica-basica': 'loto-bloqueo',
  'aparejador-cargas': 'almacenamiento-apilamiento-cargas',
  andamiero: 'aparejador-cargas',
  'almacenamiento-apilamiento-cargas': 'aparejador-cargas',
  'sustancias-quimicas': 'primeros-auxilios-svb',
  'manejo-amoniaco': 'sustancias-quimicas',
  'manipulacion-alimentos': 'sustancias-quimicas',
  copasst: 'comite-convivencia-laboral',
  'comite-convivencia-laboral': 'copasst',
  'primeros-auxilios-svb': 'brigada-emergencias',
  'brigada-emergencias': 'primeros-auxilios-svb'
};

const CART_KEY = 'sst_cart_v1';
const PENDING_KEY = 'sst_pending_order_v1';
const PENDING_TX_KEY = 'sst_pending_tx_v1';
const MAX_POLLS = 12; // ~2 minutos, cada 10 segundos
let pollTimer = null;
const root = () => document.getElementById('app-root');
const staticInfo = Object.fromEntries(CATALOG_COURSES.map((c) => [c.id, c]));
const CATALOG_ORDER = CATALOG_COURSES.map((c) => c.id);
const LOADING = `<div class="iui-card"><span class="iui-spinner"></span> Cargando…</div>`;

export function getCart() {
  try {
    const c = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    return { items: Array.isArray(c.items) ? c.items : [], bundleId: c.bundleId || '' };
  } catch {
    return { items: [], bundleId: '' };
  }
}
export function saveCart(c) {
  localStorage.setItem(CART_KEY, JSON.stringify(c));
  window.dispatchEvent(new CustomEvent('sst:cart'));
}

// Agrega un curso suelto. Si había un paquete, el curso reemplaza la selección del paquete.
export function addToCart(id) {
  const c = getCart();
  if (c.bundleId) {
    c.bundleId = '';
    c.items = [];
  }
  if (!c.items.includes(id)) c.items.push(id);
  saveCart(c);
  API.track('carrito');
}

// Alterna un curso en el carrito (devuelve true si quedó agregado, false si se quitó)
export function toggleCourseInCart(id) {
  const c = getCart();
  if (c.bundleId) {
    c.bundleId = '';
    c.items = [];
  }
  const adding = !c.items.includes(id);
  c.items = adding ? [...c.items, id] : c.items.filter((x) => x !== id);
  saveCart(c);
  if (adding) API.track('carrito');
  return adding;
}

// Alterna un paquete en el carrito (devuelve true si quedó seleccionado)
export function toggleBundleInCart(bundleId) {
  const c = getCart();
  const adding = c.bundleId !== bundleId;
  c.bundleId = adding ? bundleId : '';
  c.items = [];
  saveCart(c);
  if (adding) API.track('carrito');
  return adding;
}

export function cartCount() {
  const c = getCart();
  return c.bundleId ? 1 : c.items.length;
}

function emptyState(message, linkHref, linkText) {
  root().innerHTML = `
    <div class="iui-empty">${esc(message)}
      ${linkHref ? `<br/><a href="${linkHref}" class="iui-btn iui-btn-primary" style="margin-top:1rem;">${esc(linkText)}</a>` : ''}
    </div>`;
}

// Un paquete reemplaza la selección individual. Se descuentan los cursos que el alumno ya tiene.
function effectiveTotals(cat, cart) {
  const bundle = cat.bundles.find((b) => b.id === cart.bundleId) || null;
  const titles = Object.fromEntries(cat.courses.map((c) => [c.id, c]));
  const owned = new Set(API.getSession()?.allowedCourses || []);
  const ids = (bundle ? bundle.courses : cart.items).filter((id) => titles[id] && !owned.has(id));
  const subtotal = ids.reduce((s, id) => s + titles[id].price, 0);
  const discount = bundle ? Math.round((subtotal * bundle.percent) / 100) : 0;
  return { bundle, titles, ids, subtotal, discount, total: subtotal - discount };
}

// ----- Carrito de compras -----
export async function renderStore() {
  root().innerHTML = LOADING;
  const cat = await API.getCatalog();
  if (!cat) return emptyState('El carrito necesita conexión con el servidor. Intente más tarde.', '#catalog', 'Volver a los cursos');

  const cart = getCart();
  const t = effectiveTotals(cat, cart);

  // Sugerencia inteligente de paquete si el comprador lleva cursos sueltos incluidos en algún paquete
  let suggestedBundle = null;
  if (!cart.bundleId && t.ids.length > 0 && Array.isArray(cat.bundles)) {
    let bestOverlap = 0;
    for (const b of cat.bundles) {
      const overlap = t.ids.filter((id) => b.courses.includes(id)).length;
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        suggestedBundle = b;
      }
    }
  }
  const sbSubtotal = suggestedBundle ? suggestedBundle.courses.reduce((s, id) => s + (t.titles[id]?.price || 150000), 0) : 0;
  const sbTotal = suggestedBundle ? Math.round(sbSubtotal * (1 - suggestedBundle.percent / 100)) : 0;

  root().innerHTML = `
    <section style="max-width:820px; margin:0 auto;">
      <a href="#catalog" class="iui-small">← Seguir explorando cursos y paquetes</a>
      <h1 class="iui-h1" style="margin-top:0.5rem;">Tu carrito de compras</h1>
      <p class="iui-muted">Revisa los cursos seleccionados antes de continuar al pago seguro con Wompi (PSE, Nequi o Tarjeta).</p>
      ${cat.storeReady ? '' : `<div class="iui-alert iui-alert-warning">Los pagos en línea se habilitan cuando el administrador termine la configuración de Wompi.</div>`}

      ${t.ids.length === 0 ? `
        <div class="iui-card" style="text-align:center; padding:2rem 1.25rem; margin-top:1rem;">
          <p class="iui-h3" style="margin:0 0 0.4rem;">Tu carrito está vacío</p>
          <p class="iui-small iui-muted" style="margin:0 0 1.25rem;">Selecciona uno o varios cursos, o un paquete con 20 % de descuento desde el catálogo.</p>
          <a href="#catalog" class="iui-btn iui-btn-primary">Ver cursos y paquetes</a>
        </div>
      ` : `
        <div class="iui-card" style="margin-top:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
            <strong class="iui-h3" style="margin:0;">${t.bundle ? esc(t.bundle.name) : `${t.ids.length} curso${t.ids.length > 1 ? 's' : ''} seleccionado${t.ids.length > 1 ? 's' : ''}`}</strong>
            ${t.bundle ? `<span class="iui-badge iui-badge-success">Ahorro ${t.bundle.percent}% incluido</span>` : ''}
          </div>
          <ul style="list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:0.6rem;">
            ${t.ids.map((id) => {
              const c = t.titles[id];
              return `
                <li style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; padding:0.75rem 0.9rem; border:1px solid var(--iui-border); border-radius:0.65rem; background:var(--iui-surface-alt);">
                  <div>
                    <strong style="display:block; font-size:0.95rem;">${esc(c?.title || id)}</strong>
                    <span class="iui-xs iui-muted">${fmtHours(c?.hours || 2)} · Acceso 12 meses · Constancia QR</span>
                  </div>
                  <div style="display:flex; align-items:center; gap:0.75rem; flex-shrink:0;">
                    <strong>${fmtCOP(c?.price || 0)}</strong>
                    ${!t.bundle ? `<button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-course="${esc(id)}" aria-label="Quitar curso">Quitar</button>` : ''}
                  </div>
                </li>`;
            }).join('')}
          </ul>
          <div style="margin-top:1.1rem; padding-top:1rem; border-top:1px solid var(--iui-border); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
            <div>
              ${t.bundle ? `<div class="iui-small iui-muted">Subtotal: <s>${fmtCOP(t.subtotal)}</s> · Descuento: -${fmtCOP(t.discount)}</div>` : ''}
              <div style="font-size:1.35rem; font-weight:800;">Total: ${fmtCOP(t.total)} <span class="iui-xs iui-muted" style="font-weight:500;">COP (antes de cupón)</span></div>
            </div>
            <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
              <button class="iui-btn iui-btn-ghost" id="btn-clear-cart">Vaciar carrito</button>
              <button class="iui-btn iui-btn-primary sst-btn-lg" id="btn-go-checkout" ${cat.storeReady ? '' : 'disabled'}>Continuar al pago →</button>
            </div>
          </div>
        </div>
        ${suggestedBundle ? `
        <div class="sst-upsell-banner" style="margin-top:1rem;">
          <div>
            <span class="iui-badge iui-badge-success">Ahorra ${suggestedBundle.percent} % en paquete</span>
            <strong style="display:block; margin-top:0.35rem;">Llévalo dentro del ${esc(suggestedBundle.name)}</strong>
            <p class="iui-xs iui-muted" style="margin:0.2rem 0 0;">Incluye ${suggestedBundle.courses.length} cursos completos por <strong>${fmtCOP(sbTotal)}</strong> (en vez de <s>${fmtCOP(sbSubtotal)}</s>).</p>
          </div>
          <button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-bundle="${esc(suggestedBundle.id)}">Cambiar al paquete →</button>
        </div>` : ''}
      `}

      <a class="sst-co-banner" href="#empresas" style="margin-top:1.25rem;">
        <span><strong>¿Compra para su empresa?</strong> Cupos por cantidad con 10 % o 20 % de descuento por volumen y panel de seguimiento.</span>
        <span class="iui-btn iui-btn-primary iui-btn-sm">Ver planes →</span>
      </a>
    </section>`;

  root().querySelectorAll('[data-course]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.dataset.course;
      const c = getCart();
      if (c.bundleId) {
        c.bundleId = '';
        c.items = [];
      }
      c.items = c.items.includes(id) ? c.items.filter((x) => x !== id) : [...c.items, id];
      saveCart(c);
      renderStore();
    })
  );

  root().querySelectorAll('[data-bundle]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.dataset.bundle;
      const c = getCart();
      c.bundleId = c.bundleId === id ? '' : id;
      c.items = [];
      saveCart(c);
      renderStore();
    })
  );

  document.getElementById('btn-clear-cart')?.addEventListener('click', () => {
    saveCart({ items: [], bundleId: '' });
    renderStore();
  });
  document.getElementById('btn-go-checkout')?.addEventListener('click', () => {
    window.location.hash = '#checkout';
  });
}

// ----- Checkout: primero el resumen y el total; luego los datos y el consentimiento -----
export async function renderCheckout() {
  const cart = getCart();
  if (!cart.items.length && !cart.bundleId) return emptyState('Su carrito está vacío.', '#store', 'Ir a la tienda');

  root().innerHTML = LOADING;
  const cat = await API.getCatalog();
  if (!cat || !cat.storeReady) return emptyState('La tienda no está disponible en este momento. Intente más tarde.', '#store', 'Volver a la tienda');
  const t = effectiveTotals(cat, cart);
  if (!t.ids.length) return emptyState('Ya tiene habilitados los cursos de su carrito.', '#catalog', 'Ir a mis cursos');

  const session = API.getSession();
  const prefill = session?.role === 'student' ? session : {};
  const priceMap = Object.fromEntries((cat.courses || []).map((c) => [c.id, c.price]));
  const bumpId = !t.bundle ? t.ids.map((id) => BUMP_MAP[id]).find((bid) => bid && !t.ids.includes(bid) && staticInfo[bid] && priceMap[bid]) : null;
  const bumpCourse = bumpId ? staticInfo[bumpId] : null;
  const waNum = String(APP_CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
  const waCheckoutHref = waNum.length >= 10
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(`Hola Carlos, tengo una duda antes de pagar en línea (${t.ids.map((id) => t.titles[id]?.title || id).join(', ')}).`)}`
    : '';

  root().innerHTML = `
    <section style="max-width:620px; margin:0 auto;">
      <div class="iui-card" style="margin-bottom:1rem;">
        <h2 class="iui-h3" style="margin-top:0;">Resumen de su compra</h2>
        <ul class="iui-small" style="padding-left:1.1rem;">${t.ids.map((id) => `<li>${esc(t.titles[id].title)} — ${fmtCOP(t.titles[id].price)}</li>`).join('')}</ul>
        <div class="iui-small">Subtotal ${fmtCOP(t.subtotal)}${t.bundle ? ` · Descuento paquete −${fmtCOP(t.discount)}` : ''}</div>
        <div><strong>Total neto (sin IVA): ${fmtCOP(t.total)}</strong></div>
        <p class="iui-xs iui-muted" style="margin:0.5rem 0 0;">Precios en COP · No Responsable de IVA (0 % IVA). Acceso inmediato 24/7 durante 12 meses.</p>
      </div>

      ${bumpCourse ? `
      <div class="sst-order-bump">
        <div class="sst-ob-body">
          <span class="sst-ob-badge">Complemento recomendado</span>
          <strong>¿Quieres añadir ${esc(bumpCourse.title)}?</strong>
          <p class="iui-xs iui-muted" style="margin:0.2rem 0 0;">${fmtHours(bumpCourse.hours)} · Constancia PDF + QR · Solo <strong>${fmtCOP(priceMap[bumpId])}</strong></p>
        </div>
        <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" id="btn-order-bump" data-bump="${esc(bumpId)}">+ Añadir en 1 clic</button>
      </div>` : ''}

      <div class="iui-card">
        <span class="iui-badge iui-badge-primary" style="width:fit-content;">Pago seguro con Wompi</span>
        <h1 class="iui-h2" style="margin-top:0.25rem;">Datos para la compra y el acceso</h1>
        <p class="iui-small iui-muted">Solo 3 datos obligatorios. Al confirmarse el pago te enviamos el acceso inmediato a tu correo.</p>
        <div id="checkout-error" class="iui-alert iui-alert-danger" style="display:none;"></div>
        <form id="checkout-form">
          <div class="iui-field"><label class="iui-label" for="co-name">Nombre completo *</label>
            <input class="iui-input" id="co-name" name="fullName" required value="${esc(prefill.fullName || '')}" /></div>
          <div class="iui-field"><label class="iui-label" for="co-doc">Cédula / Documento *</label>
            <input class="iui-input" id="co-doc" name="documentId" inputmode="numeric" required value="${esc(prefill.documentId || '')}" /></div>
          <div class="iui-field"><label class="iui-label" for="co-email">Correo electrónico *</label>
            <input class="iui-input" id="co-email" name="email" type="email" required value="${esc(prefill.email || '')}" /></div>
          <div class="iui-field"><label class="iui-label" for="co-company">Empresa (opcional)</label>
            <input class="iui-input" id="co-company" name="company" value="${esc(prefill.company || '')}" /></div>
          <details class="sst-co-pass-toggle">
            <summary>¿Ya tienes cuenta en la plataforma? Ingresa tu contraseña aquí</summary>
            <div class="iui-field" style="margin-top:0.55rem;"><label class="iui-label" for="co-pass">Contraseña actual</label>
              <input class="iui-input" id="co-pass" name="password" type="password" autocomplete="current-password" placeholder="Déjela vacía si es su primera compra" />
            </div>
          </details>
          <div class="iui-field"><label class="iui-label" for="co-code">Cupón de descuento (opcional)</label>
            <div style="display:flex; gap:0.5rem;">
              <input class="iui-input" id="co-code" name="discountCode" style="text-transform:uppercase;" />
              <button type="button" class="iui-btn" id="btn-coupon">Aplicar</button>
            </div>
            <p class="iui-xs" id="co-preview" style="margin:0.35rem 0 0;"></p></div>

          <label class="iui-checkbox-row" style="margin-bottom:0.5rem;">
            <input type="checkbox" name="privacy" required />
            <span class="iui-xs">Autorizo el tratamiento de mis datos según la <a href="#legal-privacy" target="_blank" rel="noopener">Política de Privacidad (Ley 1581/2012)</a>.</span>
          </label>
          <label class="iui-checkbox-row" style="margin-bottom:0.85rem;">
            <input type="checkbox" name="terms" required />
            <span class="iui-xs">Acepto los <a href="#legal-terms" target="_blank" rel="noopener">Términos de Uso</a>, el <a href="#legal-refunds" target="_blank" rel="noopener">alcance formativo y la política de devoluciones</a>.</span>
          </label>

          <div class="sst-pay-trust">
            <span>Nequi · PSE · Bancolombia · Visa/MC</span>
            <span>Total neto sin IVA · Retracto Ley 1480 · Licencia SST Res. 36688-2026</span>
          </div>

          <button type="submit" class="iui-btn iui-btn-primary" id="btn-pay" style="width:100%;">Pagar seguro ${fmtCOP(t.total)}</button>
        </form>
        <p class="iui-xs iui-muted" style="margin-top:0.75rem;">El pago se procesa en Wompi. Esta plataforma no guarda datos de tarjetas.${waCheckoutHref ? ` · <a href="${esc(waCheckoutHref)}" target="_blank" rel="noopener"><strong>¿Problemas con Nequi/PSE? Escríbenos por WhatsApp</strong></a>` : ''}</p>
      </div>
    </section>`;

  document.getElementById('btn-order-bump')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.bump;
    if (id) {
      addToCart(id);
      renderCheckout();
    }
  });

  document.getElementById('btn-coupon')?.addEventListener('click', async () => {
    const out = document.getElementById('co-preview');
    const code = document.getElementById('co-code').value.trim().toUpperCase();
    out.textContent = '';
    if (!code) return;
    try {
      const r = await API.previewCoupon({ items: cart.items, bundleId: cart.bundleId, discountCode: code });
      out.textContent = r.discountApplied
        ? `Cupón aplicado. Total estimado: ${fmtCOP(r.amount)}. El total final se confirma en Wompi.`
        : 'Este cupón no aplica a su compra.';
    } catch (ex) {
      out.textContent = ex.message;
    }
  });

  document.getElementById('checkout-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('checkout-error');
    const btn = document.getElementById('btn-pay');
    errBox.style.display = 'none';
    btn.disabled = true;
    btn.innerHTML = `<span class="iui-spinner"></span> Preparando pago…`;

    const fd = new FormData(e.target);
    try {
      const order = await API.createOrder({
        items: cart.items,
        bundleId: cart.bundleId,
        discountCode: String(fd.get('discountCode') || '').trim().toUpperCase(),
        consent: { privacyPolicy: fd.get('privacy') === 'on', termsOfUse: fd.get('terms') === 'on' },
        buyer: {
          fullName: fd.get('fullName'),
          documentId: fd.get('documentId'),
          email: String(fd.get('email')).trim().toLowerCase(),
          company: fd.get('company'),
          password: fd.get('password')
        }
      });
      localStorage.setItem(PENDING_KEY, JSON.stringify({ reference: order.reference, at: Date.now() }));
      window.location.href = buildWompiCheckoutUrl(order);
    } catch (err) {
      errBox.textContent = err.message;
      errBox.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Continuar al pago seguro';
    }
  });
}

// ----- Retorno desde Wompi -----
export async function renderPaymentReturn() {
  // Primero se lee el id de la transacción; luego se limpia la URL
  const txId = readTransactionIdFromUrl();
  history.replaceState(null, '', window.location.pathname + window.location.hash);
  root().innerHTML = `<div class="iui-card" id="pay-status"><span class="iui-spinner"></span> Verificando su pago con Wompi…</div>`;

  if (!txId) return emptyState('No recibimos la referencia del pago. Revise "Mis compras" en unos minutos.', '#orders', 'Mis compras');
  localStorage.setItem(PENDING_TX_KEY, txId);
  return checkPayment(txId, 0);
}

async function checkPayment(txId, attempt) {
  clearTimeout(pollTimer); // una sola cadena de sondeo a la vez
  // Si el alumno ya salió de la pantalla, no se redibuja nada
  if (!document.getElementById('pay-status')) return;
  const res = await API.confirmPayment(txId);

  if (!res || !res.ok) {
    return paymentView(
      `<div class="iui-alert iui-alert-danger">No pudimos confirmar el pago ahora. ${esc(res?.error || '')}</div>
       <button class="iui-btn iui-btn-primary" id="btn-retry-pay">Reintentar verificación</button>`,
      txId
    );
  }

  if (res.status === 'PAGADO') {
    localStorage.removeItem(PENDING_KEY);
    localStorage.removeItem(PENDING_TX_KEY);
    localStorage.removeItem(CART_KEY);
    await API.refreshSession();
    const logged = !!API.getSession();
    const isSeats = res.kind === 'seats';
    return paymentView(`
      <span class="iui-badge iui-badge-success" style="width:fit-content;">Pago aprobado</span>
      <h1 class="iui-h2" style="margin-top:0.25rem;">¡Compra realizada con éxito!</h1>
      <p>${isSeats ? 'Sus cupos empresariales ya están disponibles para asignar a sus trabajadores.' : 'Sus cursos ya están habilitados para comenzar de inmediato.'}</p>
      <p class="iui-small iui-muted">Le enviamos la confirmación a su correo. Si es su primera compra, revise también la carpeta de <strong>Spam o Promociones</strong> para abrir el enlace y crear su contraseña.</p>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:1rem;">
        ${isSeats
          ? `<a href="#mi-empresa" class="iui-btn iui-btn-primary">Ir a Mi empresa y asignar cupos</a>`
          : `<a href="${logged ? '#catalog' : '#login'}" class="iui-btn iui-btn-primary">${logged ? 'Ir a mis cursos' : 'Ingresar para empezar'}</a>`}
        <a href="#orders" class="iui-btn iui-btn-secondary">Ver mis compras</a>
      </div>`);
  }

  if (res.status === 'PENDIENTE' && attempt < MAX_POLLS) {
    pollTimer = setTimeout(() => checkPayment(txId, attempt + 1), 10000);
    return paymentView(`
      <span class="iui-badge iui-badge-warning" style="width:fit-content;">Pago en proceso</span>
      <h1 class="iui-h2" style="margin-top:0.25rem;">Estamos esperando la confirmación de Wompi</h1>
      <p>Esta pantalla se actualiza sola. Sus cursos se habilitarán en cuanto el pago sea aprobado. No vuelva a pagar.</p>
      <button class="iui-btn iui-btn-secondary" id="btn-retry-pay">Actualizar estado ahora</button>`, txId);
  }

  if (res.status === 'PENDIENTE') {
    return paymentView(`
      <span class="iui-badge iui-badge-warning" style="width:fit-content;">Pago pendiente</span>
      <p>Todavía no recibimos la confirmación. Revise "Mis compras" en unos minutos. No vuelva a pagar mientras esté pendiente.</p>
      <a href="#orders" class="iui-btn iui-btn-primary">Ver mis compras</a>`, txId);
  }

  if (res.status === 'REVISAR') {
    return paymentView(`
      <span class="iui-badge iui-badge-danger" style="width:fit-content;">En revisión</span>
      <p>El monto recibido no coincide con su pedido. No pague de nuevo: el equipo revisará el caso y le escribirá a su correo.</p>
      <a href="#orders" class="iui-btn iui-btn-secondary">Ver mis compras</a>`);
  }

  return paymentView(`
    <span class="iui-badge iui-badge-danger" style="width:fit-content;">No aprobado</span>
    <p>El pago no fue aprobado. Puede intentar de nuevo con otro medio de pago.</p>
    <a href="#store" class="iui-btn iui-btn-primary">Volver a la tienda</a>`);
}

function paymentView(bodyHtml, txId) {
  root().innerHTML = `<div class="iui-card" id="pay-status" style="max-width:620px; margin:0 auto;">${bodyHtml}</div>`;
  document.getElementById('btn-retry-pay')?.addEventListener('click', () => {
    if (txId) checkPayment(txId, 0);
  });
}

// ----- Mis compras -----
export async function renderOrders() {
  const session = API.getSession();
  if (!session || session.role === 'admin') return emptyState('Inicie sesión para ver sus compras.', '#login', 'Ingresar');
  root().innerHTML = LOADING;
  const orders = await API.getMyOrders();
  const pendingTx = localStorage.getItem(PENDING_TX_KEY);
  const badge = {
    PAGADO: 'iui-badge-success',
    PENDIENTE: 'iui-badge-warning',
    RECHAZADO: 'iui-badge-danger',
    REVISAR: 'iui-badge-danger',
    ANULADO: 'iui-badge-danger'
  };
  const label = {
    PAGADO: 'Pagado',
    PENDIENTE: 'Pendiente',
    RECHAZADO: 'Rechazado',
    REVISAR: 'En revisión',
    ANULADO: 'Anulado / reembolsado'
  };

  root().innerHTML = `
    <section>
      <h1 class="iui-h1">Mis compras</h1>
      ${
        orders.length === 0
          ? `<div class="iui-empty">Aún no tiene compras. <br/><a href="#store" class="iui-btn iui-btn-primary" style="margin-top:1rem;">Ir a la tienda</a></div>`
          : `<div class="iui-grid">${orders
              .map(
                (o) => `
              <article class="iui-card">
                <div style="display:flex; justify-content:space-between; gap:0.5rem;">
                  <strong>${esc(o.orderId)}</strong>
                  <span class="iui-badge ${badge[o.status] || 'iui-badge-neutral'}">${esc(label[o.status] || o.status)}</span>
                </div>
                <div class="iui-small iui-muted">${fmtDate(o.createdAt)} · ${fmtCOP(o.amount)}</div>
                <ul class="iui-small" style="margin:0; padding-left:1.1rem;">${o.items
                  .map((id) => `<li>${esc(staticInfo[id]?.title || id)}</li>`)
                  .join('')}</ul>
                ${o.status === 'PENDIENTE' && pendingTx ? `<button class="iui-btn iui-btn-secondary iui-btn-sm btn-check-pay">Verificar pago</button>` : ''}
              </article>`
              )
              .join('')}</div>`
      }
    </section>`;

  root().querySelectorAll('.btn-check-pay').forEach((btn) =>
    btn.addEventListener('click', async () => {
      await API.confirmPayment(pendingTx);
      renderOrders();
    })
  );
}
