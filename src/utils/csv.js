export function downloadCsv(filename, columns, rows) {
  // Prefix formula-like text so spreadsheet apps do not execute it.
  const cell = (v) => {
    let s = String(v ?? '');
    if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const text = [columns.map((c) => cell(c.header)), ...rows.map((r) => columns.map((c) => cell(c.value ? c.value(r) : r[c.key])))]
    .map((line) => line.join(','))
    .join('\n');
  const url = URL.createObjectURL(new Blob([`﻿${text}`], { type: 'text/csv' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}
