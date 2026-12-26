// =========================================================================
// 10. VISTA 6: CLIENTES E HISTORIAL DE COMPRAS
// =========================================================================
function renderCustomers() {
  const q = state.customerSearch.toLowerCase();
  const filtered = state.customers.filter(c => {
    const matchQ = !q || [c.name, c.doc, c.phone, c.email].some(v => String(v).toLowerCase().includes(q));
    const matchTag = state.customerTagFilter === 'all' || c.tags.includes(state.customerTagFilter);
    return matchQ && matchTag;
  });

  return `
    <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
      <div class="p-5 border-b border-borderlight flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5 flex-1">
          <div class="relative flex-1 min-w-[210px] max-w-xs">
            <i data-lucide="search" class="w-4 h-4 text-[#9B93B2] absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input value="${escapeHtml(state.customerSearch)}" oninput="state.customerSearch=this.value; updateCustomersTableOnly();" placeholder="Buscar por nombre, documento o tel..." class="w-full pl-9 pr-3 py-2 rounded-xl border border-borderlight bg-appbg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-200 text-xs" />
          </div>
          <select onchange="state.customerTagFilter=this.value; renderCurrentView();" class="px-3 py-2 rounded-xl border border-borderlight bg-appbg text-xs font-semibold text-[#4A4360]">
            <option value="all" ${state.customerTagFilter === 'all' ? 'selected' : ''}>Todas las etiquetas</option>
            <option value="Frecuente" ${state.customerTagFilter === 'Frecuente' ? 'selected' : ''}>Frecuente</option>
            <option value="Gama Alta" ${state.customerTagFilter === 'Gama Alta' ? 'selected' : ''}>Gama Alta</option>
            <option value="Crédito Aprobado" ${state.customerTagFilter === 'Crédito Aprobado' ? 'selected' : ''}>Crédito Aprobado</option>
          </select>
        </div>
        <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button onclick="openImportCustomersModal()" class="px-3.5 py-2 rounded-xl border border-biche-300 bg-biche-50 hover:bg-biche-100 text-biche-dark text-xs font-bold flex items-center gap-1.5 transition-colors">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Subir por Excel
          </button>
          <button onclick="openNewCustomerModal()" class="px-4 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5">
            <i data-lucide="user-plus" class="w-4 h-4"></i> Nuevo Cliente
          </button>
        </div>
      </div>
      <div id="customers-table-wrap" class="overflow-x-auto">
        ${buildCustomersTable(filtered)}
      </div>
    </div>
  `;
}

function updateCustomersTableOnly() {
  const wrap = document.getElementById('customers-table-wrap');
  if (!wrap) return;
  const q = state.customerSearch.toLowerCase();
  const filtered = state.customers.filter(c => {
    const matchQ = !q || [c.name, c.doc, c.phone, c.email].some(v => String(v).toLowerCase().includes(q));
    const matchTag = state.customerTagFilter === 'all' || c.tags.includes(state.customerTagFilter);
    return matchQ && matchTag;
  });
  wrap.innerHTML = buildCustomersTable(filtered);
  lucide.createIcons();
}

