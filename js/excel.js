/**
 * Excel (.xlsx) sin librerías externas: se arma y se lee el archivo directamente (un .xlsx es un ZIP con XML).
 * Usa fflate (web/vendor/fflate.mjs, MIT) para comprimir y descomprimir. Funciona sin conexión.
 * Alcance: una hoja con texto y números; suficiente para plantillas y reportes.
 */
import { zipSync, unzipSync, strToU8, strFromU8 } from '../vendor/fflate.mjs';

const xmlEsc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    // caracteres de control no válidos en XML
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

function colName(i) {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

// Evita que un texto que empieza por = + - @ se interprete como fórmula al abrirlo (inyección en hojas de cálculo)
const safeText = (v) => (/^[=+\-@]/.test(String(v)) ? "'" + v : String(v));

function buildXlsx(sheetName, rows, widths) {
  const sheetRows = rows
    .map((r, ri) => {
      const cells = r
        .map((v, ci) => {
          const ref = colName(ci) + (ri + 1);
          if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
          return `<c r="${ref}" t="inlineStr"${ri === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${xmlEsc(safeText(v ?? ''))}</t></is></c>`;
        })
        .join('');
      return `<row r="${ri + 1}">${cells}</row>`;
    })
    .join('');
  const cols = widths?.length ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : '';
  const files = {
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xmlEsc(String(sheetName || 'Hoja1').slice(0, 31).replace(/[\\/?*[\]:]/g, ' '))}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`,
    'xl/worksheets/sheet1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${cols}<sheetData>${sheetRows}</sheetData></worksheet>`
  };
  const zipped = zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])));
  return new Blob([zipped], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function saveBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export async function downloadWorkersTemplateXlsx() {
  const rows = [
    ['NombreCompleto', 'Documento', 'Correo'],
    ['Juan Pérez Gómez', '1012345678', 'juan.perez@empresa.com'],
    ['María López Ruiz', '1098765432', 'maria.lopez@empresa.com'],
    ['Carlos Ramírez Díaz', '79876543', 'carlos.ramirez@empresa.com']
  ];
  saveBlob(buildXlsx('Personal', rows, [30, 18, 34]), 'Plantilla_Carga_Masiva_Personal_SST.xlsx');
}

export async function downloadReportXlsx(filename, sheetName, headers, dataRows) {
  const widths = headers.map((h, i) => Math.min(42, Math.max(12, Math.max(String(h || '').length, ...dataRows.slice(0, 80).map((r) => String(r[i] ?? '').length)) + 3)));
  saveBlob(buildXlsx(sheetName || 'Reporte', [headers, ...dataRows], widths), filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

// ---------- Lectura ----------
function cellRefToIndex(ref) {
  const letters = String(ref || '').replace(/[0-9]/g, '');
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

function readXlsxRows(buf) {
  const raw = unzipSync(new Uint8Array(buf));
  // Algunos programas guardan rutas con "\\": se normalizan
  const files = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k.replace(/\\/g, '/'), v]));
  const parser = new DOMParser();
  const xml = (path) => (files[path] ? parser.parseFromString(strFromU8(files[path]), 'application/xml') : null);
  const shared = [];
  const ss = xml('xl/sharedStrings.xml');
  if (ss) {
    const sis = ss.getElementsByTagName('si');
    for (let i = 0; i < sis.length; i++) {
      const ts = sis[i].getElementsByTagName('t');
      let txt = '';
      for (let j = 0; j < ts.length; j++) txt += ts[j].textContent;
      shared.push(txt);
    }
  }
  // Primera hoja según workbook.xml y sus relaciones
  let sheetPath = 'xl/worksheets/sheet1.xml';
  const wb = xml('xl/workbook.xml');
  const rels = xml('xl/_rels/workbook.xml.rels');
  if (wb && rels) {
    const first = wb.getElementsByTagName('sheet')[0];
    const rid = first?.getAttribute('r:id') || first?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    const relEls = rels.getElementsByTagName('Relationship');
    for (let i = 0; i < relEls.length; i++) {
      if (relEls[i].getAttribute('Id') === rid) {
        const target = relEls[i].getAttribute('Target').replace(/^\//, '');
        sheetPath = target.startsWith('xl/') ? target : 'xl/' + target;
      }
    }
  }
  const sheet = xml(sheetPath);
  if (!sheet) return [];
  const out = [];
  const rowEls = sheet.getElementsByTagName('row');
  for (let i = 0; i < rowEls.length && i < 2000; i++) {
    const row = [];
    const cs = rowEls[i].getElementsByTagName('c');
    for (let j = 0; j < cs.length; j++) {
      const c = cs[j];
      const t = c.getAttribute('t');
      const idx = cellRefToIndex(c.getAttribute('r')) >= 0 ? cellRefToIndex(c.getAttribute('r')) : j;
      let val = '';
      if (t === 'inlineStr') {
        const ts = c.getElementsByTagName('t');
        for (let k = 0; k < ts.length; k++) val += ts[k].textContent;
      } else {
        const v = c.getElementsByTagName('v')[0]?.textContent ?? '';
        val = t === 's' ? shared[Number(v)] ?? '' : v;
      }
      row[idx] = val;
    }
    out.push(Array.from(row, (x) => (x === undefined ? '' : x)));
  }
  return out;
}

function rowsToWorkers(rows) {
  const workers = [];
  rows.forEach((row, idx) => {
    const cols = row.map((c) => String(c ?? '').trim().replace(/^"|"$/g, ''));
    if (idx === 0 && /correo|email|nombre/i.test(cols.join(' '))) return;
    // Nombre, documento y correo son obligatorios: sin documento no se puede emitir la constancia
    if (cols.length >= 3 && cols[0] && cols[1] && cols[2].includes('@')) {
      workers.push({ fullName: cols[0], documentId: cols[1].replace(/\.0$/, ''), email: cols[2].toLowerCase() });
    }
  });
  return workers;
}

export async function parseWorkersSpreadsheet(file) {
  const name = (file?.name || '').toLowerCase();
  if (name.endsWith('.csv') || name.endsWith('.txt')) {
    const text = (await file.text()).replace(/^﻿/, '');
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const sep = (lines[0] || '').includes(';') ? ';' : ',';
    return rowsToWorkers(lines.map((l) => l.split(sep)));
  }
  if (!name.endsWith('.xlsx')) throw new Error('Use la plantilla en Excel (.xlsx) o un archivo .csv.');
  try {
    return rowsToWorkers(readXlsxRows(await file.arrayBuffer()));
  } catch {
    throw new Error('No se pudo leer el archivo. Guárdelo como Excel (.xlsx) y vuelva a intentarlo.');
  }
}
