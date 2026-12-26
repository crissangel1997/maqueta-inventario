// =========================================================================
// 11. VISTA 7: CARTERA, CRÉDITOS APROBADOS Y FINANCIERAS (ADDI, PAYJOY, ETC.)
// =========================================================================
function renderCredits() {
  const creditClients = state.customers.filter(c => c.credit && c.credit.approved);
  const filtered = creditClients.filter(c => {
    const matchStatus = state.creditFilter === 'all' || c.credit.status === state.creditFilter;
    const matchProvider = state.creditProviderFilter === 'all' || (c.credit.provider || 'Crédito Propio') === state.creditProviderFilter;
    return matchStatus && matchProvider;
  });

  const totalLimit = creditClients.reduce((s, c) => s + c.credit.limit, 0);
  const totalUsed = creditClients.reduce((s, c) => s + c.credit.used, 0);
  const totalAvailable = totalLimit - totalUsed;

  return `
    <!-- Explicación clara del módulo -->
    <div class="mb-5 bg-white rounded-2xl border border-borderlight p-4 sm:p-5 shadow-soft flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-start gap-3 max-w-2xl">
        <div class="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
          <i data-lucide="badge-dollar-sign" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-extrabold text-sm sm:text-base text-[#241B3E]">Clientes con Crédito Aprobado y Financiaciones</h3>
          <p class="text-xs text-[#6B6580] mt-0.5">Registra y consulta en un solo lugar qué clientes tienen cupo aprobado por <strong>Addi, PayJoy, Sistecrédito, Brilla</strong> o <strong>Crédito Propio</strong> de tu tienda, su saldo actual y disponibilidad para venderles.</p>
        </div>
      </div>
      <button onclick="openAssignCreditModal()" class="px-4 py-2.5 rounded-xl btn-biche text-xs flex items-center gap-1.5 shrink-0">
        <i data-lucide="plus-circle" class="w-4 h-4"></i> Asignar / Registrar Crédito
      </button>
    </div>

    <!-- Resumen por totales -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft">
        <p class="text-xs font-bold uppercase tracking-wide text-[#8B83A3]">Cupo Total Aprobado</p>
        <p class="text-2xl font-extrabold text-[#241B3E] mt-1">${formatCOP(totalLimit)}</p>
        <p class="text-xs text-[#6B6580] mt-1">${creditClients.length} cliente(s) con aprobación activa</p>
      </div>
      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft">
        <p class="text-xs font-bold uppercase tracking-wide text-brand-700">Saldo Financiado / Por Cobrar</p>
        <p class="text-2xl font-extrabold text-brand-700 mt-1">${formatCOP(totalUsed)}</p>
        <div class="w-full h-2 rounded-full bg-brand-100 mt-2.5 overflow-hidden">
          <div class="h-full bg-brand-500 rounded-full" style="width:${Math.min(100, Math.round((totalUsed / Math.max(totalLimit, 1)) * 100))}%"></div>
        </div>
      </div>
      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft">
        <p class="text-xs font-bold uppercase tracking-wide text-biche-dark">Cupo Disponible Total</p>
        <p class="text-2xl font-extrabold text-biche-dark mt-1">${formatCOP(totalAvailable)}</p>
        <p class="text-xs text-biche-600 font-semibold mt-1">${Math.round((totalAvailable / Math.max(totalLimit, 1)) * 100)}% libre para nuevas compras</p>
      </div>
    </div>

    <!-- Filtros por entidad financiera y estado -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
      <div class="flex flex-wrap items-center gap-1.5">
        <button onclick="state.creditProviderFilter='all'; renderCurrentView();" class="px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${state.creditProviderFilter === 'all' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-borderlight text-[#5B5374] hover:bg-brand-50'}">
          Todas las entidades (${creditClients.length})
        </button>
        ${CREDIT_PROVIDERS.map(p => {
          const count = creditClients.filter(c => (c.credit.provider || 'Crédito Propio') === p.id).length;
          const active = state.creditProviderFilter === p.id;
          return `
            <button onclick="state.creditProviderFilter='${p.id}'; renderCurrentView();" class="px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${active ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-borderlight text-[#5B5374] hover:bg-brand-50'}">
              ${escapeHtml(p.name)} (${count})
            </button>
          `;
        }).join('')}
      </div>

      <div class="inline-flex p-1 rounded-xl bg-white border border-borderlight shadow-soft self-start">
        ${['all', 'Al día', 'Activo', 'En Mora'].map(st => `
          <button onclick="state.creditFilter='${st}'; renderCurrentView();" class="px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${state.creditFilter === st ? 'bg-brand-100 text-brand-700' : 'text-[#6B6580] hover:text-brand-700'}">
            ${st === 'all' ? 'Todos' : st}
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Tabla de clientes con crédito aprobado -->
    <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
      <div class="px-5 py-3.5 border-b border-borderlight flex flex-wrap items-center justify-between gap-2 bg-[#FCFAFF]">
        <p class="text-xs font-bold text-[#4A4360]">
          Listado de cuentas aprobadas <span class="text-[#8B83A3] font-semibold">(${filtered.length} de ${creditClients.length})</span>
        </p>
        <div class="flex items-center gap-3 text-[11px] font-semibold">
          <span class="inline-flex items-center gap-1.5 text-brand-700"><span class="w-2.5 h-2.5 rounded-full bg-brand-500"></span>Usado</span>
          <span class="inline-flex items-center gap-1.5 text-biche-dark"><span class="w-2.5 h-2.5 rounded-full bg-biche-400"></span>Disponible</span>
        </div>
      </div>

      ${filtered.length === 0
        ? `<div class="p-10 text-center text-sm text-[#8B83A3]">No hay clientes con crédito aprobado para este filtro. Usa <strong>"Asignar / Registrar Crédito"</strong> para agregar uno.</div>`
        : `<div class="overflow-x-auto">
            <table class="w-full data-table text-left">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Entidad / Ref.</th>
                  <th class="text-right">Cupo Aprobado</th>
                  <th class="text-right">Saldo Usado</th>
                  <th class="min-w-[170px]">Disponible / Uso</th>
                  <th>Estado</th>
                  <th>Último Abono</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(c => {
                  const avail = Math.max(0, c.credit.limit - c.credit.used);
                  const usedPct = Math.min(100, Math.round((c.credit.used / Math.max(c.credit.limit, 1)) * 100));
                  const prov = getCreditProviderMeta(c.credit.provider);
                  const stCls = c.credit.status === 'En Mora'
                    ? 'bg-rose-100 text-rose-700'
                    : c.credit.status === 'Al día'
                      ? 'bg-biche-100 text-biche-dark'
                      : 'bg-brand-100 text-brand-700';

                  return `
                    <tr>
                      <td>
                        <div class="flex items-center gap-2.5 min-w-[180px]">
                          <div class="w-9 h-9 rounded-full bg-brand-50 text-brand-700 font-bold text-xs flex items-center justify-center shrink-0">
                            ${escapeHtml(c.name.split(' ').slice(0, 2).map(n => n[0]).join(''))}
                          </div>
                          <div class="min-w-0">
                            <p class="font-bold text-[#241B3E] truncate">${escapeHtml(c.name)}</p>
                            <p class="text-[11px] text-[#8B83A3] truncate">CC ${escapeHtml(c.doc)} · ${escapeHtml(c.phone)}</p>
                          </div>
                        </div>
                      </td>
                      <td class="whitespace-nowrap">
                        <span class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 ${prov.badgeCls}">
                          <i data-lucide="landmark" class="w-3 h-3"></i> ${escapeHtml(prov.name)}
                        </span>
                        ${c.credit.reference ? `<p class="text-[10.5px] font-mono text-[#8B83A3] mt-1">Ref: ${escapeHtml(c.credit.reference)}</p>` : ''}
                      </td>
                      <td class="text-right font-bold text-[#241B3E] whitespace-nowrap">${formatCOP(c.credit.limit)}</td>
                      <td class="text-right font-extrabold text-brand-700 whitespace-nowrap">${formatCOP(c.credit.used)}</td>
                      <td>
                        <div class="flex items-baseline justify-between text-xs mb-1 gap-2">
                          <span class="font-extrabold text-biche-dark">${formatCOP(avail)}</span>
                          <span class="text-[10.5px] font-semibold text-[#8B83A3]">${usedPct}% usado</span>
                        </div>
                        <div class="w-full h-2 rounded-full bg-biche-200 overflow-hidden flex">
                          <div class="h-full bg-brand-500 transition-all duration-300" style="width:${usedPct}%"></div>
                          <div class="h-full bg-biche-400 transition-all duration-300" style="width:${100 - usedPct}%"></div>
                        </div>
                      </td>
                      <td class="whitespace-nowrap">
                        <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${stCls}">${escapeHtml(c.credit.status)}</span>
                      </td>
                      <td class="text-xs text-[#6B6580] whitespace-nowrap">${formatDateShort(c.credit.lastPayment)}</td>
                      <td class="text-right whitespace-nowrap">
                        <div class="inline-flex items-center gap-1.5">
                          <button onclick="openCustomerDetailModal('${c.id}')" title="Ver historial" class="px-2.5 py-1.5 rounded-lg border border-borderlight bg-white hover:bg-brand-50 text-xs font-bold text-[#5B5374]">
                            Historial
                          </button>
                          <button onclick="openPaymentModal('${c.id}')" class="px-3 py-1.5 rounded-lg btn-biche text-xs inline-flex items-center gap-1">
                            <i data-lucide="hand-coins" class="w-3.5 h-3.5"></i> Abonar
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>`}
    </div>
  `;
}

function openAssignCreditModal() {
  if (state.customers.length === 0) {
    showToast('Primero registra un cliente en el módulo Clientes.', 'warning');
    return;
  }
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <i data-lucide="landmark" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Asignar / Registrar Crédito Aprobado</h3>
          <p class="text-xs text-[#8B83A3]">Addi, PayJoy, Sistecrédito, Brilla o Crédito Propio</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveAssignedCredit(event)" class="p-5 space-y-4 overflow-y-auto">
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Cliente *</label>
        <select id="ac-customer" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm bg-white">
          ${state.customers.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (CC ${escapeHtml(c.doc)})${c.credit.approved ? ' · Ya tiene ' + escapeHtml(c.credit.provider || 'crédito') : ''}</option>`).join('')}
        </select>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Entidad / Plataforma *</label>
          <select id="ac-provider" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm bg-white font-semibold">
            ${CREDIT_PROVIDERS.map(p => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Código / Referencia de aprobación</label>
          <input id="ac-ref" placeholder="Ej: ADDI-49201 / PJ-7721" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono" />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Cupo Aprobado (COP) *</label>
          <input id="ac-limit" type="number" min="50000" value="2500000" required class="w-full px-3 py-2.5 rounded-xl border border-borderlight text-sm font-bold" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Saldo Usado (COP)</label>
          <input id="ac-used" type="number" min="0" value="0" required class="w-full px-3 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Estado</label>
          <select id="ac-status" class="w-full px-3 py-2.5 rounded-xl border border-borderlight text-sm bg-white">
            <option>Al día</option>
            <option>Activo</option>
            <option>En Mora</option>
          </select>
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374]">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm">Guardar Crédito Aprobado</button>
      </div>
    </form>
  `, 'max-w-lg');
}

function saveAssignedCredit(e) {
  e.preventDefault();
  const c = getCustomerById(document.getElementById('ac-customer').value);
  if (!c) return;
  const provider = document.getElementById('ac-provider').value;
  const reference = document.getElementById('ac-ref').value.trim().toUpperCase();
  const limit = Number(document.getElementById('ac-limit').value) || 0;
  const used = Math.min(limit, Number(document.getElementById('ac-used').value) || 0);
  const status = document.getElementById('ac-status').value;

  c.credit = {
    approved: true,
    provider,
    reference: reference || `${provider.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 8999)}`,
    limit,
    used,
    status,
    lastPayment: c.credit.lastPayment || getISODateToday(),
    payments: c.credit.payments || []
  };
  if (!c.tags.includes('Crédito Aprobado')) c.tags.push('Crédito Aprobado');

  addLog('Créditos', 'Aprobación', `Asignó crédito ${provider} (${formatCOP(limit)}) a ${c.name}.`);
  closeModal();
  showToast(`Crédito aprobado con ${provider} guardado para ${c.name}.`);
  renderCurrentView();
}

function openPaymentModal(customerId) {
  const c = getCustomerById(customerId);
  if (!c) return;
  const used = c.credit.used;
  const p25 = Math.round(used * 0.25);
  const p50 = Math.round(used * 0.5);
  const prov = getCreditProviderMeta(c.credit.provider);

  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div>
        <h3 class="font-bold text-[#241B3E] flex items-center gap-2"><i data-lucide="hand-coins" class="w-5 h-5 text-biche-600"></i> Registrar Abono / Cuota</h3>
        <p class="text-xs text-[#8B83A3]">${escapeHtml(c.name)} · <strong class="text-brand-700">${escapeHtml(prov.name)}</strong> · Saldo: <strong>${formatCOP(used)}</strong></p>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="submitCreditPayment(event, '${c.id}')" class="p-5 space-y-4">
      ${used <= 0
        ? `<div class="p-4 rounded-xl bg-biche-50 border border-biche-200 text-sm font-bold text-biche-dark text-center">¡Este cliente está completamente al día ($0 saldo pendiente)!</div>`
        : `
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1.5">Monto del Abono (COP) *</label>
            <input id="pay-amount" type="number" min="1000" max="${used}" value="${p25 || used}" required class="w-full px-4 py-3 rounded-xl border border-brand-200 text-lg font-extrabold text-[#241B3E] focus:outline-none focus:ring-2 focus:ring-biche-300" />
            <div class="flex flex-wrap gap-2 mt-2">
              <button type="button" onclick="document.getElementById('pay-amount').value=${p25}" class="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold">25% (${formatCOP(p25)})</button>
              <button type="button" onclick="document.getElementById('pay-amount').value=${p50}" class="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold">50% (${formatCOP(p50)})</button>
              <button type="button" onclick="document.getElementById('pay-amount').value=${used}" class="px-2.5 py-1 rounded-lg bg-biche-100 hover:bg-biche-200 text-biche-dark text-xs font-bold">Total (${formatCOP(used)})</button>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1">Método de pago del abono</label>
            <select id="pay-method" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm bg-white">
              <option>Efectivo</option>
              <option>Transferencia Nequi / Daviplata</option>
              <option>Transferencia Bancolombia</option>
              <option>Débito / Pago directo ${escapeHtml(prov.name)}</option>
            </select>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374]">Cancelar</button>
            <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm">Confirmar Abono y Generar Recibo</button>
          </div>
        `}
    </form>
  `, 'max-w-md');
}

function submitCreditPayment(e, customerId) {
  e.preventDefault();
  const c = getCustomerById(customerId);
  if (!c) return;
  const amount = Math.min(c.credit.used, Math.max(0, Number(document.getElementById('pay-amount').value) || 0));
  const method = document.getElementById('pay-method').value;
  const receiptNo = 'ABN-' + state.nextReceiptSeq++;
  const prevUsed = c.credit.used;
  c.credit.used = Math.max(0, c.credit.used - amount);
  c.credit.lastPayment = getISODateToday();
  c.credit.status = c.credit.used === 0 ? 'Al día' : 'Activo';
  c.credit.payments.unshift({ receiptNo, date: getISODateToday(), amount, method });

  addLog('Créditos', 'Abono', `Registró ${receiptNo} (${c.credit.provider || 'Crédito'}) por ${formatCOP(amount)} de ${c.name}. Nuevo saldo: ${formatCOP(c.credit.used)}.`);
  renderCurrentView();
  showToast(`Abono ${receiptNo} aplicado. Cupo disponible: ${formatCOP(c.credit.limit - c.credit.used)}.`);

  const receiptHTML = `
    <div class="thermal-receipt text-[12px]">
      <div class="text-center border-b border-dashed border-slate-400 pb-2 mb-2">
        ${state.store.logoDataUrl ? `<img src="${state.store.logoDataUrl}" alt="Logo" class="h-10 max-w-[120px] object-contain mx-auto mb-1" />` : ''}
        <p class="font-bold text-[14px] uppercase">${escapeHtml(state.store.name)}</p>
        <p class="text-[11px]">RECIBO DE ABONO · ${escapeHtml(c.credit.provider || 'CRÉDITO')}</p>
        <p class="text-[11px] font-bold">${receiptNo}</p>
      </div>
      <div class="space-y-1 text-[11px] border-b border-dashed border-slate-400 pb-2 mb-2">
        <p><strong>FECHA:</strong> ${formatDateShort(getISODateToday())}</p>
        <p><strong>CLIENTE:</strong> ${escapeHtml(c.name)}</p>
        <p><strong>CC:</strong> ${escapeHtml(c.doc)}</p>
        <p><strong>ENTIDAD:</strong> ${escapeHtml(c.credit.provider || 'Crédito Propio')}</p>
        <p><strong>MEDIO:</strong> ${escapeHtml(method)}</p>
      </div>
      <div class="space-y-1 text-[11.5px]">
        <div class="flex justify-between"><span>Saldo anterior:</span><span>${formatCOP(prevUsed)}</span></div>
        <div class="flex justify-between font-bold text-[13px]"><span>ABONO RECIBIDO:</span><span>${formatCOP(amount)}</span></div>
        <div class="flex justify-between border-t border-dashed border-slate-400 pt-1"><span>Nuevo saldo:</span><strong>${formatCOP(c.credit.used)}</strong></div>
        <div class="flex justify-between"><span>Cupo disponible:</span><strong>${formatCOP(c.credit.limit - c.credit.used)}</strong></div>
      </div>
      <p class="text-center text-[10px] mt-3 pt-2 border-t border-dashed border-slate-400">Gracias por mantener tu crédito al día.</p>
    </div>
  `;
  currentPrintHTML = receiptHTML;
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <h3 class="font-bold text-[#241B3E]">Recibo de Abono Generado</h3>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <div class="p-5 bg-appbg">${receiptHTML}</div>
    <div class="p-4 border-t border-borderlight flex justify-end gap-2">
      <button onclick="closeModal()" class="px-4 py-2 rounded-xl border border-borderlight text-xs font-bold">Cerrar</button>
      <button onclick="triggerPrintReceipt()" class="px-5 py-2 rounded-xl btn-biche text-xs flex items-center gap-1.5"><i data-lucide="printer" class="w-4 h-4"></i> Imprimir Recibo</button>
    </div>
  `, 'max-w-md');
}