function buildCustomersTable(rows) {
  if (rows.length === 0) return `<div class="p-10 text-center text-sm text-[#8B83A3]">No hay clientes que coincidan con el filtro.</div>`;
  return `
    <table class="w-full data-table text-left">
      <thead>
        <tr>
          <th>Cliente</th>
          <th>Documento (CC)</th>
          <th>Teléfono</th>
          <th>Etiquetas</th>
          <th class="text-center">Acepta promociones SMS</th>
          <th class="text-right">Historial</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(c => `
          <tr>
            <td>
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center shrink-0">
                  ${escapeHtml(c.name.split(' ').slice(0, 2).map(n => n[0]).join(''))}
                </div>
                <div>
                  <p class="font-bold text-[#241B3E]">${escapeHtml(c.name)}</p>
                  <p class="text-[11px] text-[#8B83A3]">${escapeHtml(c.email)}</p>
                </div>
              </div>
            </td>
            <td class="font-mono text-xs text-[#5B5374]">${escapeHtml(c.doc)}</td>
            <td class="text-xs font-semibold text-[#4A4360] whitespace-nowrap">${escapeHtml(c.phone)}</td>
            <td>
              <div class="flex flex-wrap gap-1">
                ${c.tags.map(t => {
                  const cls = t === 'Crédito Aprobado'
                    ? 'bg-brand-100 text-brand-700'
                    : t === 'Gama Alta'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-biche-100 text-biche-dark';
                  return `<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold ${cls}">${escapeHtml(t)}</span>`;
                }).join('')}
              </div>
            </td>
            <td class="text-center">
              <label class="inline-flex items-center cursor-pointer gap-2">
                <input type="checkbox" ${c.smsOptIn ? 'checked' : ''} onchange="toggleCustomerSms('${c.id}')" class="w-4 h-4 accent-[#84CC16] rounded cursor-pointer" />
                <span class="text-xs font-semibold ${c.smsOptIn ? 'text-biche-dark' : 'text-[#9B93B2]'}">${c.smsOptIn ? 'Sí' : 'No'}</span>
              </label>
            </td>
            <td class="text-right">
              <button onclick="openCustomerDetailModal('${c.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold transition-colors">
                <i data-lucide="file-user" class="w-3.5 h-3.5"></i> Ver Ficha
              </button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function toggleCustomerSms(id) {
  const c = getCustomerById(id);
  if (!c) return;
  c.smsOptIn = !c.smsOptIn;
  showToast(`Permiso SMS de ${c.name}: ${c.smsOptIn ? 'Activado' : 'Desactivado'}.`, c.smsOptIn ? 'success' : 'warning');
  renderCurrentView();
}

function openCustomerDetailModal(id) {
  const c = getCustomerById(id);
  if (!c) return;
  const purchases = state.sales.filter(s => s.customerId === id);
  const totalSpent = purchases.reduce((sum, s) => sum + s.total, 0);

  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-brand-100 text-brand-700 font-extrabold text-sm flex items-center justify-center">
          ${escapeHtml(c.name.split(' ').slice(0, 2).map(n => n[0]).join(''))}
        </div>
        <div>
          <h3 class="font-extrabold text-[#241B3E]">${escapeHtml(c.name)}</h3>
          <p class="text-xs text-[#8B83A3]">CC ${escapeHtml(c.doc)} · ${escapeHtml(c.phone)}</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <div class="p-5 space-y-4 overflow-y-auto">
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div class="p-3 rounded-xl bg-appbg border border-borderlight">
          <p class="text-[10.5px] font-bold uppercase text-[#8B83A3]">Total Histórico</p>
          <p class="text-base font-extrabold text-[#241B3E] mt-0.5">${formatCOP(totalSpent)}</p>
        </div>
        <div class="p-3 rounded-xl bg-appbg border border-borderlight">
          <p class="text-[10.5px] font-bold uppercase text-[#8B83A3]">Facturas</p>
          <p class="text-base font-extrabold text-brand-700 mt-0.5">${purchases.length} compras</p>
        </div>
        <div class="p-3 rounded-xl bg-appbg border border-borderlight col-span-2 sm:col-span-1">
          <p class="text-[10.5px] font-bold uppercase text-[#8B83A3]">Promociones SMS</p>
          <p class="text-sm font-extrabold mt-0.5 ${c.smsOptIn ? 'text-biche-dark' : 'text-[#9B93B2]'}">${c.smsOptIn ? 'Autorizado ✓' : 'No autorizado'}</p>
        </div>
      </div>

      <h4 class="text-xs font-bold uppercase tracking-wider text-[#8B83A3]">Historial Detallado de Equipos y Accesorios</h4>
      ${purchases.length === 0
        ? `<div class="p-6 text-center rounded-xl border border-borderlight bg-appbg text-xs text-[#8B83A3]">Este cliente aún no tiene compras registradas.</div>`
        : `<div class="space-y-2.5">
            ${purchases.map(sale => `
              <div class="p-3.5 rounded-xl border border-borderlight bg-white">
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <span class="font-bold text-xs text-brand-700">${escapeHtml(sale.invoiceNo)}</span>
                    <span class="text-xs text-[#8B83A3] ml-2">${formatDateShort(sale.date)}</span>
                  </div>
                  <span class="font-extrabold text-sm text-[#241B3E]">${formatCOP(sale.total)}</span>
                </div>
                <div class="space-y-1">
                  ${sale.items.map(it => `
                    <div class="flex items-center justify-between text-xs text-[#4A4360]">
                      <span>${it.qty}x ${escapeHtml(it.name)}</span>
                      <span class="text-[11px] font-semibold ${it.warrantyUntil && daysUntil(it.warrantyUntil) > 0 ? 'text-biche-dark' : 'text-[#8B83A3]'}">
                        ${it.warrantyUntil ? `Garantía: ${formatDateShort(it.warrantyUntil)}` : 'Sin garantía'}
                      </span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>`}
    </div>
  `, 'max-w-xl');
}

let pendingExcelCustomers = [];

function downloadCustomerTemplate() {
  const headers = ['Nombre', 'Documento', 'Telefono', 'Correo', 'Etiquetas', 'AceptaSMS'];
  const sampleRows = [
    ['Laura Sofia Mendoza', '1.038.441.290', '312 555 0198', 'laura.m@correo.co', 'Frecuente, Gama Alta', 'SI'],
    ['Jhonatan Perez Gomez', '1.020.998.112', '300 441 7820', 'jhonatan.p@correo.co', 'Frecuente', 'SI'],
  ];

  if (typeof XLSX !== 'undefined') {
    const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
    ws['!cols'] = [{ wch: 24 }, { wch: 16 }, { wch: 16 }, { wch: 24 }, { wch: 22 }, { wch: 12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Clientes');
    XLSX.writeFile(wb, 'plantilla_clientes.xlsx');
    showToast('Plantilla Excel (.xlsx) descargada.');
  } else {
    const csv = [headers.join(','), ...sampleRows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla_clientes.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Plantilla CSV descargada (compatible con Excel).');
  }
}

function openImportCustomersModal() {
  pendingExcelCustomers = [];
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-biche-100 text-biche-dark flex items-center justify-center">
          <i data-lucide="file-spreadsheet" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Importar Clientes desde Excel</h3>
          <p class="text-xs text-[#8B83A3]">Carga masiva (.xlsx, .xls o .csv) para <strong>${escapeHtml(state.store.name)}</strong></p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <div class="p-5 space-y-4 overflow-y-auto">
      <div class="p-3.5 rounded-xl bg-brand-50/70 border border-brand-200 flex flex-wrap items-center justify-between gap-2">
        <div class="text-xs text-brand-700">
          <p class="font-bold">¿No tienes el archivo listo?</p>
          <p>Columnas: <span class="font-mono">Nombre, Documento, Telefono, Correo, Etiquetas, AceptaSMS</span></p>
        </div>
        <button type="button" onclick="downloadCustomerTemplate()" class="px-3 py-1.5 rounded-lg bg-white border border-brand-200 hover:bg-brand-100 text-brand-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0">
          <i data-lucide="download" class="w-3.5 h-3.5"></i> Descargar Plantilla
        </button>
      </div>

      <label for="excel-customers-input" class="block cursor-pointer rounded-2xl border-2 border-dashed border-biche-300 bg-biche-50/60 hover:bg-biche-50 p-6 text-center transition-all">
        <input id="excel-customers-input" type="file" accept=".xlsx,.xls,.csv" onchange="handleExcelCustomersFile(event)" class="hidden" />
        <div class="w-12 h-12 rounded-2xl bg-white border border-biche-200 text-biche-dark flex items-center justify-center mx-auto mb-2.5 shadow-sm">
          <i data-lucide="upload" class="w-6 h-6"></i>
        </div>
        <p class="text-sm font-extrabold text-biche-dark">Haz clic para seleccionar tu archivo Excel o CSV</p>
        <p class="text-xs text-[#6B6580] mt-1">Se mostrarán los registros en vista previa antes de guardarlos</p>
      </label>

      <div id="excel-preview-area" class="hidden space-y-2"></div>

      <div class="flex justify-end gap-2 pt-2 border-t border-borderlight">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374]">Cancelar</button>
        <button id="excel-confirm-btn" type="button" disabled onclick="confirmImportCustomers()" class="px-5 py-2.5 rounded-xl btn-biche text-sm opacity-50 cursor-not-allowed">
          Importar Clientes
        </button>
      </div>
    </div>
  `, 'max-w-2xl');
}

function parseCsvFallback(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(/[,;]/).map(h => h.replace(/^"|"$/g, '').trim());
  return lines.slice(1).map(line => {
    const vals = line.split(/[,;]/).map(v => v.replace(/^"|"$/g, '').trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = vals[i] || '');
    return obj;
  });
}

function normalizeImportedRow(row) {
  const getVal = (...keys) => {
    for (const k of Object.keys(row)) {
      const clean = k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      if (keys.includes(clean)) return String(row[k] ?? '').trim();
    }
    return '';
  };
  const name = getVal('nombre', 'cliente', 'name', 'nombre completo');
  if (!name) return null;
  const doc = getVal('documento', 'cc', 'cedula', 'nit', 'doc') || 'N/A';
  const phone = getVal('telefono', 'celular', 'tel', 'phone', 'whatsapp') || 'Sin teléfono';
  const email = getVal('correo', 'email', 'mail') || 'sin-correo@correo.co';
  const rawTags = getVal('etiquetas', 'tags', 'categoria');
  const tags = rawTags ? rawTags.split(/[,;|]/).map(t => t.trim()).filter(Boolean) : ['Frecuente'];
  const rawSms = getVal('aceptasms', 'sms', 'promociones').toLowerCase();
  const smsOptIn = !['no', 'false', '0', 'n'].includes(rawSms);
  return { name, doc, phone, email, tags, smsOptIn };
}

function handleExcelCustomersFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const preview = document.getElementById('excel-preview-area');
  const confirmBtn = document.getElementById('excel-confirm-btn');

  const processRows = (rows) => {
    pendingExcelCustomers = rows.map(normalizeImportedRow).filter(Boolean);
    preview.classList.remove('hidden');
    if (pendingExcelCustomers.length === 0) {
      preview.innerHTML = `<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">No se encontraron filas válidas. Verifica que la columna "Nombre" tenga datos.</div>`;
      confirmBtn.disabled = true;
      confirmBtn.classList.add('opacity-50', 'cursor-not-allowed');
      return;
    }
    preview.innerHTML = `
      <div class="flex items-center justify-between text-xs">
        <span class="font-bold text-biche-dark bg-biche-100 px-2.5 py-1 rounded-full">${pendingExcelCustomers.length} cliente(s) listos para importar</span>
        <span class="text-[#8B83A3]">Mostrando primeros ${Math.min(5, pendingExcelCustomers.length)}</span>
      </div>
      <div class="overflow-x-auto border border-borderlight rounded-xl">
        <table class="w-full text-xs text-left">
          <thead class="bg-appbg border-b border-borderlight">
            <tr>
              <th class="px-3 py-2 font-bold text-[#6B6580]">Nombre</th>
              <th class="px-3 py-2 font-bold text-[#6B6580]">Documento</th>
              <th class="px-3 py-2 font-bold text-[#6B6580]">Teléfono</th>
              <th class="px-3 py-2 font-bold text-[#6B6580]">SMS</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-borderlight">
            ${pendingExcelCustomers.slice(0, 5).map(c => `
              <tr>
                <td class="px-3 py-2 font-bold text-[#241B3E]">${escapeHtml(c.name)}</td>
                <td class="px-3 py-2 font-mono text-[#5B5374]">${escapeHtml(c.doc)}</td>
                <td class="px-3 py-2 text-[#5B5374]">${escapeHtml(c.phone)}</td>
                <td class="px-3 py-2 font-bold ${c.smsOptIn ? 'text-biche-dark' : 'text-[#8B83A3]'}">${c.smsOptIn ? 'Sí' : 'No'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    confirmBtn.disabled = false;
    confirmBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    confirmBtn.textContent = `Importar ${pendingExcelCustomers.length} Cliente(s)`;
  };

  if (typeof XLSX !== 'undefined' && !file.name.toLowerCase().endsWith('.csv')) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        processRows(rows);
      } catch (err) {
        showToast('No se pudo leer el archivo Excel. Verifica su formato.', 'danger');
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    const reader = new FileReader();
    reader.onload = (ev) => processRows(parseCsvFallback(String(ev.target.result || '')));
    reader.readAsText(file, 'UTF-8');
  }
}

function confirmImportCustomers() {
  if (pendingExcelCustomers.length === 0) return;
  let added = 0;
  pendingExcelCustomers.forEach(item => {
    state.customers.unshift({
      id: 'CLI-' + String(state.customers.length + 1).padStart(2, '0') + Math.floor(Math.random() * 90 + 10),
      name: item.name,
      doc: item.doc,
      phone: item.phone,
      email: item.email,
      tags: item.tags,
      smsOptIn: item.smsOptIn,
      credit: { approved: false, provider: null, reference: '', limit: 0, used: 0, status: 'Inactivo', payments: [] }
    });
    added++;
  });
  addLog('Clientes', 'Importación', `Importó ${added} cliente(s) desde archivo Excel/CSV.`);
  pendingExcelCustomers = [];
  closeModal();
  showToast(`¡${added} cliente(s) importados exitosamente desde Excel!`);
  renderCurrentView();
}

function openNewCustomerModal() {
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <h3 class="font-bold text-[#241B3E] flex items-center gap-2"><i data-lucide="user-plus" class="w-5 h-5 text-brand-600"></i> Registrar Nuevo Cliente</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveNewCustomer(event)" class="p-5 space-y-3.5">
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Nombre completo *</label>
        <input id="nc-name" required placeholder="Ej: Andrés Felipe Montoya" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Documento (CC) *</label>
          <input id="nc-doc" required placeholder="1.037.220.419" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Celular *</label>
          <input id="nc-phone" required placeholder="300 451 2290" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Correo electrónico</label>
        <input id="nc-email" type="email" placeholder="cliente@correo.co" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
      </div>
      <div class="flex items-center justify-between p-3 rounded-xl bg-biche-50 border border-biche-200">
        <span class="text-xs font-bold text-biche-dark">Acepta promociones por SMS</span>
        <input id="nc-sms" type="checkbox" checked class="w-4 h-4 accent-[#84CC16]" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374]">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm">Guardar Cliente</button>
      </div>
    </form>
  `, 'max-w-md');
}

function saveNewCustomer(e) {
  e.preventDefault();
  const name = document.getElementById('nc-name').value.trim();
  state.customers.unshift({
    id: 'CLI-' + String(state.customers.length + 1).padStart(2, '0'),
    name,
    doc: document.getElementById('nc-doc').value.trim(),
    phone: document.getElementById('nc-phone').value.trim(),
    email: document.getElementById('nc-email').value.trim() || 'sin-correo@correo.co',
    tags: ['Frecuente'],
    smsOptIn: document.getElementById('nc-sms').checked,
    credit: { approved: false, provider: null, reference: '', limit: 0, used: 0, status: 'Inactivo', payments: [] }
  });
  addLog('Clientes', 'Alta', `Registró nuevo cliente: ${name}.`);
  closeModal();
  showToast(`Cliente "${name}" guardado exitosamente.`);
  renderCurrentView();
}

// =========================================================================
