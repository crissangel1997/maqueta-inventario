// =========================================================================
// 13. VISTA 9: SEGURIDAD, ROLES, EMPRESAS / SEDES Y AUDITORÍA
// =========================================================================
function renderSecurity() {
  const isSuper = isSuperAdmin();
  const accessibleCompanies = getAccessibleCompaniesForUser(state.currentUser);
  const accessibleIds = new Set(accessibleCompanies.map(c => c.id));
  const multiEnabled = isMultiBranchEnabled(state.activeCompanyId);
  const visibleUsers = isSuper
    ? state.users
    : state.users.filter(u => u.companyId && accessibleIds.has(u.companyId));
  const canManageCompanies = isSuper || (multiEnabled && (state.role === 'admin' || userCan('gestionarEmpresas')));

  if (!canManageCompanies && state.securityTab === 'companies') {
    state.securityTab = 'users';
  }

  return `
    <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
      <div class="p-5 border-b border-borderlight flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex flex-wrap p-1 rounded-xl bg-appbg border border-borderlight gap-1">
          <button onclick="state.securityTab='users'; renderCurrentView();" class="px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${state.securityTab === 'users' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580]'}">
            <i data-lucide="users" class="w-4 h-4"></i> Usuarios (${visibleUsers.length})
          </button>
          <button onclick="state.securityTab='roles'; renderCurrentView();" class="px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${state.securityTab === 'roles' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580]'}">
            <i data-lucide="shield-check" class="w-4 h-4"></i> Roles y Permisos (${state.roles.length})
          </button>
          ${canManageCompanies ? `
            <button onclick="state.securityTab='companies'; renderCurrentView();" class="px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${state.securityTab === 'companies' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580]'}">
              <i data-lucide="building-2" class="w-4 h-4"></i> Empresas y Sedes (${accessibleCompanies.length})
            </button>
          ` : ''}
          <button onclick="state.securityTab='logs'; renderCurrentView();" class="px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${state.securityTab === 'logs' ? 'bg-white text-brand-700 shadow-sm' : 'text-[#6B6580]'}">
            <i data-lucide="scroll-text" class="w-4 h-4"></i> Bitácora (${state.logs.length})
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          ${state.securityTab === 'users' ? `
            <button onclick="openNewUserModal()" class="px-3.5 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5">
              <i data-lucide="user-plus" class="w-4 h-4"></i> Nuevo Usuario
            </button>
          ` : ''}
          ${state.securityTab === 'roles' ? `
            <button onclick="openNewRoleModal()" class="px-3.5 py-2 rounded-xl btn-primary text-xs font-bold flex items-center gap-1.5">
              <i data-lucide="plus-circle" class="w-4 h-4"></i> Crear Nuevo Rol
            </button>
          ` : ''}
          ${state.securityTab === 'companies' && canManageCompanies ? `
            <button onclick="openNewCompanyModal()" class="px-3.5 py-2 rounded-xl btn-biche text-xs flex items-center gap-1.5">
              <i data-lucide="building-2" class="w-4 h-4"></i> ${isSuper ? 'Registrar Empresa / Sede' : 'Registrar Nueva Sede'}
            </button>
          ` : ''}
        </div>
      </div>

      ${state.securityTab === 'users' ? renderSecurityUsersTab(visibleUsers, accessibleCompanies, isSuper) : ''}
      ${state.securityTab === 'roles' ? renderSecurityRolesTab(isSuper) : ''}
      ${state.securityTab === 'companies' && canManageCompanies ? renderSecurityCompaniesTab(accessibleCompanies, isSuper) : ''}
      ${state.securityTab === 'logs' ? renderSecurityLogsTab() : ''}
    </div>
  `;
}

