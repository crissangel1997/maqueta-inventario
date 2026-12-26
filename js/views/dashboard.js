// =========================================================================
// 5. VISTA 1: DASHBOARD / RESUMEN GENERAL
// =========================================================================
function renderDashboard() {
  const sector = getSectorCfg();
  const todaySalesTotal = state.sales
    .filter(s => s.date === getISODateToday())
    .reduce((acc, s) => acc + s.total, 0);
  const availableEq = state.equipment.filter(e => e.status === 'Disponible').length;
  const totalPortfolio = state.customers.reduce((acc, c) => acc + (c.credit.approved ? c.credit.used : 0), 0);
  const lowStockCount = getLowStockAccessories().length;
  const rmaList = getRmaEquipment();

  // Valor inventario (solo Admin)
  const invCostValue = state.equipment
    .filter(e => e.status === 'Disponible')
    .reduce((acc, e) => acc + e.costPrice, 0) +
    state.accessories.reduce((acc, a) => acc + a.costPrice * a.stock, 0);

  const maxWeek = Math.max(...state.weeklySales.map(d => d.amount), 1);

  return `
    <!-- Banner contextual de rol -->
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3 bg-white border border-borderlight rounded-2xl px-5 py-3.5 shadow-soft">
      <div class="flex items-center gap-3">
        <span class="w-9 h-9 rounded-xl ${state.role === 'admin' ? 'bg-brand-lavender text-brand-700' : 'bg-biche-100 text-biche-dark'} flex items-center justify-center">
          <i data-lucide="${state.role === 'admin' ? 'crown' : 'badge-check'}" class="w-5 h-5"></i>
        </span>
        <div>
          <p class="text-sm font-bold text-[#241B3E]">
            ¡Hola, ${escapeHtml(state.currentUser ? state.currentUser.name.split(' ')[0] : 'Equipo')}! Bienvenido a ${escapeHtml(state.store.name)}
          </p>
          <p class="text-xs text-[#8B83A3]">
            ${userCan('verCostos')
              ? `Rol: <strong>${escapeHtml(state.currentUser ? state.currentUser.role : 'Admin')}</strong> · Valor del inventario en costo: <strong class="text-brand-700">${formatCOP(invCostValue)}</strong>`
              : `Rol: <strong>${escapeHtml(state.currentUser ? state.currentUser.role : 'Vendedor')}</strong> · Costos de compra y configuración de usuarios ocultos según permisos.`}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="navigate('inventory')" class="px-3.5 py-2 rounded-xl border border-borderlight bg-appbg hover:bg-brand-50 text-xs font-bold text-[#4A4360] flex items-center gap-1.5">
          <i data-lucide="boxes" class="w-4 h-4 text-brand-600"></i> Ver Inventario
        </button>
        <button onclick="navigate('pos')" class="px-3.5 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5">
          <i data-lucide="shopping-cart" class="w-4 h-4"></i> Abrir Caja POS
        </button>
      </div>
    </div>

    <!-- KPIs -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft hover:shadow-card transition-shadow">
        <div class="flex items-start justify-between mb-3">
          <div class="w-11 h-11 rounded-2xl bg-biche-100 text-biche-dark flex items-center justify-center">
            <i data-lucide="banknote" class="w-5 h-5"></i>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-biche-100 text-biche-dark">+14% hoy</span>
        </div>
        <p class="text-xs font-semibold text-[#8B83A3] uppercase tracking-wide">Ventas de hoy</p>
        <p class="text-2xl font-extrabold text-[#241B3E] mt-1">${formatCOP(todaySalesTotal)}</p>
        <p class="text-xs text-[#8B83A3] mt-1">${state.sales.filter(s => s.date === getISODateToday()).length} comprobantes emitidos</p>
      </div>

      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft hover:shadow-card transition-shadow">
        <div class="flex items-start justify-between mb-3">
          <div class="w-11 h-11 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center">
            <i data-lucide="smartphone" class="w-5 h-5"></i>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700">En vitrina</span>
        </div>
        <p class="text-xs font-semibold text-[#8B83A3] uppercase tracking-wide">${escapeHtml(sector.primaryPlural)} en stock</p>
        <p class="text-2xl font-extrabold text-[#241B3E] mt-1">${availableEq} <span class="text-sm font-semibold text-[#8B83A3]">${escapeHtml(sector.primaryPlural)}</span></p>
        <p class="text-xs text-[#8B83A3] mt-1">${state.accessories.reduce((a, b) => a + b.stock, 0)} ${escapeHtml(sector.secondaryPlural)} disponibles</p>
      </div>

      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft hover:shadow-card transition-shadow">
        <div class="flex items-start justify-between mb-3">
          <div class="w-11 h-11 rounded-2xl bg-brand-lavender text-brand-600 flex items-center justify-center">
            <i data-lucide="wallet" class="w-5 h-5"></i>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-100 text-brand-700">${state.customers.filter(c => c.credit.approved).length} cuentas</span>
        </div>
        <p class="text-xs font-semibold text-[#8B83A3] uppercase tracking-wide">Créditos por cobrar</p>
        <p class="text-2xl font-extrabold text-[#241B3E] mt-1">${formatCOP(totalPortfolio)}</p>
        <p class="text-xs text-rose-600 font-semibold mt-1">${state.customers.filter(c => c.credit.status === 'En Mora').length} cuenta(s) en mora</p>
      </div>

      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft hover:shadow-card transition-shadow cursor-pointer" onclick="state.inventoryTab='accessories'; navigate('inventory');">
        <div class="flex items-start justify-between mb-3">
          <div class="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <i data-lucide="alert-triangle" class="w-5 h-5"></i>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Acción</span>
        </div>
        <p class="text-xs font-semibold text-[#8B83A3] uppercase tracking-wide">Alertas de stock bajo</p>
        <p class="text-2xl font-extrabold text-[#241B3E] mt-1">${lowStockCount} <span class="text-sm font-semibold text-[#8B83A3]">ítems</span></p>
        <p class="text-xs text-amber-700 font-semibold mt-1">Click para reponer accesorios →</p>
      </div>
    </div>

    <!-- Gráfico semanal + Equipos en Garantía -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
      <div class="lg:col-span-2 bg-white rounded-2xl border border-borderlight p-5 shadow-soft">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="font-extrabold text-[#241B3E] text-[15.5px]">Ventas de la Semana</h3>
            <p class="text-xs text-[#8B83A3]">Comportamiento diario en pesos colombianos (COP)</p>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-brand-50 text-brand-700">
            Total: ${formatCOP(state.weeklySales.reduce((a, b) => a + b.amount, 0))}
          </span>
        </div>
        <div class="h-[250px] relative">
          <canvas id="weekly-sales-chart"></canvas>
          <!-- Fallback CSS si Chart.js no carga -->
          <div id="weekly-chart-fallback" class="hidden h-full flex items-end justify-between gap-3 pt-6 pb-2 px-2">
            ${state.weeklySales.map((d, i) => `
              <div class="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span class="text-[10px] font-bold text-[#6B6580]">${formatCOP(d.amount)}</span>
                <div class="w-full max-w-[46px] rounded-t-xl ${i === 6 ? 'bg-biche-400' : 'bg-brand-500/85'}" style="height:${Math.max(10, Math.round((d.amount / maxWeek) * 80))}%"></div>
                <span class="text-xs font-bold text-[#4A4360]">${d.day}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft flex flex-col">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="font-extrabold text-[#241B3E] text-[15.5px]">Equipos en Garantía</h3>
            <p class="text-xs text-[#8B83A3]">Separados del stock comercial</p>
          </div>
          <button onclick="navigate('warranties')" class="text-xs font-bold text-brand-600 hover:underline">Ver todo</button>
        </div>
        <div class="space-y-3 flex-1">
          ${rmaList.length === 0
            ? `<div class="h-full flex flex-col items-center justify-center text-center py-8 text-[#9B93B2]">
                <i data-lucide="shield-check" class="w-10 h-10 mb-2 text-biche-500"></i>
                <p class="text-sm font-bold text-[#4A4360]">¡Sin garantías pendientes!</p>
                <p class="text-xs">Todos los equipos operan con normalidad.</p>
               </div>`
            : rmaList.map(eq => `
              <div class="p-3.5 rounded-xl bg-brand-50/70 border border-brand-200/70">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <p class="text-sm font-bold text-[#241B3E] truncate">${escapeHtml(eq.name)}</p>
                    <p class="text-xs text-[#6B6580]">${escapeHtml(eq.capacity)} · ${escapeHtml(eq.color)}</p>
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-brand-200/70 text-brand-700 shrink-0">RMA</span>
                </div>
                <div class="mt-2.5 pt-2 border-t border-brand-200/60 flex items-center justify-between text-[11px]">
                  <span class="font-mono text-[#6B6580]">${escapeHtml(sector.idShort)}: •••${escapeHtml(String(eq.imei1).slice(-4))}</span>
                  <button onclick="openImeiModal('${eq.id}')" class="font-bold text-brand-700 hover:underline">Ver interno</button>
                </div>
              </div>
            `).join('')}
        </div>

        <!-- Recordatorio SMS -->
        <div class="mt-4 p-3.5 rounded-xl bg-biche-50 border border-biche-200 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <i data-lucide="message-square-text" class="w-4 h-4 text-biche-dark shrink-0"></i>
            <p class="text-xs font-bold text-biche-dark truncate">Saldo SMS: ${state.smsBalance} mensajes</p>
          </div>
          <button onclick="navigate('sms')" class="text-[11px] font-bold text-biche-dark underline shrink-0">Campaña</button>
        </div>
      </div>
    </div>

    <!-- Últimas ventas -->
    <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
      <div class="px-5 py-4 border-b border-borderlight flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-extrabold text-[#241B3E] text-[15.5px]">Últimas Ventas Registradas</h3>
          <p class="text-xs text-[#8B83A3]">Click en "Comprobante" para previsualizar la tirilla de 80mm</p>
        </div>
        <button onclick="navigate('pos')" class="text-xs font-bold text-brand-600 hover:underline">Ir al POS →</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full data-table text-left">
          <thead>
            <tr>
              <th>Factura</th>
              <th>Cliente</th>
              <th>Fecha</th>
              <th>Método de Pago</th>
              <th>Total</th>
              <th>Estado</th>
              <th class="text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            ${state.sales.slice(0, 5).map(sale => `
              <tr>
                <td class="font-bold text-brand-700">${escapeHtml(sale.invoiceNo)}</td>
                <td>
                  <p class="font-semibold text-[#241B3E]">${escapeHtml(sale.customerName)}</p>
                  <p class="text-[11px] text-[#8B83A3]">${sale.items.length} ítem(s) · ${escapeHtml(sale.seller)}</p>
                </td>
                <td class="text-[#6B6580] whitespace-nowrap">${formatDateShort(sale.date)} <span class="text-[11px] text-[#9B93B2]">${escapeHtml(sale.time)}</span></td>
                <td><span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-appbg border border-borderlight text-[#4A4360] whitespace-nowrap">${escapeHtml(sale.paymentMethod)}</span></td>
                <td class="font-extrabold text-[#241B3E] whitespace-nowrap">${formatCOP(sale.total)}</td>
                <td>
                  ${sale.status === 'Completada'
                    ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-biche-100 text-biche-dark">Pagado</span>`
                    : `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-100 text-brand-700">${escapeHtml(sale.status)}</span>`}
                </td>
                <td class="text-right">
                  <button onclick="openReceiptModal('${sale.invoiceNo}')" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold transition-colors">
                    <i data-lucide="receipt" class="w-3.5 h-3.5"></i> Comprobante
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function initWeeklySalesChart() {
  const canvas = document.getElementById('weekly-sales-chart');
  const fallback = document.getElementById('weekly-chart-fallback');
  if (!canvas) return;
  if (typeof Chart === 'undefined') {
    canvas.classList.add('hidden');
    fallback.classList.remove('hidden');
    return;
  }
  const ctx = canvas.getContext('2d');
  const cssVars = getComputedStyle(document.documentElement);
  const brandPrimary = (cssVars.getPropertyValue('--brand-primary') || '#8B5CF6').trim();
  const brandSoft = (cssVars.getPropertyValue('--brand-primary-tint') || 'rgba(139,92,246,0.22)').trim();
  const accentDark = (cssVars.getPropertyValue('--accent-primary-dark') || '#84CC16').trim();
  const accentSoft = (cssVars.getPropertyValue('--accent-soft') || '#ECFCCB').trim();

  const purpleGrad = ctx.createLinearGradient(0, 0, 0, 240);
  purpleGrad.addColorStop(0, brandPrimary);
  purpleGrad.addColorStop(1, brandSoft);

  const bicheGrad = ctx.createLinearGradient(0, 0, 0, 240);
  bicheGrad.addColorStop(0, accentDark);
  bicheGrad.addColorStop(1, accentSoft);

  const isDark = document.documentElement.classList.contains('dark');
  const tickColor = isDark ? '#A9A0C9' : '#6B6580';
  const yTickColor = isDark ? '#9A92B8' : '#8B83A3';
  const gridColor = isDark ? '#2C2642' : '#F1EDF8';
  const tooltipBg = isDark ? '#2B2347' : '#241B3E';

  weeklyChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: state.weeklySales.map(d => d.day),
      datasets: [{
        label: 'Ventas (COP)',
        data: state.weeklySales.map(d => d.amount),
        backgroundColor: state.weeklySales.map((_, idx) => idx === 6 ? bicheGrad : purpleGrad),
        borderRadius: 12,
        borderSkipped: false,
        maxBarThickness: 46,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: tooltipBg,
          titleFont: { family: 'Plus Jakarta Sans', weight: 'bold' },
          bodyFont: { family: 'Plus Jakarta Sans' },
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => ' ' + formatCOP(ctx.parsed.y)
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: tickColor, font: { family: 'Plus Jakarta Sans', weight: '600', size: 12 } }
        },
        y: {
          grid: { color: gridColor },
          border: { display: false },
          ticks: {
            color: yTickColor,
            font: { family: 'Plus Jakarta Sans', size: 11 },
            callback: (val) => val >= 1000000 ? `$${(val / 1000000).toFixed(1)}M` : `$${(val / 1000).toFixed(0)}k`
          }
        }
      }
    }
  });
}

// =========================================================================
