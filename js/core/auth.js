// =========================================================================
// AUTENTICACIÓN, SESIÓN Y TEMA CLARO / OSCURO
// =========================================================================
function applyTheme(theme) {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  const isDark = state.theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  try {
    localStorage.setItem('smart_s_theme', state.theme);
  } catch (e) {}

  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.innerHTML = isDark
      ? '<i data-lucide="sun" class="w-4 h-4 text-biche-300"></i><span class="hidden sm:inline">Claro</span>'
      : '<i data-lucide="moon" class="w-4 h-4 text-brand-600"></i><span class="hidden sm:inline">Oscuro</span>';
    btn.title = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
  });

  if (typeof lucide !== 'undefined') lucide.createIcons();

  // Re-renderizar gráfico si estamos en Dashboard para ajustar colores de grilla y ejes
  if (state.currentUser && state.currentView === 'dashboard' && typeof initWeeklySalesChart === 'function') {
    if (weeklyChartInstance) {
      weeklyChartInstance.destroy();
      weeklyChartInstance = null;
    }
    initWeeklySalesChart();
  }
}

function initTheme() {
  let saved = 'light';
  try {
    saved = localStorage.getItem('smart_s_theme') || 'light';
  } catch (e) {}
  applyTheme(saved);
}

function toggleTheme() {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
}

function togglePasswordVisibility() {
  const input = document.getElementById('login-password');
  const iconBtn = document.getElementById('login-eye-btn');
  if (!input || !iconBtn) return;
  const showing = input.type === 'text';
  input.type = showing ? 'password' : 'text';
  iconBtn.innerHTML = showing
    ? '<i data-lucide="eye" class="w-4 h-4"></i>'
    : '<i data-lucide="eye-off" class="w-4 h-4"></i>';
  lucide.createIcons();
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  const errText = document.getElementById('login-error-text');

  const user = state.users.find(u => u.email.toLowerCase() === email && u.password === password);
  if (!user) {
    errText.textContent = 'Correo o contraseña incorrectos. Verifica tus credenciales.';
    errEl.classList.remove('hidden');
    return;
  }
  if (!user.active) {
    errText.textContent = 'Esta cuenta se encuentra suspendida. Contacta al Administrador.';
    errEl.classList.remove('hidden');
    return;
  }

  errEl.classList.add('hidden');
  startUserSession(user);
}

function startUserSession(user) {
  state.currentUser = user;
  const roleObj = getRoleObj(user.roleId || user.role);
  const isSuper = user.roleId === 'ROLE-SUPER' || user.role === 'Super Admin';
  const isAdmin = isSuper || user.roleId === 'ROLE-ADMIN' || user.role === 'Administrador';
  state.role = isAdmin ? 'admin' : 'seller';
  state.currentView = 'dashboard';

  // Aislar empresa automáticamente según usuario (Super Admin conserva o elige empresa)
  if (!isSuper && user.companyId) {
    switchActiveCompany(user.companyId, true);
  } else {
    switchActiveCompany(state.activeCompanyId || 'COMP-01', true);
  }

  // Ocultar login y mostrar app
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');

  // Sincronizar UI de usuario y permisos
  const initials = user.name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  const avatar = document.getElementById('sidebar-user-avatar');
  avatar.textContent = initials;
  avatar.className = isSuper
    ? 'w-9 h-9 rounded-full bg-gradient-to-br from-brand-600 to-brand-500 text-white font-bold text-xs flex items-center justify-center shrink-0'
    : isAdmin
      ? 'w-9 h-9 rounded-full bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center shrink-0'
      : 'w-9 h-9 rounded-full bg-biche-100 text-biche-dark font-bold text-xs flex items-center justify-center shrink-0';

  document.getElementById('sidebar-user-name').textContent = user.name;
  document.getElementById('sidebar-user-role').textContent = roleObj ? roleObj.name : user.role;

  const badge = document.getElementById('topbar-role-badge');
  if (badge) {
    badge.innerHTML = `<i data-lucide="${isSuper ? 'crown' : isAdmin ? 'shield-check' : 'user'}" class="w-3.5 h-3.5"></i><span>${escapeHtml(roleObj ? roleObj.name : user.role)}</span>`;
    badge.className = isSuper
      ? 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-bold shadow-xs'
      : isAdmin
        ? 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-100 text-brand-700 text-xs font-bold'
        : 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-biche-100 text-biche-dark text-xs font-bold';
  }

  const adminNav = document.getElementById('nav-admin-section');
  if (adminNav) {
    adminNav.classList.toggle('hidden', !isAdmin);
  }

  const loginStoreName = document.getElementById('login-store-name');
  if (loginStoreName) loginStoreName.textContent = state.store.name;

  addLog('Autenticación', 'Sesión', `Inició sesión como ${user.name} (${roleObj ? roleObj.name : user.role}).`);
  renderCurrentView();
  showToast(`¡Bienvenido, ${user.name.split(' ')[0]}! Empresa activa: ${state.store.name}.`);
}

function logout() {
  if (state.currentUser) {
    addLog('Autenticación', 'Sesión', `Cerró sesión ${state.currentUser.name} (${state.currentUser.role}).`);
  }
  state.currentUser = null;
  state.cart = [];
  toggleSidebar(false);
  closeModal();

  const loginStoreName = document.getElementById('login-store-name');
  if (loginStoreName) loginStoreName.textContent = state.store.name;

  const passEl = document.getElementById('login-password');
  if (passEl) passEl.value = '';
  const errEl = document.getElementById('login-error');
  if (errEl) errEl.classList.add('hidden');

  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  lucide.createIcons();
  showToast('Sesión cerrada correctamente.', 'purple');
}
