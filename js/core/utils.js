// =========================================================================
// 1. UTILIDADES Y FORMATEO (COP, FECHAS, ESCAPE, SVG FACTURAS MOCK)
// =========================================================================
function formatCOP(amount) {
  const n = Math.round(Number(amount) || 0);
  return '$' + n.toLocaleString('es-CO');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCurrentTimestamp() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${dateStr} · ${timeStr}`;
}

function getISODateToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const TODAY_ISO = getISODateToday();
let currentPrintHTML = '';

function addMonthsISO(dateISO, months) {
  const d = new Date(dateISO + 'T12:00:00');
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

function daysUntil(dateISO) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateISO + 'T00:00:00');
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function formatDateShort(dateISO) {
  if (!dateISO) return '—';
  const d = new Date(dateISO + 'T12:00:00');
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

function generateMockInvoiceSVG({ supplier, invoiceNo, date, total, items }) {
  const lines = items.map((it, idx) => `
    <text x="36" y="${262 + idx * 24}" font-family="Arial,sans-serif" font-size="13" fill="#334155">${escapeHtml(it.name)}</text>
    <text x="415" y="${262 + idx * 24}" font-family="Arial,sans-serif" font-size="13" fill="#334155" text-anchor="end">${it.qty}</text>
    <text x="560" y="${262 + idx * 24}" font-family="Arial,sans-serif" font-size="13" font-weight="bold" fill="#0F172A" text-anchor="end">${formatCOP(it.total)}</text>
  `).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="460" viewBox="0 0 600 460">
    <rect width="600" height="460" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" rx="12"/>
    <rect x="0" y="0" width="600" height="96" fill="#F5F3FF" rx="12"/>
    <rect x="0" y="76" width="600" height="20" fill="#F5F3FF"/>
    <text x="36" y="46" font-family="Arial,sans-serif" font-size="22" font-weight="bold" fill="#5B21B6">${escapeHtml(supplier)}</text>
    <text x="36" y="72" font-family="Arial,sans-serif" font-size="12" fill="#64748B">FACTURA ELECTRÓNICA DE VENTA · SOPORTE CONTABLE</text>
    <rect x="430" y="26" width="136" height="46" rx="8" fill="#7C3AED"/>
    <text x="498" y="45" font-family="Arial,sans-serif" font-size="10" fill="#EDE9FE" text-anchor="middle">N° FACTURA</text>
    <text x="498" y="63" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${escapeHtml(invoiceNo)}</text>
    <text x="36" y="132" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#64748B">CLIENTE / RECEPTOR:</text>
    <text x="36" y="152" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#1E293B">Smart-S Inventory S.A.S.</text>
    <text x="36" y="170" font-family="Arial,sans-serif" font-size="12" fill="#475569">NIT: 901.482.390-4 · Medellín, Colombia</text>
    <text x="560" y="132" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#64748B" text-anchor="end">FECHA EMISIÓN:</text>
    <text x="560" y="152" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#1E293B" text-anchor="end">${escapeHtml(date)}</text>
    <rect x="24" y="200" width="552" height="34" rx="6" fill="#EDE9FE"/>
    <text x="36" y="222" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#5B21B6">DESCRIPCIÓN</text>
    <text x="415" y="222" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#5B21B6" text-anchor="end">CANT.</text>
    <text x="560" y="222" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#5B21B6" text-anchor="end">SUBTOTAL</text>
    ${lines}
    <line x1="24" y1="355" x2="576" y2="355" stroke="#E2E8F0" stroke-width="1.5"/>
    <rect x="340" y="372" width="236" height="52" rx="10" fill="#ECFCCB" stroke="#84CC16" stroke-width="1.5"/>
    <text x="358" y="395" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#365314">TOTAL FACTURA (COP)</text>
    <text x="558" y="413" font-family="Arial,sans-serif" font-size="18" font-weight="bold" fill="#365314" text-anchor="end">${formatCOP(total)}</text>
    <text x="36" y="398" font-family="Arial,sans-serif" font-size="11" fill="#64748B">Documento digitalizado</text>
    <text x="36" y="414" font-family="Arial,sans-serif" font-size="11" fill="#94A3B8">Evidencia válida para auditoría interna</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// =========================================================================
