/**
 * Empresas: compra de cupos por cantidad (con descuento por volumen), canje de códigos por los
 * trabajadores y panel del responsable SST con el avance y las constancias de su equipo.
 */
import { API } from './api.js';
import { APP_CONFIG } from './config.js';
import { COURSES } from './catalog.js';
import { buildWompiCheckoutUrl } from './payments.js';
import { esc, fmtCOP, fmtDate, fmtHours, root, toast } from './dom.js';
import { buildVerifyUrl, generateCertificatePDF } from './certificate.js';
import { downloadWorkersTemplateXlsx, downloadReportXlsx, parseWorkersSpreadsheet } from './excel.js';
import { zipSync } from '../vendor/fflate.mjs';

function validityStatus(row) {
  if (!row?.passed) return null;
  const ref = row.expiresAt
    ? new Date(row.expiresAt)
    : row.certificate?.issuedAt
      ? new Date(new Date(row.certificate.issuedAt).getTime() + 365 * 86400000)
      : null;
  if (!ref || Number.isNaN(ref.getTime())) return { state: 'vigente', label: 'Vigente', daysLeft: 365 };
  const daysLeft = Math.ceil((ref.getTime() - Date.now()) / 86400000);
  if (daysLeft < 0) return { state: 'vencido', label: `Vencido (${Math.abs(daysLeft)} d)`, daysLeft };
  if (daysLeft <= 30) return { state: 'por-vencer', label: `Por vencer (${daysLeft} d)`, daysLeft };
  return { state: 'vigente', label: `Vigente (${daysLeft} d)`, daysLeft };
}

const PENDING_KEY = 'sst_pending_order_v1';
const LOADING = `<div class="iui-card"><span class="iui-spinner"></span> Cargando…</div>`;

function legalChecks() {
  return `
    <label class="iui-checkbox-row" style="margin-bottom:0.5rem;">
      <input type="checkbox" name="privacy" required />
      <span class="iui-xs">Autorizo el tratamiento de datos según la <a href="#legal-privacy" target="_blank" rel="noopener">Política de Privacidad (Ley 1581/2012)</a>.</span>
    </label>
    <label class="iui-checkbox-row" style="margin-bottom:1rem;">
      <input type="checkbox" name="terms" required />
      <span class="iui-xs">Acepto los <a href="#legal-terms" target="_blank" rel="noopener">Términos de Uso</a> y la <a href="#legal-refunds" target="_blank" rel="noopener">política de devoluciones</a>.</span>
    </label>`;
}

