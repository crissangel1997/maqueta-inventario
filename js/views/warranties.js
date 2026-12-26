// =========================================================================
// 9. VISTA 5: GARANTÍAS, DEVOLUCIONES Y CAMBIOS
// =========================================================================
function renderWarranties() {
  const sector = getSectorCfg();
  const q = state.warrantyQuery.trim().toLowerCase();
  const salesWithEquipmentOrWarranty = state.sales.filter(s => {
    if (!q) return true;
    return s.invoiceNo.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q);
  });

  return `
    <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft mb-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="max-w-xl">
          <h3 class="font-extrabold text-[#241B3E] text-base">Verificador Interno de ${escapeHtml(sector.rmaLabel)} (${escapeHtml(sector.idShort)})</h3>
          <p class="text-xs text-[#6B6580] mt-1">Busca por número de factura o nombre del cliente para consultar internamente el <strong>${escapeHtml(sector.idShort)}</strong> exacto registrado en la venta y la vigencia de garantía.</p>
        </div>
        <div class="relative w-full md:w-80">
          <i data-lucide="search" class="w-4 h-4 text-brand-500 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input value="${escapeHtml(state.warrantyQuery)}" oninput="state.warrantyQuery=this.value; updateWarrantyListOnly();" placeholder="N° factura o nombre del cliente..." class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 bg-brand-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-300 text-sm" />
        </div>
      </div>
    </div>

    <div id="warranty-results" class="space-y-4">
      ${buildWarrantyCards(salesWithEquipmentOrWarranty)}
    </div>
  `;
}

function updateWarrantyListOnly() {
  const container = document.getElementById('warranty-results');
  if (!container) return;
  const q = state.warrantyQuery.trim().toLowerCase();
  const filtered = state.sales.filter(s => !q || s.invoiceNo.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q));
  container.innerHTML = buildWarrantyCards(filtered);
  lucide.createIcons();
}

