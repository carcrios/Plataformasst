import { fmtHours } from './dom.js';
import { APP_CONFIG } from './config.js';

export function buildVerifyUrl(certCode) {
  const base = window.location.origin + window.location.pathname;
  return `${base}?verify=${encodeURIComponent(certCode)}#verify`;
}

const INK = [17, 24, 39];       // #111827 negro elegante de diploma
const BODY = [30, 41, 59];      // #1E293B texto principal
const MUTED = [100, 116, 139];  // #64748B texto secundario
const BORDER = [51, 65, 85];    // #334155 marco exterior sobrio
const ACCENT = [166, 132, 60];  // #A6843C filete dorado sutil

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

// Carga el logo de la empresa como dataURL y genera una versión tenue para marca de agua
let _logoCache = null;
async function loadBrandLogo() {
  if (_logoCache) return _logoCache;
  try {
    const res = await fetch('./img/logo-cr.png');
    if (!res.ok) return null;
    const blob = await res.blob();
    const imgUrl = URL.createObjectURL(blob);
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = imgUrl;
    });

    const size = 512;
    // Versión nítida
    const c1 = document.createElement('canvas');
    c1.width = size;
    c1.height = size;
    const ctx1 = c1.getContext('2d');
    ctx1.fillStyle = '#ffffff';
    ctx1.fillRect(0, 0, size, size);
    ctx1.drawImage(img, 0, 0, size, size);
    const crisp = c1.toDataURL('image/png');

    // Versión marca de agua tenue (evita dependencias de GState en jsPDF)
    const c2 = document.createElement('canvas');
    c2.width = size;
    c2.height = size;
    const ctx2 = c2.getContext('2d');
    ctx2.fillStyle = '#ffffff';
    ctx2.fillRect(0, 0, size, size);
    ctx2.globalAlpha = 0.065;
    ctx2.drawImage(img, 0, 0, size, size);
    const watermark = c2.toDataURL('image/png');

    URL.revokeObjectURL(imgUrl);
    _logoCache = { crisp, watermark };
    return _logoCache;
  } catch {
    return null;
  }
}

// La firma escaneada NO se publica en el repositorio (cualquiera podría descargarla y copiarla).
// La constancia lleva una firma tipográfica y su autenticidad se comprueba con el QR y el código de verificación.
async function loadSignatureImage() {
  return null;
}

// Marco clásico vertical (A4 Portrait: 210 × 297 mm)
function framePortrait(doc) {
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.9);
  doc.rect(10, 10, 190, 277);
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.35);
  doc.rect(13, 13, 184, 271);
}

// Sello circular institucional (usado en constancias de muestra en lugar del QR)
function sampleSeal(doc, cx, cy) {
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.7);
  doc.circle(cx, cy, 15);
  doc.setLineWidth(0.3);
  doc.circle(cx, cy, 12.5);
  doc.setFont('times', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...BORDER);
  doc.text('CARLOS RIOS', cx, cy - 3.5, { align: 'center' });
  doc.setFont('times', 'normal');
  doc.setFontSize(6);
  doc.text('FORMACIÓN SST', cx, cy + 0.8, { align: 'center' });
  doc.text('VERIFICABLE QR', cx, cy + 4.8, { align: 'center' });
}

function getInstitutionName() {
  const raw = (APP_CONFIG.responsable?.razonSocial || '').trim();
  if (raw && !raw.startsWith('[CONFIGURAR')) return raw.toUpperCase();
  return 'CARLOS ANDRÉS RÍOS CASTILLO';
}

function getNitText() {
  const raw = (APP_CONFIG.responsable?.nit || '').trim();
  if (raw && !raw.startsWith('[CONFIGURAR')) return `NIT ${raw}`;
  return '';
}

