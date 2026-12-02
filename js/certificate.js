import { fmtHours } from './dom.js';
import { APP_CONFIG } from './config.js';

export function buildVerifyUrl(certCode) {
  const base = window.location.origin + window.location.pathname;
  return `${base}?verify=${encodeURIComponent(certCode)}#verify`;
}

const NAVY = [30, 58, 138];
const GOLD = [176, 137, 52];
const INK = [30, 41, 59];
const MUTED = [100, 116, 139];

// Marco doble con esquinas, estilo diploma
function frame(doc) {
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(1.8);
  doc.rect(8, 8, 281, 194);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.6);
  doc.rect(12, 12, 273, 186);
  doc.setFillColor(...GOLD);
  for (const [x, y] of [[12, 12], [285, 12], [12, 198], [285, 198]]) {
    doc.circle(x, y, 1.6, 'F');
  }
}

// Sello circular decorativo con el texto de verificación
function seal(doc, cx, cy) {
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1);
  doc.circle(cx, cy, 13);
  doc.setLineWidth(0.4);
  doc.circle(cx, cy, 10.5);
  doc.setFont('times', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...GOLD);
  doc.text('FORMACIÓN', cx, cy - 1.5, { align: 'center' });
  doc.text('VERIFICADA', cx, cy + 2.5, { align: 'center' });
}

export async function generateCertificatePDF(cert) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    throw new Error('La librería jsPDF no está disponible. Verifique su conexión a internet.');
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const verifyUrl = buildVerifyUrl(cert.code);
  const dateStr = new Date(cert.issuedAt).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });

  // ----- Página 1: reconocimiento -----
  frame(doc);
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...MUTED);
  const nitText = APP_CONFIG.responsable?.nit ? ` · NIT ${APP_CONFIG.responsable.nit}` : '';
  doc.text(`${APP_CONFIG.responsable.razonSocial.toUpperCase()}${nitText}`, 148.5, 27, { align: 'center', maxWidth: 240 });

  doc.setFont('times', 'bold');
  doc.setFontSize(40);
  doc.setTextColor(...NAVY);
  doc.text('CONSTANCIA', 148.5, 48, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(14);
  doc.setTextColor(...INK);
  doc.text('de formación teórica en Seguridad y Salud en el Trabajo · Modalidad Virtual', 148.5, 58, { align: 'center' });

  doc.setFontSize(12);
  doc.setTextColor(...MUTED);
  doc.text('Se otorga a', 148.5, 71, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(...INK);
  doc.text(cert.studentName, 148.5, 83, { align: 'center', maxWidth: 230 });
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.5);
  doc.line(64, 87, 233, 87);

  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...MUTED);
  doc.text(`Documento: ${cert.documentId}${cert.company ? `   ·   Empresa: ${cert.company}` : ''}`, 148.5, 94, { align: 'center', maxWidth: 240 });

  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(...INK);
  doc.text('por haber aprobado satisfactoriamente el curso', 148.5, 104, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...NAVY);
  const titleLines = doc.splitTextToSize(cert.courseTitle || '', 230);
  doc.text(titleLines, 148.5, 114, { align: 'center' });

  const issuedDate = cert.issuedAt ? new Date(cert.issuedAt) : new Date();
  const expDate = cert.expiresAt ? new Date(cert.expiresAt) : new Date(issuedDate.getTime() + 365 * 86400000);
  const expStr = expDate.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
  const metaY = 114 + titleLines.length * 6.5 + 3;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(`Intensidad: ${fmtHours(cert.hours)}   ·   Calificación: ${cert.score}%   ·   Emitido: ${dateStr}   ·   Vigente hasta: ${expStr}`, 148.5, metaY, { align: 'center', maxWidth: 250 });

  // Firma (izquierda), sello (centro), QR (derecha)
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.3);
  doc.line(42, 168, 118, 168);
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(cert.trainerName || '', 80, 173, { align: 'center', maxWidth: 96 });
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(cert.trainerLicense || '', 80, 178, { align: 'center', maxWidth: 96 });

  seal(doc, 148.5, 160);

  if (!cert.sample && window.QRCode && window.QRCode.toDataURL) {
    const qrDataUrl = await window.QRCode.toDataURL(verifyUrl, { width: 180, margin: 1 });
    doc.addImage(qrDataUrl, 'PNG', 225, 142, 36, 36);
    doc.setFont('times', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text('Escanee para verificar', 243, 181, { align: 'center' });
  }

  doc.setFont('times', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...MUTED);
  doc.text(
    cert.sample
      ? 'CONSTANCIA DE EJEMPLO SIN VALIDEZ · Formación teórica virtual (ver alcance legal en página 2)'
      : `Código de verificación: ${cert.code} · Educación informal virtual (Decreto 1075/2015). Ver alcance legal en página 2.`,
    148.5,
    192,
    { align: 'center', maxWidth: 260 }
  );

  // ----- Página 2: temario y alcance legal -----
  doc.addPage('a4', 'landscape');
  frame(doc);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...NAVY);
  doc.text('Temario desarrollado', 148.5, 29, { align: 'center' });
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.5);
  doc.line(112, 33, 185, 33);

  const items = cert.syllabus || [];
  const compact = items.length > 9;
  doc.setFont('times', 'normal');
  doc.setFontSize(compact ? 9.5 : 10.5);
  doc.setTextColor(...INK);
  let y = 42;
  items.forEach((item, i) => {
    const lines = doc.splitTextToSize(`${i + 1}.  ${String(item).replace(/^\s*\d+\.\s*/, '')}`, 225);
    doc.text(lines, 36, y);
    y += lines.length * (compact ? 4.8 : 5.5) + (compact ? 1.2 : 2);
  });

  const regY = Math.min(132, y + 4);
  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  const regLines = doc.splitTextToSize(`Marco normativo de referencia: ${cert.regulation || ''}`, 225);
  doc.text(regLines, 36, regY);

  const boxY = Math.max(142, regY + regLines.length * 4.5 + 3);
  const boxH = Math.max(30, 185 - boxY);
  doc.setFillColor(253, 248, 235);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.4);
  doc.rect(36, boxY, 225, boxH, 'FD');
  doc.setFont('times', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(120, 53, 15);
  doc.text('Alcance legal de esta constancia', 40, boxY + 5.5);
  doc.setFont('times', 'normal');
  doc.setFontSize(7.6);
  doc.text(`${APP_CONFIG.legalScopeStatement} ${cert.legalNotice || ''}`, 40, boxY + 10.5, { maxWidth: 217 });

  doc.setFont('times', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(
    cert.sample ? 'Documento de muestra · Las constancias reales incluyen código QR verificable.' : `Verifique esta constancia en ${verifyUrl}`,
    148.5,
    193,
    { align: 'center', maxWidth: 260 }
  );

  // Constancia de muestra: marca de agua en cada página para que nunca pase por una real.
  if (cert.sample) {
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(64);
      doc.setTextColor(220, 38, 38);
      if (doc.GState) doc.setGState(new doc.GState({ opacity: 0.18 }));
      doc.text('EJEMPLO SIN VALIDEZ', 148.5, 118, { align: 'center', angle: 20 });
      if (doc.GState) doc.setGState(new doc.GState({ opacity: 1 }));
    }
    doc.save('Constancia_EJEMPLO.pdf');
    return;
  }
  doc.save(`Constancia_${cert.courseId}_${cert.code}.pdf`);
}
