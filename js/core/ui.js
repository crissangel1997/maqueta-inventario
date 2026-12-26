// =========================================================================
// 3. HELPERS DE NEGOCIO, LOGS, TOASTS Y MODALES
// =========================================================================
function addLog(module, type, detail) {
  const userName = state.currentUser ? state.currentUser.name : 'Sistema';
  const userRole = state.currentUser ? state.currentUser.role : 'Sistema';
  state.logs.unshift({
    id: 'LOG-' + (state.logs.length + 11),
    time: getCurrentTimestamp(),
    user: userName,
    role: userRole,
    module,
    type,
    detail
  });
}

function isSuperAdmin() {
  return Boolean(state.currentUser && (state.currentUser.roleId === 'ROLE-SUPER' || state.currentUser.role === 'Super Admin'));
}

function userCan(permKey) {
  if (!state.currentUser) return false;
  if (isSuperAdmin()) return true;
  const roleObj = getRoleObj(state.currentUser.roleId || state.currentUser.role);
  return Boolean(roleObj && roleObj.permissions && roleObj.permissions[permKey]);
}

function showToast(message, variant = 'success') {
  const container = document.getElementById('toast-container');
  const id = 'toast-' + Date.now() + '-' + Math.floor(Math.random() * 999);
  const styles = {
    success: 'bg-biche-100 border-biche-500 text-biche-dark',
    purple: 'bg-brand-100 border-brand-500 text-brand-700',
    warning: 'bg-amber-50 border-amber-400 text-amber-900',
    danger: 'bg-rose-50 border-rose-400 text-rose-900',
  };
  const icons = {
    success: 'check-circle-2',
    purple: 'sparkles',
    warning: 'alert-triangle',
    danger: 'x-circle',
  };
  const el = document.createElement('div');
  el.id = id;
  el.className = `pointer-events-auto toast-enter flex items-start gap-2.5 px-4 py-3 rounded-2xl border shadow-card ${styles[variant] || styles.success}`;
  el.innerHTML = `
    <i data-lucide="${icons[variant] || 'check-circle-2'}" class="w-5 h-5 shrink-0 mt-0.5"></i>
    <p class="text-[13px] font-semibold leading-snug flex-1">${escapeHtml(message)}</p>
    <button onclick="dismissToast('${id}')" class="opacity-60 hover:opacity-100 shrink-0"><i data-lucide="x" class="w-4 h-4"></i></button>
  `;
  container.appendChild(el);
  lucide.createIcons();
  setTimeout(() => dismissToast(id), 4200);
}

function dismissToast(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('toast-exit');
  setTimeout(() => el.remove(), 220);
}

function openModal(html, maxWidthClass = 'max-w-2xl') {
  const root = document.getElementById('modal-root');
  const dialog = document.getElementById('modal-dialog');
  dialog.className = `bg-white rounded-2xl border border-borderlight shadow-modal w-full ${maxWidthClass} max-h-[92vh] flex flex-col modal-animate overflow-hidden`;
  dialog.innerHTML = html;
  root.classList.remove('hidden');
  root.classList.add('flex');
  lucide.createIcons();
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.classList.remove('flex');
}

document.getElementById('modal-root').addEventListener('click', (e) => {
  if (e.target.id === 'modal-root') closeModal();
});

function toggleSidebar(open) {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (open) {
    sidebar.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
  } else {
    sidebar.classList.add('-translate-x-full');
    backdrop.classList.add('hidden');
  }
}

function getLowStockAccessories() {
  return state.accessories.filter(a => a.stock <= a.minStock);
}

function getRmaEquipment() {
  return state.equipment.filter(e => e.status === 'En Garantía');
}

function getCustomerById(id) {
  return state.customers.find(c => c.id === id);
}

function getSupplierById(id) {
  return state.suppliers.find(s => s.id === id);
}

function renderBrandLogoSlots() {
  const sector = getSectorCfg();
  const sidebarLogo = document.getElementById('sidebar-brand-logo');
  const loginLogo = document.getElementById('login-brand-logo');
  const s = state.store;

  if (sidebarLogo) {
    sidebarLogo.innerHTML = s.logoDataUrl
      ? `<img src="${s.logoDataUrl}" alt="${escapeHtml(s.name)}" class="w-full h-full object-contain rounded-xl bg-white p-0.5" />`
      : `<i data-lucide="${sector.icon}" class="w-5 h-5"></i>`;
  }
  if (loginLogo) {
    loginLogo.innerHTML = s.logoDataUrl
      ? `<img src="${s.logoDataUrl}" alt="${escapeHtml(s.name)}" class="w-full h-full object-contain rounded-2xl bg-white p-1" />`
      : `<i data-lucide="${sector.icon}" class="w-7 h-7"></i>`;
  }
}

