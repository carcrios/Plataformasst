import { APP_CONFIG } from './config.js';
import { Telemetry } from './telemetry.js';
import { COURSES } from './catalog.js';

// Sesión y progreso local. Nunca se guardan contraseñas, respuestas ni constancias como fuente de verdad.
const KEYS = {
  SESSION: 'sst_session_v1',
  PROGRESS: 'sst_progress_v1',
  UTM: 'sst_utm_source_v1'
};

// Captura automática de origen UTM (?utm_source=instagram|linkedin|google|whatsapp) sin cookies
(function captureUtm() {
  try {
    const params = new URLSearchParams(window.location.search || '');
    const utm = (params.get('utm_source') || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
    if (utm) {
      sessionStorage.setItem(KEYS.UTM, utm);
    } else if (!sessionStorage.getItem(KEYS.UTM) && document.referrer) {
      const host = new URL(document.referrer).hostname.toLowerCase();
      if (host && host !== window.location.hostname.toLowerCase()) {
        const ref = host.includes('instagram') ? 'instagram'
          : host.includes('linkedin') ? 'linkedin'
          : host.includes('facebook') || host.includes('fb.') ? 'facebook'
          : host.includes('google') ? 'google'
          : host.includes('tiktok') ? 'tiktok'
          : host.includes('wa.me') || host.includes('whatsapp') ? 'whatsapp'
          : host.replace(/^www\./, '').split('.')[0].slice(0, 20);
        if (ref) sessionStorage.setItem(KEYS.UTM, ref);
      }
    }
  } catch { /* noop */ }
})();

export function getUtmSource() {
  try { return sessionStorage.getItem(KEYS.UTM) || 'directo'; } catch { return 'directo'; }
}

function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

// Envía una acción al backend. Adjunta el token de sesión. Devuelve null si no hay conexión.
async function callAppsScript(action, payload = {}) {
  if (!APP_CONFIG.APPS_SCRIPT_URL) return null;
  const session = readJSON(KEYS.SESSION, null);
  try {
    const res = await fetch(APP_CONFIG.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, payload, token: session?.token || null })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    // Un error de autorización de una acción de alumno no debe cerrar la sesión del administrador
    if (data && data.code === 'AUTH' && session && session.role !== 'admin') {
      localStorage.removeItem(KEYS.SESSION);
      window.dispatchEvent(new CustomEvent('sst:session-expired', { detail: data.error }));
    }
    return data;
  } catch (err) {
    Telemetry.capture('api.appsScript', err.message, { action });
    return null;
  }
}

// Respuesta de una acción que necesita servidor. Lanza error legible si falla.
async function requireServer(action, payload) {
  const remote = await callAppsScript(action, payload);
  if (!remote) throw new Error('No hay conexión con el servidor. Intente de nuevo en unos minutos.');
  if (!remote.ok) throw new Error(remote.error || 'La operación no se pudo completar.');
  return remote;
}

const isAdminEmail = (email) => email === APP_CONFIG.adminAccount.email.toLowerCase();

const PAGE_T0 = Date.now();

const STATUS_CACHE = new Map();

