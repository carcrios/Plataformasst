// Utilidad Excel (.xlsx) nativa usando SheetJS (carga perezosa desde CDN, 0 KB en carga inicial)
let xlsxPromise = null;

function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!xlsxPromise) {
    xlsxPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
      s.async = true;
      s.onload = () => (window.XLSX ? resolve(window.XLSX) : reject(new Error('No se pudo iniciar Excel (.xlsx).')));
      s.onerror = () => reject(new Error('No se pudo cargar la librería de Excel (.xlsx). Verifica tu conexión.'));
      document.head.appendChild(s);
    });
  }
  return xlsxPromise;
}

export async function downloadWorkersTemplateXlsx() {
  const XLSX = await loadXLSX();
  const rows = [
    ['NombreCompleto', 'Documento', 'Correo'],
    ['Juan Pérez Gómez', '1012345678', 'juan.perez@empresa.com'],
    ['María López Ruiz', '1098765432', 'maria.lopez@empresa.com'],
    ['Carlos Ramírez Díaz', '79876543', 'carlos.ramirez@empresa.com']
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 30 }, { wch: 18 }, { wch: 32 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Personal');
  XLSX.writeFile(wb, 'Plantilla_Carga_Masiva_Personal_SST.xlsx');
}

export async function downloadReportXlsx(filename, sheetName, headers, dataRows) {
  const XLSX = await loadXLSX();
  const aoa = [headers, ...dataRows];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = headers.map((h, i) => {
    const maxLen = Math.max(
      String(h || '').length,
      ...dataRows.slice(0, 80).map((r) => String(r[i] ?? '').length)
    );
    return { wch: Math.min(42, Math.max(12, maxLen + 3)) };
  });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, String(sheetName || 'Reporte').slice(0, 31));
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export async function parseWorkersSpreadsheet(file) {
  const name = (file?.name || '').toLowerCase();
  const workers = [];

  if (name.endsWith('.csv') || name.endsWith('.txt')) {
    const text = (await file.text()).replace(/^\uFEFF/, '');
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const sep = (lines[0] || '').includes(';') ? ';' : ',';
    lines.forEach((line, idx) => {
      const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
      if (idx === 0 && /correo|email|nombre/i.test(cols.join(' '))) return;
      if (cols.length >= 3 && cols[0] && cols[2].includes('@')) {
        workers.push({ fullName: cols[0], documentId: cols[1] || 'SIN-DOC', email: cols[2] });
      }
    });
    return workers;
  }

  const XLSX = await loadXLSX();
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  if (!firstSheet) return workers;
  const aoa = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });
  aoa.forEach((row, idx) => {
    const cols = row.map((c) => String(c ?? '').trim());
    if (idx === 0 && /correo|email|nombre/i.test(cols.join(' '))) return;
    if (cols.length >= 3 && cols[0] && cols[2].includes('@')) {
      workers.push({ fullName: cols[0], documentId: cols[1] || 'SIN-DOC', email: cols[2] });
    }
  });
  return workers;
}
