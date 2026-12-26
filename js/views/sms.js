// =========================================================================
// 12. VISTA 8: CAMPAÑAS PROMOCIONALES (SMS)
// =========================================================================
function getSmsRecipients(segment) {
  return state.customers.filter(c => {
    if (!c.smsOptIn) return false;
    if (segment === 'credit') return c.credit.approved;
    if (segment === 'frequent') return c.tags.includes('Frecuente');
    if (segment === 'high') return c.tags.includes('Gama Alta');
    return true;
  });
}

function analyzeSmsText(text) {
  const len = text.length;
  const hasAccentsOrSpecial = /[^\x20-\x7E\n]/.test(text);
  const limitPerSms = hasAccentsOrSpecial ? 70 : 160;
  const segments = len === 0 ? 0 : Math.ceil(len / limitPerSms);
  return { len, hasAccentsOrSpecial, limitPerSms, segments };
}

function renderSMS() {
  const recipients = getSmsRecipients(state.smsSegment);
  return `
    <!-- Indicador superior de saldo SMS -->
    <div class="mb-5 bg-gradient-to-r from-brand-600 via-brand-500 to-brand-600 text-white rounded-2xl p-5 shadow-card flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
          <i data-lucide="message-square-text" class="w-6 h-6"></i>
        </div>
        <div>
          <p class="text-xs font-semibold text-brand-100 uppercase tracking-wider">Modelo Prepago · Envío Masivo</p>
          <h3 class="text-xl sm:text-2xl font-extrabold">Saldo SMS Disponible: <span id="sms-balance-hero" class="text-biche-200">${state.smsBalance}</span> mensajes</h3>
        </div>
      </div>
      <button onclick="state.smsBalance += 200; addLog('SMS','Recarga','Recargó paquete prepago de +200 SMS (simulación).'); showToast('Recarga simulada: +200 mensajes SMS añadidos.'); renderCurrentView();" class="px-4 py-2.5 rounded-xl bg-biche-400 hover:bg-biche-300 text-biche-dark text-xs font-extrabold flex items-center gap-1.5 transition-colors">
        <i data-lucide="plus-circle" class="w-4 h-4"></i> Recargar Paquete (+200)
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- Redactor y segmentación -->
      <div class="lg:col-span-7 bg-white rounded-2xl border border-borderlight p-5 shadow-soft space-y-5">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-[#8B83A3] mb-2">1. Segmento de Clientes</label>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            ${[
              { id: 'all', label: 'Todos con permiso SMS', icon: 'users' },
              { id: 'credit', label: 'Solo Crédito Aprobado', icon: 'wallet' },
              { id: 'frequent', label: 'Compradores Frecuentes', icon: 'star' },
            ].map(seg => {
              const cnt = getSmsRecipients(seg.id).length;
              const active = state.smsSegment === seg.id;
              return `
                <button onclick="state.smsSegment='${seg.id}'; renderCurrentView();" class="p-3 rounded-xl border text-left transition-all ${active ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-200' : 'border-borderlight bg-white hover:bg-appbg'}">
                  <div class="flex items-center justify-between mb-1">
                    <i data-lucide="${seg.icon}" class="w-4 h-4 ${active ? 'text-brand-700' : 'text-[#8B83A3]'}"></i>
                    <span class="px-2 py-0.5 rounded-full text-[10.5px] font-bold ${active ? 'bg-brand-600 text-white' : 'bg-appbg text-[#6B6580]'}">${cnt}</span>
                  </div>
                  <p class="text-xs font-bold text-[#241B3E] leading-tight">${seg.label}</p>
                </button>
              `;
            }).join('')}
          </div>
          <p class="text-[11.5px] text-[#6B6580] mt-2">Destinatarios seleccionados (con permiso SMS activo): <strong class="text-brand-700">${recipients.length} clientes</strong></p>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-xs font-bold uppercase tracking-wider text-[#8B83A3]">2. Redactar Mensaje</label>
            <span id="sms-char-badge" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-biche-100 text-biche-dark">0 / 160 · 1 crédito SMS</span>
          </div>
          <textarea id="sms-textarea" rows="4" oninput="state.smsMessage=this.value; updateSmsCounterDOM();" placeholder="Escribe tu promoción sin tildes ni emojis para usar 1 crédito SMS..." class="w-full p-3.5 rounded-xl border border-borderlight bg-appbg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-300 text-sm resize-none">${escapeHtml(state.smsMessage)}</textarea>
          <div id="sms-tip-box" class="mt-2 p-3 rounded-xl text-xs flex items-start gap-2 border"></div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-borderlight">
          <div class="text-xs text-[#6B6580]">
            Consumo estimado: <strong id="sms-cost-estimate" class="text-[#241B3E] text-sm">0 mensajes</strong>
          </div>
          <button onclick="sendSmsCampaign()" class="px-5 py-3 rounded-xl btn-biche text-sm flex items-center gap-2">
            <i data-lucide="send" class="w-4 h-4"></i> Enviar Campaña (Simulación)
          </button>
        </div>
      </div>

      <!-- Vista previa teléfono + historial -->
      <div class="lg:col-span-5 space-y-5">
        <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft">
          <p class="text-xs font-bold uppercase tracking-wider text-[#8B83A3] mb-3 text-center">Vista previa en celular</p>
          <div class="max-w-[270px] mx-auto rounded-[28px] border-[6px] border-[#241B3E] bg-[#F4F2FA] p-3.5 shadow-card">
            <div class="w-14 h-1.5 bg-[#241B3E]/20 rounded-full mx-auto mb-3"></div>
            <div class="text-center mb-3">
              <p class="text-[11px] font-extrabold text-[#241B3E]">${escapeHtml(state.store.name)}</p>
              <p class="text-[10px] text-[#8B83A3]">SMS · Hoy</p>
            </div>
            <div class="bg-white rounded-2xl rounded-tl-sm p-3 shadow-sm border border-borderlight text-[12px] text-[#1F1B2E] leading-relaxed break-words" id="sms-phone-preview">
              ${escapeHtml(state.smsMessage)}
            </div>
            <p class="text-[9.5px] text-center text-[#9B93B2] mt-3">Responde BAJA para cancelar suscripción</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-borderlight p-5 shadow-soft">
          <h4 class="font-extrabold text-sm text-[#241B3E] mb-3">Campañas Recientes</h4>
          <div class="space-y-2.5">
            ${state.smsHistory.map(h => `
              <div class="p-3 rounded-xl bg-appbg border border-borderlight">
                <div class="flex items-center justify-between text-[11px] mb-1">
                  <span class="font-bold text-brand-700">${escapeHtml(h.segment)}</span>
                  <span class="text-[#8B83A3]">${escapeHtml(h.date)} · <strong>-${h.creditsUsed} SMS</strong></span>
                </div>
                <p class="text-xs text-[#4A4360] line-clamp-2">${escapeHtml(h.preview)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function updateSmsCounterDOM() {
  const text = state.smsMessage || '';
  const info = analyzeSmsText(text);
  const recipients = getSmsRecipients(state.smsSegment).length;
  const totalCost = info.segments * recipients;

  const badge = document.getElementById('sms-char-badge');
  const tip = document.getElementById('sms-tip-box');
  const preview = document.getElementById('sms-phone-preview');
  const costEl = document.getElementById('sms-cost-estimate');

  if (preview) preview.textContent = text || 'Tu mensaje aparecerá aquí...';
  if (costEl) costEl.textContent = `${totalCost} crédito(s) SMS (${recipients} dest. × ${info.segments})`;

  if (badge) {
    if (info.hasAccentsOrSpecial) {
      badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800';
      badge.textContent = `${info.len} / ${info.limitPerSms} (Unicode) · ${info.segments} SMS/dest.`;
    } else {
      badge.className = `px-2.5 py-0.5 rounded-full text-[11px] font-bold ${info.segments <= 1 ? 'bg-biche-100 text-biche-dark' : 'bg-brand-100 text-brand-700'}`;
      badge.textContent = `${info.len} / 160 · ${info.segments} crédito${info.segments === 1 ? '' : 's'} SMS`;
    }
  }

  if (tip) {
    if (info.hasAccentsOrSpecial) {
      tip.className = 'mt-2 p-3 rounded-xl text-xs flex items-start gap-2 border bg-amber-50 border-amber-200 text-amber-900';
      tip.innerHTML = `<i data-lucide="alert-triangle" class="w-4 h-4 shrink-0 mt-0.5"></i><span>Detectamos <strong>tildes, ñ o emojis</strong>. En formato Unicode cada crédito rinde solo 70 caracteres. Quítalos para usar 160 caracteres por crédito SMS.</span>`;
    } else {
      tip.className = 'mt-2 p-3 rounded-xl text-xs flex items-start gap-2 border bg-biche-50 border-biche-200 text-biche-dark';
      tip.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4 shrink-0 mt-0.5"></i><span>Texto estándar GSM limpio: <strong>sin tildes ni emojis equivale a 1 crédito SMS</strong> por cada 160 caracteres.</span>`;
    }
    lucide.createIcons();
  }
}

function sendSmsCampaign() {
  const recipients = getSmsRecipients(state.smsSegment);
  const info = analyzeSmsText(state.smsMessage.trim());
  if (!state.smsMessage.trim()) {
    showToast('Escribe el mensaje de la campaña antes de enviar.', 'warning');
    return;
  }
  if (recipients.length === 0) {
    showToast('No hay clientes autorizados en este segmento.', 'warning');
    return;
  }
  const totalCredits = recipients.length * info.segments;
  if (totalCredits > state.smsBalance) {
    showToast(`Saldo insuficiente. Necesitas ${totalCredits} SMS y tienes ${state.smsBalance}.`, 'danger');
    return;
  }

  const segNames = { all: 'Todos con permiso SMS', credit: 'Crédito Aprobado', frequent: 'Compradores Frecuentes' };
  state.smsBalance -= totalCredits;
  state.smsHistory.unshift({
    id: 'SMS-' + String(state.smsHistory.length + 1).padStart(2, '0'),
    date: formatDateShort(getISODateToday()),
    segment: segNames[state.smsSegment],
    recipients: recipients.length,
    creditsUsed: totalCredits,
    preview: state.smsMessage.trim()
  });
  addLog('SMS', 'Campaña', `Envió campaña "${segNames[state.smsSegment]}" a ${recipients.length} clientes (-${totalCredits} SMS). Saldo: ${state.smsBalance}.`);
  showToast(`¡Campaña enviada (simulación)! Se descontaron ${totalCredits} mensajes. Saldo actual: ${state.smsBalance}.`);
  renderCurrentView();
}

// =========================================================================
