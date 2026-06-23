/* ============================================
   HEALTHPAY — UI UTILITIES
   js/ui.js · Toast, helpers, event bindings
   ============================================ */

'use strict';

/* ---- Toast ---- */
let toastTimer = null;

function showToast(message, duration = 2600) {
  const toast = $('toast');
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('show');

  toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
}

/* ---- Input: live top-up preview ---- */
document.addEventListener('DOMContentLoaded', () => {
  const topupInput = $('topup-amount');
  if (topupInput) {
    topupInput.addEventListener('input', updateTopupPreview);
  }

  /* Dismiss notification drawer on Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeNotifications();
  });

  /* Prevent overscroll on bottom nav */
  const nav = $('bottom-nav');
  if (nav) nav.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
});

/* ---- Ripple effect on tappable elements ---- */
document.addEventListener('click', e => {
  const target = e.target.closest('.qa-btn, .service-card, .amount-chip, .btn-primary, .btn-outline, .pin-key');
  if (!target) return;

  const ripple = document.createElement('span');
  const rect   = target.getBoundingClientRect();

  ripple.style.cssText = `
    position:absolute;
    border-radius:50%;
    width:60px;height:60px;
    left:${e.clientX - rect.left - 30}px;
    top:${e.clientY - rect.top - 30}px;
    background:rgba(0,0,0,0.06);
    transform:scale(0);
    animation:ripple 400ms ease forwards;
    pointer-events:none;
    z-index:0;
  `;

  const prevStyle = target.style.overflow;
  target.style.overflow = 'hidden';
  target.style.position = target.style.position || 'relative';
  target.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
    target.style.overflow = prevStyle;
  }, 420);
});

/* Inject ripple keyframe once */
(function injectRippleCSS() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple {
      to { transform: scale(4); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

/* ---- Swipe-to-go-back (mobile) ---- */
(function swipeBack() {
  let startX = 0;
  let startY = 0;

  document.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = Math.abs(e.changedTouches[0].clientY - startY);

    /* Horizontal swipe from left edge, not too vertical */
    if (dx > 60 && dy < 50 && startX < 40) {
      goBack();
    }
  }, { passive: true });
})();

/* ---- Number formatting helpers ---- */
function fmtUSD(amount) {
  return '$' + (Math.round(amount * 100) / 100).toFixed(2);
}

/* ---- Accessibility: focus trap in PIN screen ---- */
document.addEventListener('keydown', e => {
  if ($('screen-pin') && $('screen-pin').classList.contains('active')) {
    const key = e.key;
    if (key >= '0' && key <= '9') enterPin(key);
    if (key === 'Backspace') deletePin();
  }
});

/* ---- Visibility: hide balance option ---- */
let balanceHidden = false;

function toggleBalanceVisibility() {
  const el = $('home-balance');
  if (!el) return;
  balanceHidden = !balanceHidden;
  el.textContent = balanceHidden ? '••••••' : AppData.wallet.balance.toFixed(2);
}

/* ---- Service card hover: show expected price range ---- */
const servicePriceRanges = {
  'Consultation Fee': '$20 – $80',
  'Lab Tests':        '$15 – $200',
  'Pharmacy':         '$5 – $300',
  'Radiology':        '$80 – $400',
  'Surgery':          '$500 – $5,000',
  'Dental':           '$30 – $250',
};

/* ---- Datalist provider autofill styling (noop, native) ---- */

/* ---- Offline detection ---- */
window.addEventListener('offline', () => showToast('No internet connection — payments may fail'));
window.addEventListener('online',  () => showToast('Connection restored'));

/* ---- Expose globals needed by inline handlers ---- */
window.showToast              = showToast;
window.fmtUSD                 = fmtUSD;
window.toggleBalanceVisibility = toggleBalanceVisibility;
