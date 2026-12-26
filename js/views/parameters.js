// =========================================================================
// 14. VISTA 10: PARÁMETROS DEL SISTEMA (PERMISO MULTI-SEDE POR EMPRESA)
// =========================================================================
function renderParameters() {
  const isSuper = isSuperAdmin();
  const rootId = getPrincipalCompanyId(state.activeCompanyId);
  const root = getCompanyById(rootId);
  const activeComp = getActiveCompany();
  const isBranch = Boolean(activeComp && activeComp.parentCompanyId);
  const multiEnabled = Boolean(root && root.allowMultiBranch);
  const branchCount = root ? getCompanyBranches(root.id).length : 0;

  return `
    <div class="space-y-5">
      <!-- Permiso Multi-sede / Sucursales para esta empresa -->
      <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
        <div class="p-5 border-b border-borderlight flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
              <i data-lucide="git-branch" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="font-extrabold text-[#241B3E]">Modo Multi-sede / Negocios Asociados</h3>
              <p class="text-xs text-[#8B83A3]">
                Empresa Principal: <strong>${escapeHtml(root ? root.name : state.store.name)}</strong>
                ${isBranch ? ` · <span class="text-brand-700">Visualizando sede ${escapeHtml(activeComp.name)}</span>` : ''}
              </p>
            </div>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${multiEnabled ? 'bg-biche-100 text-biche-dark' : 'bg-slate-100 text-slate-600'}">
            <i data-lucide="${multiEnabled ? 'check-circle-2' : 'building-2'}" class="w-3.5 h-3.5"></i>
            ${multiEnabled ? 'Multi-sede Habilitado' : 'Empresa Única (Normal)'}
          </span>
        </div>

        <div class="p-5 space-y-5">
          ${!isSuper ? `
            <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-900">
              <i data-lucide="lock" class="w-4 h-4 shrink-0 text-amber-600"></i>
              <span>Este permiso es administrado únicamente por el <strong>Super Admin</strong>. Si necesitas habilitar o deshabilitar múltiples sedes para tu negocio, solicítalo al proveedor del sistema.</span>
            </div>
          ` : ''}

          <!-- Switch principal -->
          <div class="p-4 sm:p-5 rounded-2xl border ${multiEnabled ? 'border-biche-300 bg-biche-50/50' : 'border-borderlight bg-appbg'} flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-1 max-w-2xl">
              <p class="text-sm font-extrabold text-[#241B3E]">Permitir que "${escapeHtml(root ? root.name : state.store.name)}" maneje múltiples sedes</p>
              <p class="text-xs text-[#6B6580] leading-relaxed">
                ${multiEnabled
                  ? 'Habilitado: el administrador puede registrar nuevas sedes o negocios asociados, cambiar entre ellas desde la barra superior y asignar usuarios a cada sede.'
                  : 'Deshabilitado: el negocio opera en modo normal como una sola empresa registrada (sin selector de sedes ni creación de sucursales).'}
              </p>
            </div>
            <label class="relative inline-flex items-center shrink-0 ${isSuper ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'}">
              <input id="param-multi-branch" type="checkbox" ${multiEnabled ? 'checked' : ''} ${isSuper ? '' : 'disabled'} onchange="toggleCompanyMultiBranch('${root ? root.id : ''}', this.checked)" class="sr-only toggle-checkbox" />
              <div class="toggle-track w-11 h-6 bg-slate-300 rounded-full transition-colors p-0.5 flex items-center">
                <div class="toggle-thumb w-5 h-5 bg-white rounded-full shadow-sm transition-transform"></div>
              </div>
              <span class="ml-2.5 text-xs font-extrabold ${multiEnabled ? 'text-biche-dark' : 'text-[#6B6580]'}">${multiEnabled ? 'ON' : 'OFF'}</span>
            </label>
          </div>

          <!-- Resumen comparativo del estado -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="p-4 rounded-xl border border-borderlight bg-white">
              <p class="text-[10.5px] font-bold uppercase tracking-wider text-[#8B83A3]">Modalidad Actual</p>
              <p class="text-sm font-extrabold text-[#241B3E] mt-1">${multiEnabled ? 'Principal + Sedes' : 'Empresa Única'}</p>
              <p class="text-[11px] text-[#6B6580] mt-0.5">${multiEnabled ? 'Múltiples negocios bajo el mismo cliente' : 'Solo una empresa registrada'}</p>
            </div>
            <div class="p-4 rounded-xl border border-borderlight bg-white">
              <p class="text-[10.5px] font-bold uppercase tracking-wider text-[#8B83A3]">Sedes Registradas</p>
              <p class="text-sm font-extrabold text-brand-700 mt-1">${branchCount} sede(s) asociada(s)</p>
              <p class="text-[11px] text-[#6B6580] mt-0.5">${branchCount > 0 && !multiEnabled ? 'Conservadas de forma segura (ocultas al admin)' : 'Cada sede mantiene datos aislados'}</p>
            </div>
            <div class="p-4 rounded-xl border border-borderlight bg-white">
              <p class="text-[10.5px] font-bold uppercase tracking-wider text-[#8B83A3]">Accesos que controla</p>
              <p class="text-xs font-semibold text-[#4A4360] mt-1 leading-snug">
                • Selector de sedes superior<br/>
                • Pestaña <strong>Empresas y Sedes</strong><br/>
                • Asignación de sede en <strong>Usuarios</strong>
              </p>
            </div>
          </div>

          <!-- Accesos rápidos -->
          <div class="pt-3 border-t border-borderlight flex flex-wrap items-center justify-between gap-2">
            <p class="text-[11px] text-[#8B83A3]">Este espacio también queda listo para futuros parámetros generales del sistema (IVA, prefijos, moneda).</p>
            <div class="flex flex-wrap gap-2">
              <button onclick="navigate('company')" class="px-3.5 py-2 rounded-xl border border-borderlight bg-white hover:bg-brand-50 text-xs font-bold text-[#4A4360] inline-flex items-center gap-1.5">
                <i data-lucide="building-2" class="w-3.5 h-3.5"></i> Ver Empresa
              </button>
              <button onclick="state.securityTab='companies'; navigate('security');" class="px-3.5 py-2 rounded-xl btn-primary text-xs font-bold inline-flex items-center gap-1.5 ${(!isSuper && !multiEnabled) ? 'hidden' : ''}">
                <i data-lucide="git-branch" class="w-3.5 h-3.5"></i> Gestionar Sedes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function toggleCompanyMultiBranch(principalId, enabled) {
  if (!isSuperAdmin()) {
    showToast('Solo el Super Admin puede modificar el permiso Multi-sede.', 'danger');
    renderCurrentView();
    return;
  }
  const root = getCompanyById(principalId);
  if (!root || root.parentCompanyId) return;
  root.allowMultiBranch = Boolean(enabled);
  const branches = getCompanyBranches(root.id).length;

  addLog('Parámetros', 'Permiso', `${enabled ? 'Habilitó' : 'Deshabilitó'} el modo Multi-sede para "${root.name}".`);
  if (enabled) {
    showToast(`Modo Multi-sede HABILITADO para "${root.name}".`);
  } else {
    showToast(branches > 0
      ? `Multi-sede DESHABILITADO para "${root.name}". Sus ${branches} sede(s) se conservan ocultas para el admin hasta reactivarlo.`
      : `Modo Multi-sede DESHABILITADO. "${root.name}" operará como empresa única.`, 'warning');
  }
  renderCurrentView();
}