export const API = {
  getSession() {
    return readJSON(KEYS.SESSION, null);
  },

  async login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    if (APP_CONFIG.APPS_SCRIPT_URL) {
      // El servidor decide si es administrador (una sola fuente: la propiedad ADMIN_EMAIL)
      const action = 'login';
      const remote = await callAppsScript(action, { email: normalizedEmail, password });
      if (!remote) throw new Error('No hay conexión con el servidor. Intente de nuevo en unos minutos.');
      if (!remote.ok) throw new Error(remote.error || 'Correo o contraseña incorrectos. Solicite sus credenciales al Administrador SST.');
      const session = { ...remote.user, token: remote.token };
      writeJSON(KEYS.SESSION, session);
      return session;
    }

    // Modo demostración: administrador o estudiante demo (solo si tienen clave configurada)
    if (isAdminEmail(normalizedEmail) && APP_CONFIG.DEMO_ADMIN_PASSWORD && password === APP_CONFIG.DEMO_ADMIN_PASSWORD) {
      const adminSession = {
        id: 'ADMIN-01',
        fullName: APP_CONFIG.adminAccount.fullName,
        documentId: 'ADMIN',
        email: normalizedEmail,
        company: APP_CONFIG.platformName,
        role: 'admin',
        allowedCourses: ['*'],
        token: null
      };
      writeJSON(KEYS.SESSION, adminSession);
      return adminSession;
    }
    if (
      APP_CONFIG.studentDemoAccount &&
      normalizedEmail === APP_CONFIG.studentDemoAccount.email.toLowerCase() &&
      APP_CONFIG.DEMO_STUDENT_PASSWORD &&
      password === APP_CONFIG.DEMO_STUDENT_PASSWORD
    ) {
      const studentSession = {
        id: 'DEMO-EST-01',
        fullName: APP_CONFIG.studentDemoAccount.fullName,
        documentId: '1000000001',
        email: normalizedEmail,
        company: 'Empresa Demo',
        role: 'student',
        allowedCourses: ['*'],
        token: null
      };
      writeJSON(KEYS.SESSION, studentSession);
      return studentSession;
    }
    throw new Error('Modo demostración: el ingreso requiere el servidor. Configure APPS_SCRIPT_URL.');
  },

  async logout() {
    STATUS_CACHE.clear();
    await callAppsScript('logout');
    localStorage.removeItem(KEYS.SESSION);
  },

  async refreshSession() {
    const session = this.getSession();
    if (!session || session.role === 'admin') return session;
    const remote = await callAppsScript('getMyCourses');
    if (remote && remote.ok) {
      const updated = { ...session, allowedCourses: remote.user.allowedCourses };
      writeJSON(KEYS.SESSION, updated);
      return updated;
    }
    return session;
  },

  // ----- Administrador -----
  async adminListUsers() {
    const remote = await requireServer('listUsers');
    return remote.users;
  },

  // Devuelve { id, created }. La contraseña solo viaja cuando es un usuario nuevo.
  async adminRegisterUser(data) {
    return requireServer('registerUser', data);
  },

  async adminResetPassword(userId, password) {
    return requireServer('resetPassword', { userId, password });
  },

  async adminUpdateCourses(userId, allowedCourses) {
    return requireServer('updateUserCourses', { userId, allowedCourses });
  },

  async adminStudentWork(userId, courseId) {
    return requireServer('getStudentWork', { userId, courseId });
  },

  async adminResetAttempts(userId, courseId) {
    return requireServer('resetAttempts', { userId, courseId });
  },

  async sendCredentialsEmail({ email, fullName, courseTitles }) {
    const remote = await callAppsScript('sendCredentialsEmail', {
      email,
      fullName,
      courseTitles,
      platformUrl: window.location.origin + window.location.pathname
    });
    return !!(remote && remote.ok);
  },

  // Módulos leídos según el servidor (null si no hay conexión)
  async fetchProgress(courseId) {
    const remote = await callAppsScript('getProgress', { courseId });
    return remote && remote.ok ? remote.modulesRead : null;
  },

  // Estado completo del curso según el servidor (o progreso local en modo demo)
  async courseStatus(courseId, opts = {}) {
    if (!APP_CONFIG.APPS_SCRIPT_URL) {
      const s = this.getSession();
      const cur = s ? (this.getProgress(s.id)[courseId] || {}) : {};
      return {
        ok: true,
        modulesRead: cur.modulesRead || [],
        checked: cur.checked || [],
        works: cur.works || {},
        exam: { attemptsUsed: 0, maxAttempts: 3, passed: false }
      };
    }
    // Caché en memoria: pasar de un módulo a otro es inmediato y el avance se refresca en segundo plano
    const hit = STATUS_CACHE.get(courseId);
    if (hit && !opts.fresh) {
      if (Date.now() - hit.t > 60000 && !hit.loading) {
        hit.loading = true;
        callAppsScript('getProgress', { courseId }).then((r) => {
          hit.loading = false;
          if (r && r.ok) { Object.assign(hit.st, r); hit.t = Date.now(); }
        }).catch(() => { hit.loading = false; });
      }
      return hit.st;
    }
    const remote = await callAppsScript('getProgress', { courseId });
    if (remote && remote.ok) STATUS_CACHE.set(courseId, { st: remote, t: Date.now() });
    return remote && remote.ok ? remote : null;
  },
  clearStatusCache(courseId) {
    if (courseId) STATUS_CACHE.delete(courseId); else STATUS_CACHE.clear();
  },

  // Avance de todos los cursos del alumno (incluye los vencidos, para renovarlos)
  async dashboard() {
    if (!APP_CONFIG.APPS_SCRIPT_URL) {
      const s = this.getSession();
      const prog = s ? this.getProgress(s.id) : {};
      return COURSES.map((c) => {
        const cur = prog[c.id] || {};
        return {
          id: c.id,
          active: true,
          modulesRead: cur.modulesRead || [],
          checked: cur.checked || [],
          works: cur.works || {},
          exam: { attemptsUsed: 0, maxAttempts: 3, passed: false }
        };
      });
    }
    const remote = await callAppsScript('dashboard');
    return remote && remote.ok ? remote.courses : null;
  },

  // Recuperación: la respuesta es siempre genérica (no revela si el correo existe)
  async requestSetup(email) {
    const remote = await callAppsScript('requestSetup', { email: String(email || '').trim().toLowerCase() });
    if (!remote) throw new Error('No hay conexión con el servidor. Intente de nuevo en unos minutos.');
    return remote;
  },

  async setPassword(token, password) {
    const remote = await callAppsScript('setPassword', { token, password });
    if (!remote) throw new Error('No hay conexión con el servidor. Intente de nuevo en unos minutos.');
    if (!remote.ok) throw new Error(remote.error || 'El enlace no es válido o ya venció. Solicite uno nuevo.');
    return remote;
  },

  async previewCoupon({ items, bundleId, discountCode }) {
    const remote = await callAppsScript('previewCoupon', { items, bundleId, discountCode });
    if (!remote) throw new Error('La validación de cupones requiere conexión con el servidor.');
    if (!remote.ok) throw new Error(remote.error || 'Cupón no válido.');
    return remote;
  },

  // ----- Progreso local (navegación y comodidad). No decide aprobación. -----
  getProgress(userId) {
    const all = readJSON(KEYS.PROGRESS, {});
    return all[userId] || {};
  },

  saveLocalProgress(userId, courseId, data) {
    const all = readJSON(KEYS.PROGRESS, {});
    all[userId] = all[userId] || {};
    all[userId][courseId] = { ...(all[userId][courseId] || {}), ...data, updatedAt: new Date().toISOString() };
    writeJSON(KEYS.PROGRESS, all);
    return all[userId][courseId];
  },

  // Guarda hitos de navegación en el servidor (o local en modo demo)
  async syncProgress(courseId, data) {
    if (!APP_CONFIG.APPS_SCRIPT_URL) {
      const s = this.getSession();
      if (s) this.saveLocalProgress(s.id, courseId, data);
      return { ok: true };
    }
    const res = await callAppsScript('saveProgress', { courseId, data });
    const hit = STATUS_CACHE.get(courseId);
    if (res && res.ok && hit) Object.assign(hit.st, data);
    return res;
  },

  // ----- Verificación de práctica y examen (el servidor califica; en demo simula práctica) -----
  async checkAnswer({ courseId, kind, index, choice }) {
    if (!APP_CONFIG.APPS_SCRIPT_URL) {
      const s = this.getSession();
      const cur = s ? (this.getProgress(s.id)[courseId] || {}) : {};
      const checked = [...new Set([...(cur.checked || []), `${kind}:${index}`])];
      if (s) this.saveLocalProgress(s.id, courseId, { checked });
      return { ok: true, correct: true, feedback: 'Respuesta registrada en modo demostración.' };
    }
    const res = await requireServer('checkAnswer', { courseId, kind, index, choice });
    const hit = STATUS_CACHE.get(courseId);
    if (res && res.ok && hit) hit.st.checked = [...new Set([...(hit.st.checked || []), `${kind}:${index}`])];
    return res;
  },

  // Talleres aplicados y proyecto final (en demo guarda localmente)
  async saveWork(payload) {
    if (!APP_CONFIG.APPS_SCRIPT_URL) {
      const s = this.getSession();
      const cur = s ? (this.getProgress(s.id)[payload.courseId] || {}) : {};
      const works = { ...(cur.works || {}) };
      const key = payload.kind === 'project' ? 'project' : `workshop:${payload.index}`;
      works[key] = { answers: payload.answers, rubric: payload.rubric || [], savedAt: new Date().toISOString() };
      if (s) this.saveLocalProgress(s.id, payload.courseId, { works });
      return { ok: true };
    }
    const res = await requireServer('saveWork', payload);
    const hit = STATUS_CACHE.get(payload.courseId);
    if (res && res.ok && hit) {
      const key = payload.kind === 'project' ? 'project' : `workshop:${payload.index}`;
      hit.st.works = { ...(hit.st.works || {}), [key]: { answers: payload.answers, rubric: payload.rubric || [], savedAt: new Date().toISOString() } };
    }
    return res;
  },

  // Clave para abrir el contenido del curso (el servidor valida que esté activo)
  async contentKey(courseId) {
    const hit = STATUS_CACHE.get(courseId);
    if (hit?.st?.contentKey) return hit.st.contentKey;
    const r = await requireServer('getContentKey', { courseId });
    return r.key;
  },

  async getPretest(courseId) {
    return requireServer('getPretest', { courseId });
  },

  async submitPretest(courseId, answers) {
    return requireServer('submitPretest', { courseId, answers });
  },

  async getExamOrder(courseId) {
    return requireServer('getExamOrder', { courseId });
  },

  async submitExam(courseId, answers) {
    STATUS_CACHE.delete(courseId);
    return requireServer('submitExam', { courseId, answers });
  },

  // Constancia emitida por el servidor (idempotente)
  async issueCertificate(courseId) {
    const remote = await requireServer('issueCertificate', { courseId });
    return remote.certificate;
  },

  async getMyCertificates() {
    const remote = await callAppsScript('myCertificates');
    return remote && remote.ok ? remote.certificates : [];
  },

  async verifyCertificate(certCode) {
    const remote = await callAppsScript('verifyCertificate', { certCode });
    return remote && remote.ok ? remote.certificate : null;
  },

  // ----- Consentimientos -----
  async saveConsent(consent) {
    return callAppsScript('saveConsent', { consent: { ...consent, version: APP_CONFIG.consentVersion } });
  },

  // ----- Tienda y pagos -----
  async getCatalog() {
    if (!APP_CONFIG.APPS_SCRIPT_URL) {
      const demoPrices = {
        'observador-fuego': 119000, 'sustancias-quimicas': 79000, 'loto-bloqueo': 119000,
        'trabajo-caliente': 119000, 'aparejador-cargas': 89000, andamiero: 89000,
        'herramientas-electricas': 79000, 'manejo-amoniaco': 89000, 'manipulacion-alimentos': 49000,
        'mecanica-basica': 79000, 'aislamiento-energias-avanzado': 89000,
        'seguridad-soldadura-corte': 79000, 'riesgo-electrico-no-electricistas': 79000,
        'almacenamiento-apilamiento-cargas': 79000, copasst: 69000,
        'loto-operarios': 49000, 'comite-convivencia-laboral': 69000,
        'primeros-auxilios-svb': 89000, 'brigada-emergencias': 89000
      };
      return {
        ok: true,
        storeReady: false,
        courses: COURSES.map((c) => ({ id: c.id, price: demoPrices[c.id] || 79000 })),
        bundles: [
          { id: 'paquete-operario-planta', name: 'Paquete Operario de Planta', courses: ['loto-bloqueo', 'trabajo-caliente', 'riesgo-electrico-no-electricistas', 'herramientas-electricas'], percent: 20, total: 396000, finalPrice: 316800 },
          { id: 'paquete-mantenimiento', name: 'Paquete Mantenimiento Industrial', courses: ['loto-bloqueo', 'mecanica-basica', 'herramientas-electricas', 'aparejador-cargas'], percent: 20, total: 366000, finalPrice: 292800 },
          { id: 'paquete-comites-sst', name: 'Paquete Comités del SG-SST (COPASST y Convivencia)', courses: ['copasst', 'comite-convivencia-laboral'], percent: 20, total: 138000, finalPrice: 110400 },
          { id: 'paquete-brigada-emergencias', name: 'Paquete Brigada de Emergencias', courses: ['brigada-emergencias', 'primeros-auxilios-svb', 'observador-fuego'], percent: 20, total: 297000, finalPrice: 237600 },
          { id: 'paquete-trabajo-caliente-soldadura', name: 'Paquete Soldadura y Trabajo en Caliente', courses: ['trabajo-caliente', 'seguridad-soldadura-corte', 'observador-fuego'], percent: 20, total: 317000, finalPrice: 253600 },
          { id: 'paquete-quimicos-frio', name: 'Paquete Químicos y Refrigeración (SGA + NH₃)', courses: ['sustancias-quimicas', 'manejo-amoniaco', 'primeros-auxilios-svb'], percent: 20, total: 257000, finalPrice: 205600 },
          { id: 'paquete-bodega-logistica', name: 'Paquete Bodega, Logística e Izaje', courses: ['almacenamiento-apilamiento-cargas', 'aparejador-cargas', 'andamiero'], percent: 20, total: 257000, finalPrice: 205600 },
          { id: 'paquete-alimentos-inocuidad', name: 'Paquete Planta de Alimentos (BPM + SGA + SVB)', courses: ['manipulacion-alimentos', 'sustancias-quimicas', 'primeros-auxilios-svb'], percent: 20, total: 217000, finalPrice: 173600 }
        ],
        volumeTiers: [{ min: 30, percent: 20 }, { min: 10, percent: 10 }],
        minSeats: 2
      };
    }
    const remote = await callAppsScript('getCatalog');
    return remote && remote.ok ? remote : null;
  },

  // Empresas
  async previewSeats(payload) {
    return requireServer('previewSeats', payload);
  },
  async createSeatOrder(payload) {
    return requireServer('createSeatOrder', payload);
  },
  async redeemSeat(payload) {
    return requireServer('redeemSeat', payload);
  },
  async companyDashboard() {
    return requireServer('companyDashboard', {});
  },
  async companyBulkRedeem(payload) {
    return requireServer('companyBulkRedeem', payload);
  },
  async createPqr(payload) {
    return requireServer('createPqr', payload);
  },
  async adminListPqr() {
    return requireServer('listPqr', {});
  },
  async adminAnswerPqr(radicado, respuesta) {
    return requireServer('answerPqr', { radicado, respuesta });
  },
  async adminMetrics() {
    return requireServer('getMetrics', {});
  },
  async adminCompanies() {
    return requireServer('adminCompanies', {});
  },
  async adminCreateSeats(payload) {
    return requireServer('adminCreateSeats', payload);
  },
  async adminAnalytics() {
    return requireServer('adminAnalytics', {});
  },
  async adminUpdateLeadStatus(id, status) {
    return requireServer('adminUpdateLeadStatus', { id, status });
  },
  async adminBulkEnroll(payload) {
    return requireServer('adminBulkEnroll', payload);
  },
  async adminCoupons() {
    return requireServer('adminCoupons', {});
  },
  async adminSaveCoupon(payload) {
    return requireServer('adminSaveCoupon', payload);
  },
  async adminReleaseSeat(code) {
    return requireServer('adminReleaseSeat', { code });
  },
  // Conteo anónimo del embudo (una vez por sesión del navegador para visitas y fichas)
  track(event, onceKey) {
    if (!APP_CONFIG.APPS_SCRIPT_URL) return;
    try {
      if (onceKey) {
        const k = 'sst_tr_' + onceKey;
        if (sessionStorage.getItem(k)) return;
        sessionStorage.setItem(k, '1');
      }
    } catch {
      /* noop */
    }
    callAppsScript('track', { event }).catch(() => {});
  },

  async createOrder(payload) {
    return requireServer('createOrder', { ...payload, source: getUtmSource() });
  },

  async confirmPayment(transactionId) {
    return callAppsScript('confirmPayment', { transactionId });
  },

  async getMyOrders() {
    const remote = await callAppsScript('myOrders');
    return remote && remote.ok ? remote.orders : [];
  },

  async submitReview({ courseId, stars, comment, showCompany }) {
    return requireServer('submitReview', { courseId, stars, comment, showCompany: !!showCompany });
  },
  async adminListReviews() {
    return requireServer('adminListReviews', {});
  },
  async adminModerateReview(id, decision) {
    return requireServer('adminModerateReview', { id, decision });
  },

  async getReviews(courseId) {
    const remote = await callAppsScript('getReviews', { courseId: courseId || '' });
    return remote && remote.ok ? remote : { ok: false, count: 0, avg: 0, reviews: [] };
  },

  async submitLead(data) {
    // elapsedMs: tiempo desde que cargó la página (un bot envía al instante)
    return requireServer('submitLead', { ...data, elapsedMs: Date.now() - PAGE_T0, source: getUtmSource() });
  }
};