function refreshBadges() {
  const lowCount = getLowStockAccessories().length;
  const lowBadge = document.getElementById('nav-low-stock-badge');
  if (lowCount > 0) {
    lowBadge.textContent = lowCount;
    lowBadge.classList.remove('hidden');
  } else {
    lowBadge.classList.add('hidden');
  }

  const rmaCount = getRmaEquipment().length;
  const rmaBadge = document.getElementById('nav-rma-badge');
  if (rmaCount > 0) {
    rmaBadge.textContent = rmaCount;
    rmaBadge.classList.remove('hidden');
  } else {
    rmaBadge.classList.add('hidden');
  }

  document.getElementById('nav-sms-badge').textContent = state.smsBalance;
  document.getElementById('sidebar-store-name').textContent = state.store.name;
  const sectorEl = document.getElementById('sidebar-sector-label');
  if (sectorEl) sectorEl.textContent = state.store.tagline || getSectorCfg().name;
  const loginStoreName = document.getElementById('login-store-name');
  if (loginStoreName) loginStoreName.textContent = state.store.name;
  document.title = `${state.store.name} — Gestión de Inventario, POS, Garantías y Créditos`;
  renderBrandLogoSlots();

  // Selector multitenant / sedes en topbar (Super Admin o Admin con sedes asociadas)
  const switcherWrap = document.getElementById('topbar-company-switcher-wrap');
  const switcherSel = document.getElementById('topbar-company-switcher');
  if (switcherWrap && switcherSel) {
    const accessible = getAccessibleCompaniesForUser(state.currentUser);
    if (accessible.length > 1) {
      switcherWrap.classList.remove('hidden');
      switcherWrap.classList.add('flex');
      switcherSel.innerHTML = accessible.map(c => {
        const prefix = c.parentCompanyId ? '↳ ' : '';
        const tag = c.parentCompanyId ? 'Sede' : 'Principal';
        return `<option value="${c.id}" ${c.id === state.activeCompanyId ? 'selected' : ''}>${prefix}${escapeHtml(c.name)} (${tag})</option>`;
      }).join('');
    } else {
      switcherWrap.classList.add('hidden');
      switcherWrap.classList.remove('flex');
    }
  }
}

// =========================================================================
// 4. NAVEGACIÓN, ALERTAS Y PERSONALIZACIÓN DE TIENDA
// =========================================================================