function renderSecurityUsersTab(usersList, accessibleCompanies, isSuper) {
  const assignableRoles = isSuper
    ? state.roles
    : state.roles.filter(r => r.id !== 'ROLE-SUPER');
  const showCompanyCol = isSuper || accessibleCompanies.length > 1;

  return `
    <div class="px-5 py-3 bg-brand-50/60 border-b border-brand-100 text-xs text-brand-700 flex items-center gap-2">
      <i data-lucide="info" class="w-4 h-4 shrink-0"></i>
      <span>${showCompanyCol
        ? 'Asigna aquí el <strong>rol</strong> y la <strong>empresa / sede</strong> a la que pertenece cada usuario.'
        : 'Asigna aquí el <strong>rol</strong> de cada usuario de tu empresa (modo empresa única).'} Los permisos de cada rol se personalizan en <strong>Roles y Permisos</strong>.</span>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full data-table text-left">
        <thead>
          <tr>
            <th>Usuario</th>
            <th>Rol Asignado</th>
            ${showCompanyCol ? '<th>Empresa / Sede</th>' : ''}
            <th>Clave Demo</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${usersList.map(u => {
            const roleObj = getRoleObj(u.roleId || u.role);
            return `
              <tr>
                <td>
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full ${u.roleId === 'ROLE-SUPER' ? 'bg-brand-600 text-white' : u.roleId === 'ROLE-ADMIN' ? 'bg-brand-100 text-brand-700' : 'bg-biche-100 text-biche-dark'} font-bold text-xs flex items-center justify-center shrink-0">
                      ${escapeHtml(u.name.split(' ').slice(0, 2).map(n => n[0]).join(''))}
                    </div>
                    <div>
                      <p class="font-bold text-[#241B3E]">${escapeHtml(u.name)}</p>
                      <p class="text-[11px] text-[#8B83A3]">${escapeHtml(u.email)}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <select ${u.roleId === 'ROLE-SUPER' && !isSuper ? 'disabled' : ''} onchange="assignUserRole('${u.id}', this.value)" class="px-2.5 py-1.5 rounded-lg border border-borderlight bg-appbg text-xs font-bold text-[#241B3E]">
                    ${assignableRoles.map(r => `<option value="${r.id}" ${(u.roleId === r.id || roleObj.id === r.id) ? 'selected' : ''}>${escapeHtml(r.name)}</option>`).join('')}
                  </select>
                </td>
                ${showCompanyCol ? `
                  <td>
                    ${u.roleId === 'ROLE-SUPER'
                      ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-100 text-brand-700">Todas las empresas</span>`
                      : `<select onchange="assignUserCompany('${u.id}', this.value)" class="px-2.5 py-1.5 rounded-lg border border-borderlight bg-appbg text-xs font-semibold text-[#4A4360]">
                          ${accessibleCompanies.map(c => {
                            const prefix = c.parentCompanyId ? '↳ ' : '';
                            const tag = c.parentCompanyId ? 'Sede' : 'Principal';
                            return `<option value="${c.id}" ${u.companyId === c.id ? 'selected' : ''}>${prefix}${escapeHtml(c.name)} (${tag})</option>`;
                          }).join('')}
                        </select>`}
                  </td>
                ` : ''}
                <td class="font-mono text-xs text-[#6B6580]">${escapeHtml(u.password)}</td>
                <td>
                  <button onclick="toggleUserActive('${u.id}')" class="px-2.5 py-1 rounded-full text-xs font-bold ${u.active ? 'bg-biche-100 text-biche-dark' : 'bg-slate-100 text-slate-500'}">
                    ${u.active ? 'Activo' : 'Suspendido'}
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderSecurityRolesTab(isSuper) {
  const perms = isSuper ? PERMISSION_DEFS : PERMISSION_DEFS.filter(p => p.key !== 'gestionarEmpresas');
  const visibleRoles = isSuper ? state.roles : state.roles.filter(r => r.id !== 'ROLE-SUPER');

  return `
    <div class="px-5 py-3 bg-biche-50/70 border-b border-biche-200 text-xs text-biche-dark flex items-center gap-2">
      <i data-lucide="shield-check" class="w-4 h-4 shrink-0"></i>
      <span>Al marcar o desmarcar un permiso en un rol, <strong>todos los usuarios</strong> con ese rol actualizan sus accesos al instante.</span>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full data-table text-left">
        <thead>
          <tr>
            <th>Rol / Descripción</th>
            <th class="text-center">Usuarios</th>
            ${perms.map(p => `<th class="text-center">${escapeHtml(p.label)}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${visibleRoles.map(r => {
            const count = state.users.filter(u => u.roleId === r.id).length;
            const locked = r.id === 'ROLE-SUPER';
            return `
              <tr>
                <td>
                  <div class="flex items-center gap-2">
                    <span class="font-extrabold text-[#241B3E]">${escapeHtml(r.name)}</span>
                    ${r.system ? `<span class="px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 text-[9.5px] font-bold uppercase">Base</span>` : ''}
                  </div>
                  <p class="text-[11px] text-[#8B83A3] mt-0.5">${escapeHtml(r.desc || 'Rol personalizado')}</p>
                </td>
                <td class="text-center">
                  <span class="px-2 py-0.5 rounded-full text-xs font-bold bg-appbg border border-borderlight text-[#4A4360]">${count}</span>
                </td>
                ${perms.map(p => `
                  <td class="text-center">
                    <input type="checkbox" ${r.permissions[p.key] ? 'checked' : ''} ${locked ? 'disabled' : ''} onchange="toggleRolePermission('${r.id}', '${p.key}', '${escapeHtml(p.label)}')" class="w-4 h-4 accent-[#7C3AED] rounded ${locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}" />
                  </td>
                `).join('')}
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderSecurityCompaniesTab(accessibleCompanies, isSuper) {
  const accessibleIds = new Set(accessibleCompanies.map(c => c.id));
  const grouped = getCompaniesGrouped().filter(item => accessibleIds.has(item.company.id));
  const principals = getPrincipalCompanies();

  return `
    <div class="px-5 py-3 bg-brand-50/70 border-b border-brand-100 text-xs text-brand-700 flex items-center gap-2">
      <i data-lucide="git-branch" class="w-4 h-4 shrink-0"></i>
      <span>Un mismo cliente puede tener una <strong>Empresa Principal (Matriz)</strong> y múltiples <strong>Sedes o negocios asociados</strong> (con el mismo NIT o distinto giro). Cada empresa/sede mantiene sus datos aislados.</span>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full data-table text-left">
        <thead>
          <tr>
            <th>Empresa / Sede</th>
            <th>Jerarquía / Principal</th>
            <th>Sector / Giro</th>
            <th class="text-center">Ítems</th>
            <th class="text-center">Clientes</th>
            <th class="text-center">Usuarios</th>
            <th class="text-right">Acción</th>
          </tr>
        </thead>
        <tbody>
          ${grouped.map(({ company: c, isBranch, parent }) => {
            const sector = SECTOR_CONFIGS[c.sector] || SECTOR_CONFIGS.general;
            const isCurrent = c.id === state.activeCompanyId;
            const userCount = state.users.filter(u => u.companyId === c.id).length;
            const branchCount = !isBranch ? getCompanyBranches(c.id).length : 0;
            const validParents = principals.filter(p => p.id !== c.id);

            return `
              <tr class="${isCurrent ? 'bg-brand-50/40' : ''}">
                <td>
                  <div class="flex items-center gap-3 ${isBranch ? 'pl-6' : ''}">
                    ${isBranch ? `<span class="text-brand-400 font-bold text-sm -ml-3 select-none">↳</span>` : ''}
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden border border-borderlight ${c.logoDataUrl ? 'bg-white' : (isCurrent ? 'bg-brand-600 text-white' : isBranch ? 'bg-biche-100 text-biche-dark' : 'bg-brand-50 text-brand-600')}">
                      ${c.logoDataUrl
                        ? `<img src="${c.logoDataUrl}" alt="${escapeHtml(c.name)}" class="w-full h-full object-contain p-0.5" />`
                        : `<i data-lucide="${isBranch ? 'store' : sector.icon}" class="w-5 h-5"></i>`}
                    </div>
                    <div>
                      <p class="font-extrabold text-[#241B3E]">${escapeHtml(c.name)}</p>
                      <p class="text-[11px] font-mono text-[#8B83A3]">NIT: ${escapeHtml(c.nit)} · ${escapeHtml(c.city || '')}</p>
                    </div>
                  </div>
                </td>
                <td>
                  ${isSuper && (isBranch || branchCount === 0)
                    ? `<select onchange="changeCompanyParent('${c.id}', this.value)" class="px-2.5 py-1.5 rounded-lg border border-borderlight bg-appbg text-xs font-semibold text-[#4A4360]">
                        <option value="" ${!isBranch ? 'selected' : ''}>Empresa Principal (Matriz)</option>
                        ${validParents.map(p => `<option value="${p.id}" ${c.parentCompanyId === p.id ? 'selected' : ''}>Sede de: ${escapeHtml(p.name)}</option>`).join('')}
                      </select>`
                    : isBranch
                      ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-biche-100 text-biche-dark inline-flex items-center gap-1">
                          <i data-lucide="git-branch" class="w-3 h-3"></i> Sede de ${escapeHtml(parent ? parent.name : 'Principal')}
                         </span>`
                      : `<div class="flex flex-col items-start gap-1">
                          <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-100 text-brand-700 inline-flex items-center gap-1">
                            <i data-lucide="building-2" class="w-3 h-3"></i> Principal${branchCount > 0 ? ` · ${branchCount} sede(s)` : ''}
                          </span>
                          <span class="text-[10.5px] font-semibold ${c.allowMultiBranch ? 'text-biche-dark' : 'text-[#8B83A3]'}">
                            ${c.allowMultiBranch ? '✓ Multi-sede ON' : 'Empresa única'}
                          </span>
                        </div>`}
                </td>
                <td>
                  <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-appbg border border-borderlight text-[#4A4360]">${escapeHtml(sector.name)}</span>
                </td>
                <td class="text-center font-bold text-[#241B3E]">${c.data.equipment.length + c.data.accessories.length}</td>
                <td class="text-center font-bold text-brand-700">${c.data.customers.length}</td>
                <td class="text-center font-semibold text-[#5B5374]">${userCount}</td>
                <td class="text-right whitespace-nowrap">
                  ${isCurrent
                    ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-biche-100 text-biche-dark mr-1">Activa</span>
                       <button onclick="navigate('company')" class="px-2.5 py-1.5 rounded-lg border border-borderlight bg-white hover:bg-brand-50 text-xs font-bold text-[#4A4360]">Editar</button>`
                    : `<button onclick="switchActiveCompany('${c.id}')" class="px-3 py-1.5 rounded-lg bg-brand-100 hover:bg-brand-200 text-brand-700 text-xs font-bold">Cambiar a esta</button>`}
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderSecurityLogsTab() {
  return `
    <div class="overflow-x-auto">
      <table class="w-full data-table text-left">
        <thead>
          <tr>
            <th>Fecha y Hora</th>
            <th>Usuario</th>
            <th>Módulo</th>
            <th>Evento</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>
          ${state.logs.map(l => {
            const tCls = l.type === 'Venta' || l.type === 'Abono' || l.type === 'Importación'
              ? 'bg-biche-100 text-biche-dark'
              : l.type === 'Precio' || l.type === 'RMA' || l.type === 'Permiso' || l.type === 'Empresa'
                ? 'bg-brand-100 text-brand-700'
                : l.type === 'Nota Crédito'
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-appbg border border-borderlight text-[#5B5374]';
            return `
              <tr>
                <td class="text-xs font-mono text-[#6B6580] whitespace-nowrap">${escapeHtml(l.time)}</td>
                <td>
                  <p class="font-bold text-xs text-[#241B3E]">${escapeHtml(l.user)}</p>
                  <p class="text-[10.5px] text-[#8B83A3]">${escapeHtml(l.role)}</p>
                </td>
                <td><span class="text-xs font-semibold text-[#5B5374]">${escapeHtml(l.module)}</span></td>
                <td><span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold ${tCls}">${escapeHtml(l.type)}</span></td>
                <td class="text-xs text-[#4A4360]">${escapeHtml(l.detail)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function toggleRolePermission(roleId, permKey, permLabel) {
  const r = state.roles.find(x => x.id === roleId);
  if (!r || r.id === 'ROLE-SUPER') return;
  r.permissions[permKey] = !r.permissions[permKey];
  addLog('Seguridad', 'Permiso', `Rol "${r.name}": ${r.permissions[permKey] ? 'activó' : 'desactivó'} permiso "${permLabel}".`);
  showToast(`Permiso "${permLabel}" ${r.permissions[permKey] ? 'habilitado' : 'deshabilitado'} para el rol ${r.name}.`, 'purple');
}

function assignUserRole(userId, roleId) {
  const u = state.users.find(x => x.id === userId);
  const r = state.roles.find(x => x.id === roleId);
  if (!u || !r) return;
  u.roleId = r.id;
  u.role = r.name;
  addLog('Seguridad', 'Permiso', `Asignó rol "${r.name}" al usuario ${u.name}.`);
  showToast(`Rol de ${u.name} actualizado a "${r.name}".`);
  renderCurrentView();
}

function assignUserCompany(userId, companyId) {
  const u = state.users.find(x => x.id === userId);
  const c = getCompanyById(companyId);
  if (!u || !c) return;
  u.companyId = c.id;
  addLog('Seguridad', 'Empresa', `Asignó al usuario ${u.name} a "${c.name}".`);
  showToast(`${u.name} ahora pertenece a "${c.name}".`, 'purple');
  renderCurrentView();
}

function changeCompanyParent(companyId, parentId) {
  const c = state.companies.find(x => x.id === companyId);
  if (!c) return;
  if (parentId && parentId === c.id) return;
  c.parentCompanyId = parentId || null;
  const parent = parentId ? getCompanyById(parentId) : null;
  addLog('Multiempresa', 'Empresa', parent
    ? `Vinculó "${c.name}" como sede de "${parent.name}".`
    : `Definió "${c.name}" como Empresa Principal (Matriz).`);
  showToast(parent
    ? `"${c.name}" ahora es sede de "${parent.name}".`
    : `"${c.name}" ahora es Empresa Principal.`, 'purple');
  renderCurrentView();
}

function toggleUserActive(userId) {
  const u = state.users.find(x => x.id === userId);
  if (!u) return;
  if (state.currentUser && state.currentUser.id === u.id) {
    showToast('No puedes suspender tu propia cuenta mientras tienes sesión activa.', 'warning');
    return;
  }
  u.active = !u.active;
  addLog('Seguridad', 'Permiso', `${u.active ? 'Activó' : 'Suspendió'} la cuenta de ${u.name}.`);
  showToast(`Cuenta de ${u.name}: ${u.active ? 'Activa' : 'Suspendida'}.`, u.active ? 'success' : 'warning');
  renderCurrentView();
}

function openNewUserModal() {
  const isSuper = isSuperAdmin();
  const rolesList = isSuper ? state.roles : state.roles.filter(r => r.id !== 'ROLE-SUPER');
  const accessibleCompanies = getAccessibleCompaniesForUser(state.currentUser);
  const showCompanySelect = isSuper || accessibleCompanies.length > 1;

  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <i data-lucide="user-plus" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Crear Usuario y Asignar Empresa / Sede</h3>
          <p class="text-xs text-[#8B83A3]">Podrá iniciar sesión solo en la empresa o sede asignada</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveNewUser(event)" class="p-5 space-y-4 overflow-y-auto">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Nombre completo *</label>
          <input id="nu-name" required placeholder="Ej: Laura Méndez" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Rol asignado *</label>
          <select id="nu-role" onchange="document.getElementById('nu-company-wrap').classList.toggle('hidden', this.value === 'ROLE-SUPER')" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm bg-white">
            ${rolesList.map(r => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('')}
          </select>
        </div>
      </div>

      ${showCompanySelect ? `
        <div id="nu-company-wrap">
          <label class="block text-xs font-bold text-brand-700 mb-1">Empresa / Sede a la que pertenece *</label>
          <select id="nu-company" required class="w-full px-3.5 py-2.5 rounded-xl border border-brand-200 text-sm bg-white font-semibold">
            ${accessibleCompanies.map(c => {
              const prefix = c.parentCompanyId ? '↳ ' : '';
              const tag = c.parentCompanyId ? 'Sede' : 'Principal';
              return `<option value="${c.id}" ${c.id === state.activeCompanyId ? 'selected' : ''}>${prefix}${escapeHtml(c.name)} (${tag} · ${escapeHtml(SECTOR_CONFIGS[c.sector]?.name || 'General')})</option>`;
            }).join('')}
          </select>
        </div>
      ` : `<div id="nu-company-wrap" class="px-3.5 py-2.5 rounded-xl bg-appbg border border-borderlight text-xs text-[#5B5374]">Empresa asignada: <strong class="text-[#241B3E]">${escapeHtml(state.store.name)}</strong></div>`}

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Correo (usuario) *</label>
          <input id="nu-email" type="email" required placeholder="laura@empresa.co" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Contraseña *</label>
          <input id="nu-pass" type="text" required minlength="4" placeholder="clave123" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono" />
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374]">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm">Crear Usuario</button>
      </div>
    </form>
  `, 'max-w-lg');
}

function saveNewUser(e) {
  e.preventDefault();
  const name = document.getElementById('nu-name').value.trim();
  const roleId = document.getElementById('nu-role').value;
  const roleObj = getRoleObj(roleId);
  const email = document.getElementById('nu-email').value.trim().toLowerCase();
  const password = document.getElementById('nu-pass').value;
  const compEl = document.getElementById('nu-company');
  const companyId = roleId === 'ROLE-SUPER' ? null : (compEl ? compEl.value : state.activeCompanyId);
  const comp = companyId ? getCompanyById(companyId) : null;

  if (state.users.some(u => u.email.toLowerCase() === email)) {
    showToast('Ya existe un usuario con ese correo.', 'warning');
    return;
  }
  state.users.push({
    id: 'USR-' + String(state.users.length + 1).padStart(2, '0'),
    name, email, password, roleId: roleObj.id, role: roleObj.name, companyId, active: true
  });
  addLog('Seguridad', 'Permiso', `Creó usuario "${name}" (${roleObj.name}) asignado a "${comp ? comp.name : 'Todas las empresas'}".`);
  closeModal();
  showToast(`Usuario "${name}" creado en "${comp ? comp.name : 'Todas las empresas'}".`);
  renderCurrentView();
}

function openNewRoleModal() {
  const isSuper = isSuperAdmin();
  const perms = isSuper ? PERMISSION_DEFS : PERMISSION_DEFS.filter(p => p.key !== 'gestionarEmpresas');
  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
          <i data-lucide="shield-plus" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">Crear Nuevo Rol</h3>
          <p class="text-xs text-[#8B83A3]">Ej: Cajero, Supervisor, Asesor de Crédito, Auxiliar</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveNewRole(event)" class="p-5 space-y-4">
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Nombre del Rol *</label>
        <input id="nr-name" required placeholder="Ej: Supervisor de Caja" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-semibold" />
      </div>
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1">Descripción</label>
        <input id="nr-desc" placeholder="Breve descripción de sus funciones" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
      </div>
      <div>
        <p class="text-xs font-bold text-[#4A4360] mb-2">Permisos incluidos</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${perms.map(p => `
            <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-borderlight bg-appbg cursor-pointer hover:bg-brand-50">
              <input type="checkbox" name="nr-perm" value="${p.key}" class="w-4 h-4 accent-[#7C3AED]" />
              <span class="text-xs font-semibold text-[#241B3E]">${escapeHtml(p.label)}</span>
            </label>
          `).join('')}
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374]">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm">Guardar Rol</button>
      </div>
    </form>
  `, 'max-w-lg');
}

function saveNewRole(e) {
  e.preventDefault();
  const name = document.getElementById('nr-name').value.trim();
  const desc = document.getElementById('nr-desc').value.trim() || 'Rol personalizado';
  if (state.roles.some(r => r.name.toLowerCase() === name.toLowerCase())) {
    showToast('Ya existe un rol con ese nombre.', 'warning');
    return;
  }
  const permissions = { verCostos: false, anularFacturas: false, aprobarCreditos: false, editarPrecios: false, enviarSMS: false, configurarEmpresa: false, gestionarEmpresas: false };
  document.querySelectorAll('input[name="nr-perm"]:checked').forEach(el => {
    permissions[el.value] = true;
  });
  state.roles.push({
    id: 'ROLE-' + name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) + Math.floor(Math.random() * 90 + 10),
    name, desc, system: false, permissions
  });
  addLog('Seguridad', 'Permiso', `Creó nuevo rol personalizado "${name}".`);
  closeModal();
  showToast(`Rol "${name}" creado. Ya puedes asignárselo a cualquier usuario.`);
  renderCurrentView();
}

function onNewCompanyParentChange() {
  const parentId = document.getElementById('nco-parent')?.value || '';
  const copyWrap = document.getElementById('nco-copy-wrap');
  const multiWrap = document.getElementById('nco-multi-wrap');
  const copyChk = document.getElementById('nco-copy-fiscal');
  if (copyWrap) copyWrap.classList.toggle('hidden', !parentId);
  if (multiWrap) multiWrap.classList.toggle('hidden', Boolean(parentId));
  if (parentId && copyChk && copyChk.checked) {
    copyParentFiscalData();
  }
}

function copyParentFiscalData() {
  const parentId = document.getElementById('nco-parent')?.value || '';
  if (!parentId) return;
  const p = getCompanyById(parentId);
  if (!p) return;
  const nitEl = document.getElementById('nco-nit');
  const emailEl = document.getElementById('nco-email');
  const phoneEl = document.getElementById('nco-phone');
  const cityEl = document.getElementById('nco-city');
  if (nitEl) nitEl.value = p.nit;
  if (emailEl && !emailEl.value) emailEl.value = p.email;
  if (phoneEl && !phoneEl.value) phoneEl.value = p.phone;
  if (cityEl && !cityEl.value) cityEl.value = p.city || '';
}

function openNewCompanyModal() {
  const isSuper = isSuperAdmin();
  const rootId = getPrincipalCompanyId(state.activeCompanyId);
  const principals = isSuper
    ? getPrincipalCompanies()
    : [getCompanyById(rootId)].filter(Boolean);

  openModal(`
    <div class="p-5 border-b border-borderlight flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-biche-100 text-biche-dark flex items-center justify-center">
          <i data-lucide="building-2" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="font-bold text-[#241B3E]">${isSuper ? 'Registrar Empresa o Sede' : 'Registrar Nueva Sede / Negocio'}</h3>
          <p class="text-xs text-[#8B83A3]">Asóciala a una empresa principal o regístrala como matriz independiente</p>
        </div>
      </div>
      <button onclick="closeModal()" class="p-1.5 rounded-lg hover:bg-brand-50"><i data-lucide="x" class="w-5 h-5"></i></button>
    </div>
    <form onsubmit="saveNewCompany(event)" class="p-5 space-y-4 overflow-y-auto">
      <div class="p-3.5 rounded-xl bg-brand-50/70 border border-brand-200 space-y-2.5">
        <div>
          <label class="block text-xs font-bold text-brand-700 mb-1">¿A qué empresa principal pertenece? *</label>
          <select id="nco-parent" onchange="onNewCompanyParentChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-brand-200 text-sm bg-white font-semibold">
            ${isSuper ? `<option value="">Ninguna — Es Empresa Principal (Matriz)</option>` : ''}
            ${principals.map(p => `<option value="${p.id}" ${(!isSuper && p.id === rootId) ? 'selected' : ''}>Sede / negocio de: ${escapeHtml(p.name)} (NIT: ${escapeHtml(p.nit)})</option>`).join('')}
          </select>
        </div>
        <label id="nco-copy-wrap" class="${isSuper ? 'hidden' : ''} flex items-center justify-between gap-2 text-xs text-brand-700 cursor-pointer">
          <span class="font-semibold">Copiar mismo NIT, correo y teléfono de la empresa principal</span>
          <input id="nco-copy-fiscal" type="checkbox" checked onchange="if(this.checked) copyParentFiscalData()" class="w-4 h-4 accent-[#7C3AED]" />
        </label>
        ${isSuper ? `
          <label id="nco-multi-wrap" class="flex items-center justify-between gap-2 text-xs text-[#4A4360] cursor-pointer pt-1 border-t border-brand-200/60">
            <span class="font-semibold">Habilitar permiso <strong>Multi-sede</strong> para esta empresa principal</span>
            <input id="nco-allow-multi" type="checkbox" class="w-4 h-4 accent-[#84CC16]" />
          </label>
        ` : ''}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Nombre Comercial / Sede *</label>
          <input id="nco-name" required placeholder="Ej: Smart-S Sur / ModaNova" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-semibold" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Correo Corporativo *</label>
          <input id="nco-email" type="email" required placeholder="contacto@negocio.co" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
      </div>
      <div>
        <label class="block text-xs font-bold text-[#4A4360] mb-1.5">Giro del Negocio *</label>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          ${Object.values(SECTOR_CONFIGS).map((sec, i) => `
            <label class="cursor-pointer">
              <input type="radio" name="nco-sector" value="${sec.id}" ${i === 0 ? 'checked' : ''} class="peer hidden" />
              <div class="p-2.5 rounded-xl border-2 border-borderlight peer-checked:border-brand-500 peer-checked:bg-brand-50 flex items-center gap-2 transition-all h-full">
                <i data-lucide="${sec.icon}" class="w-4 h-4 text-brand-600 shrink-0"></i>
                <span class="text-[11.5px] font-bold text-[#241B3E] leading-tight">${escapeHtml(sec.name)}</span>
              </div>
            </label>
          `).join('')}
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">NIT / RUT *</label>
          <input id="nco-nit" required placeholder="901.888.123-4" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Teléfono *</label>
          <input id="nco-phone" required placeholder="+57 300 123 4567" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Dirección *</label>
          <input id="nco-address" required placeholder="Local / Calle / Carrera" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
        <div>
          <label class="block text-xs font-bold text-[#4A4360] mb-1">Ciudad *</label>
          <input id="nco-city" required placeholder="Medellín, Colombia" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm" />
        </div>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2.5 rounded-xl border border-borderlight text-sm font-semibold text-[#5B5374]">Cancelar</button>
        <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm">Crear y Abrir</button>
      </div>
    </form>
  `, 'max-w-xl');

  if (!isSuper) onNewCompanyParentChange();
}

function saveNewCompany(e) {
  e.preventDefault();
  const parentCompanyId = document.getElementById('nco-parent')?.value || null;
  const parent = parentCompanyId ? getCompanyById(parentCompanyId) : null;
  const name = document.getElementById('nco-name').value.trim();
  const email = document.getElementById('nco-email').value.trim();
  const sector = document.querySelector('input[name="nco-sector"]:checked').value;
  const nit = document.getElementById('nco-nit').value.trim();
  const phone = document.getElementById('nco-phone').value.trim();
  const address = document.getElementById('nco-address').value.trim();
  const city = document.getElementById('nco-city').value.trim();
  const id = 'COMP-' + String(state.companies.length + 1).padStart(2, '0');
  const secCfg = SECTOR_CONFIGS[sector] || SECTOR_CONFIGS.general;

  const newCompany = {
    id, parentCompanyId,
    allowMultiBranch: parentCompanyId ? false : Boolean(document.getElementById('nco-allow-multi')?.checked),
    name,
    tagline: parent ? `Sede de ${parent.name} · ${secCfg.name}` : secCfg.name,
    sector, nit, phone, address, city, email,
    website: parent ? (parent.website || '') : '',
    logoDataUrl: parent ? (parent.logoDataUrl || '') : '',
    warrantyNote: `${secCfg.name}: cambios y garantías sujetos a presentación de comprobante y estado original.`,
    themeColors: parent ? { ...parent.themeColors } : { ...THEME_PRESETS[0] },
    params: {
      useDualId: sector === 'tech' || sector === 'computers',
      useSerial: true,
      hideIdOnReceipt: true,
      requireInvoicePhoto: true,
      defaultWarrantyMonths: (sector === 'tech' || sector === 'computers') ? 12 : 3,
      lowStockAlertDefault: 5,
      customAttr1: '',
      customAttr2: '',
      customId1: ''
    },
    smsBalance: 100,
    nextInvoiceSeq: 1001,
    nextPurchaseSeq: 101,
    nextReceiptSeq: 101,
    nextSupplierSeq: 1,
    data: {
      equipment: [],
      accessories: [],
      suppliers: [],
      purchases: [],
      customers: [],
      sales: [],
      smsHistory: [],
      logs: [{ id: 'LOG-1', time: getCurrentTimestamp(), user: state.currentUser ? state.currentUser.name : 'Admin', role: state.currentUser ? state.currentUser.role : 'Admin', module: 'Multiempresa', type: 'Empresa', detail: parent ? `Sede "${name}" registrada bajo empresa principal "${parent.name}".` : `Empresa principal "${name}" (${secCfg.name}) creada.` }],
      weeklySales: [
        { day: 'Lun', amount: 0 }, { day: 'Mar', amount: 0 }, { day: 'Mié', amount: 0 },
        { day: 'Jue', amount: 0 }, { day: 'Vie', amount: 0 }, { day: 'Sáb', amount: 0 }, { day: 'Dom', amount: 0 }
      ]
    }
  };
  state.companies.push(newCompany);
  closeModal();
  switchActiveCompany(id, true);
  state.currentView = 'company';
  renderCurrentView();
  showToast(parent
    ? `Sede "${name}" creada y vinculada a "${parent.name}".`
    : `Empresa principal "${name}" creada correctamente.`);
}