// ---------------------------------------------------------------------
// Compra para empresas
// ---------------------------------------------------------------------
export async function renderCompanyStore() {
  root().innerHTML = LOADING;
  const cat = await API.getCatalog();
  const prices = Object.fromEntries((cat?.courses || []).map((c) => [c.id, c.price]));
  const tiers = cat?.volumeTiers || [{ min: 30, percent: 20 }, { min: 10, percent: 10 }];
  const minSeats = cat?.minSeats || 2;
  const ready = !!(cat && cat.storeReady);
  const session = API.getSession();
  const prefill = session?.role === 'student' ? session : {};
  const tierBadges = [...tiers].sort((a, b) => a.min - b.min).map((t) => `<span class="sst-co-tier-pill"><strong>${t.percent} %</strong> desde ${t.min} cupos</span>`).join('');

  root().innerHTML = `
    <section class="sst-co-hero sst-co-hero-pro">
      <div class="sst-co-hero-head">
        <span class="sst-eyebrow sst-co-eyebrow">Soluciones corporativas · SG-SST</span>
        <h1 class="sst-hero-title sst-co-title">Capacite a su equipo y siga su avance desde un solo panel</h1>
        <p class="sst-hero-sub sst-co-sub">Compre los cupos que necesita, asígnelos con un código a sus trabajadores, controle quién aprobó y descargue evidencias auditables al instante.</p>
      </div>
      <div class="sst-co-cards">
        <div class="sst-co-bcard">
          <span class="sst-co-bico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
          </span>
          <div>
            <strong>Control en tiempo real</strong>
            <span>Vea el avance y estado de aprobación de cada trabajador.</span>
          </div>
        </div>
        <div class="sst-co-bcard">
          <span class="sst-co-bico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>
          </span>
          <div>
            <strong>Un código por cupo</strong>
            <span>Asigne los cupos al instante a quien usted decida.</span>
          </div>
        </div>
        <div class="sst-co-bcard">
          <span class="sst-co-bico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>
          </span>
          <div>
            <strong>Listo para auditorías</strong>
            <span>Reporte descargable en Excel y constancias con código QR.</span>
          </div>
        </div>
        <div class="sst-co-bcard sst-co-bcard-accent">
          <span class="sst-co-bico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          </span>
          <div>
            <strong>Descuento por volumen</strong>
            <div class="sst-co-tier-pills">${tierBadges}</div>
          </div>
        </div>
      </div>
    </section>

    ${ready ? '' : `<div class="iui-alert iui-alert-warning">La tienda no está disponible en este momento. Puede preparar su cotización y escribirnos.</div>`}

    <section class="sst-co-grid">
      <div class="iui-card">
        <h2 class="iui-h3" style="margin-top:0;">1. ¿Cuántos cupos de cada curso?</h2>
        <div class="sst-co-presets" aria-label="Perfiles rápidos de cotización">
          <span class="iui-xs iui-muted">Selección rápida:</span>
          <button type="button" class="sst-gas-qbtn" data-co-preset="brigada">Brigada (15 cupos)</button>
          <button type="button" class="sst-gas-qbtn" data-co-preset="alto-riesgo">Alto Riesgo (20 cupos)</button>
          <button type="button" class="sst-gas-qbtn" data-co-preset="comites">Comités SG-SST (10 cupos)</button>
          <button type="button" class="sst-gas-qbtn" data-co-preset="clear">Limpiar</button>
        </div>
        <div class="sst-co-list">
          ${COURSES.filter((c) => c.id !== 'loto-operarios' && c.id !== 'aislamiento-energias-avanzado').map((c) => `
            <label class="sst-co-row">
              <span class="sst-co-course"><strong>${esc(c.title)}</strong><span class="iui-xs iui-muted">${fmtHours(c.hours)} · ${prices[c.id] ? fmtCOP(prices[c.id]) + ' por cupo' : ''}</span></span>
              <input class="iui-input sst-co-qty" type="number" min="0" max="500" step="1" inputmode="numeric" value="0" data-course="${esc(c.id)}" aria-label="Cupos de ${esc(c.title)}" />
            </label>`).join('')}
        </div>
      </div>

      <div class="iui-card sst-co-summary">
        <h2 class="iui-h3" style="margin-top:0;">2. Resumen de cupos</h2>
        <div id="co-quote" class="sst-co-quote"><p class="iui-muted iui-small">Indique la cantidad de cupos.</p></div>

        <div class="sst-co-mode-tabs" role="tablist" aria-label="Modo cotizar o comprar">
          <button type="button" class="sst-co-mtab active" data-co-mode="quote" role="tab" aria-selected="true">Cotizar (PDF / WhatsApp)</button>
          <button type="button" class="sst-co-mtab" data-co-mode="pay" role="tab" aria-selected="false">Comprar en línea</button>
        </div>

        <!-- MODO 1: COTIZADOR FORMAL (SIN PAGO) -->
        <div id="co-panel-quote">
          <p class="iui-xs iui-muted" style="margin:0 0 0.75rem;">Genere una <strong>propuesta comercial en PDF</strong> con logo, precios netos (<strong>sin IVA</strong>), descuentos y el <strong>temario completo de cada curso cotizado</strong> para presentar a compras o gerencia.</p>
          <div class="iui-field"><label class="iui-label" for="cq-company">Empresa</label><input class="iui-input" id="cq-company" placeholder="Nombre de la empresa" value="${esc(prefill.company && prefill.company !== 'Independiente' ? prefill.company : '')}" /></div>
          <div class="iui-field"><label class="iui-label" for="cq-nit">NIT de la empresa</label><input class="iui-input" id="cq-nit" placeholder="Ej: 900.123.456-7" /></div>
          <div class="iui-field"><label class="iui-label" for="cq-contact">Persona de contacto</label><input class="iui-input" id="cq-contact" placeholder="Nombre y cargo" value="${esc(prefill.fullName || '')}" /></div>
          <div class="iui-field"><label class="iui-label" for="cq-phone">WhatsApp / Celular</label><input class="iui-input" id="cq-phone" type="tel" inputmode="tel" placeholder="Ej: 311 000 0000" value="${esc(prefill.phone || '')}" /></div>
          <div class="iui-field"><label class="iui-label" for="cq-email">Correo de contacto</label><input class="iui-input" id="cq-email" type="email" placeholder="correo@empresa.com" value="${esc(prefill.email || '')}" /></div>
          <label class="iui-checkbox-row" style="margin-top:0.6rem;"><input type="checkbox" id="cq-consent" />
            <span class="iui-xs">Opcional: autorizo que guarden estos datos para enviarme la propuesta y contactarme por correo o WhatsApp, según la <a href="#legal-privacy" target="_blank" rel="noopener">Política de Privacidad</a> (Ley 1581 de 2012). Sin esta autorización, la cotización se genera igual y sus datos no se guardan.</span></label>
          <div style="display:flex; flex-direction:column; gap:0.55rem; margin-top:0.85rem;">
            <button type="button" class="iui-btn iui-btn-primary" id="ce-pdf" style="width:100%;"><svg class="sst-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> Descargar Cotización Formal (PDF)</button>
            <button type="button" class="iui-btn iui-btn-secondary" id="ce-wa" style="width:100%;"><svg class="sst-wa-ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42zM12.07 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.9a9.85 9.85 0 0 1 2.9 7c0 5.47-4.45 9.88-9.91 9.88zm5.43-7.42c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.48-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg> Enviar cotización por WhatsApp</button>
            <button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" id="ce-transfer" style="width:100%;">Pagar por transferencia (Solicitar Cuenta de Cobro + RUT + PILA)</button>
          </div>
        </div>

        <!-- MODO 2: COMPRA Y PAGO EN LÍNEA (SEPARADO) -->
        <div id="co-panel-pay" hidden>
          <p class="iui-xs iui-muted" style="margin:0 0 0.75rem;">Con esta cuenta usted administra los cupos y descarga reportes. Si es nueva, le enviaremos un enlace al correo para crear la contraseña.</p>
          <div id="co-error" class="iui-alert iui-alert-danger" style="display:none;"></div>
          <form id="co-form">
            <div class="iui-field"><label class="iui-label" for="ce-company">Empresa *</label><input class="iui-input" id="ce-company" name="company" required value="${esc(prefill.company && prefill.company !== 'Independiente' ? prefill.company : '')}" /></div>
            <div class="iui-field"><label class="iui-label" for="ce-nit">NIT de la empresa</label><input class="iui-input" id="ce-nit" name="companyNit" placeholder="Ej: 900.123.456-7" /></div>
            <div class="iui-field"><label class="iui-label" for="ce-name">Nombre del responsable *</label><input class="iui-input" id="ce-name" name="fullName" required value="${esc(prefill.fullName || '')}" /></div>
            <div class="iui-field"><label class="iui-label" for="ce-doc">Documento *</label><input class="iui-input" id="ce-doc" name="documentId" required value="${esc(prefill.documentId || '')}" /></div>
            <div class="iui-field"><label class="iui-label" for="ce-email">Correo *</label><input class="iui-input" id="ce-email" name="email" type="email" required value="${esc(prefill.email || '')}" /></div>
            <div class="iui-field"><label class="iui-label" for="ce-pass">Contraseña (solo si ya tiene cuenta)</label><input class="iui-input" id="ce-pass" name="password" type="password" autocomplete="current-password" /></div>
            <div class="iui-field"><label class="iui-label" for="ce-code">Cupón (opcional)</label><input class="iui-input" id="ce-code" name="discountCode" style="text-transform:uppercase;" /></div>
            ${legalChecks()}
            <button type="submit" class="iui-btn iui-btn-primary" id="ce-pay" style="width:100%;" ${ready ? '' : 'disabled'}>Continuar al pago seguro</button>
            <p class="iui-xs iui-muted" style="margin-top:0.6rem;">Pago con Wompi: tarjeta, PSE, Nequi o Bancolombia. Al aprobarse, recibe los códigos por correo y en "Mi empresa".</p>
          </form>
        </div>
      </div>
    </section>`;

  const seats = () => {
    const out = {};
    root().querySelectorAll('.sst-co-qty').forEach((i) => {
      const n = Math.max(0, Math.min(500, Math.floor(Number(i.value) || 0)));
      if (n > 0) out[i.dataset.course] = n;
    });
    return out;
  };
  const quote = () => {
    const s = seats();
    const total = Object.values(s).reduce((a, b) => a + b, 0);
    const subtotal = Object.keys(s).reduce((a, id) => a + (prices[id] || 0) * s[id], 0);
    const tier = [...tiers].sort((a, b) => b.min - a.min).find((t) => total >= t.min);
    const pct = tier ? tier.percent : 0;
    const next = [...tiers].sort((a, b) => a.min - b.min).find((t) => total < t.min);
    const box = document.getElementById('co-quote');
    if (!total) {
      box.innerHTML = `<p class="iui-muted iui-small">Indique la cantidad de cupos.</p>`;
      return;
    }
    const finalTotal = Math.round((subtotal * (100 - pct)) / 100);
    let nextNote = '';
    if (next) {
      const missing = next.min - total;
      const avgUnit = Math.round(subtotal / total);
      const nextSub = subtotal + missing * avgUnit;
      const nextFinal = Math.round((nextSub * (100 - next.percent)) / 100);
      const nextSave = nextSub - nextFinal;
      const delta = nextFinal - finalTotal;
      nextNote = `<p class="iui-xs sst-co-next">Agregue <strong>${missing} cupo${missing === 1 ? '' : 's'} más</strong> para activar <strong>${next.percent} % OFF</strong> (ahorra ${fmtCOP(nextSave)}${delta <= 0 ? ' y paga menos en total' : `; los ${missing} cupos extra salen por solo ${fmtCOP(delta)}`}).</p>`;
    }
    box.innerHTML = `
      <div class="sst-co-net-badge">Precios netos · No Responsable de IVA (0 % IVA)</div>
      <div class="sst-co-line"><span>${total} cupo${total === 1 ? '' : 's'}</span><span>${fmtCOP(subtotal)}</span></div>
      ${pct ? `<div class="sst-co-line sst-co-disc"><span>Descuento por volumen ${pct} %</span><span>−${fmtCOP(Math.round((subtotal * pct) / 100))}</span></div>` : ''}
      <div class="sst-co-line sst-co-total"><span>Total neto</span><span>${fmtCOP(finalTotal)}</span></div>
      ${total < minSeats ? `<p class="iui-xs" style="color:#b45309;margin:0.4rem 0 0;">La compra para empresas es de mínimo ${minSeats} cupos.</p>` : ''}
      ${nextNote}
      <p class="iui-xs iui-muted" style="margin:0.4rem 0 0;">Sin recargo de IVA (RUT Resp. 49). El total final se confirma antes de pagar.</p>`;
  };
  root().querySelectorAll('.sst-co-qty').forEach((i) => i.addEventListener('input', quote));
  const PRESETS = {
    brigada: { 'brigada-emergencias': 5, 'primeros-auxilios-svb': 5, 'observador-fuego': 5 },
    'alto-riesgo': { 'loto-bloqueo': 10, 'trabajo-caliente': 10 },
    comites: { copasst: 5, 'comite-convivencia-laboral': 5 },
    clear: {}
  };
  root().querySelectorAll('[data-co-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const map = PRESETS[btn.dataset.coPreset] || {};
      root().querySelectorAll('.sst-co-qty').forEach((inp) => {
        inp.value = String(map[inp.dataset.course] || 0);
      });
      quote();
    });
  });
  quote();

  // Cambio entre Cotizador y Compra en línea (sincronizando datos entre ambos)
  root().querySelectorAll('[data-co-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.coMode;
      root().querySelectorAll('[data-co-mode]').forEach((b) => {
        const act = b.dataset.coMode === mode;
        b.classList.toggle('active', act);
        b.setAttribute('aria-selected', String(act));
      });
      document.getElementById('co-panel-quote').hidden = mode !== 'quote';
      document.getElementById('co-panel-pay').hidden = mode !== 'pay';
      if (mode === 'pay') {
        const copyVal = (src, dst) => {
          const s = document.getElementById(src)?.value?.trim();
          const d = document.getElementById(dst);
          if (s && d && !d.value.trim()) d.value = s;
        };
        copyVal('cq-company', 'ce-company');
        copyVal('cq-nit', 'ce-nit');
        copyVal('cq-contact', 'ce-name');
        copyVal('cq-email', 'ce-email');
      }
    });
  });

  const byId = Object.fromEntries(COURSES.map((c) => [c.id, c]));
  const quoteData = () => {
    const s = seats();
    const rows = Object.keys(s).map((id) => ({
      id,
      course: byId[id] || null,
      title: byId[id]?.title || id,
      hours: byId[id]?.hours || 2,
      qty: s[id],
      unit: prices[id] || 150000,
      sub: (prices[id] || 150000) * s[id]
    }));
    const totalQty = rows.reduce((a, r) => a + r.qty, 0);
    const subtotal = rows.reduce((a, r) => a + r.sub, 0);
    const tier = [...tiers].sort((a, b) => b.min - a.min).find((t) => totalQty >= t.min);
    const pct = tier ? tier.percent : 0;
    const discount = Math.round((subtotal * pct) / 100);
    const total = subtotal - discount;
    return { rows, totalQty, subtotal, pct, discount, total };
  };

  async function loadQuoteLogo() {
    try {
      const res = await fetch('./img/logo-cr.png');
      if (!res.ok) return null;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 256, 256);
      ctx.drawImage(img, 0, 0, 256, 256);
      URL.revokeObjectURL(url);
      return c.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  document.getElementById('ce-pdf')?.addEventListener('click', async () => {
    const q = quoteData();
    if (!q.totalQty) return toast('Indique la cantidad de cupos antes de descargar la cotización.', 'warning');
    const jsPDF = window.jspdf?.jsPDF;
    if (!jsPDF) return toast('No se pudo cargar el generador de PDF.', 'danger');

    const doc = new jsPDF({ unit: 'mm', format: 'letter' });
    const logoUrl = await loadQuoteLogo();
    const companyName = document.getElementById('cq-company')?.value.trim() || document.getElementById('ce-company')?.value.trim() || 'Cliente empresarial';
    const companyNit = document.getElementById('cq-nit')?.value.trim() || document.getElementById('ce-nit')?.value.trim() || '';
    const contactName = document.getElementById('cq-contact')?.value.trim() || '';
    const contactEmail = document.getElementById('cq-email')?.value.trim() || '';
    const resp = APP_CONFIG.responsable || {};
    const todayStr = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
    const quoteNo = 'COT-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + String(Math.floor(100 + Math.random() * 900));

    // ----- PÁGINA 1: PROPUESTA COMERCIAL -----
    // Encabezado con logo y datos del proveedor
    if (logoUrl) doc.addImage(logoUrl, 'PNG', 16, 12, 24, 24);
    const tx = logoUrl ? 44 : 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(resp.razonSocial || 'Carlos Andrés Ríos Castillo', tx, 19);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`NIT ${resp.nit || '1018455016-7'} (No Responsable de IVA · RUT 49) · ${APP_CONFIG.about?.trainerLicense || 'Licencia SST · Resolución No. 36688-2026'}`, tx, 24.5, { maxWidth: 155 });
    doc.text(`${resp.domicilio || 'Bogotá D.C., Colombia'} · ${resp.correo || 'carcrios@gmail.com'} · ${resp.telefono || '+57 311 444 6425'}`, tx, 29.5, { maxWidth: 155 });
    doc.text(`Plataforma: ${APP_CONFIG.platformName || 'Carlos Ríos · Formación SST'}`, tx, 34.5);

    // Banda azul marino de título
    doc.setFillColor(15, 23, 42);
    doc.rect(16, 40, 184, 13, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text('PROPUESTA COMERCIAL Y COTIZACIÓN DE CAPACITACIÓN SST', 20, 48);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`${quoteNo} · ${todayStr}`, 196, 48, { align: 'right' });

    // Bloque datos del cliente
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(16, 57, 184, 20, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text('PARA:', 20, 63.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`${companyName}${companyNit ? '   ·   NIT ' + companyNit : ''}`, 34, 63.5, { maxWidth: 162 });
    doc.setFont('helvetica', 'bold');
    doc.text('CONTACTO:', 20, 70.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`${contactName || 'Área SST / Talento Humano'}${contactEmail ? '   ·   ' + contactEmail : ''}`, 42, 70.5, { maxWidth: 154 });

    // Tabla de cursos cotizados
    let y = 85;
    doc.setFillColor(30, 58, 138);
    doc.rect(16, y, 184, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(255, 255, 255);
    doc.text('Curso virtual SST', 20, y + 5.4);
    doc.text('Horas', 118, y + 5.4, { align: 'center' });
    doc.text('Cupos', 136, y + 5.4, { align: 'center' });
    doc.text('V. Unitario', 164, y + 5.4, { align: 'right' });
    doc.text('Subtotal', 196, y + 5.4, { align: 'right' });
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    q.rows.forEach((r, idx) => {
      const lines = doc.splitTextToSize(r.title, 90);
      const rowH = Math.max(8, lines.length * 4.5 + 4);
      if (y + rowH > 235) {
        doc.addPage('letter', 'portrait');
        y = 20;
      }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(16, y, 184, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(16, y + rowH, 200, y + rowH);
      doc.setTextColor(15, 23, 42);
      doc.text(lines, 20, y + 5);
      doc.text(fmtHours(r.hours, true), 118, y + 5, { align: 'center' });
      doc.text(String(r.qty), 136, y + 5, { align: 'center' });
      doc.text(fmtCOP(r.unit), 164, y + 5, { align: 'right' });
      doc.text(fmtCOP(r.sub), 196, y + 5, { align: 'right' });
      y += rowH;
    });

    // Totales
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Subtotal (${q.totalQty} cupos):`, 156, y, { align: 'right' });
    doc.text(fmtCOP(q.subtotal), 196, y, { align: 'right' });
    y += 6;
    if (q.pct) {
      doc.setTextColor(22, 163, 74);
      doc.setFont('helvetica', 'bold');
      doc.text(`Descuento por volumen (${q.pct} %):`, 156, y, { align: 'right' });
      doc.text(`-${fmtCOP(q.discount)}`, 196, y, { align: 'right' });
      y += 6;
    }
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(37, 99, 235);
    doc.rect(118, y - 4.5, 82, 10, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text('TOTAL COP:', 156, y + 2, { align: 'right' });
    doc.text(fmtCOP(q.total), 196, y + 2, { align: 'right' });

    // Entregables y condiciones comerciales
    y += 14;
    if (y > 215) { doc.addPage('letter', 'portrait'); y = 20; }
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.rect(16, y, 184, 44, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(15, 23, 42);
    doc.text('QUÉ INCLUYE ESTA PROPUESTA Y CONDICIONES COMERCIALES', 20, y + 6.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(51, 65, 85);
    const terms = [
      '• Acceso virtual 24/7 durante 12 meses desde celular, tablet o computador (un código de activación por cupo).',
      '• Escenas interactivas de planta, simuladores, casos reales, juegos de práctica y evaluación en línea (aprueba con 80 %).',
      '• Constancia PDF firmada por Especialista SST con intensidad horaria, temario completo y código QR verificable en línea.',
      '• Panel empresarial de seguimiento en tiempo real y reporte descargable en Excel listo para auditorías del SG-SST.',
      '• Modalidad de pago: en línea con Wompi (PSE, Nequi, Tarjeta) o mediante Cuenta de Cobro + RUT + PILA (No Responsable de IVA).',
      '• Validez de la oferta: 15 días calendario. Consulte el contenido detallado y temario de cada curso en las páginas siguientes.'
    ];
    terms.forEach((t, k) => doc.text(t, 20, y + 12.5 + k * 5.2, { maxWidth: 176 }));

    // ----- PÁGINA 2+: DESCRIPCIÓN DETALLADA Y TEMARIO DE CADA CURSO COTIZADO -----
    doc.addPage('letter', 'portrait');
    y = 18;
    const drawDetailHeader = () => {
      doc.setFillColor(15, 23, 42);
      doc.rect(16, 12, 184, 10, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text('CONTENIDO DETALLADO Y TEMARIO DE LOS CURSOS COTIZADOS', 20, 18.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(quoteNo, 196, 18.5, { align: 'right' });
      y = 29;
    };
    drawDetailHeader();

    q.rows.forEach((r, idx) => {
      const c = r.course;
      if (!c) return;
      const sumLines = doc.splitTextToSize(c.summary || '', 176);
      const regLines = doc.splitTextToSize(`Normativa de referencia: ${c.regulation || ''}`, 176);
      const mods = c.modules || [];
      const estHeight = 20 + sumLines.length * 4 + regLines.length * 3.8 + mods.length * 4.5 + 10;
      if (y + estHeight > 258 && y > 35) {
        doc.addPage('letter', 'portrait');
        drawDetailHeader();
      }
      // Encabezado del curso
      doc.setFillColor(239, 246, 255);
      doc.setDrawColor(191, 219, 254);
      doc.rect(16, y, 184, 9, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.8);
      doc.setTextColor(30, 58, 138);
      doc.text(`${idx + 1}. ${c.title}`, 20, y + 6, { maxWidth: 138 });
      doc.setFontSize(8.2);
      doc.text(`${fmtHours(c.hours)} · ${mods.length} módulos · ${r.qty} cupo${r.qty > 1 ? 's' : ''}`, 196, y + 6, { align: 'right' });
      y += 13;

      // Qué se va a ver (resumen)
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(sumLines, 20, y);
      y += sumLines.length * 4 + 2.5;

      // Normativa
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(regLines, 20, y);
      y += regLines.length * 3.8 + 3;

      // Temario numerado
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(15, 23, 42);
      doc.text('Temario que verá el trabajador:', 20, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      doc.setTextColor(51, 65, 85);
      mods.forEach((m, mi) => {
        if (y > 262) {
          doc.addPage('letter', 'portrait');
          drawDetailHeader();
        }
        const mLines = doc.splitTextToSize(`${mi + 1}. ${String(m.title || '').replace(/^\s*\d+\.\s*/, '')}`, 172);
        doc.text(mLines, 24, y);
        y += mLines.length * 4 + 0.8;
      });
      y += 6;
    });

    // Nota de alcance legal al final
    if (y > 246) { doc.addPage('letter', 'portrait'); drawDetailHeader(); }
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const scopeLines = doc.splitTextToSize(`Alcance legal: ${APP_CONFIG.legalScopeStatement}`, 184);
    doc.text(scopeLines, 16, Math.min(256, y + 2));

    doc.save(`Cotizacion-SST-${companyName.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 24)}-${new Date().toISOString().slice(0, 10)}.pdf`);
    toast('Cotización formal PDF descargada con logo y temarios.', 'success');
    // Captura silenciosa del lead B2B en el CRM (hoja Leads) si el usuario dejó datos
    const leadPhone = document.getElementById('cq-phone')?.value.trim() || '';
    if (document.getElementById('cq-consent')?.checked && (companyName !== 'Cliente empresarial' || contactEmail || leadPhone)) {
      API.submitLead({
        dataConsent: true,
        fullName: contactName || companyName,
        company: companyName,
        email: contactEmail,
        phone: leadPhone,
        teamSize: `${q.totalQty} cupos`,
        interest: `PDF ${fmtCOP(q.total)}: ${q.rows.map((r) => `${r.qty}x ${r.title}`).join(', ').slice(0, 180)}`
      }).catch(() => {});
    }
  });

  const openCompanyWa = async (transferMode) => {
    const q = quoteData();
    if (!q.totalQty) return toast('Indique la cantidad de cupos antes de enviar la solicitud.', 'warning');
    const companyName = document.getElementById('cq-company')?.value.trim() || document.getElementById('ce-company')?.value.trim() || '';
    const companyNit = document.getElementById('cq-nit')?.value.trim() || document.getElementById('ce-nit')?.value.trim() || '';
    const contactName = document.getElementById('cq-contact')?.value.trim() || '';
    const contactEmail = document.getElementById('cq-email')?.value.trim() || '';
    const leadPhone = document.getElementById('cq-phone')?.value.trim() || '';
    const lines = q.rows.map((r) => `• ${r.qty}x ${r.title} (${fmtHours(r.hours, true)})`).join('\n');
    const msg = transferMode
      ? `Hola Carlos, quiero pagar por transferencia bancaria (solicito Cuenta de Cobro, RUT y PILA)${companyName ? ' para ' + companyName : ''}${companyNit ? ' (NIT ' + companyNit + ')' : ''}:\n${lines}\nTotal neto (sin IVA): ${q.totalQty} cupos · ${fmtCOP(q.total)}.`
      : `Hola Carlos, quiero cotizar cupos empresariales${companyName ? ' para ' + companyName : ''}${companyNit ? ' (NIT ' + companyNit + ')' : ''}:\n${lines}\nTotal neto (sin IVA): ${q.totalQty} cupos${q.total ? ' (' + fmtCOP(q.total) + ')' : ''}.`;
    if (document.getElementById('cq-consent')?.checked && (companyName || contactEmail || leadPhone)) {
      API.submitLead({
        dataConsent: true,
        fullName: contactName || companyName || 'Lead WhatsApp B2B',
        company: companyName,
        email: contactEmail,
        phone: leadPhone,
        teamSize: `${q.totalQty} cupos`,
        interest: `${transferMode ? 'Transferencia/CuentaCobro' : 'WhatsApp'} ${fmtCOP(q.total)}: ${q.rows.map((r) => `${r.qty}x ${r.title}`).join(', ').slice(0, 160)}`
      }).catch(() => {});
    }
    const num = String(APP_CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
    if (num.length >= 10) {
      window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    } else {
      try {
        await navigator.clipboard.writeText(msg);
        toast('Resumen de cotización copiado al portapapeles para enviar por correo o WhatsApp.', 'success');
      } catch {
        toast('Descarga la cotización en PDF para compartirla con tu equipo de compras.', 'info');
      }
    }
  };

  document.getElementById('ce-wa')?.addEventListener('click', () => openCompanyWa(false));
  document.getElementById('ce-transfer')?.addEventListener('click', () => openCompanyWa(true));

  document.getElementById('co-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = document.getElementById('co-error');
    const btn = document.getElementById('ce-pay');
    err.style.display = 'none';
    const s = seats();
    if (!Object.keys(s).length) {
      err.textContent = 'Indique cuántos cupos quiere de al menos un curso.';
      err.style.display = 'block';
      return;
    }
    btn.disabled = true;
    btn.innerHTML = `<span class="iui-spinner"></span> Preparando pago…`;
    const fd = new FormData(e.target);
    try {
      API.track('checkout');
      const order = await API.createSeatOrder({
        seats: s,
        discountCode: String(fd.get('discountCode') || '').trim().toUpperCase(),
        consent: { privacyPolicy: fd.get('privacy') === 'on', termsOfUse: fd.get('terms') === 'on' },
        buyer: {
          company: String(fd.get('company') || '').trim(),
          fullName: fd.get('fullName'),
          documentId: fd.get('documentId'),
          email: String(fd.get('email')).trim().toLowerCase(),
          password: fd.get('password')
        }
      });
      localStorage.setItem(PENDING_KEY, JSON.stringify({ reference: order.reference, at: Date.now() }));
      window.location.href = buildWompiCheckoutUrl(order);
    } catch (ex) {
      err.textContent = ex.message;
      err.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Continuar al pago seguro';
    }
  });
}

// ---------------------------------------------------------------------
// Canje de un código (trabajador o responsable)
// ---------------------------------------------------------------------
function redeemForm(code = '', compact = false) {
  return `
    <form class="sst-redeem" data-redeem>
      ${compact ? '' : `<div class="iui-field"><label class="iui-label">Código del cupo *</label><input class="iui-input" name="code" required placeholder="SST-XXXX-XXXX" style="text-transform:uppercase; letter-spacing:0.05em;" value="${esc(code)}" /></div>`}
      ${compact ? `<input type="hidden" name="code" value="${esc(code)}" />` : ''}
      <div class="iui-field"><label class="iui-label">Nombre completo del trabajador *</label><input class="iui-input" name="fullName" required /></div>
      <div class="iui-field"><label class="iui-label">Documento *</label><input class="iui-input" name="documentId" required inputmode="numeric" /></div>
      <div class="iui-field"><label class="iui-label">Correo del trabajador *</label><input class="iui-input" name="email" type="email" required />
        <p class="iui-xs iui-muted" style="margin:0.3rem 0 0;">Ahí le llega el enlace para crear su contraseña.</p></div>
      ${compact
        ? `<label class="iui-checkbox-row" style="margin-bottom:0.85rem;">
             <input type="checkbox" name="privacy" required />
             <span class="iui-xs">Declaro que cuento con autorización del trabajador (en el marco del SG-SST) para registrar sus datos y asignarle esta capacitación.</span>
           </label>
           <input type="hidden" name="terms" value="on" />`
        : legalChecks()}
      <div class="iui-alert iui-alert-danger" data-err style="display:none;"></div>
      <button type="submit" class="iui-btn iui-btn-primary">${compact ? 'Asignar cupo' : 'Activar mi curso'}</button>
    </form>`;
}

function bindRedeem(scope, onDone) {
  scope.querySelectorAll('[data-redeem]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const err = form.querySelector('[data-err]');
      const btn = form.querySelector('button[type=submit]');
      err.style.display = 'none';
      btn.disabled = true;
      try {
        const r = await API.redeemSeat({
          code: String(fd.get('code') || '').trim().toUpperCase(),
          worker: { fullName: fd.get('fullName'), documentId: fd.get('documentId'), email: String(fd.get('email')).trim().toLowerCase() },
          consent: { privacyPolicy: fd.get('privacy') === 'on', termsOfUse: fd.get('terms') === 'on' }
        });
        onDone(r);
      } catch (ex) {
        err.textContent = ex.message;
        err.style.display = 'block';
        btn.disabled = false;
      }
    });
  });
}

export function renderRedeem() {
  root().innerHTML = `
    <section style="max-width:560px; margin:0 auto;">
      <div class="iui-card">
        <span class="sst-eyebrow">Cupo de empresa</span>
        <h1 class="iui-h2" style="margin-top:0.4rem;">Active su curso con el código de su empresa</h1>
        <p class="iui-small iui-muted">Escriba el código que le entregó su empresa (por ejemplo SST-AB12-CD34) y sus datos. El curso queda activo de inmediato por 12 meses.</p>
        <div id="redeem-box">${redeemForm()}</div>
      </div>
    </section>`;
  bindRedeem(root(), (r) => {
    document.getElementById('redeem-box').innerHTML = `
      <div class="iui-alert iui-alert-success"><strong>¡Listo!</strong> Se activó el curso "${esc(r.courseTitle)}".</div>
      <p>${r.newAccount
        ? 'Revise su correo: le enviamos un enlace para crear su contraseña. Después ingrese con su correo.'
        : 'Ingrese con su correo y su contraseña de siempre: el curso ya aparece en "Mis cursos".'}</p>
      <a class="iui-btn iui-btn-primary" href="#login">Ingresar</a>`;
  });
}

// ---------------------------------------------------------------------
// Panel de la empresa
// ---------------------------------------------------------------------
const STATUS = (r) =>
  r.status !== 'ASIGNADO'
    ? ['Sin asignar', 'sst-st-free']
    : r.passed
      ? ['Aprobado', 'sst-st-ok']
      : r.modulesRead > 0
        ? ['En curso', 'sst-st-progress']
        : ['Sin iniciar', 'sst-st-idle'];

function toCsv(rows) {
  const head = ['Curso', 'Código', 'Estado', 'Trabajador', 'Documento', 'Correo', 'Módulos leídos', 'Módulos', 'Aprobó', 'Puntaje', 'Constancia', 'Verificación', 'Vigente hasta'];
  const lines = rows.map((r) => [
    r.courseTitle, r.code, STATUS(r)[0], r.worker?.fullName || '', r.worker?.documentId || '', r.worker?.email || '',
    r.modulesRead ?? '', r.modulesTotal ?? '', r.passed ? 'Sí' : r.worker ? 'No' : '', r.score ?? '',
    r.certificateCode || '', r.certificateCode ? buildVerifyUrl(r.certificateCode) : '', r.expiresAt ? fmtDate(r.expiresAt) : ''
  ]);
  return [head, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
}

export async function renderCompanyPanel() {
  root().innerHTML = LOADING;
  let d;
  try {
    d = await API.companyDashboard();
  } catch (e) {
    root().innerHTML = `
      <div class="iui-card" style="max-width:560px;margin:0 auto;">
        <h1 class="iui-h3">Mi empresa</h1>
        <p class="iui-muted">${esc(e.message)}</p>
        <a class="iui-btn iui-btn-primary" href="#empresas">Comprar cupos para mi equipo</a>
      </div>`;
    return;
  }
  const s = d.summary;
  const pct = (n) => (s.seats ? Math.round((n / s.seats) * 100) : 0);
  const filters = [['todos', 'Todos'], ['libres', 'Sin asignar'], ['curso', 'En curso'], ['aprobados', 'Aprobados'], ['renovar', 'Por vencer / Vencidos']];
  const courses = [...new Set(d.rows.map((r) => r.courseTitle))];
  const freeByCourse = {};
  let vVig = 0, vWarn = 0, vExp = 0;
  d.rows.forEach((r) => {
    if (r.status !== 'ASIGNADO') {
      freeByCourse[r.courseId] = { title: r.courseTitle, count: (freeByCourse[r.courseId]?.count || 0) + 1 };
    }
    const v = validityStatus(r);
    if (v?.state === 'vigente') vVig++;
    else if (v?.state === 'por-vencer') vWarn++;
    else if (v?.state === 'vencido') vExp++;
  });
  const freeCourseIds = Object.keys(freeByCourse);
  const certRows = d.rows.filter((r) => r.certificate);

  root().innerHTML = `
    <section>
      <div class="sst-section-head">
        <div>
          <span class="sst-eyebrow">Mi empresa · Auditoría SG-SST</span>
          <h1 class="iui-h1" style="margin:0.35rem 0 0;">${esc(d.company || 'Panel de la empresa')}</h1>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button class="iui-btn iui-btn-primary" id="co-acta" ${s.passed ? '' : 'disabled'}>Acta de Capacitación (PDF)</button>
          <button class="iui-btn iui-btn-secondary" id="co-zip" ${certRows.length ? '' : 'disabled'}>Diplomas (.zip · ${certRows.length})</button>
          <button class="iui-btn iui-btn-secondary" id="co-pdf">Informe Ejecutivo (PDF)</button>
          <button class="iui-btn iui-btn-secondary" id="co-csv">Excel (.xlsx)</button>
          <a class="iui-btn iui-btn-ghost" href="#empresas">Comprar cupos</a>
        </div>
      </div>
      <div class="sst-kpis">
        <div><strong>${s.seats}</strong><span>Cupos</span></div>
        <div><strong>${s.assigned}</strong><span>Asignados</span><i style="width:${pct(s.assigned)}%"></i></div>
        <div><strong>${s.inProgress}</strong><span>En curso</span><i style="width:${pct(s.inProgress)}%"></i></div>
        <div><strong>${s.passed}</strong><span>Aprobados</span><i style="width:${pct(s.passed)}%"></i></div>
        <div><strong>${s.certificates}</strong><span>Constancias</span></div>
      </div>
      ${(vVig + vWarn + vExp) > 0 ? `
      <div class="sst-validity-bar" aria-label="Semáforo de vigencia anual de constancias">
        <span class="sst-val-pill ok">🟢 Vigentes: <strong>${vVig}</strong></span>
        <span class="sst-val-pill warn">🟡 Por vencer (&lt;30 días): <strong>${vWarn}</strong></span>
        <span class="sst-val-pill danger">🔴 Vencidos: <strong>${vExp}</strong></span>
        ${(vWarn + vExp) > 0 ? `<a class="iui-btn iui-btn-primary iui-btn-sm" href="https://wa.me/${esc(APP_CONFIG.whatsapp?.number || '573114446425')}?text=${encodeURIComponent(`Hola, soy de ${d.company || 'mi empresa'}. Tenemos ${vWarn + vExp} constancias SST por vencer o vencidas y queremos cotizar renovación anual.`)}" target="_blank" rel="noopener" style="margin-left:auto;">Renovar ${vWarn + vExp} cupo(s) →</a>` : ''}
      </div>` : ''}
      ${freeCourseIds.length ? `
      <details class="sst-co-pass-toggle" style="margin:0.85rem 0;">
        <summary>+ Asignar cupos masivamente con Excel (.xlsx)</summary>
        <div style="margin-top:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.65rem;">
            <span class="iui-xs iui-muted">Descarga la plantilla Excel, llena los cuadros de tu personal y súbela aquí.</span>
            <button type="button" class="iui-btn iui-btn-secondary iui-btn-sm" id="co-bulk-tpl">Descargar plantilla Excel (.xlsx)</button>
          </div>
          <form id="co-bulk-form" class="iui-form">
            <select class="iui-select" name="courseId" required>
              <option value="">Selecciona el curso con cupos disponibles…</option>
              ${freeCourseIds.map((cid) => `<option value="${esc(cid)}">${esc(freeByCourse[cid].title)} (${freeByCourse[cid].count} disponibles)</option>`).join('')}
            </select>
            <input class="iui-input" type="file" id="co-bulk-file" accept=".xlsx,.xls,.csv" required />
            <p class="iui-xs iui-muted" id="co-bulk-prev" style="margin:0;">Columnas de Excel: <strong>NombreCompleto</strong> | <strong>Documento</strong> | <strong>Correo</strong></p>
            <button type="submit" class="iui-btn iui-btn-primary" id="co-bulk-submit" disabled>Asignar cupos desde Excel</button>
          </form>
          <div id="co-bulk-out" style="margin-top:0.6rem;"></div>
        </div>
      </details>` : ''}
      <div class="sst-co-filters">
        ${filters.map(([k, l], i) => `<button class="sst-chip${i === 0 ? ' active' : ''}" data-f="${k}">${l}</button>`).join('')}
        <select class="iui-select" id="co-course" aria-label="Filtrar por curso"><option value="">Todos los cursos</option>${courses.map((c) => `<option>${esc(c)}</option>`).join('')}</select>
        <input class="iui-input" id="co-q" placeholder="Buscar trabajador o código" style="max-width:240px;" />
      </div>
      <div class="sst-co-table" id="co-rows"></div>
      <p class="iui-xs iui-muted" style="margin-top:1rem;">También puede entregar el código a cada trabajador para que lo active él mismo en <strong>${esc(location.origin + location.pathname)}#canjear</strong>.</p>
    </section>`;

  let filter = 'todos';
  const draw = () => {
    const q = document.getElementById('co-q').value.trim().toLowerCase();
    const course = document.getElementById('co-course').value;
    const rows = d.rows.filter((r) => {
      if (course && r.courseTitle !== course) return false;
      if (filter === 'libres' && r.status === 'ASIGNADO') return false;
      if (filter === 'curso' && !(r.status === 'ASIGNADO' && !r.passed)) return false;
      if (filter === 'aprobados' && !r.passed) return false;
      if (filter === 'renovar') {
        const v = validityStatus(r);
        if (!v || v.state === 'vigente') return false;
      }
      if (q && !(`${r.code} ${r.worker?.fullName || ''} ${r.worker?.documentId || ''} ${r.worker?.email || ''}`.toLowerCase().includes(q))) return false;
      return true;
    });
    document.getElementById('co-rows').innerHTML = rows.length
      ? rows.map((r) => {
          const [label, cls] = STATUS(r);
          const val = validityStatus(r);
          const prog = r.modulesTotal ? Math.round((r.modulesRead / r.modulesTotal) * 100) : 0;
          return `
            <article class="sst-co-item">
              <div class="sst-co-item-main">
                <div style="display:flex;gap:0.35rem;flex-wrap:wrap;align-items:center;">
                  <span class="sst-st ${cls}">${label}</span>
                  ${val ? `<span class="sst-val-pill ${val.state === 'vigente' ? 'ok' : val.state === 'por-vencer' ? 'warn' : 'danger'}">${esc(val.label)}</span>` : ''}
                </div>
                <strong>${esc(r.worker?.fullName || 'Cupo disponible')}</strong>
                <span class="iui-xs iui-muted">${esc(r.courseTitle)} · <code>${esc(r.code)}</code>${r.worker ? ' · ' + esc(r.worker.documentId) : ''}</span>
              </div>
              <div class="sst-co-item-side">
                ${r.worker
                  ? `<div class="sst-co-bar" title="${r.modulesRead} de ${r.modulesTotal} módulos"><i style="width:${prog}%"></i></div>
                     <span class="iui-xs iui-muted">${r.modulesRead}/${r.modulesTotal} módulos${r.passed ? ` · ${r.pretestScore !== '' && r.pretestScore !== undefined ? `${r.pretestScore} % → ` : ''}${r.score} %` : r.attemptsUsed ? ` · ${r.attemptsUsed} intento(s)` : r.pretestScore !== '' && r.pretestScore !== undefined ? ` · diagnóstico ${r.pretestScore} %` : ''}</span>
                     <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.25rem;">
                       ${r.certificate ? `<button type="button" class="iui-btn iui-btn-primary iui-btn-sm" data-cert-pdf="${esc(r.certificateCode)}">Descargar PDF</button>` : ''}
                       ${r.certificateCode ? `<a class="iui-btn iui-btn-ghost iui-btn-sm" href="${esc(buildVerifyUrl(r.certificateCode))}" target="_blank" rel="noopener">Verificar QR ✓</a>` : ''}
                       ${!r.passed ? `<a class="iui-btn iui-btn-secondary iui-btn-sm" href="https://wa.me/${r.worker.phone ? (r.worker.phone.replace(/\D/g, '').length === 10 ? '57' + r.worker.phone.replace(/\D/g, '') : r.worker.phone.replace(/\D/g, '')) : ''}?text=${encodeURIComponent(`Hola ${r.worker.fullName}, te recordamos completar tu curso "${r.courseTitle}" (${r.modulesRead}/${r.modulesTotal} módulos). Ingresa aquí: ${location.origin + location.pathname}#login`)}" target="_blank" rel="noopener">Recordar</a>` : ''}
                     </div>`
                  : `<button class="iui-btn iui-btn-primary iui-btn-sm" data-assign="${esc(r.code)}">Asignar</button>
                     <button class="iui-btn iui-btn-ghost iui-btn-sm" data-copy="${esc(r.code)}">Copiar código</button>`}
              </div>
              <div class="sst-co-assign" id="as-${esc(r.code)}" hidden></div>
            </article>`;
        }).join('')
      : `<p class="iui-muted">No hay cupos con ese filtro.</p>`;

    root().querySelectorAll('[data-cert-pdf]').forEach((b) =>
      b.addEventListener('click', async () => {
        const row = d.rows.find((r) => r.certificateCode === b.dataset.certPdf);
        if (!row?.certificate) return;
        const prev = b.textContent;
        b.disabled = true;
        b.textContent = 'Generando…';
        try {
          await generateCertificatePDF(row.certificate);
        } catch (err) {
          toast(err.message || 'No se pudo generar el PDF.', 'danger');
        } finally {
          b.disabled = false;
          b.textContent = prev;
        }
      })
    );
    root().querySelectorAll('[data-copy]').forEach((b) =>
      b.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(b.dataset.copy);
          toast('Código copiado.', 'success');
        } catch {
          toast(b.dataset.copy);
        }
      })
    );
    root().querySelectorAll('[data-assign]').forEach((b) =>
      b.addEventListener('click', () => {
        const box = document.getElementById('as-' + b.dataset.assign);
        box.hidden = !box.hidden;
        if (!box.hidden && !box.innerHTML) {
          box.innerHTML = redeemForm(b.dataset.assign, true);
          bindRedeem(box, (r) => {
            toast(`Cupo asignado: ${r.courseTitle}. El trabajador recibirá un correo.`, 'success');
            renderCompanyPanel();
          });
        }
      })
    );
  };
  root().querySelectorAll('[data-f]').forEach((b) =>
    b.addEventListener('click', () => {
      root().querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('active', x === b));
      filter = b.dataset.f;
      draw();
    })
  );
  document.getElementById('co-course').addEventListener('change', draw);
  document.getElementById('co-q').addEventListener('input', draw);
  document.getElementById('co-pdf')?.addEventListener('click', () => generateCompanyExecutivePDF(d));
  document.getElementById('co-acta')?.addEventListener('click', () => generateCompanyActaPDF(d));
  document.getElementById('co-zip')?.addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    if (!certRows.length) return toast('No hay constancias aprobadas para empaquetar.', 'info');
    const prev = btn.textContent;
    btn.disabled = true;
    try {
      const files = {};
      const used = new Set();
      for (let i = 0; i < certRows.length; i++) {
        const r = certRows[i];
        btn.textContent = `Empaquetando ${i + 1}/${certRows.length}…`;
        const bytes = await generateCertificatePDF(r.certificate, { returnBytes: true });
        const safeName = String(r.worker?.fullName || r.code).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 32);
        const safeCourse = String(r.courseId || 'curso').replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 24);
        let fname = `Constancia_${safeName}_${safeCourse}_${r.certificateCode}.pdf`;
        if (used.has(fname)) fname = `${i + 1}_${fname}`;
        used.add(fname);
        files[fname] = bytes;
      }
      const zipped = zipSync(files, { level: 0 });
      const blob = new Blob([zipped], { type: 'application/zip' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Constancias_SST_${(d.company || 'Empresa').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 24)}_${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast(`Se descargaron ${certRows.length} constancias en un solo archivo .zip.`, 'success');
    } catch (err) {
      toast(err.message || 'No se pudo generar el archivo ZIP.', 'danger');
    } finally {
      btn.disabled = false;
      btn.textContent = prev;
    }
  });
  document.getElementById('co-csv').addEventListener('click', async () => {
    try {
      const headers = ['Código', 'Curso', 'Estado', 'Trabajador', 'Documento', 'Correo', 'Módulos leídos', 'Total módulos', 'Aprobado', 'Puntaje', 'Constancia', 'Vence'];
      const dataRows = d.rows.map((r) => [
        r.code, r.courseTitle, STATUS(r)[0], r.worker?.fullName || '', r.worker?.documentId || '', r.worker?.email || '',
        r.worker ? r.modulesRead : '', r.worker ? r.modulesTotal : '', r.passed ? 'Sí' : 'No', r.score || '', r.certificateCode || '', r.expiresAt ? r.expiresAt.slice(0, 10) : ''
      ]);
      await downloadReportXlsx(
        `Reporte_capacitacion_${(d.company || 'empresa').replace(/[^\w]+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`,
        'Capacitacion SST',
        headers,
        dataRows
      );
      toast('Reporte Excel (.xlsx) descargado.', 'success');
    } catch (err) {
      toast(err.message, 'danger');
    }
  });

  // Carga masiva Excel (.xlsx) desde #empresa
  let coWorkers = [];
  document.getElementById('co-bulk-tpl')?.addEventListener('click', async () => {
    try { await downloadWorkersTemplateXlsx(); } catch (err) { toast(err.message, 'danger'); }
  });
  document.getElementById('co-bulk-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    const prev = document.getElementById('co-bulk-prev');
    const btn = document.getElementById('co-bulk-submit');
    coWorkers = [];
    if (!file) { if (btn) btn.disabled = true; return; }
    try {
      coWorkers = await parseWorkersSpreadsheet(file);
      if (prev) {
        prev.innerHTML = coWorkers.length
          ? `<strong style="color:#15803d;">✓ ${coWorkers.length} trabajador${coWorkers.length === 1 ? '' : 'es'} detectado${coWorkers.length === 1 ? '' : 's'} en Excel</strong>`
          : `<strong style="color:#b91c1c;">No se encontraron filas válidas.</strong> Usa la plantilla con columnas NombreCompleto, Documento y Correo.`;
      }
      if (btn) btn.disabled = coWorkers.length === 0;
    } catch (err) {
      if (prev) prev.innerHTML = `<strong style="color:#b91c1c;">${esc(err.message)}</strong>`;
    }
  });
  document.getElementById('co-bulk-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!coWorkers.length) return;
    const fd = new FormData(e.target);
    const btn = document.getElementById('co-bulk-submit');
    const out = document.getElementById('co-bulk-out');
    btn.disabled = true;
    btn.innerHTML = `<span class="iui-spinner"></span> Asignando ${coWorkers.length} cupos…`;
    try {
      const res = await API.companyBulkRedeem({ courseId: fd.get('courseId'), workers: coWorkers });
      out.innerHTML = `<div class="iui-alert iui-alert-success"><strong>✓ Listo:</strong> ${res.assigned} cupo(s) asignado(s), ${res.skipped} omitido(s), ${res.remaining} disponible(s).${res.errors?.length ? `<br/><span class="iui-xs">${res.errors.map(esc).join('<br/>')}</span>` : ''}</div>`;
      toast(`Se asignaron ${res.assigned} cupos.`, 'success');
      setTimeout(renderCompanyPanel, 900);
    } catch (err) {
      out.innerHTML = `<div class="iui-alert iui-alert-danger">${esc(err.message)}</div>`;
      btn.disabled = false;
      btn.textContent = 'Asignar cupos desde Excel';
    }
  });
  draw();
}

// Informe Ejecutivo SST en PDF (reutilizable desde #empresa y #admin)
export async function generateCompanyExecutivePDF(data) {
  const jsPDF = window.jspdf?.jsPDF;
  if (!jsPDF) return toast('No se pudo cargar el generador de PDF.', 'danger');
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const companyName = data.company || 'Empresa cliente';
  const s = data.summary || { seats: 0, assigned: 0, inProgress: 0, passed: 0, certificates: 0 };
  const compliance = s.seats ? Math.round((s.passed / s.seats) * 100) : 0;
  const rows = data.rows || [];

  let logoUrl = null;
  try {
    const res = await fetch('./img/logo-cr.png');
    if (res.ok) {
      const blob = await res.blob();
      const u = URL.createObjectURL(blob);
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = u;
      });
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 256);
      ctx.drawImage(img, 0, 0, 256, 256);
      URL.revokeObjectURL(u);
      logoUrl = c.toDataURL('image/png');
    }
  } catch { /* noop */ }

  const drawHeader = () => {
    doc.setFillColor(11, 27, 51);
    doc.rect(0, 0, 216, 28, 'F');
    if (logoUrl) doc.addImage(logoUrl, 'PNG', 14, 4, 20, 20);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('INFORME EJECUTIVO DE CAPACITACIÓN SST', logoUrl ? 38 : 14, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`${APP_CONFIG.platformName} · ${APP_CONFIG.about?.trainerLicense || ''} · NIT ${APP_CONFIG.responsable?.nit || ''}`, logoUrl ? 38 : 14, 19);
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-CO')}`, 198, 12, { align: 'right' });
  };

  drawHeader();
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(companyName, 14, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Resumen de cobertura, avance y constancias emitidas (Educación Informal · Art. 2.6.6.8 Decreto 1075/2015)', 14, 44);

  // KPIs visuales
  const kpis = [
    ['Cupos totales', String(s.seats)],
    ['Asignados', String(s.assigned)],
    ['Aprobados', String(s.passed)],
    ['Constancias QR', String(s.certificates)],
    ['Cumplimiento', `${compliance} %`]
  ];
  kpis.forEach(([lbl, val], i) => {
    const x = 14 + i * 38;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(x, 49, 35, 17, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(i === 4 ? 22 : 11, i === 4 ? 101 : 27, i === 4 ? 52 : 51);
    doc.text(val, x + 17.5, 57, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(lbl, x + 17.5, 63, { align: 'center' });
  });

  // Tabla de trabajadores
  let y = 74;
  const drawTableHead = () => {
    doc.setFillColor(226, 232, 240);
    doc.rect(14, y, 188, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text('Trabajador', 16, y + 4.8);
    doc.text('Documento', 62, y + 4.8);
    doc.text('Curso', 88, y + 4.8);
    doc.text('Estado / Avance', 142, y + 4.8);
    doc.text('Constancia', 174, y + 4.8);
    y += 9;
  };
  drawTableHead();

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  rows.forEach((r, idx) => {
    if (y > 256) {
      doc.addPage();
      drawHeader();
      y = 36;
      drawTableHead();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
    }
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 3.6, 188, 6.2, 'F');
    }
    doc.setTextColor(15, 23, 42);
    const workerName = (r.worker?.fullName || 'Cupo sin asignar').slice(0, 28);
    const docId = String(r.worker?.documentId || '—').slice(0, 14);
    const courseTitle = String(r.courseTitle || '').slice(0, 32);
    const stateTxt = r.passed
      ? `Aprobado (${r.score}%)`
      : r.worker
        ? `En curso (${r.modulesRead}/${r.modulesTotal})`
        : 'Disponible';
    const certTxt = r.certificateCode ? String(r.certificateCode).slice(0, 18) : 'Pendiente';
    doc.text(workerName, 16, y);
    doc.text(docId, 62, y);
    doc.text(courseTitle, 88, y);
    doc.text(stateTxt, 142, y);
    doc.text(certTxt, 174, y);
    y += 6.2;
  });

  // Pie legal
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  const foot = `Emitido por ${APP_CONFIG.responsable?.razonSocial || ''} · NIT ${APP_CONFIG.responsable?.nit || ''} · ${APP_CONFIG.about?.trainerLicense || ''}. Verificación en línea de cada constancia mediante código QR.`;
  doc.text(doc.splitTextToSize(foot, 188), 14, 268);

  doc.save(`Informe-Ejecutivo-SST-${companyName.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 24)}-${new Date().toISOString().slice(0, 10)}.pdf`);
  toast('Informe Ejecutivo SST (PDF) descargado.', 'success');
}

// Acta Consolidada de Capacitación SST en PDF (formato auditoría Decreto 1072 / Res. 0312)
export async function generateCompanyActaPDF(data) {
  const jsPDF = window.jspdf?.jsPDF;
  if (!jsPDF) return toast('No se pudo cargar el generador de PDF.', 'danger');
  const passedRows = (data.rows || []).filter((r) => r.passed);
  if (!passedRows.length) return toast('Aún no hay trabajadores aprobados para emitir el Acta.', 'info');

  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const companyName = data.company || 'Empresa Cliente';
  const today = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
  const avgScore = Math.round(passedRows.reduce((acc, r) => acc + Number(r.score || 0), 0) / passedRows.length);
  const courseById = Object.fromEntries(COURSES.map((c) => [c.id, c]));

  // Encabezado formal
  doc.setFillColor(11, 27, 51);
  doc.rect(0, 0, 216, 30, 'F');
  doc.setFillColor(217, 119, 6);
  doc.rect(0, 30, 216, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text('ACTA CONSOLIDADA DE CAPACITACIÓN Y EVALUACIÓN SST', 14, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(203, 213, 225);
  doc.text('Soporte documental SG-SST · Decreto 1072 de 2015 · Resolución 0312 de 2019 · Art. 2.6.6.8 Decreto 1075/2015', 14, 20);
  doc.text(`${APP_CONFIG.platformName} · ${APP_CONFIG.about?.trainerLicense || 'Licencia SST Vigente'}`, 14, 26);

  // Bloque de datos generales
  let y = 38;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, y, 188, 25, 2, 2, 'FD');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(`Empresa: ${companyName}`, 18, y + 7);
  doc.text(`Fecha de emisión: ${today}`, 132, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.setTextColor(51, 65, 85);
  doc.text(`Trabajadores aprobados: ${passedRows.length} de ${data.summary?.seats || passedRows.length} cupos`, 18, y + 14);
  const withPre = passedRows.filter((r) => r.pretestScore !== '' && r.pretestScore !== undefined);
  const gainTxt = withPre.length
    ? ` · Mejora promedio: +${Math.round(withPre.reduce((a, r) => a + (Number(r.score) - Number(r.pretestScore)), 0) / withPre.length)} pts (${withPre.length} con diagnóstico)`
    : '';
  doc.text(`Promedio de evaluación: ${avgScore} %${gainTxt}`, 132, y + 14, { maxWidth: 68 });
  doc.text(`Formador responsable: ${APP_CONFIG.about?.trainerName || 'Carlos Andrés Ríos Castillo'} · NIT ${APP_CONFIG.responsable?.nit || ''}`, 18, y + 21);

  y += 32;
  const drawTableHeader = () => {
    doc.setFillColor(15, 23, 42);
    doc.rect(14, y, 188, 7.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.text('#', 16, y + 5.2);
    doc.text('TRABAJADOR', 23, y + 5.2);
    doc.text('DOCUMENTO', 70, y + 5.2);
    doc.text('CURSO APROBADO', 94, y + 5.2);
    doc.text('HRS', 136, y + 5.2);
    doc.text('INICIAL', 145, y + 5.2);
    doc.text('FINAL', 158, y + 5.2);
    doc.text('CÓDIGO / VIGENCIA', 170, y + 5.2);
    y += 11;
  };
  drawTableHeader();

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  passedRows.forEach((r, idx) => {
    if (y > 246) {
      doc.addPage();
      y = 18;
      drawTableHeader();
    }
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 4.4, 188, 6.4, 'F');
    }
    const hrs = courseById[r.courseId]?.hours || 2;
    const val = validityStatus(r);
    doc.setTextColor(15, 23, 42);
    doc.text(String(idx + 1), 16, y);
    doc.text(String(r.worker?.fullName || '-').slice(0, 25), 23, y);
    doc.text(String(r.worker?.documentId || '-').slice(0, 14), 70, y);
    doc.text(String(r.courseTitle || '-').slice(0, 24), 94, y);
    doc.text(`${hrs}h`, 136, y);
    doc.text(r.pretestScore === '' || r.pretestScore === undefined ? '—' : `${r.pretestScore}%`, 145, y);
    doc.text(`${r.score || 0}%`, 158, y);
    doc.setTextColor(val?.state === 'vencido' ? 185 : 22, val?.state === 'vencido' ? 28 : 101, val?.state === 'vencido' ? 28 : 52);
    doc.text(`${String(r.certificateCode || '-').slice(0, 10)} · ${val?.state === 'vencido' ? 'Vencido' : val?.state === 'por-vencer' ? 'Por vencer' : 'Vigente'}`, 168, y);
    y += 6.4;
  });

  // Bloque de cierre y firma del formador
  if (y > 228) { doc.addPage(); y = 24; }
  y += 8;
  doc.setDrawColor(203, 213, 225);
  doc.line(14, y, 202, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const scopeTxt = 'Se deja constancia de que los participantes relacionados completaron la formación teórica virtual y aprobaron la evaluación de conocimientos correspondiente. Cada constancia individual es verificable en línea mediante código QR. Esta capacitación teórica no reemplaza la práctica en sitio, aptitud médica ni el permiso de trabajo de la empresa.';
  const sLines = doc.splitTextToSize(scopeTxt, 188);
  doc.text(sLines, 14, y);
  y += sLines.length * 3.8 + 10;

  // Firma tipográfica centrada
  const cx = 108;
  const trainerName = APP_CONFIG.about?.trainerName || 'Carlos Andrés Ríos Castillo';
  doc.setFont('times', 'italic');
  doc.setFontSize(14);
  doc.setTextColor(11, 27, 51);
  doc.text(trainerName, cx, y, { align: 'center' });
  doc.setDrawColor(100, 116, 139);
  doc.line(cx - 38, y + 2, cx + 38, y + 2);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text('Formador Responsable SST', cx, y + 6.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(71, 85, 105);
  doc.text(`${APP_CONFIG.about?.trainerLicense || 'Licencia SST · Resolución No. 36688-2026'} · NIT ${APP_CONFIG.responsable?.nit || ''}`, cx, y + 10.8, { align: 'center' });

  doc.save(`Acta-Capacitacion-SST-${companyName.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 24)}-${new Date().toISOString().slice(0, 10)}.pdf`);
  toast('Acta Consolidada de Capacitación SST (PDF) descargada.', 'success');
}

// ---------------------------------------------------------------------
// Quiénes somos
// ---------------------------------------------------------------------
export function renderAbout(cfg) {
  const a = cfg.about || {};
  const r = cfg.responsable || {};
  const pending = (v) => !v || /CONFIGURAR/.test(v);
  root().innerHTML = `
    <section style="max-width:820px;margin:0 auto;">
      <span class="sst-eyebrow">Quiénes somos</span>
      <h1 class="iui-h1" style="margin-top:0.4rem;">${esc(cfg.platformName)}</h1>
      <p class="sst-hero-sub" style="max-width:none;">${esc(a.mission || 'Formación en seguridad y salud en el trabajo pensada para plantas colombianas: casos reales, lenguaje claro y constancias verificables.')}</p>
      <div class="sst-about-grid">
        <article class="iui-card sst-about-person">
          ${a.photo ? `<img loading="lazy" decoding="async" src="${esc(a.photo)}" alt="${esc(a.trainerName || '')}" />` : `<div class="sst-about-avatar" aria-hidden="true">${esc((a.trainerName || 'SST').split(' ').map((w) => w[0]).slice(0, 2).join(''))}</div>`}
          <div>
            <h2 class="iui-h3" style="margin:0;">${esc(a.trainerName || '[Nombre del formador]')}</h2>
            <p class="iui-small" style="margin:0.2rem 0;">${esc(a.trainerRole || 'Formador SST')}</p>
            <p class="iui-xs iui-muted" style="margin:0;">${esc(a.trainerLicense || '[Licencia SST]')}</p>
            ${a.bio ? `<p class="iui-small" style="margin-top:0.6rem;">${esc(a.bio)}</p>` : ''}
          </div>
        </article>
        <article class="iui-card">
          <h2 class="iui-h3" style="margin-top:0;">Lo que sí y lo que no hacemos</h2>
          <ul class="iui-small" style="padding-left:1.1rem;line-height:1.6;">
            <li>Damos formación <strong>teórica</strong> virtual con evaluación y constancia verificable.</li>
            <li>La intensidad horaria se mide sobre el contenido real de cada curso.</li>
            <li><strong>No</strong> reemplazamos certificaciones reguladas (alturas, espacios confinados, curso de 50 horas del SG-SST) ni el entrenamiento práctico en su planta.</li>
          </ul>
        </article>
      </div>
      <div class="iui-card" style="margin-top:1rem;">
        <h2 class="iui-h3" style="margin-top:0;">Datos del responsable</h2>
        <dl class="sst-about-dl">
          <dt>Razón social</dt><dd>${esc(r.razonSocial || '')}</dd>
          <dt>NIT</dt><dd>${esc(r.nit || '')}</dd>
          <dt>Dirección</dt><dd>${esc(r.domicilio || '')}</dd>
          <dt>Correo</dt><dd>${pending(r.correo) ? esc(r.correo || '') : `<a href="mailto:${esc(r.correo)}">${esc(r.correo)}</a>`}</dd>
          <dt>Teléfono</dt><dd>${esc(r.telefono || '')}</dd>
        </dl>
      </div>
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:1.2rem;">
        <a class="iui-btn iui-btn-primary" href="#catalog">Ver cursos</a>
        <a class="iui-btn iui-btn-secondary" href="#empresas">Planes para empresas</a>
        <a class="iui-btn iui-btn-ghost" href="#verify">Verificar una constancia</a>
      </div>
    </section>`;
}

// ---------------------------------------------------------------------
// PQR con número de radicado
// ---------------------------------------------------------------------
export function renderPqr() {
  const s = API.getSession();
  const me = s && s.role === 'student' ? s : {};
  root().innerHTML = `
    <section style="max-width:640px;margin:0 auto;">
      <div class="iui-card">
        <span class="sst-eyebrow">Atención al cliente</span>
        <h1 class="iui-h2" style="margin-top:0.4rem;">Peticiones, quejas, reclamos y sugerencias</h1>
        <p class="iui-small iui-muted">Al enviar recibirá un <strong>número de radicado</strong> en pantalla y en su correo. Respondemos en máximo 15 días hábiles. También puede acudir a la <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a>.</p>
        <div id="pqr-box">
          <form id="pqr-form">
            <div class="iui-field"><label class="iui-label" for="pq-tipo">Tipo de solicitud *</label>
              <select class="iui-select" id="pq-tipo" name="tipo" required>
                <option value="">Seleccione…</option>
                <option value="peticion">Petición</option><option value="queja">Queja</option><option value="reclamo">Reclamo</option>
                <option value="sugerencia">Sugerencia</option><option value="datos">Datos personales (conocer, corregir o suprimir)</option>
                <option value="retracto">Retracto o reversión del pago</option>
              </select></div>
            <div class="iui-field"><label class="iui-label" for="pq-name">Nombre completo *</label><input class="iui-input" id="pq-name" name="fullName" required value="${esc(me.fullName || '')}" /></div>
            <div class="iui-field"><label class="iui-label" for="pq-doc">Documento</label><input class="iui-input" id="pq-doc" name="documentId" value="${esc(me.documentId || '')}" /></div>
            <div class="iui-field"><label class="iui-label" for="pq-email">Correo para la respuesta *</label><input class="iui-input" id="pq-email" name="email" type="email" required value="${esc(me.email || '')}" /></div>
            <div class="iui-field"><label class="iui-label" for="pq-phone">Teléfono</label><input class="iui-input" id="pq-phone" name="phone" inputmode="tel" /></div>
            <div class="iui-field"><label class="iui-label" for="pq-asunto">Asunto *</label><input class="iui-input" id="pq-asunto" name="asunto" maxlength="150" required /></div>
            <div class="iui-field"><label class="iui-label" for="pq-msg">Descripción *</label><textarea class="iui-input" id="pq-msg" name="mensaje" rows="6" maxlength="4000" required placeholder="Cuéntenos qué pasó. Si es sobre una compra, incluya el número de pedido."></textarea></div>
            <label class="iui-checkbox-row" style="margin-bottom:1rem;"><input type="checkbox" name="consent" required />
              <span class="iui-xs">Autorizo el tratamiento de mis datos para atender esta solicitud, según la <a href="#legal-privacy" target="_blank" rel="noopener">Política de Privacidad</a>.</span></label>
            <div class="iui-alert iui-alert-danger" id="pq-err" style="display:none;"></div>
            <button class="iui-btn iui-btn-primary" type="submit">Radicar solicitud</button>
          </form>
        </div>
      </div>
    </section>`;
  document.getElementById('pqr-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const err = document.getElementById('pq-err');
    const btn = e.target.querySelector('button[type=submit]');
    err.style.display = 'none';
    btn.disabled = true;
    try {
      const r = await API.createPqr({
        tipo: fd.get('tipo'), fullName: fd.get('fullName'), documentId: fd.get('documentId'), email: String(fd.get('email')).trim().toLowerCase(),
        phone: fd.get('phone'), asunto: fd.get('asunto'), mensaje: fd.get('mensaje'), consent: fd.get('consent') === 'on'
      });
      document.getElementById('pqr-box').innerHTML = `
        <div class="iui-alert iui-alert-success"><strong>Solicitud radicada.</strong></div>
        <p style="font-size:1.4rem;font-weight:800;margin:0.6rem 0;">${esc(r.radicado)}</p>
        <p>Guarde este número. Le enviamos una copia a su correo y le responderemos a más tardar el <strong>${esc(fmtDate(r.vence))}</strong>.</p>
        <a class="iui-btn iui-btn-secondary" href="#catalog">Volver al inicio</a>`;
    } catch (ex) {
      err.textContent = ex.message;
      err.style.display = 'block';
      btn.disabled = false;
    }
  });
}
