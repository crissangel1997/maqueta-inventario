// =========================================================================
// 7. VISTA 3: PROVEEDORES Y COMPRAS (CON EVIDENCIA FOTOGRÁFICA)
// =========================================================================
function renderSuppliers() {
  const isAdmin = userCan('verCostos');
  return `
    <!-- Header acciones -->
    <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div>
        <p class="text-sm text-[#6B6580]">Administra distribuidores y respalda cada entrada de mercancía con la foto o PDF de la factura.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5">
        <button onclick="openNewSupplierModal()" class="px-4 py-2.5 rounded-xl border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold flex items-center gap-2 transition-colors">
          <i data-lucide="building-2" class="w-4 h-4"></i> Nuevo Proveedor
        </button>
        <button onclick="openNewPurchaseModal()" class="px-4 py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center gap-2">
          <i data-lucide="camera" class="w-4 h-4"></i> Registrar Compra / Entrada
        </button>
      </div>
    </div>

    <!-- Proveedores cards -->
    <h3 class="text-xs font-bold uppercase tracking-wider text-[#8B83A3] mb-3">Proveedores Activos (${state.suppliers.length})</h3>
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      ${state.suppliers.map(s => `
        <div class="bg-white rounded-2xl border border-borderlight p-4 shadow-soft hover:shadow-card transition-shadow">
          <div class="flex items-start justify-between gap-2 mb-3">
            <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <i data-lucide="building-2" class="w-5 h-5"></i>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-biche-100 text-biche-dark">${escapeHtml(s.city)}</span>
          </div>
          <h4 class="font-bold text-sm text-[#241B3E] leading-snug">${escapeHtml(s.name)}</h4>
          <p class="text-[11px] font-mono text-[#8B83A3] mt-0.5">NIT: ${escapeHtml(s.nit)}</p>
          <div class="mt-3 pt-3 border-t border-borderlight space-y-1 text-xs text-[#5B5374]">
            <p class="flex items-center gap-1.5"><i data-lucide="phone" class="w-3.5 h-3.5 text-brand-500"></i> ${escapeHtml(s.phone)}</p>
            <p class="flex items-center gap-1.5"><i data-lucide="user" class="w-3.5 h-3.5 text-brand-500"></i> ${escapeHtml(s.contact)}</p>
            <p class="pt-1"><span class="inline-block px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[10.5px] font-semibold">${escapeHtml(s.supplies)}</span></p>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Tabla de compras registradas -->
    <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
      <div class="px-5 py-4 border-b border-borderlight flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-extrabold text-[#241B3E] text-[15.5px]">Historial de Compras / Entradas</h3>
          <p class="text-xs text-[#8B83A3]">Cada compra conserva su evidencia fotográfica o PDF para consulta y auditoría</p>
        </div>
        <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-100 text-brand-700">${state.purchases.length} facturas guardadas</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full data-table text-left">
          <thead>
            <tr>
              <th>Compra / Factura</th>
              <th>Proveedor</th>
              <th>Detalle / ${escapeHtml(getSectorCfg().idShort)} o Lote</th>
              <th>Fecha</th>
              ${isAdmin ? '<th>Costo Total</th>' : ''}
              <th class="text-right">Evidencia Factura</th>
            </tr>
          </thead>
          <tbody>
            ${state.purchases.map(p => {
              const sup = getSupplierById(p.supplierId);
              return `
                <tr>
                  <td>
                    <p class="font-bold text-brand-700">${escapeHtml(p.invoiceNo)}</p>
                    <p class="text-[11px] text-[#8B83A3]">${escapeHtml(p.id)}</p>
                  </td>
                  <td class="font-semibold text-[#241B3E]">${escapeHtml(sup ? sup.name : 'Proveedor')}</td>
                  <td>
                    <p class="font-semibold text-[#4A4360]">${escapeHtml(p.productLabel)}</p>
                    <p class="text-[11px] font-mono text-[#8B83A3]">${escapeHtml(p.imeiRef)}</p>
                  </td>
                  <td class="text-[#6B6580] whitespace-nowrap">${formatDateShort(p.date)}</td>
                  ${isAdmin ? `<td class="font-extrabold text-[#241B3E] whitespace-nowrap">${formatCOP(p.totalCost)}</td>` : ''}
                  <td class="text-right">
                    <button onclick="openEvidenceModal('${p.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-biche-100 hover:bg-biche-200 text-biche-dark text-xs font-bold transition-colors">
                      <i data-lucide="file-image" class="w-3.5 h-3.5"></i> Ver Evidencia
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

let pendingPurchaseFile = null;

function openNewSupplierModal() {
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <i data-lucide="building-2" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Registrar Nuevo Proveedor</h3>
          <p class="text-xs text-[#8B83A3]">Se habilitará automáticamente en el registro de compras</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveNewSupplier(event)" class="p-5 space-y-4 overflow-y-auto">
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Razón Social / Nombre *</label>
        <input id="sup-name" required placeholder="Ej: Mayorista Celular Norte S.A.S." class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">NIT / RUT *</label>
          <input id="sup-nit" required placeholder="901.654.321-0" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Ciudad *</label>
          <input id="sup-city" required placeholder="Medellín, Bogotá, Cali..." class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Teléfono / WhatsApp *</label>
          <input id="sup-phone" required placeholder="+57 310 555 8899" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Asesor / Contacto *</label>
          <input id="sup-contact" required placeholder="Ej: Juan Pablo Castro" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Productos que surte *</label>
        <input id="sup-supplies" required placeholder="Ej: iPhone, Cargadores 20W, Vidrios templados..." class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374] hover:bg-brand-50">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm flex items-center gap-1.5">
          <i data-lucide="check" class="w-4 h-4"></i> Guardar Proveedor
        </button>
      </div>
    </form>
  `, 'max-w-lg');
}

function saveNewSupplier(e) {
  e.preventDefault();
  const name = document.getElementById('sup-name').value.trim();
  const nit = document.getElementById('sup-nit').value.trim();
  const city = document.getElementById('sup-city').value.trim();
  const phone = document.getElementById('sup-phone').value.trim();
  const contact = document.getElementById('sup-contact').value.trim();
  const supplies = document.getElementById('sup-supplies').value.trim();

  const id = 'SUP-' + String(state.nextSupplierSeq++).padStart(2, '0');
  state.suppliers.unshift({ id, name, nit, city, phone, contact, supplies });
  addLog('Proveedores', 'Alta', `Registró nuevo proveedor "${name}" (NIT: ${nit}).`);
  closeModal();
  showToast(`Proveedor "${name}" registrado exitosamente.`);
  renderCurrentView();
}

function openNewPurchaseModal() {
  pendingPurchaseFile = null;
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <i data-lucide="truck" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Registrar Compra / Entrada</h3>
          <p class="text-xs text-[#8B83A3]">Adjunta la foto o PDF de la factura del proveedor</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveNewPurchase(event)" class="p-5 space-y-4 overflow-y-auto">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Proveedor *</label>
          <select id="pur-supplier" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-200">
            ${state.suppliers.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">N° Factura Proveedor *</label>
          <input id="pur-inv" required placeholder="Ej: FE-99412" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="sm:col-span-2">
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Producto / Lote adquirido *</label>
          <input id="pur-product" required placeholder="Ej: Samsung A55 5G (x2) o Lote Cargadores 20W" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Cantidad *</label>
          <input id="pur-qty" type="number" min="1" value="1" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">${escapeHtml(getSectorCfg().idShort)} o referencia de lote</label>
          <input id="pur-imei" placeholder="Código interno / Lote" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Costo Total Factura (COP) *</label>
          <input id="pur-cost" type="number" min="1000" required placeholder="2720000" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>

      <!-- ÁREA DESTACADA: TOMAR FOTO DE FACTURA O SUBIR EVIDENCIA -->
      <div>
        <label class="block text-xs font-bold text-brand-700 mb-1.5">Evidencia de Factura (Obligatorio recomendado)</label>
        <label for="pur-file-input" class="block cursor-pointer rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/60 hover:bg-brand-50 p-5 text-center transition-all">
          <input id="pur-file-input" type="file" accept="image/*,.pdf" capture="environment" onchange="handlePurchaseFile(event)" class="hidden" />
          <div id="pur-file-placeholder">
            <div class="w-12 h-12 rounded-2xl bg-white border border-brand-200 text-brand-600 flex items-center justify-center mx-auto mb-2.5 shadow-sm">
              <i data-lucide="camera" class="w-6 h-6"></i>
            </div>
            <p class="text-sm font-extrabold text-brand-700">Tomar foto de factura o subir evidencia (Imagen/PDF)</p>
            <p class="text-xs text-[#6B6580] mt-1">Toca aquí en tu celular para abrir la cámara trasera o selecciona un archivo</p>
          </div>
          <div id="pur-file-preview" class="hidden"></div>
        </label>
      </div>

      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Observaciones (opcional)</label>
        <input id="pur-notes" placeholder="Estado del embalaje, garantía del distribuidor, etc." class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374] hover:bg-brand-50">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm flex items-center gap-1.5">
          <i data-lucide="check" class="w-4 h-4"></i> Guardar Compra y Evidencia
        </button>
      </div>
    </form>
  `, 'max-w-xl');
}

function handlePurchaseFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    pendingPurchaseFile = {
      name: file.name,
      type: file.type || 'application/octet-stream',
      dataUrl: ev.target.result
    };
    const placeholder = document.getElementById('pur-file-placeholder');
    const preview = document.getElementById('pur-file-preview');
    placeholder.classList.add('hidden');
    preview.classList.remove('hidden');
    if (pendingPurchaseFile.type.startsWith('image/')) {
      preview.innerHTML = `
        <div class="space-y-2">
          <img src="${pendingPurchaseFile.dataUrl}" alt="Vista previa factura" class="max-h-44 mx-auto rounded-xl border border-brand-200 shadow-sm object-contain bg-white" />
          <p class="text-xs font-bold text-biche-dark bg-biche-100 inline-flex items-center gap-1 px-3 py-1 rounded-full">
            <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> ${escapeHtml(file.name)} lista para guardar
          </p>
          <p class="text-[11px] text-[#6B6580]">Toca nuevamente si deseas cambiar la foto</p>
        </div>
      `;
    } else {
      preview.innerHTML = `
        <div class="flex flex-col items-center gap-2 py-2">
          <div class="w-12 h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center"><i data-lucide="file-text" class="w-6 h-6"></i></div>
          <p class="text-sm font-bold text-[#241B3E]">${escapeHtml(file.name)}</p>
          <span class="text-xs font-bold text-biche-dark bg-biche-100 px-3 py-1 rounded-full">PDF cargado correctamente</span>
        </div>
      `;
    }
    lucide.createIcons();
  };
  reader.readAsDataURL(file);
}

function saveNewPurchase(e) {
  e.preventDefault();
  const supplierId = document.getElementById('pur-supplier').value;
  const sup = getSupplierById(supplierId);
  const invoiceNo = document.getElementById('pur-inv').value.trim().toUpperCase();
  const productLabel = document.getElementById('pur-product').value.trim();
  const qty = Number(document.getElementById('pur-qty').value) || 1;
  const imeiRef = document.getElementById('pur-imei').value.trim() || 'Por Lote / Sin código interno';
  const totalCost = Number(document.getElementById('pur-cost').value);
  const notes = document.getElementById('pur-notes').value.trim() || 'Registrada con soporte digital';

  const fileObj = pendingPurchaseFile || {
    name: `soporte_${invoiceNo}.svg`,
    type: 'image/svg+xml',
    dataUrl: generateMockInvoiceSVG({
      supplier: sup ? sup.name : 'Proveedor',
      invoiceNo,
      date: formatDateShort(getISODateToday()),
      total: totalCost,
      items: [{ name: productLabel, qty, total: totalCost }]
    })
  };

  const newId = 'CMP-' + state.nextPurchaseSeq++;
  state.purchases.unshift({
    id: newId, invoiceNo, date: getISODateToday(), supplierId,
    productLabel, qty, imeiRef, totalCost, notes,
    fileName: fileObj.name, fileType: fileObj.type, fileUrl: fileObj.dataUrl
  });

  addLog('Compras', 'Entrada', `Registró compra ${newId} (${invoiceNo}) por ${formatCOP(totalCost)} con evidencia.`);
  pendingPurchaseFile = null;
  closeModal();
  showToast(`Compra ${invoiceNo} registrada y evidencia guardada en historial.`);
  renderCurrentView();
}

function openEvidenceModal(purchaseId) {
  const p = state.purchases.find(x => x.id === purchaseId);
  if (!p) return;
  const sup = getSupplierById(p.supplierId);
  const isPdf = p.fileType === 'application/pdf' || String(p.fileName).toLowerCase().endsWith('.pdf');
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div>
        <h3 class="font-bold text-[#241B3E] flex items-center gap-2"><i data-lucide="file-check-2" class="w-5 h-5 text-brand-600"></i> Evidencia Factura ${escapeHtml(p.invoiceNo)}</h3>
        <p class="text-xs text-[#8B83A3]">${escapeHtml(sup ? sup.name : '')} · ${formatDateShort(p.date)}</p>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <div class="p-5 overflow-y-auto space-y-4">
      <div class="bg-appbg border border-borderlight rounded-2xl p-3 flex items-center justify-center min-h-[280px]">
        ${isPdf
          ? `<div class="w-full h-[380px] flex flex-col">
              <iframe src="${p.fileUrl}" class="w-full flex-1 rounded-xl border border-borderlight bg-white"></iframe>
              <p class="text-xs text-[#6B6580] text-center mt-2">Archivo PDF: ${escapeHtml(p.fileName)}</p>
             </div>`
          : `<img src="${p.fileUrl}" alt="Evidencia ${escapeHtml(p.invoiceNo)}" class="max-h-[420px] w-auto rounded-xl shadow-sm bg-white border border-borderlight" />`}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-appbg border border-borderlight">
          <p class="font-bold text-[#8B83A3] uppercase">Mercancía</p>
          <p class="font-bold text-[#241B3E] mt-0.5">${escapeHtml(p.productLabel)} (x${p.qty})</p>
          <p class="font-mono text-[#6B6580] mt-0.5">${escapeHtml(p.imeiRef)}</p>
        </div>
        <div class="p-3 rounded-xl bg-appbg border border-borderlight">
          <p class="font-bold text-[#8B83A3] uppercase">Observaciones</p>
          <p class="text-[#4A4360] mt-0.5">${escapeHtml(p.notes)}</p>
          <p class="text-[11px] text-brand-600 font-semibold mt-1">Archivo: ${escapeHtml(p.fileName)}</p>
        </div>
      </div>
      <div class="flex justify-end gap-2">
        <a href="${p.fileUrl}" download="${escapeHtml(p.fileName)}" class="px-4 py-2 rounded-xl border border-borderlight text-xs font-bold text-[#4A4360] hover:bg-brand-50 inline-flex items-center gap-1.5">
          <i data-lucide="download" class="w-4 h-4"></i> Descargar
        </a>
        <button onclick="closeModal()" class="px-4 py-2 rounded-xl btn-primary text-xs font-bold">Cerrar</button>
      </div>
    </div>
  `, 'max-w-2xl');
}

// =========================================================================