function buildWarrantyCards(salesList) {
  const sector = getSectorCfg();
  const params = getCompanyParams();
  if (salesList.length === 0) {
    return `<div class="bg-white rounded-2xl border border-borderlight p-10 text-center text-[#8B83A3] text-sm">No se encontraron facturas con esa búsqueda.</div>`;
  }
  return salesList.map(sale => {
    const hasEquip = sale.items.some(it => it.type === 'equipment');
    const statusColor = sale.status === 'En Garantía (RMA)'
      ? 'bg-brand-100 text-brand-700'
      : sale.status === 'Devolución / Nota Crédito'
        ? 'bg-rose-100 text-rose-700'
        : 'bg-biche-100 text-biche-dark';
    return `
      <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
        <div class="px-5 py-4 border-b border-borderlight flex flex-wrap items-center justify-between gap-3 bg-[#FCFAFF]">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl ${hasEquip ? 'bg-brand-100 text-brand-700' : 'bg-biche-100 text-biche-dark'} flex items-center justify-center shrink-0">
              <i data-lucide="${hasEquip ? 'shield-check' : 'package-check'}" class="w-5 h-5"></i>
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-extrabold text-[#241B3E]">${escapeHtml(sale.invoiceNo)}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusColor}">${escapeHtml(sale.status)}</span>
              </div>
              <p class="text-xs text-[#6B6580]">Cliente: <strong>${escapeHtml(sale.customerName)}</strong> · Compra: ${formatDateShort(sale.date)} · Total: <strong>${formatCOP(sale.total)}</strong></p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            ${sale.status === 'Completada' ? `
              <button onclick="confirmWarrantyExchange('${sale.invoiceNo}')" class="px-3.5 py-2 rounded-xl bg-brand-100 hover:bg-brand-200 text-brand-700 text-xs font-bold flex items-center gap-1.5 transition-colors">
                <i data-lucide="repeat" class="w-3.5 h-3.5"></i> Registrar Cambio / Garantía
              </button>
              <button onclick="confirmCreditNote('${sale.invoiceNo}')" class="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition-colors">
                <i data-lucide="undo-2" class="w-3.5 h-3.5"></i> Devolución / Nota Crédito
              </button>
            ` : `
              <span class="text-xs font-semibold text-[#8B83A3] italic px-2 py-1.5">Caso ya procesado</span>
            `}
          </div>
        </div>

        ${sale.returnReason ? `
          <div class="px-5 py-2.5 bg-amber-50/70 border-b border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <i data-lucide="clipboard-list" class="w-4 h-4 shrink-0 text-amber-600"></i>
            <span><strong>Motivo registrado:</strong> ${escapeHtml(sale.returnReason)}</span>
          </div>
        ` : ''}

        <div class="p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          ${sale.items.map(it => {
            const daysLeft = it.warrantyUntil ? daysUntil(it.warrantyUntil) : null;
            const wBadge = daysLeft === null
              ? { cls: 'bg-slate-100 text-slate-600', text: 'Sin garantía' }
              : daysLeft > 30
                ? { cls: 'bg-biche-100 text-biche-dark', text: `Vigente (${daysLeft} días rest.)` }
                : daysLeft > 0
                  ? { cls: 'bg-amber-100 text-amber-800', text: `Por vencer (${daysLeft} días)` }
                  : { cls: 'bg-rose-100 text-rose-700', text: 'Garantía vencida' };
            return `
              <div class="p-4 rounded-xl border border-borderlight bg-appbg/60">
                <div class="flex items-start justify-between gap-2">
                  <p class="font-bold text-sm text-[#241B3E]">${it.qty}x ${escapeHtml(it.name)}</p>
                  <span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${wBadge.cls}">${wBadge.text}</span>
                </div>
                <p class="text-xs text-[#6B6580] mt-1">Valor: ${formatCOP(it.price * it.qty)} ${it.warrantyUntil ? `· Vence: ${formatDateShort(it.warrantyUntil)}` : ''}</p>
                ${it.imei1 ? `
                  <div class="mt-3 p-3 rounded-xl bg-white border border-brand-200 flex items-start gap-2.5">
                    <i data-lucide="fingerprint" class="w-4 h-4 text-brand-600 shrink-0 mt-0.5"></i>
                    <div class="text-xs">
                      <p class="text-[10px] font-bold uppercase tracking-wider text-brand-700">Verificación interna (${params.hideIdOnReceipt ? 'no impreso en tirilla' : 'registro interno'})</p>
                      <p class="font-mono font-extrabold text-[#241B3E] mt-0.5">${escapeHtml(sector.idField1)}: ${escapeHtml(it.imei1)}</p>
                      ${params.useDualId && it.imei2 && it.imei2 !== 'N/A' ? `<p class="font-mono text-[#5B5374]">${escapeHtml(sector.idField2)}: ${escapeHtml(it.imei2)}</p>` : ''}
                      ${params.useSerial && it.serial ? `<p class="font-mono text-[#8B83A3]">${escapeHtml(sector.idField3)}: ${escapeHtml(it.serial)}</p>` : ''}
                    </div>
                  </div>
                ` : `<p class="mt-2 text-[11px] text-[#8B83A3] italic">Producto por lote (no requiere verificación de ${escapeHtml(sector.idShort)}).</p>`}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function confirmWarrantyExchange(invoiceNo) {
  const sale = state.sales.find(s => s.invoiceNo === invoiceNo);
  if (!sale) return;
  const sector = getSectorCfg();
  const itemsList = sale.items.map(it => `
    <li class="flex items-start justify-between gap-2 text-xs py-1.5 border-b border-borderlight last:border-0">
      <div>
        <p class="font-bold text-[#241B3E]">${it.qty}x ${escapeHtml(it.name)}</p>
        ${it.imei1 ? `<p class="font-mono text-[10.5px] text-brand-700">${escapeHtml(sector.idField1)}: ${escapeHtml(it.imei1)}</p>` : ''}
      </div>
      <span class="font-semibold text-[#5B5374] shrink-0">${formatCOP(it.price * it.qty)}</span>
    </li>
  `).join('');

  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
          <i data-lucide="repeat" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Confirmar Cambio por Garantía (RMA)</h3>
          <p class="text-xs text-[#8B83A3]">Factura <strong>${escapeHtml(sale.invoiceNo)}</strong> · ${escapeHtml(sale.customerName)}</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="executeWarrantyExchange(event, '${sale.invoiceNo}')" class="p-5 space-y-4 overflow-y-auto">
      <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
        <i data-lucide="alert-triangle" class="w-4 h-4 shrink-0 mt-0.5 text-amber-600"></i>
        <span>¿Estás seguro de registrar este cambio por garantía? El estado de la factura cambiará a <strong>En Garantía (RMA)</strong> y el producto quedará <strong>aislado del stock nuevo</strong> para revisión técnica.</span>
      </div>

      <div class="rounded-xl border border-borderlight bg-appbg/60 p-3">
        <p class="text-[10.5px] font-bold uppercase tracking-wider text-[#8B83A3] mb-1">Productos a verificar</p>
        <ul>${itemsList}</ul>
      </div>

      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Motivo / Diagnóstico inicial *</label>
        <textarea id="rma-reason" rows="2" required placeholder="Ej: Falla de pantalla, defecto de costura, batería no carga..." class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200"></textarea>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t border-borderlight">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-xs font-bold text-[#5B5374] hover:bg-brand-50">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5">
          <i data-lucide="shield-check" class="w-4 h-4"></i> Sí, Confirmar Cambio (RMA)
        </button>
      </div>
    </form>
  `, 'max-w-lg');
}

function executeWarrantyExchange(e, invoiceNo) {
  e.preventDefault();
  const sale = state.sales.find(s => s.invoiceNo === invoiceNo);
  if (!sale) return;
  const reason = document.getElementById('rma-reason').value.trim();
  sale.status = 'En Garantía (RMA)';
  sale.warrantyStatus = 'En Proceso RMA';
  sale.returnReason = reason;
  sale.items.forEach(it => {
    if (it.type === 'equipment') {
      const eq = state.equipment.find(e => e.id === it.id);
      if (eq) eq.status = 'En Garantía';
    }
  });
  addLog('Garantías', 'RMA', `Confirmó cambio/garantía para ${invoiceNo} (${sale.customerName}). Motivo: "${reason}".`);
  closeModal();
  showToast(`Factura ${invoiceNo} pasada a Garantía/RMA. El ítem quedó aislado del stock nuevo.`);
  renderCurrentView();
}

function confirmCreditNote(invoiceNo) {
  const sale = state.sales.find(s => s.invoiceNo === invoiceNo);
  if (!sale) return;
  const sector = getSectorCfg();
  const itemsList = sale.items.map(it => `
    <li class="flex items-start justify-between gap-2 text-xs py-1.5 border-b border-borderlight last:border-0">
      <div>
        <p class="font-bold text-[#241B3E]">${it.qty}x ${escapeHtml(it.name)}</p>
        ${it.imei1 ? `<p class="font-mono text-[10.5px] text-rose-700">${escapeHtml(sector.idField1)}: ${escapeHtml(it.imei1)}</p>` : ''}
      </div>
      <span class="font-semibold text-[#5B5374] shrink-0">${formatCOP(it.price * it.qty)}</span>
    </li>
  `).join('');

  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
          <i data-lucide="undo-2" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Confirmar Devolución / Nota Crédito</h3>
          <p class="text-xs text-[#8B83A3]">Factura <strong>${escapeHtml(sale.invoiceNo)}</strong> · ${escapeHtml(sale.customerName)}</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="executeCreditNote(event, '${sale.invoiceNo}')" class="p-5 space-y-4 overflow-y-auto">
      <div class="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-900">
        <i data-lucide="alert-octagon" class="w-4 h-4 shrink-0 mt-0.5 text-rose-600"></i>
        <span>Esta acción marcará la factura como <strong>Devolución / Nota Crédito</strong> por un valor total de <strong>${formatCOP(sale.total)}</strong> y quedará registrada en la bitácora de auditoría. No se podrá revertir.</span>
      </div>

      <div class="rounded-xl border border-borderlight bg-appbg/60 p-3">
        <p class="text-[10.5px] font-bold uppercase tracking-wider text-[#8B83A3] mb-1">Ítems incluidos en la devolución</p>
        <ul>${itemsList}</ul>
        <div class="mt-2 pt-2 border-t border-borderlight flex justify-between items-center text-sm">
          <span class="font-bold text-[#4A4360]">Valor Nota Crédito:</span>
          <span class="font-extrabold text-rose-700">${formatCOP(sale.total)}</span>
        </div>
      </div>

      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Motivo de la devolución *</label>
        <textarea id="nc-reason" rows="2" required placeholder="Ej: Retracto de compra, producto defectuoso sin stock para cambio..." class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"></textarea>
      </div>

      <div class="flex justify-end gap-2 pt-2 border-t border-borderlight">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-xs font-bold text-[#5B5374] hover:bg-brand-50">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors">
          <i data-lucide="check-circle-2" class="w-4 h-4"></i> Sí, Emitir Nota Crédito
        </button>
      </div>
    </form>
  `, 'max-w-lg');
}

function executeCreditNote(e, invoiceNo) {
  e.preventDefault();
  const sale = state.sales.find(s => s.invoiceNo === invoiceNo);
  if (!sale) return;
  const reason = document.getElementById('nc-reason').value.trim();
  sale.status = 'Devolución / Nota Crédito';
  sale.warrantyStatus = 'Cerrada con Nota Crédito';
  sale.returnReason = reason;
  const noteNo = 'NC-' + Math.floor(200 + Math.random() * 799);
  addLog('Garantías', 'Nota Crédito', `Confirmó ${noteNo} por devolución de ${invoiceNo} (${formatCOP(sale.total)}). Motivo: "${reason}".`);
  closeModal();
  showToast(`Nota Crédito ${noteNo} emitida por ${formatCOP(sale.total)} para ${sale.customerName}.`, 'purple');
  renderCurrentView();
}

// =========================================================================
