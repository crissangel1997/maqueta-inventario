// =========================================================================
// 6. VISTA 2: INVENTARIO INTELIGENTE Y CATÁLOGO
// =========================================================================
function renderInventory() {
  const isAdmin = userCan('verCostos');
  const sector = getSectorCfg();
  const q = state.inventorySearch.toLowerCase();

  const filteredEq = state.equipment.filter(eq => {
    const matchQ = !q || [eq.name, eq.brand, eq.code, eq.color, eq.capacity, eq.imei1, eq.imei2, eq.serial].some(v => String(v).toLowerCase().includes(q));
    const matchStatus = state.inventoryStatusFilter === 'all' || eq.status === state.inventoryStatusFilter;
    return matchQ && matchStatus;
  });

  const filteredAcc = state.accessories.filter(acc => {
    return !q || [acc.name, acc.code, acc.category, acc.lot].some(v => String(v).toLowerCase().includes(q));
  });

  return `
    <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
      <!-- Header y pestañas -->
      <div class="p-5 border-b border-borderlight flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="inline-flex p-1 rounded-xl bg-appbg border border-borderlight self-start">
          <button onclick="state.inventoryTab='equipment'; renderCurrentView();" class="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${state.inventoryTab === 'equipment' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580] hover:text-brand-700'}">
            <i data-lucide="${sector.icon}" class="w-4 h-4"></i> ${escapeHtml(sector.primaryTab)}
            <span class="px-1.5 py-0.5 rounded-full text-[10px] ${state.inventoryTab === 'equipment' ? 'bg-brand-100 text-brand-700' : 'bg-white text-[#8B83A3]'}">${state.equipment.length}</span>
          </button>
          <button onclick="state.inventoryTab='accessories'; renderCurrentView();" class="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${state.inventoryTab === 'accessories' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580] hover:text-brand-700'}">
            <i data-lucide="package" class="w-4 h-4"></i> ${escapeHtml(sector.secondaryTab)}
            <span class="px-1.5 py-0.5 rounded-full text-[10px] ${state.inventoryTab === 'accessories' ? 'bg-brand-100 text-brand-700' : 'bg-white text-[#8B83A3]'}">${state.accessories.length}</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative flex-1 sm:flex-none sm:w-64">
            <i data-lucide="search" class="w-4 h-4 text-[#9B93B2] absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input value="${escapeHtml(state.inventorySearch)}" oninput="state.inventorySearch=this.value; updateInventoryTableOnly();" placeholder="${state.inventoryTab === 'equipment' ? escapeHtml(sector.placeholderSearch) : 'Buscar ítem o lote...'}" class="w-full pl-9 pr-3 py-2 rounded-xl border border-borderlight bg-appbg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-200 text-xs" />
          </div>

          ${state.inventoryTab === 'equipment' ? `
            <select onchange="state.inventoryStatusFilter=this.value; renderCurrentView();" class="px-3 py-2 rounded-xl border border-borderlight bg-appbg text-xs font-semibold text-[#4A4360] focus:outline-none focus:ring-2 focus:ring-brand-200">
              <option value="all" ${state.inventoryStatusFilter === 'all' ? 'selected' : ''}>Todos los estados</option>
              <option value="Disponible" ${state.inventoryStatusFilter === 'Disponible' ? 'selected' : ''}>Disponible</option>
              <option value="Vendido" ${state.inventoryStatusFilter === 'Vendido' ? 'selected' : ''}>Vendido</option>
              <option value="En Garantía" ${state.inventoryStatusFilter === 'En Garantía' ? 'selected' : ''}>En Garantía</option>
            </select>
          ` : ''}

          <button onclick="openNewProductModal()" class="px-4 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5">
            <i data-lucide="plus" class="w-4 h-4"></i> Nuevo Producto
          </button>
        </div>
      </div>

      <!-- Aviso de ocultamiento de costos para vendedor -->
      ${!isAdmin ? `
        <div class="px-5 py-2.5 bg-brand-50/70 border-b border-brand-100 flex items-center gap-2 text-xs text-brand-700 font-medium">
          <i data-lucide="eye-off" class="w-4 h-4 shrink-0"></i>
          Estás en modo <strong>Vendedor</strong>: la columna de costo de compra y márgenes está oculta.
        </div>
      ` : ''}

      <!-- Tabla -->
      <div id="inventory-table-wrap" class="overflow-x-auto">
        ${state.inventoryTab === 'equipment' ? buildEquipmentTable(filteredEq, isAdmin) : buildAccessoriesTable(filteredAcc, isAdmin)}
      </div>
    </div>
  `;
}