export async function generateCertificatePDF(cert, opts = {}) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    throw new Error('La librería jsPDF no está disponible. Verifique su conexión a internet.');
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const verifyUrl = buildVerifyUrl(cert.code);
  const [logo, sigImg] = await Promise.all([loadBrandLogo(), loadSignatureImage()]);

  const issuedDate = cert.issuedAt ? new Date(cert.issuedAt) : new Date();
  const expDate = cert.expiresAt ? new Date(cert.expiresAt) : new Date(issuedDate.getTime() + 365 * 86400000);
  const day = String(issuedDate.getDate()).padStart(2, '0');
  const month = MONTHS_ES[issuedDate.getMonth()] || 'Enero';
  const year = issuedDate.getFullYear();
  const expStr = expDate.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });

  const cx = 105;

  // =========================================================================
  // PÁGINA 1: DIPLOMA / CONSTANCIA CLÁSICA VERTICAL
  // =========================================================================
  framePortrait(doc);

  // Marca de agua central con el logo de la empresa (debajo del texto central)
  if (logo?.watermark) {
    doc.addImage(logo.watermark, 'PNG', cx - 44, 108, 88, 88);
  }

  // Encabezado superior: Educación informal SST
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...BODY);
  doc.text('CONSTANCIA DE EDUCACIÓN INFORMAL · FORMACIÓN TEÓRICA SST', cx, 26, { align: 'center', maxWidth: 176 });

  // Logo institucional centrado
  if (logo?.crisp) {
    doc.addImage(logo.crisp, 'PNG', cx - 18, 30, 36, 36);
  }

  // Nombre de la institución en cursiva serif clásica
  const instName = getInstitutionName();
  doc.setFont('times', 'italic');
  doc.setFontSize(instName.length > 34 ? 15 : 17.5);
  doc.setTextColor(...INK);
  doc.text(instName, cx, 75, { align: 'center', maxWidth: 174 });

  // Subtítulo normativo (honesto con la legislación colombiana: educación informal)
  const nitText = getNitText();
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...BODY);
  doc.text(
    `Formación teórica virtual en Seguridad y Salud en el Trabajo${nitText ? ` · ${nitText}` : ''}`,
    cx,
    83,
    { align: 'center', maxWidth: 174 }
  );
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text('Educación informal (Art. 2.6.6.8 Decreto 1075/2015) · No conduce a título ni certificado de aptitud ocupacional', cx, 89, { align: 'center', maxWidth: 176 });

  doc.setFontSize(11);
  doc.setTextColor(...BODY);
  doc.text('Teniendo en cuenta que', cx, 100, { align: 'center' });

  // Nombre del trabajador
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...INK);
  const nameLines = doc.splitTextToSize(cert.studentName || 'Nombre del trabajador', 168);
  doc.text(nameLines, cx, 113, { align: 'center' });

  // Cédula y empresa
  let curY = 113 + nameLines.length * 8.5 + 2;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...BODY);
  const idLine = `C.C. ${cert.documentId || ''}${cert.company ? `   —   ${cert.company}` : ''}`;
  doc.text(idLine, cx, curY, { align: 'center', maxWidth: 168 });

  // Fórmula de aprobación (honesta con educación informal)
  curY += 15;
  doc.setFont('times', 'normal');
  doc.setFontSize(10.8);
  doc.setTextColor(...BODY);
  doc.text('Completó el contenido teórico virtual y aprobó la evaluación de conocimientos,', cx, curY, { align: 'center', maxWidth: 172 });
  doc.text('por lo cual se expide la presente Constancia de Formación Teórica en:', cx, curY + 6, { align: 'center', maxWidth: 172 });

  // Nombre del curso
  curY += 20;
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...INK);
  const titleLines = doc.splitTextToSize(cert.courseTitle || '', 164);
  doc.text(titleLines, cx, curY, { align: 'center' });

  // Intensidad, calificación y vigencia
  curY += titleLines.length * 7.5 + 5;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...BODY);
  doc.text(
    `Intensidad: ${fmtHours(cert.hours)}   ·   Calificación: ${cert.score}%   ·   Modalidad Virtual`,
    cx,
    curY,
    { align: 'center', maxWidth: 170 }
  );
  doc.setFont('times', 'italic');
  doc.setFontSize(9.2);
  doc.setTextColor(...MUTED);
  doc.text(`Actualización periódica sugerida (SG-SST): ${expStr}`, cx, curY + 5.5, { align: 'center' });

  // Cláusula de fecha al estilo clásico colombiano
  const dateY = Math.max(204, curY + 18);
  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...BODY);
  doc.text('En constancia se firma y expide en Colombia', cx, dateY, { align: 'center' });
  doc.text(`a los ${day} días del mes de ${month} de ${year}`, cx, dateY + 6, { align: 'center' });

  // Área de firma (centrada) y QR / sello (esquina inferior derecha)
  const sigY = 247;
  const sigCx = cx;

  // Firma tipográfica (la validez la da el código de verificación y el QR)
  {
    const sigName = (cert.trainerName && !String(cert.trainerName).startsWith('[') ? cert.trainerName : APP_CONFIG.about?.trainerName) || '';
    if (sigName && !sigName.startsWith('[')) {
      doc.setFont('times', 'bolditalic');
      let fs = 15;
      doc.setFontSize(fs);
      while (fs > 10 && doc.getTextWidth(sigName) > 68) {
        fs -= 0.5;
        doc.setFontSize(fs);
      }
      doc.setTextColor(30, 41, 80);
      doc.text(sigName, sigCx, sigY - 3, { align: 'center' });
    }
  }

  doc.setDrawColor(...INK);
  doc.setLineWidth(0.35);
  doc.line(sigCx - 34, sigY, sigCx + 34, sigY);

  const trainerName =
    cert.trainerName && !String(cert.trainerName).startsWith('[')
      ? cert.trainerName
      : (APP_CONFIG.about?.trainerName && !APP_CONFIG.about.trainerName.startsWith('[')
          ? APP_CONFIG.about.trainerName
          : 'Carlos Ríos');
  const trainerLicense =
    cert.trainerLicense && !String(cert.trainerLicense).startsWith('[')
      ? cert.trainerLicense
      : (APP_CONFIG.about?.trainerLicense && !APP_CONFIG.about.trainerLicense.startsWith('[')
          ? APP_CONFIG.about.trainerLicense
          : 'Especialista en Seguridad y Salud en el Trabajo');

  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(trainerName, sigCx, sigY + 5, { align: 'center', maxWidth: 80 });
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(trainerLicense, sigCx, sigY + 9.5, { align: 'center', maxWidth: 80 });
  doc.setFont('times', 'italic');
  doc.setFontSize(8);
  doc.text('Formador Responsable SST', sigCx, sigY + 13.8, { align: 'center' });

  if (!cert.sample && window.QRCode && window.QRCode.toDataURL) {
    const qrDataUrl = await window.QRCode.toDataURL(verifyUrl, { width: 180, margin: 1 });
    doc.addImage(qrDataUrl, 'PNG', 156, 228, 30, 30);
    doc.setFont('times', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...MUTED);
    doc.text('Escanee para verificar', 171, 262, { align: 'center' });
  } else {
    sampleSeal(doc, 171, 244);
  }

  // Registro de verificación y nota legal al pie
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...BODY);
  doc.text(`Registro de verificación No. ${cert.code}`, cx, 272, { align: 'center' });
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.2);
  doc.line(cx - 32, 273.2, cx + 32, 273.2);

  doc.setFontSize(7.4);
  doc.setTextColor(...MUTED);
  doc.text(
    cert.sample
      ? 'CONSTANCIA DE EJEMPLO SIN VALIDEZ · Formación teórica virtual (ver temario y alcance legal en página 2)'
      : 'Educación informal virtual (Decreto 1075/2015). Consulte temario desarrollado y alcance legal en página 2.',
    cx,
    279,
    { align: 'center', maxWidth: 176 }
  );

  // =========================================================================
  // PÁGINA 2: TEMARIO DESARROLLADO, MARCO NORMATIVO Y ALCANCE LEGAL
  // =========================================================================
  doc.addPage('a4', 'portrait');
  framePortrait(doc);

  if (logo?.crisp) {
    doc.addImage(logo.crisp, 'PNG', cx - 9, 17, 18, 18);
  }

  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...INK);
  doc.text('Temario desarrollado', cx, 42, { align: 'center' });
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.45);
  doc.line(cx - 30, 45, cx + 30, 45);

  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  const subTitle = doc.splitTextToSize(`${cert.courseTitle || ''} · ${fmtHours(cert.hours)}`, 166);
  doc.text(subTitle, cx, 52, { align: 'center' });

  const items = cert.syllabus || [];
  const compact = items.length > 10;
  doc.setFont('times', 'normal');
  doc.setFontSize(compact ? 9.5 : 10.5);
  doc.setTextColor(...BODY);
  let y = 52 + subTitle.length * 5 + 6;
  items.forEach((item, i) => {
    const lines = doc.splitTextToSize(`${i + 1}.  ${String(item).replace(/^\s*\d+\.\s*/, '')}`, 164);
    doc.text(lines, 23, y);
    y += lines.length * (compact ? 4.8 : 5.5) + (compact ? 2.2 : 3);
  });

  // Marco normativo
  const regY = Math.min(206, y + 6);
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  const regLines = doc.splitTextToSize(`Marco normativo de referencia: ${cert.regulation || ''}`, 164);
  doc.text(regLines, 23, regY);

  // Recuadro de alcance legal
  const boxY = Math.max(regY + regLines.length * 4.8 + 6, 214);
  const legalText = `${APP_CONFIG.legalScopeStatement} ${cert.legalNotice || ''}`.trim();
  doc.setFont('times', 'normal');
  doc.setFontSize(7.8);
  const legalLines = doc.splitTextToSize(legalText, 156);
  const boxH = Math.max(30, Math.min(272 - boxY, legalLines.length * 3.6 + 12));

  doc.setFillColor(250, 248, 242);
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.35);
  doc.rect(23, boxY, 164, boxH, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15);
  doc.text('Alcance legal de esta constancia', 27, boxY + 6);
  doc.setFont('times', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...BODY);
  doc.text(legalLines, 27, boxY + 11);

  doc.setFont('times', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(...MUTED);
  doc.text(
    cert.sample
      ? 'Documento de muestra · Las constancias reales incluyen código QR verificable en línea.'
      : `Verifique esta constancia en ${verifyUrl}`,
    cx,
    279,
    { align: 'center', maxWidth: 176 }
  );

  // Marca de agua diagonal roja para constancias de muestra
  if (cert.sample) {
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(46);
      doc.setTextColor(220, 38, 38);
      if (doc.GState) doc.setGState(new doc.GState({ opacity: 0.16 }));
      doc.text('EJEMPLO SIN VALIDEZ', cx, 165, { align: 'center', angle: 35 });
      if (doc.GState) doc.setGState(new doc.GState({ opacity: 1 }));
    }
    if (opts.returnBytes) return new Uint8Array(doc.output('arraybuffer'));
    doc.save('Constancia_EJEMPLO.pdf');
    return;
  }
  if (opts.returnBytes) return new Uint8Array(doc.output('arraybuffer'));
  doc.save(`Constancia_${cert.courseId}_${cert.code}.pdf`);
}
