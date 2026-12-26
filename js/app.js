// =========================================================================
// 14. INICIALIZACIÓN
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  const loginStoreName = document.getElementById('login-store-name');
  if (loginStoreName) loginStoreName.textContent = state.store.name;
  if (typeof renderBrandLogoSlots === 'function') renderBrandLogoSlots();
  lucide.createIcons();
});