function updateInventoryTableOnly() {
  const wrap = document.getElementById('inventory-table-wrap');
  if (!wrap) return;
  const isAdmin = userCan('verCostos');
  const q = state.inventorySearch.toLowerCase();
  if (state.inventoryTab === 'equipment') {
    const filteredEq = state.equipment.filter(eq => {
      const matchQ = !q || [eq.name, eq.brand, eq.code, eq.color, eq.capacity, eq.imei1, eq.imei2, eq.serial].some(v => String(v).toLowerCase().includes(q));
      const matchStatus = state.inventoryStatusFilter === 'all' || eq.status === state.inventoryStatusFilter;
      return matchQ && matchStatus;
    });
    wrap.innerHTML = buildEquipmentTable(filteredEq, isAdmin);
  } else {
    const filteredAcc = state.accessories.filter(acc => !q || [acc.name, acc.code, acc.category, acc.lot].some(v => String(v).toLowerCase().includes(q)));
    wrap.innerHTML = buildAccessoriesTable(filteredAcc, isAdmin);
  }
  lucide.createIcons();
}

function buildEquipmentTable(rows, isAdmin) {
  const sector = getSectorCfg();
  if (rows.length === 0) {
    return `<div class="p-10 text-center text-[#8B83A3] text-sm">No se encontraron ${escapeHtml(sector.primaryPlural)} con ese filtro.</div>`;
  }
  return `
    <table class="w-full data-table text-left">
      <thead>
        <tr>
          <th>Producto</th>
          <th>${escapeHtml(sector.attr1Label)} / ${escapeHtml(sector.attr2Label)}</th>
          <th>Estado</th>
          <th>Precio Venta</th>
          ${isAdmin ? '<th>Costo (Interno)</th>' : ''}
          <th class="text-right">Identificación Interna</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(eq => {
          const badge = eq.status === 'Disponible'
            ? 'bg-biche-100 text-biche-dark'
            : eq.status === 'En Garantía'
              ? 'bg-brand-100 text-brand-700'
              : 'bg-slate-100 text-slate-600';
          const margin = eq.salePrice - eq.costPrice;
          return `
            <tr>
              <td>
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                    <i data-lucide="smartphone" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <p class="font-bold text-[#241B3E]">${escapeHtml(eq.name)}</p>
                    <p class="text-[11px] text-[#8B83A3]">${escapeHtml(eq.brand)} · Cód: <span class="font-mono">${escapeHtml(eq.code)}</span></p>
                  </div>
                </div>
              </td>
              <td>
                <span class="font-semibold text-[#4A4360]">${escapeHtml(eq.color)}</span>
                <span class="ml-1 px-2 py-0.5 rounded-md bg-appbg border border-borderlight text-[11px] font-bold text-[#5B5374]">${escapeHtml(eq.capacity)}</span>
              </td>
              <td><span class="px-2.5 py-1 rounded-full text-xs font-bold ${badge}">${escapeHtml(eq.status)}</span></td>
              <td class="font-extrabold text-[#241B3E] whitespace-nowrap">${formatCOP(eq.salePrice)}</td>
              ${isAdmin ? `
                <td class="whitespace-nowrap">
                  <p class="font-semibold text-[#5B5374]">${formatCOP(eq.costPrice)}</p>
                  <p class="text-[10.5px] font-bold text-biche-600">Ganancia: ${formatCOP(margin)}</p>
                </td>
              ` : ''}
              <td class="text-right">
                <button onclick="openImeiModal('${eq.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold transition-colors">
                  <i data-lucide="fingerprint" class="w-3.5 h-3.5"></i> Ver ${escapeHtml(sector.idShort)}
                </button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function buildAccessoriesTable(rows, isAdmin) {
  if (rows.length === 0) {
    return `<div class="p-10 text-center text-[#8B83A3] text-sm">No se encontraron accesorios con ese filtro.</div>`;
  }
  return `
    <table class="w-full data-table text-left">
      <thead>
        <tr>
          <th>Accesorio / Categoría</th>
          <th>Lote / Código</th>
          <th>Stock Actual</th>
          <th>Precio Venta</th>
          ${isAdmin ? '<th>Costo Unit.</th>' : ''}
          <th class="text-right">Ajuste Rápido</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(acc => {
          const isLow = acc.stock <= acc.minStock;
          return `
            <tr>
              <td>
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl ${isLow ? 'bg-amber-50 text-amber-600' : 'bg-biche-50 text-biche-dark'} flex items-center justify-center shrink-0">
                    <i data-lucide="package" class="w-5 h-5"></i>
                  </div>
                  <div>
                    <p class="font-bold text-[#241B3E]">${escapeHtml(acc.name)}</p>
                    <p class="text-[11px] text-[#8B83A3]">${escapeHtml(acc.category)} · Mínimo sugerido: ${acc.minStock} und.</p>
                  </div>
                </div>
              </td>
              <td class="text-xs font-mono text-[#6B6580]">
                <p class="font-bold text-[#4A4360]">${escapeHtml(acc.lot)}</p>
                <p>${escapeHtml(acc.code)}</p>
              </td>
              <td>
                <div class="flex items-center gap-2">
                  <span class="text-base font-extrabold ${isLow ? 'text-amber-700' : 'text-[#241B3E]'}">${acc.stock}</span>
                  ${isLow
                    ? `<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-800 inline-flex items-center gap-1"><i data-lucide="alert-triangle" class="w-3 h-3"></i> Stock mínimo</span>`
                    : `<span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-biche-100 text-biche-dark">Óptimo</span>`}
                </div>
              </td>
              <td class="font-extrabold text-[#241B3E] whitespace-nowrap">${formatCOP(acc.salePrice)}</td>
              ${isAdmin ? `<td class="font-semibold text-[#5B5374] whitespace-nowrap">${formatCOP(acc.costPrice)}</td>` : ''}
              <td class="text-right">
                <div class="inline-flex items-center gap-1">
                  <button onclick="adjustAccessoryStock('${acc.id}', -1)" class="w-7 h-7 rounded-lg border border-borderlight hover:bg-rose-50 hover:text-rose-600 font-bold text-sm">−</button>
                  <button onclick="adjustAccessoryStock('${acc.id}', 5)" class="px-2.5 h-7 rounded-lg bg-biche-100 hover:bg-biche-200 text-biche-dark font-bold text-xs">+5</button>
                </div>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function adjustAccessoryStock(id, delta) {
  const acc = state.accessories.find(a => a.id === id);
  if (!acc) return;
  acc.stock = Math.max(0, acc.stock + delta);
  addLog('Inventario', 'Stock', `Ajustó stock de ${acc.name} (${delta > 0 ? '+' : ''}${delta}). Nuevo stock: ${acc.stock}.`);
  showToast(`Stock de "${acc.name}" actualizado a ${acc.stock} unidades.`);
  renderCurrentView();
}

function openImeiModal(id) {
  const eq = state.equipment.find(e => e.id === id);
  const sector = getSectorCfg();
  const params = getCompanyParams();
  if (!eq) return;
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <i data-lucide="fingerprint" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Ficha Interna ${escapeHtml(sector.idShort)}</h3>
          <p class="text-xs text-[#8B83A3]">Uso exclusivo interno · ${params.hideIdOnReceipt ? 'Oculto en tirilla impresa' : 'Control interno'}</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <div class="p-5 space-y-4">
      <div class="p-4 rounded-xl bg-appbg border border-borderlight flex items-center justify-between">
        <div>
          <p class="font-extrabold text-[#241B3E]">${escapeHtml(eq.name)}</p>
          <p class="text-xs text-[#6B6580]">${escapeHtml(eq.brand)} · ${escapeHtml(eq.capacity)} · ${escapeHtml(eq.color)}</p>
        </div>
        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${eq.status === 'Disponible' ? 'bg-biche-100 text-biche-dark' : eq.status === 'En Garantía' ? 'bg-brand-100 text-brand-700' : 'bg-slate-200 text-slate-700'}">${escapeHtml(eq.status)}</span>
      </div>
      <div class="space-y-2.5">
        <div class="p-3.5 rounded-xl border border-brand-200 bg-brand-50/60 flex items-center justify-between gap-2">
          <div>
            <p class="text-[10.5px] font-bold uppercase tracking-wider text-brand-700">${escapeHtml(sector.idField1)}</p>
            <p class="font-mono text-base font-extrabold text-[#241B3E] mt-0.5">${escapeHtml(eq.imei1)}</p>
          </div>
          <button onclick="copyText('${escapeHtml(eq.imei1)}')" class="px-2.5 py-1.5 rounded-lg bg-white border border-brand-200 text-xs font-bold text-brand-700 hover:bg-brand-100">Copiar</button>
        </div>
        ${params.useDualId ? `
        <div class="p-3.5 rounded-xl border border-borderlight bg-white flex items-center justify-between gap-2">
          <div>
            <p class="text-[10.5px] font-bold uppercase tracking-wider text-[#8B83A3]">${escapeHtml(sector.idField2)}</p>
            <p class="font-mono text-base font-bold text-[#4A4360] mt-0.5">${escapeHtml(eq.imei2)}</p>
          </div>
          <button onclick="copyText('${escapeHtml(eq.imei2)}')" class="px-2.5 py-1.5 rounded-lg bg-appbg border border-borderlight text-xs font-bold text-[#5B5374] hover:bg-brand-50">Copiar</button>
        </div>` : ''}
        ${params.useSerial ? `
        <div class="p-3.5 rounded-xl border border-borderlight bg-white flex items-center justify-between gap-2">
          <div>
            <p class="text-[10.5px] font-bold uppercase tracking-wider text-[#8B83A3]">${escapeHtml(sector.idField3)}</p>
            <p class="font-mono text-base font-bold text-[#4A4360] mt-0.5">${escapeHtml(eq.serial)}</p>
          </div>
          <button onclick="copyText('${escapeHtml(eq.serial)}')" class="px-2.5 py-1.5 rounded-lg bg-appbg border border-borderlight text-xs font-bold text-[#5B5374] hover:bg-brand-50">Copiar</button>
        </div>` : ''}
      </div>
      <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-800">
        <i data-lucide="shield-alert" class="w-4 h-4 shrink-0"></i>
        <span>Confidencialidad: Este código solo se consulta en Inventario y Garantías para validar autenticidad.</span>
      </div>
    </div>
  `, 'max-w-lg');
}

function copyText(txt) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(txt).catch(() => {});
  }
  showToast(`Copiado: ${txt}`);
}

function openNewProductModal() {
  const sector = getSectorCfg();
  const params = getCompanyParams();
  const isTech = sector.id === 'tech';
  const namePlaceholder = isTech
    ? 'Ej: iPhone 16 Pro / Cargador 30W'
    : sector.id === 'clothing'
      ? 'Ej: Camiseta Oversize / Gorra Urbana'
      : sector.id === 'shoes'
        ? 'Ej: Nike Dunk Low / Pack Medias'
        : 'Ej: Producto Principal / Insumo';
  const attr1Ph = isTech ? 'Titanio Negro' : sector.id === 'clothing' ? 'Negro / Beige' : sector.id === 'shoes' ? 'Blanco / Negro' : 'Estándar';
  const attr2Ph = isTech ? '256 GB' : (sector.id === 'clothing' ? 'M / L / XL' : sector.id === 'shoes' ? 'Talla 40' : 'Unidad');
  const brandPh = isTech ? 'Apple, Samsung, Xiaomi...' : sector.id === 'clothing' ? 'Zara, Levi’s, Nacional...' : sector.id === 'shoes' ? 'Nike, Adidas, Puma...' : 'Marca o proveedor';

  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div>
        <h3 class="font-bold text-[#241B3E] flex items-center gap-2"><i data-lucide="plus-circle" class="w-5 h-5 text-brand-600"></i> Registrar Nuevo Producto</h3>
        <p class="text-[11.5px] text-[#8B83A3]">Campos adaptados a: <strong>${escapeHtml(sector.name)}</strong></p>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveNewProduct(event)" class="p-5 space-y-4 overflow-y-auto">
      <div class="grid grid-cols-2 gap-2.5">
        <label class="cursor-pointer">
          <input type="radio" name="prodType" value="equipment" checked onchange="toggleNewProductFields('equipment')" class="peer hidden" />
          <div class="p-3 rounded-xl border-2 border-borderlight peer-checked:border-brand-500 peer-checked:bg-brand-50 text-center transition-all">
            <i data-lucide="${sector.icon}" class="w-5 h-5 mx-auto mb-1 text-brand-600"></i>
            <p class="text-xs font-bold text-[#241B3E]">${escapeHtml(sector.primarySingular)} (${escapeHtml(sector.idShort)})</p>
          </div>
        </label>
        <label class="cursor-pointer">
          <input type="radio" name="prodType" value="accessory" onchange="toggleNewProductFields('accessory')" class="peer hidden" />
          <div class="p-3 rounded-xl border-2 border-borderlight peer-checked:border-biche-500 peer-checked:bg-biche-50 text-center transition-all">
            <i data-lucide="package" class="w-5 h-5 mx-auto mb-1 text-biche-dark"></i>
            <p class="text-xs font-bold text-[#241B3E]">${escapeHtml(sector.secondarySingular)} (por cantidad)</p>
          </div>
        </label>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="sm:col-span-2">
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Nombre del producto *</label>
          <input id="np-name" required placeholder="${escapeHtml(namePlaceholder)}" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Código / SKU *</label>
          <input id="np-code" required placeholder="Ej: REF-2026-01" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1" id="np-brand-label">Marca *</label>
          <input id="np-brand" required placeholder="${escapeHtml(brandPh)}" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>

      <!-- Campos dinámicos del producto principal (sin IMEI si no es tecnología) -->
      <div id="np-eq-fields" class="space-y-3 p-4 rounded-xl bg-brand-50/50 border border-brand-100">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1">${escapeHtml(sector.attr1Label)}</label>
            <input id="np-color" placeholder="${escapeHtml(attr1Ph)}" class="w-full px-3 py-2 rounded-xl border border-borderlight bg-white text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1">${escapeHtml(sector.attr2Label)}</label>
            <input id="np-capacity" placeholder="${escapeHtml(attr2Ph)}" class="w-full px-3 py-2 rounded-xl border border-borderlight bg-white text-sm" />
          </div>
        </div>
        <div class="grid grid-cols-1 ${params.useDualId ? 'sm:grid-cols-2' : ''} gap-3">
          <div>
            <label class="block text-xs font-bold text-brand-700 mb-1">${escapeHtml(sector.idField1)} *</label>
            <input id="np-imei1" placeholder="${isTech ? '15 dígitos IMEI' : 'Código único / etiqueta'}" class="w-full px-3 py-2 rounded-xl border border-brand-200 bg-white text-sm font-mono" />
          </div>
          ${params.useDualId ? `
            <div>
              <label class="block text-xs font-bold text-[#4A4360] mb-1">${escapeHtml(sector.idField2)} (opcional)</label>
              <input id="np-imei2" placeholder="Opcional" class="w-full px-3 py-2 rounded-xl border border-borderlight bg-white text-sm font-mono" />
            </div>
          ` : ''}
        </div>
        ${params.useSerial ? `
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1">${escapeHtml(sector.idField3)}</label>
            <input id="np-serial" placeholder="Referencia interna" class="w-full px-3 py-2 rounded-xl border border-borderlight bg-white text-sm font-mono" />
          </div>
        ` : ''}
      </div>

      <!-- Campos exclusivos LOTE / CANTIDAD -->
      <div id="np-acc-fields" class="hidden space-y-3 p-4 rounded-xl bg-biche-50/70 border border-biche-200">
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1">Lote</label>
            <input id="np-lot" placeholder="LOT-26A" class="w-full px-3 py-2 rounded-xl border border-borderlight bg-white text-sm font-mono" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1">Cantidad *</label>
            <input id="np-stock" type="number" min="0" value="10" class="w-full px-3 py-2 rounded-xl border border-borderlight bg-white text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4A4360] mb-1">Stock mín.</label>
            <input id="np-min" type="number" min="1" value="${params.lowStockAlertDefault}" class="w-full px-3 py-2 rounded-xl border border-borderlight bg-white text-sm" />
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Precio de Venta (COP) *</label>
          <input id="np-sale" type="number" min="1000" required placeholder="185000" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-bold focus:outline-none focus:ring-2 focus:ring-biche-300" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Costo de Compra (COP) *</label>
          <input id="np-cost" type="number" min="500" required placeholder="115000" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374] hover:bg-brand-50">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm">Guardar en Inventario</button>
      </div>
    </form>
  `, 'max-w-xl');
}

function toggleNewProductFields(type) {
  const sector = getSectorCfg();
  document.getElementById('np-eq-fields').classList.toggle('hidden', type !== 'equipment');
  document.getElementById('np-acc-fields').classList.toggle('hidden', type !== 'accessory');
  document.getElementById('np-brand-label').textContent = type === 'equipment' ? 'Marca *' : 'Categoría *';
  document.getElementById('np-brand').placeholder = type === 'equipment' ? (sector.id === 'tech' ? 'Apple, Samsung...' : 'Marca...') : 'Categoría...';
}

function saveNewProduct(e) {
  e.preventDefault();
  const sector = getSectorCfg();
  const params = getCompanyParams();
  const type = document.querySelector('input[name="prodType"]:checked').value;
  const name = document.getElementById('np-name').value.trim();
  const code = document.getElementById('np-code').value.trim().toUpperCase();
  const brandOrCat = document.getElementById('np-brand').value.trim();
  const salePrice = Number(document.getElementById('np-sale').value);
  const costPrice = Number(document.getElementById('np-cost').value);

  if (type === 'equipment') {
    const imei1El = document.getElementById('np-imei1');
    const imei2El = document.getElementById('np-imei2');
    const serialEl = document.getElementById('np-serial');
    const imei1 = (imei1El && imei1El.value.trim()) || (code + '-' + Math.floor(100 + Math.random() * 899));
    state.equipment.unshift({
      id: 'IT-' + String(state.equipment.length + 1).padStart(3, '0') + Math.floor(Math.random() * 90 + 10),
      code, name, brand: brandOrCat,
      color: document.getElementById('np-color').value.trim() || 'Estándar',
      capacity: document.getElementById('np-capacity').value.trim() || 'Única',
      status: 'Disponible', salePrice, costPrice,
      imei1,
      imei2: (imei2El && imei2El.value.trim()) || 'N/A',
      serial: (serialEl && serialEl.value.trim()) || 'REF-' + Math.floor(10000 + Math.random() * 89999),
      warrantyMonths: params.defaultWarrantyMonths
    });
    state.inventoryTab = 'equipment';
    addLog('Inventario', 'Alta', `Registró ${sector.primarySingular.toLowerCase()} "${name}" (${sector.idShort} guardado).`);
  } else {
    state.accessories.unshift({
      id: 'AC-' + String(state.accessories.length + 1).padStart(3, '0') + Math.floor(Math.random() * 90 + 10),
      code, name, category: brandOrCat,
      lot: document.getElementById('np-lot').value.trim() || 'LOT-26N',
      stock: Number(document.getElementById('np-stock').value) || 0,
      minStock: Number(document.getElementById('np-min').value) || params.lowStockAlertDefault,
      salePrice, costPrice, warrantyMonths: Math.min(params.defaultWarrantyMonths, 3)
    });
    state.inventoryTab = 'accessories';
    addLog('Inventario', 'Alta', `Registró ${sector.secondarySingular.toLowerCase()} "${name}" (Stock inicial: ${document.getElementById('np-stock').value}).`);
  }

  closeModal();
  showToast(`"${name}" agregado al inventario exitosamente.`);
  renderCurrentView();
}

// =========================================================================
