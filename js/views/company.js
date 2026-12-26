// =========================================================================
// VISTA: CONFIGURACIÓN -> EMPRESA (LOGO, NOMBRE, CORREO, NIT, GARANTÍA)
// =========================================================================
let pendingCompanyLogo = undefined; // undefined = sin cambio, '' = quitar, dataUrl = nuevo

function renderCompany() {
  pendingCompanyLogo = undefined;
  const canEdit = userCan('configurarEmpresa');
  const s = state.store;
  const sector = getSectorCfg();

  return `
    <form onsubmit="saveCompanyProfile(event)" class="space-y-6">
      <!-- Identidad visual / Logo -->
      <div class="bg-white rounded-2xl border border-borderlight shadow-soft overflow-hidden">
        <div class="p-5 border-b border-borderlight flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
              <i data-lucide="building-2" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="font-extrabold text-[#241B3E]">Datos e Imagen de la Empresa</h3>
              <p class="text-xs text-[#8B83A3]">Esta información se refleja en el Login, menú lateral y comprobantes impresos (80mm)</p>
            </div>
          </div>
          ${canEdit
            ? `<span class="px-3 py-1 rounded-full text-xs font-bold bg-biche-100 text-biche-dark inline-flex items-center gap-1.5"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i> Editable</span>`
            : `<span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 inline-flex items-center gap-1.5"><i data-lucide="lock" class="w-3.5 h-3.5"></i> Solo lectura</span>`}
        </div>

        <div class="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Carga de Logo -->
          <div class="lg:col-span-4">
            <p class="text-xs font-bold uppercase tracking-wider text-[#8B83A3] mb-2">Logo / Imagen del Negocio</p>
            <div class="p-5 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/50 text-center space-y-3">
              <div id="company-logo-preview-wrap" class="w-28 h-28 mx-auto rounded-2xl bg-white border border-borderlight shadow-soft flex items-center justify-center overflow-hidden">
                ${s.logoDataUrl
                  ? `<img src="${s.logoDataUrl}" alt="Logo empresa" class="w-full h-full object-contain p-1.5" />`
                  : `<div class="w-full h-full bg-gradient-to-br from-brand-500 to-brand-600 text-white flex items-center justify-center"><i data-lucide="${sector.icon}" class="w-11 h-11"></i></div>`}
              </div>
              <div class="space-y-1">
                <p class="text-xs font-bold text-[#241B3E]">PNG, JPG o SVG cuadrado</p>
                <p class="text-[11px] text-[#8B83A3]">Aparece en el inicio de sesión, barra lateral y tirilla POS</p>
              </div>
              ${canEdit ? `
                <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <label for="company-logo-input" class="cursor-pointer px-3.5 py-2 rounded-xl btn-primary text-xs font-bold inline-flex items-center gap-1.5">
                    <i data-lucide="upload" class="w-3.5 h-3.5"></i> Subir Logo
                    <input id="company-logo-input" type="file" accept="image/*" onchange="handleCompanyLogoUpload(event)" class="hidden" />
                  </label>
                  <button type="button" onclick="removeCompanyLogo()" class="px-3 py-2 rounded-xl border border-borderlight bg-white hover:bg-rose-50 hover:text-rose-700 text-xs font-bold text-[#5B5374]">
                    Quitar
                  </button>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Formulario de datos -->
          <div class="lg:col-span-8 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">Nombre Comercial *</label>
                <input id="co-name" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.name)}" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">Subtítulo / Eslogan</label>
                <input id="co-tagline" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.tagline || sector.name)}" placeholder="Ej: Moda y Estilo / Tecnología Original" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">NIT / RUT / Documento Fiscal *</label>
                <input id="co-nit" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.nit)}" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">Correo Electrónico *</label>
                <input id="co-email" type="email" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.email)}" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">Teléfono / WhatsApp *</label>
                <input id="co-phone" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.phone)}" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">Sitio Web / Instagram</label>
                <input id="co-website" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.website || '')}" placeholder="www.minegocio.co / @minegocio" class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">Dirección Física *</label>
                <input id="co-address" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.address)}" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#4A4360] mb-1">Ciudad / País *</label>
                <input id="co-city" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.city || 'Colombia')}" required class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-[#4A4360] mb-1">Política de Garantía / Pie de Factura (impresa en tirilla 80mm)</label>
              <textarea id="co-warranty" rows="3" ${canEdit ? '' : 'disabled'} class="w-full px-3.5 py-2.5 rounded-xl border border-borderlight text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-60">${escapeHtml(s.warrantyNote)}</textarea>
            </div>

            ${canEdit ? `
              <div class="flex justify-end gap-2 pt-2 border-t border-borderlight">
                <button type="submit" class="px-5 py-2.5 rounded-xl btn-biche text-sm flex items-center gap-1.5">
                  <i data-lucide="save" class="w-4 h-4"></i> Guardar Información de Empresa
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- Nota de arquitectura -->
      <div class="p-4 rounded-2xl bg-brand-50/70 border border-brand-200 flex items-start gap-3 text-xs text-brand-700">
        <i data-lucide="layers" class="w-5 h-5 shrink-0 mt-0.5"></i>
        <div>
          <p class="font-bold">Arquitectura Multiempresa / Multitenant</p>
          <p class="mt-0.5">Esta configuración aplica únicamente a <strong>${escapeHtml(s.name)}</strong> (logo, NIT, correo, dirección y política de garantía). La estructura de empresas principales, sedes y usuarios se gestiona en <strong>Configuración → Seguridad, Roles y Logs</strong>.</p>
        </div>
      </div>
    </form>
  `;
}

function handleCompanyLogoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Por favor selecciona una imagen válida (PNG, JPG o SVG).', 'warning');
    return;
  }
  const reader = new FileReader();
  reader.onload = function(ev) {
    pendingCompanyLogo = ev.target.result;
    const wrap = document.getElementById('company-logo-preview-wrap');
    if (wrap) {
      wrap.innerHTML = `<img src="${pendingCompanyLogo}" alt="Logo empresa" class="w-full h-full object-contain p-1.5" />`;
    }
    showToast('Logo cargado. Haz clic en "Guardar Información de Empresa" para aplicarlo.', 'purple');
  };
  reader.readAsDataURL(file);
}

function removeCompanyLogo() {
  pendingCompanyLogo = '';
  const sector = getSectorCfg();
  const wrap = document.getElementById('company-logo-preview-wrap');
  if (wrap) {
    wrap.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-brand-500 to-brand-600 text-white flex items-center justify-center"><i data-lucide="${sector.icon}" class="w-11 h-11"></i></div>`;
    lucide.createIcons();
  }
  const input = document.getElementById('company-logo-input');
  if (input) input.value = '';
}

function saveCompanyProfile(e) {
  e.preventDefault();
  if (!userCan('configurarEmpresa')) {
    showToast('No tienes permiso para editar la información de la empresa.', 'danger');
    return;
  }
  state.store.name = document.getElementById('co-name').value.trim() || 'Mi Negocio';
  state.store.tagline = document.getElementById('co-tagline').value.trim();
  state.store.nit = document.getElementById('co-nit').value.trim();
  state.store.email = document.getElementById('co-email').value.trim();
  state.store.phone = document.getElementById('co-phone').value.trim();
  state.store.website = document.getElementById('co-website').value.trim();
  state.store.address = document.getElementById('co-address').value.trim();
  state.store.city = document.getElementById('co-city').value.trim();
  state.store.warrantyNote = document.getElementById('co-warranty').value.trim();

  if (pendingCompanyLogo !== undefined) {
    state.store.logoDataUrl = pendingCompanyLogo;
    pendingCompanyLogo = undefined;
  }

  addLog('Empresa', 'Configuración', `Actualizó perfil y marca de "${state.store.name}".`);
  refreshBadges();
  showToast(`Datos e imagen de "${state.store.name}" guardados correctamente.`);
  renderCurrentView();
}
