// =========================================================================
// 8. VISTA 4: PUNTO DE VENTA (POS) Y FACTURACIÓN
// =========================================================================
function getPosCatalog() {
  const eqs = state.equipment
    .filter(e => e.status === 'Disponible')
    .map(e => ({
      key: 'EQ:' + e.id,
      type: 'equipment',
      id: e.id,
      code: e.code,
      name: `${e.name}`,
      subtitle: `${e.capacity} · ${e.color}`,
      price: e.salePrice,
      badge: 'Equipo',
      stock: 1,
      imei1: e.imei1,
      imei2: e.imei2,
      serial: e.serial,
      warrantyMonths: e.warrantyMonths
    }));
  const accs = state.accessories
    .filter(a => a.stock > 0)
    .map(a => ({
      key: 'AC:' + a.id,
      type: 'accessory',
      id: a.id,
      code: a.code,
      name: a.name,
      subtitle: `Stock: ${a.stock} und. · ${a.category}`,
      price: a.salePrice,
      badge: 'Accesorio',
      stock: a.stock,
      imei1: null,
      imei2: null,
      serial: null,
      warrantyMonths: a.warrantyMonths
    }));
  return [...eqs, ...accs];
}

function renderPOS() {
  const catalog = getPosCatalog();
  const q = state.posSearch.toLowerCase();
  const filtered = catalog.filter(item => {
    const matchCat = state.posCategory === 'all' || item.type === state.posCategory;
    const matchQ = !q || [item.name, item.code, item.subtitle, item.imei1 || '', item.serial || ''].some(v => String(v).toLowerCase().includes(q));
    return matchCat && matchQ;
  });

  const cartSubtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const selectedCustomer = state.posCustomerId !== 'walkin' ? getCustomerById(state.posCustomerId) : null;
  const creditAvailable = selectedCustomer && selectedCustomer.credit.approved
    ? selectedCustomer.credit.limit - selectedCustomer.credit.used
    : 0;
  const cashNum = Number(state.posCashReceived) || 0;
  const cashChange = cashNum > cartSubtotal ? cashNum - cartSubtotal : 0;

  return `
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <!-- IZQUIERDA: Buscador + Catálogo -->
      <div class="xl:col-span-7 2xl:col-span-8 bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
        <div class="p-4 sm:p-5 border-b border-borderlight space-y-3">
          <div class="relative">
            <i data-lucide="scan-barcode" class="w-5 h-5 text-brand-500 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
            <input id="pos-search-input" value="${escapeHtml(state.posSearch)}" oninput="state.posSearch=this.value; updatePosCatalogOnly();" placeholder="${escapeHtml(getSectorCfg().placeholderSearch)}" class="w-full pl-11 pr-4 py-3 rounded-xl border border-brand-200 bg-brand-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-300 text-sm font-medium" />
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="inline-flex p-1 rounded-xl bg-appbg border border-borderlight">
              <button onclick="state.posCategory='all'; renderCurrentView();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${state.posCategory === 'all' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580]'}">Todos (${catalog.length})</button>
              <button onclick="state.posCategory='equipment'; renderCurrentView();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${state.posCategory === 'equipment' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580]'}">Equipos</button>
              <button onclick="state.posCategory='accessory'; renderCurrentView();" class="px-3 py-1.5 rounded-lg text-xs font-bold ${state.posCategory === 'accessory' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580]'}">Accesorios</button>
            </div>
            <span class="text-[11px] font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full flex items-center gap-1">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> ${escapeHtml(getSectorCfg().hideIdNote)}
            </span>
          </div>
        </div>

        <div id="pos-catalog-grid" class="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto">
          ${buildPosCards(filtered)}
        </div>
      </div>

      <!-- DERECHA: Carrito de Compras -->
      <div class="xl:col-span-5 2xl:col-span-4 bg-white rounded-2xl border border-borderlight shadow-card overflow-hidden xl:sticky xl:top-[84px]">
        <div class="px-5 py-4 border-b border-borderlight flex items-center justify-between bg-[#FCFAFF]">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
              <i data-lucide="shopping-cart" class="w-4 h-4"></i>
            </div>
            <div>
              <h3 class="font-extrabold text-[#241B3E] text-sm">Carrito de Venta</h3>
              <p class="text-[11px] text-[#8B83A3]">Factura próxima: <strong class="text-brand-700">FAC-${state.nextInvoiceSeq}</strong></p>
            </div>
          </div>
          ${state.cart.length > 0 ? `<button onclick="clearCart()" class="text-xs font-bold text-rose-600 hover:underline">Vaciar</button>` : ''}
        </div>

        <div class="p-4 sm:p-5 space-y-4">
          <!-- Selector de cliente -->
          <div>
            <label class="block text-[11px] font-bold uppercase tracking-wider text-[#8B83A3] mb-1.5">Cliente</label>
            <select onchange="state.posCustomerId=this.value; renderCurrentView();" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight bg-appbg text-sm font-semibold text-[#241B3E] focus:outline-none focus:ring-2 focus:ring-brand-200">
              <option value="walkin" ${state.posCustomerId === 'walkin' ? 'selected' : ''}>Cliente de Mostrador (Contado)</option>
              ${state.customers.map(c => {
                const disp = c.credit.approved ? c.credit.limit - c.credit.used : 0;
                const prov = c.credit.approved ? (c.credit.provider || 'Crédito') : '';
                const suffix = c.credit.approved ? ` · ${prov} disp: ${formatCOP(disp)}` : '';
                return `<option value="${c.id}" ${state.posCustomerId === c.id ? 'selected' : ''}>${escapeHtml(c.name)}${suffix}</option>`;
              }).join('')}
            </select>
            ${selectedCustomer && selectedCustomer.credit.approved ? `
              <div class="mt-2 px-3 py-2 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-between gap-2 text-xs">
                <span class="px-2 py-0.5 rounded-md font-bold ${getCreditProviderMeta(selectedCustomer.credit.provider).badgeCls}">${escapeHtml(selectedCustomer.credit.provider || 'Crédito Propio')}</span>
                <span class="font-extrabold text-brand-700">Disp: ${formatCOP(creditAvailable)}</span>
              </div>
            ` : ''}
          </div>

          <!-- Lista de ítems en carrito -->
          <div class="border border-borderlight rounded-2xl overflow-hidden bg-appbg/50">
            <div class="max-h-[220px] overflow-y-auto divide-y divide-borderlight">
              ${state.cart.length === 0
                ? `<div class="p-6 text-center text-[#9B93B2]">
                    <i data-lucide="shopping-bag" class="w-8 h-8 mx-auto mb-1.5 opacity-60"></i>
                    <p class="text-xs font-semibold">Selecciona productos a la izquierda para agregar a la factura.</p>
                   </div>`
                : state.cart.map((item, idx) => `
                  <div class="p-3 bg-white flex items-center justify-between gap-2">
                    <div class="min-w-0 flex-1">
                      <p class="text-xs font-bold text-[#241B3E] truncate">${escapeHtml(item.name)}</p>
                      <p class="text-[11px] text-[#8B83A3]">${formatCOP(item.price)} c/u ${item.type === 'equipment' ? `· <span class="text-brand-600 font-semibold">${escapeHtml(getSectorCfg().idShort)} interno</span>` : ''}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      ${item.type === 'accessory' ? `
                        <button onclick="updateCartQty(${idx}, -1)" class="w-6 h-6 rounded-md border border-borderlight text-xs font-bold hover:bg-brand-50">−</button>
                        <span class="text-xs font-extrabold w-5 text-center">${item.qty}</span>
                        <button onclick="updateCartQty(${idx}, 1)" class="w-6 h-6 rounded-md border border-borderlight text-xs font-bold hover:bg-brand-50">+</button>
                      ` : `<span class="px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[10px] font-bold">x1</span>`}
                      <button onclick="removeCartItem(${idx})" class="p-1 text-[#A098B6] hover:text-rose-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                    </div>
                  </div>
                `).join('')}
            </div>
          </div>

          <!-- Método de pago -->
          <div>
            <label class="block text-[11px] font-bold uppercase tracking-wider text-[#8B83A3] mb-1.5">Método de Pago</label>
            <div class="grid grid-cols-2 gap-2">
              ${['Efectivo', 'Transferencia', 'Tarjeta', 'Cargo a Crédito Aprobado'].map(m => {
                const active = state.posPaymentMethod === m;
                const shortLabel = m === 'Cargo a Crédito Aprobado' ? 'Crédito Aprobado' : m;
                const icon = m === 'Efectivo' ? 'banknote' : m === 'Transferencia' ? 'arrow-left-right' : m === 'Tarjeta' ? 'credit-card' : 'wallet';
                return `
                  <button onclick="state.posPaymentMethod='${m}'; renderCurrentView();" class="p-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 justify-center transition-all ${active ? 'border-brand-500 bg-brand-100 text-brand-700 shadow-xs' : 'border-borderlight bg-white text-[#5B5374] hover:bg-brand-50'}">
                    <i data-lucide="${icon}" class="w-3.5 h-3.5 shrink-0"></i>
                    <span class="truncate">${shortLabel}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${state.posPaymentMethod === 'Efectivo' && cartSubtotal > 0 ? `
              <div class="mt-2.5 p-3 rounded-xl bg-biche-50/70 border border-biche-200 flex items-center gap-2">
                <div class="flex-1">
                  <label class="text-[10px] font-bold text-biche-dark uppercase">Recibido ($)</label>
                  <input type="number" value="${escapeHtml(state.posCashReceived)}" oninput="state.posCashReceived=this.value; updatePosCashChangeOnly(${cartSubtotal});" placeholder="${cartSubtotal}" class="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-biche-300 bg-white text-xs font-bold focus:outline-none" />
                </div>
                <div class="text-right">
                  <p class="text-[10px] font-bold text-biche-dark uppercase">Cambio</p>
                  <p id="pos-cash-change" class="text-sm font-extrabold text-biche-dark">${formatCOP(cashChange)}</p>
                </div>
              </div>
            ` : ''}

            ${state.posPaymentMethod === 'Cargo a Crédito Aprobado' && (!selectedCustomer || !selectedCustomer.credit.approved) ? `
              <p class="mt-2 text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i> Selecciona un cliente con crédito aprobado.
              </p>
            ` : ''}
            ${state.posPaymentMethod === 'Cargo a Crédito Aprobado' && selectedCustomer && selectedCustomer.credit.approved && cartSubtotal > creditAvailable ? `
              <p class="mt-2 text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i> El total supera el cupo disponible (${formatCOP(creditAvailable)}).
              </p>
            ` : ''}
          </div>

          <!-- Totales -->
          <div class="pt-3 border-t border-borderlight space-y-1.5">
            <div class="flex justify-between text-xs text-[#6B6580]">
              <span>Ítems en factura</span>
              <span class="font-semibold">${state.cart.reduce((s, i) => s + i.qty, 0)} und.</span>
            </div>
            <div class="flex justify-between items-baseline">
              <span class="text-sm font-bold text-[#241B3E]">TOTAL A COBRAR</span>
              <span class="text-2xl font-extrabold text-[#241B3E]">${formatCOP(cartSubtotal)}</span>
            </div>
          </div>

          <button onclick="completeSale()" class="w-full py-3.5 rounded-2xl btn-biche text-sm flex items-center justify-center gap-2 shadow-sm">
            <i data-lucide="receipt" class="w-5 h-5"></i>
            Generar Venta y Comprobante
          </button>
        </div>
      </div>
    </div>
  `;
}

function updatePosCashChangeOnly(subtotal) {
  const el = document.getElementById('pos-cash-change');
  if (!el) return;
  const cash = Number(state.posCashReceived) || 0;
  el.textContent = formatCOP(cash > subtotal ? cash - subtotal : 0);
}

function updatePosCatalogOnly() {
  const grid = document.getElementById('pos-catalog-grid');
  if (!grid) return;
  const catalog = getPosCatalog();
  const q = state.posSearch.toLowerCase();
  const filtered = catalog.filter(item => {
    const matchCat = state.posCategory === 'all' || item.type === state.posCategory;
    const matchQ = !q || [item.name, item.code, item.subtitle, item.imei1 || '', item.serial || ''].some(v => String(v).toLowerCase().includes(q));
    return matchCat && matchQ;
  });
  grid.innerHTML = buildPosCards(filtered);
  lucide.createIcons();
}

function buildPosCards(items) {
  if (items.length === 0) {
    return `<div class="col-span-full py-12 text-center text-[#8B83A3] text-sm">No se encontraron productos disponibles con ese criterio.</div>`;
  }
  return items.map(item => {
    const inCart = state.cart.some(c => c.key === item.key);
    return `
      <button onclick="addToCart('${item.key}')" class="text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 group ${inCart ? 'border-brand-400 bg-brand-50/70 ring-1 ring-brand-200' : 'border-borderlight bg-white hover:border-brand-300 hover:shadow-soft'}">
        <div>
          <div class="flex items-start justify-between gap-2 mb-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${item.type === 'equipment' ? 'bg-brand-100 text-brand-700' : 'bg-biche-100 text-biche-dark'}">${item.badge}</span>
            <span class="text-[10px] font-mono text-[#9B93B2]">${escapeHtml(item.code)}</span>
          </div>
          <p class="font-bold text-[13px] text-[#241B3E] leading-snug group-hover:text-brand-700 transition-colors">${escapeHtml(item.name)}</p>
          <p class="text-[11px] text-[#8B83A3] mt-0.5">${escapeHtml(item.subtitle)}</p>
        </div>
        <div class="pt-2 border-t border-borderlight/70 flex items-center justify-between">
          <span class="font-extrabold text-sm text-[#241B3E]">${formatCOP(item.price)}</span>
          <span class="w-7 h-7 rounded-lg ${inCart ? 'bg-brand-600 text-white' : 'bg-biche-100 text-biche-dark group-hover:bg-biche-400'} flex items-center justify-center transition-colors">
            <i data-lucide="${inCart ? 'check' : 'plus'}" class="w-4 h-4"></i>
          </span>
        </div>
      </button>
    `;
  }).join('');
}

function addToCart(key) {
  const catalog = getPosCatalog();
  const item = catalog.find(i => i.key === key);
  if (!item) return;

  const existing = state.cart.find(c => c.key === key);
  if (existing) {
    if (item.type === 'equipment') {
      showToast(`Cada ${getSectorCfg().primarySingular.toLowerCase()} es único por ${getSectorCfg().idShort} y ya está en el carrito.`, 'purple');
      return;
    }
    if (existing.qty >= item.stock) {
      showToast(`Stock máximo alcanzado (${item.stock} und.).`, 'warning');
      return;
    }
    existing.qty += 1;
  } else {
    state.cart.push({ ...item, qty: 1 });
  }
  renderCurrentView();
}

function updateCartQty(idx, delta) {
  const item = state.cart[idx];
  if (!item) return;
  const newQty = item.qty + delta;
  if (newQty <= 0) {
    state.cart.splice(idx, 1);
  } else if (newQty > item.stock) {
    showToast(`Solo hay ${item.stock} unidades disponibles.`, 'warning');
  } else {
    item.qty = newQty;
  }
  renderCurrentView();
}

function removeCartItem(idx) {
  state.cart.splice(idx, 1);
  renderCurrentView();
}

function clearCart() {
  state.cart = [];
  state.posCashReceived = '';
  renderCurrentView();
}

function completeSale() {
  if (state.cart.length === 0) {
    showToast('Agrega al menos un producto al carrito antes de facturar.', 'warning');
    return;
  }
  const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const customer = state.posCustomerId !== 'walkin' ? getCustomerById(state.posCustomerId) : null;

  if (state.posPaymentMethod === 'Cargo a Crédito Aprobado') {
    if (!customer || !customer.credit.approved) {
      showToast('Debes seleccionar un cliente con crédito aprobado.', 'danger');
      return;
    }
    const disp = customer.credit.limit - customer.credit.used;
    if (total > disp) {
      showToast(`Cupo insuficiente. Disponible: ${formatCOP(disp)}.`, 'danger');
      return;
    }
    customer.credit.used += total;
    if (customer.credit.status === 'Al día') customer.credit.status = 'Activo';
  }

  const invoiceNo = 'FAC-' + state.nextInvoiceSeq++;
  const todayISO = getISODateToday();
  const timeNow = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true });

  const saleItems = state.cart.map(item => {
    if (item.type === 'equipment') {
      const eq = state.equipment.find(e => e.id === item.id);
      if (eq) eq.status = 'Vendido';
    } else {
      const acc = state.accessories.find(a => a.id === item.id);
      if (acc) acc.stock = Math.max(0, acc.stock - item.qty);
    }
    return {
      type: item.type,
      id: item.id,
      name: item.type === 'equipment' ? `${item.name} (${item.subtitle})` : item.name,
      qty: item.qty,
      price: item.price,
      warrantyUntil: item.warrantyMonths > 0 ? addMonthsISO(todayISO, item.warrantyMonths) : null,
      imei1: item.imei1,
      imei2: item.imei2,
      serial: item.serial
    };
  });

  const recordedPaymentMethod = state.posPaymentMethod === 'Cargo a Crédito Aprobado' && customer
    ? (customer.credit.provider || 'Crédito Propio')
    : state.posPaymentMethod;

  state.sales.unshift({
    invoiceNo,
    date: todayISO,
    time: timeNow,
    customerId: customer ? customer.id : 'walkin',
    customerName: customer ? customer.name : 'Cliente de Mostrador',
    paymentMethod: recordedPaymentMethod,
    seller: state.currentUser ? state.currentUser.name : 'Caja Principal',
    total,
    status: 'Completada',
    warrantyStatus: 'Vigente',
    items: saleItems
  });

  state.weeklySales[6].amount += total;
  addLog('POS', 'Venta', `Generó factura ${invoiceNo} por ${formatCOP(total)} (${recordedPaymentMethod}). Código interno guardado.`);

  state.cart = [];
  state.posCashReceived = '';
  renderCurrentView();
  showToast(`¡Venta ${invoiceNo} generada exitosamente por ${formatCOP(total)}!`);
  openReceiptModal(invoiceNo);
}

function openReceiptModal(invoiceNo) {
  const sale = state.sales.find(s => s.invoiceNo === invoiceNo);
  if (!sale) return;
  const receiptHTML = `
    <div class="thermal-receipt text-[12px] leading-snug">
      <div class="text-center border-b border-dashed border-slate-400 pb-2.5 mb-2.5">
        ${state.store.logoDataUrl ? `<img src="${state.store.logoDataUrl}" alt="Logo" class="h-12 max-w-[140px] object-contain mx-auto mb-1.5" />` : ''}
        <p class="font-bold text-[15px] tracking-wide uppercase">${escapeHtml(state.store.name)}</p>
        <p>NIT: ${escapeHtml(state.store.nit)}</p>
        <p class="text-[11px]">${escapeHtml(state.store.address)}${state.store.city ? ` · ${escapeHtml(state.store.city)}` : ''}</p>
        <p class="text-[11px]">Tel: ${escapeHtml(state.store.phone)}${state.store.email ? ` · ${escapeHtml(state.store.email)}` : ''}</p>
      </div>
      <div class="space-y-0.5 text-[11px] border-b border-dashed border-slate-400 pb-2.5 mb-2.5">
        <p><strong>COMPROBANTE:</strong> ${escapeHtml(sale.invoiceNo)}</p>
        <p><strong>FECHA:</strong> ${formatDateShort(sale.date)} ${escapeHtml(sale.time)}</p>
        <p><strong>CLIENTE:</strong> ${escapeHtml(sale.customerName)}</p>
        <p><strong>PAGO:</strong> ${escapeHtml(sale.paymentMethod)}</p>
        <p><strong>ASESOR:</strong> ${escapeHtml(sale.seller)}</p>
      </div>
      <div class="border-b border-dashed border-slate-400 pb-2 mb-2">
        <div class="flex justify-between font-bold text-[11px] mb-1.5">
          <span>CANT / PRODUCTO</span>
          <span>TOTAL</span>
        </div>
        ${sale.items.map(it => `
          <div class="mb-2">
            <div class="flex justify-between gap-2">
              <span class="flex-1">${it.qty}x ${escapeHtml(it.name)}</span>
              <span class="font-bold shrink-0">${formatCOP(it.price * it.qty)}</span>
            </div>
            ${it.warrantyUntil ? `<p class="text-[10px] text-slate-600">Garantía hasta: ${formatDateShort(it.warrantyUntil)}</p>` : ''}
          </div>
        `).join('')}
      </div>
      <div class="flex justify-between text-[14px] font-bold py-1">
        <span>TOTAL COP</span>
        <span>${formatCOP(sale.total)}</span>
      </div>
      <div class="mt-2.5 pt-2.5 border-t border-dashed border-slate-400 text-center text-[10px] text-slate-700 space-y-1">
        <p class="font-bold">¡Gracias por tu compra!</p>
        <p>${escapeHtml(state.store.warrantyNote)}</p>
        <p class="text-[9.5px] text-slate-500 pt-1">Conserve este comprobante para trámites de garantía.</p>
      </div>
    </div>
  `;

  currentPrintHTML = receiptHTML;
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div>
        <h3 class="font-bold text-[#241B3E] flex items-center gap-2"><i data-lucide="printer" class="w-5 h-5 text-brand-600"></i> Vista Previa Tirilla (80mm)</h3>
        <p class="text-xs text-[#8B83A3]">Política activa: <strong class="text-biche-dark">${escapeHtml(getSectorCfg().idShort)} oculto en comprobante impreso</strong></p>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <div class="p-5 bg-appbg overflow-y-auto">
      <div class="mb-3 px-3.5 py-2.5 rounded-xl bg-brand-50 border border-brand-200 flex items-center gap-2 text-xs text-brand-700">
        <i data-lucide="lock" class="w-4 h-4 shrink-0"></i>
        <span>Por seguridad y control de fraudes, el <strong>${escapeHtml(getSectorCfg().idShort)} no se muestra</strong> en el ticket del cliente. Queda vinculado internamente en Garantías.</span>
      </div>
      ${receiptHTML}
    </div>
    <div class="p-4 border-t border-borderlight bg-white flex justify-end gap-2">
      <button onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-xs font-bold text-[#5B5374] hover:bg-brand-50">Cerrar</button>
      <button onclick="triggerPrintReceipt()" class="px-5 py-2.5 rounded-xl btn-biche text-xs flex items-center gap-1.5">
        <i data-lucide="printer" class="w-4 h-4"></i> Imprimir / Guardar PDF
      </button>
    </div>
  `, 'max-w-md');
}

function triggerPrintReceipt() {
  const area = document.getElementById('print-area');
  area.innerHTML = currentPrintHTML;
  area.classList.remove('hidden');
  window.print();
  setTimeout(() => { area.classList.add('hidden'); area.innerHTML = ''; }, 300);
}

// =========================================================================