function showNotificationsToast() {
  const low = getLowStockAccessories().length;
  const overdue = state.customers.filter(c => c.credit.approved && c.credit.status === 'En Mora').length;
  const rma = getRmaEquipment().length;
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <i data-lucide="bell-ring" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Centro de Alertas</h3>
          <p class="text-xs text-[#8B83A3]">Resumen en tiempo real de la tienda</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50 text-[#6B6580]"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <div class="p-5 space-y-3 overflow-y-auto">
      <button onclick="closeModal(); state.inventoryTab='accessories'; navigate('inventory');" class="w-full text-left p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-50 flex items-center gap-3 transition-colors">
        <i data-lucide="alert-triangle" class="w-5 h-5 text-amber-600 shrink-0"></i>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-amber-900">${low} accesorios en stock mínimo</p>
          <p class="text-xs text-amber-700">Revisa cargadores, vidrios y power banks para reponer.</p>
        </div>
        <i data-lucide="chevron-right" class="w-4 h-4 text-amber-600"></i>
      </button>
      <button onclick="closeModal(); navigate('credits');" class="w-full text-left p-3.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-50 flex items-center gap-3 transition-colors">
        <i data-lucide="clock-alert" class="w-5 h-5 text-rose-600 shrink-0"></i>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-rose-900">${overdue} cliente(s) con crédito en mora</p>
          <p class="text-xs text-rose-700">Gestiona abonos y recordatorios desde Cartera.</p>
        </div>
        <i data-lucide="chevron-right" class="w-4 h-4 text-rose-600"></i>
      </button>
      <button onclick="closeModal(); navigate('warranties');" class="w-full text-left p-3.5 rounded-xl border border-brand-200 bg-brand-50/70 hover:bg-brand-50 flex items-center gap-3 transition-colors">
        <i data-lucide="shield-alert" class="w-5 h-5 text-brand-600 shrink-0"></i>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-bold text-brand-700">${rma} equipo(s) en proceso de Garantía / RMA</p>
          <p class="text-xs text-[#6B6580]">Aislados del stock nuevo para evitar confusiones.</p>
        </div>
        <i data-lucide="chevron-right" class="w-4 h-4 text-brand-600"></i>
      </button>
    </div>
  `, 'max-w-md');
}

const viewMeta = {
  dashboard: { title: 'Resumen General', subtitle: 'Vista ejecutiva de ventas, inventario, cartera y garantías · COP ($)' },
  pos: { title: 'Punto de Venta (POS) y Facturación', subtitle: 'Caja registradora rápida · Comprobante térmico 80mm sin IMEI impreso' },
  inventory: { title: 'Inventario Inteligente y Catálogo', subtitle: 'Control de equipos por IMEI/Serial y accesorios por lote/cantidad' },
  suppliers: { title: 'Proveedores y Compras', subtitle: 'Entradas de mercancía con evidencia fotográfica o PDF de la factura' },
  warranties: { title: 'Garantías, Devoluciones y Cambios', subtitle: 'Verificación interna de IMEI por factura y control de RMA' },
  customers: { title: 'Clientes e Historial de Compras', subtitle: 'CRM de tienda, etiquetas y consentimiento de promociones SMS' },
  credits: { title: 'Cartera y Créditos Aprobados', subtitle: 'Cupos propios de la tienda, saldos y recibos de abono' },
  sms: { title: 'Campañas Promocionales (SMS)', subtitle: 'Mensajería prepago segmentada con contador GSM de 160 caracteres' },
  security: { title: 'Seguridad, Roles y Auditoría', subtitle: 'Permisos granulares por usuario y bitácora completa de movimientos' },
  parameters: { title: 'Parámetros del Sistema', subtitle: 'Configuración general operativa de la instancia' },
  company: { title: 'Configuración de Empresa', subtitle: 'Logo, nombre comercial, NIT, correo, dirección y política de garantía' },
};

function toggleConfigMenu() {
  const sub = document.getElementById('config-submenu');
  const chev = document.getElementById('config-menu-chevron');
  if (!sub) return;
  const willHide = !sub.classList.contains('hidden');
  sub.classList.toggle('hidden', willHide);
  if (chev) chev.style.transform = willHide ? 'rotate(-90deg)' : 'rotate(0deg)';
}

function navigate(view) {
  if (view === 'security' && state.role !== 'admin') {
    showToast('Solo Administrador o Super Admin pueden acceder a Seguridad y Roles.', 'danger');
    return;
  }
  if (view === 'parameters' && state.role !== 'admin') {
    showToast('No tienes permiso para acceder a Parámetros.', 'danger');
    return;
  }
  if (view === 'company' && state.role !== 'admin' && !userCan('configurarEmpresa')) {
    showToast('No tienes permiso para configurar la Empresa.', 'danger');
    return;
  }
  state.currentView = view;
  toggleSidebar(false);
  renderCurrentView();
}

function renderCurrentView() {
  const sector = getSectorCfg();
  const baseMeta = viewMeta[state.currentView] || viewMeta.dashboard;
  const meta = state.currentView === 'inventory'
    ? { title: 'Inventario Inteligente y Catálogo', subtitle: `${sector.name} · ${sector.primaryTab} y ${sector.secondaryTab}` }
    : baseMeta;
  document.getElementById('topbar-title').textContent = meta.title;
  document.getElementById('topbar-subtitle').textContent = meta.subtitle;

  document.querySelectorAll('.sidebar-nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === state.currentView);
  });

  refreshBadges();

  const main = document.getElementById('main-content');
  if (weeklyChartInstance) {
    weeklyChartInstance.destroy();
    weeklyChartInstance = null;
  }

  const renderers = {
    dashboard: renderDashboard,
    pos: renderPOS,
    inventory: renderInventory,
    suppliers: renderSuppliers,
    warranties: renderWarranties,
    customers: renderCustomers,
    credits: renderCredits,
    sms: renderSMS,
    security: renderSecurity,
    parameters: renderParameters,
    company: renderCompany,
  };
  main.innerHTML = `<div class="view-animate">${(renderers[state.currentView] || renderDashboard)()}</div>`;
  lucide.createIcons();

  if (state.currentView === 'dashboard') {
    initWeeklySalesChart();
  }
  if (state.currentView === 'sms') {
    updateSmsCounterDOM();
  }
}

// =========================================================================
