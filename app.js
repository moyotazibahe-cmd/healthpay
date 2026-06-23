/* ============================================
   HEALTHPAY — APP CORE
   js/app.js · Navigation, init, auth
   ============================================ */

'use strict';

/* ---- State ---- */
const State = {
  currentScreen: 'home',
  screenHistory: [],
  filterActive: 'all',
  searchVisible: false,
};

/* ---- DOM helpers ---- */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

/* ---- Screen navigation ---- */
function goToScreen(id, pushHistory = true) {
  const prev = document.querySelector('.screen.active');
  if (prev && pushHistory) {
    State.screenHistory.push(prev.id);
  }

  $$('.screen').forEach(s => s.classList.remove('active'));
  const next = $(id);
  if (next) next.classList.add('active');

  /* Bottom nav visibility */
  const noNav = ['screen-login', 'screen-pin', 'screen-processing', 'screen-success'];
  const nav = $('bottom-nav');
  if (nav) nav.style.display = noNav.includes(id) ? 'none' : 'flex';

  State.currentScreen = id;
}

function goBack() {
  if (State.screenHistory.length > 0) {
    const prev = State.screenHistory.pop();
    goToScreen(prev, false);
  } else {
    navTo('home');
  }
}

/* ---- Nav tabs ---- */
function navTo(tab) {
  const map = {
    home:    'screen-home',
    pay:     'screen-pay',
    history: 'screen-history',
    claims:  'screen-claims',
    profile: 'screen-profile',
    topup:   'screen-topup',
    pin:     'screen-pin',
  };

  const targetId = map[tab] || 'screen-home';
  State.screenHistory = [];
  goToScreen(targetId, false);

  /* Sync active tab */
  $$('.nav-btn').forEach(b => b.classList.remove('active'));
  const btn = $('nav-' + tab);
  if (btn) btn.classList.add('active');
}

/* ---- Quick pay from home ---- */
function quickPay(service) {
  /* Pre-select the chip on the pay screen */
  $$('#pay-service-chips .chip').forEach(c => {
    c.classList.toggle('active', c.dataset.val === service);
  });
  navTo('pay');
}

/* ---- Chip selector ---- */
function selectChip(el, groupId) {
  const group = $(groupId);
  if (!group) return;
  group.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
}

/* ---- Auth ---- */
function doLogin() {
  const phone = $('login-phone').value.trim();
  const pin   = $('login-pin').value.trim();

  if (!phone || phone.length < 9) {
    showToast('Enter a valid EcoCash number');
    return;
  }
  if (!pin || pin.length !== 4) {
    showToast('Enter your 4-digit PIN');
    return;
  }

  /* Simulate login — always succeeds in demo */
  navTo('home');
  setTimeout(() => showToast('Welcome back, Tapiwa 👋'), 200);
}

function doLogout() {
  if (!confirm('Sign out of HealthPay?')) return;
  State.screenHistory = [];
  goToScreen('screen-login', false);
  $('login-phone').value = '';
  $('login-pin').value = '';
  showToast('Signed out successfully');
}

function togglePinVisibility(inputId, btn) {
  const input = $(inputId);
  if (!input) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.querySelector('i').className = show ? 'ti ti-eye-off' : 'ti ti-eye';
}

/* ---- Notifications ---- */
function showNotifications() {
  $('notif-overlay').classList.add('show');
  $('notif-drawer').classList.add('show');
  /* Clear badge */
  const badge = $('notif-badge');
  if (badge) badge.style.display = 'none';
}

function closeNotifications() {
  $('notif-overlay').classList.remove('show');
  $('notif-drawer').classList.remove('show');
}

/* ---- History filters ---- */
function filterTxn(el, type) {
  $$('.filter-pill').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  State.filterActive = type;
  renderHistory(type);
}

/* ---- History search ---- */
function toggleSearch() {
  const bar = $('search-bar');
  State.searchVisible = !State.searchVisible;
  bar.style.display = State.searchVisible ? 'block' : 'none';
  if (State.searchVisible) $('search-input').focus();
}

function searchTxns(query) {
  const q = query.toLowerCase().trim();
  const items = $$('#history-list .txn-item');
  items.forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = (!q || text.includes(q)) ? 'flex' : 'none';
  });
}

/* ---- Greeting ---- */
function setGreeting() {
  const h = new Date().getHours();
  let g = 'Good evening,';
  if (h < 12) g = 'Good morning,';
  else if (h < 17) g = 'Good afternoon,';
  const el = $('home-greeting');
  if (el) el.textContent = g;
}

/* ---- Render helpers ---- */
function renderHomeTransactions() {
  const container = $('home-txn-list');
  if (!container) return;
  container.innerHTML = '';

  AppData.transactions.slice(0, 4).forEach(txn => {
    container.appendChild(buildTxnItem(txn));
  });
}

function renderHistory(filter = 'all') {
  const container = $('history-list');
  const containerMay = $('history-list-may');
  if (!container) return;

  container.innerHTML = '';
  if (containerMay) containerMay.innerHTML = '';

  const juneItems = AppData.transactions.filter(t => t.date.getMonth() === 5);
  const mayItems  = AppData.transactions.filter(t => t.date.getMonth() === 4);

  const matchesFilter = txn => {
    if (filter === 'all') return true;
    if (filter === 'payment') return txn.type === 'payment';
    if (filter === 'topup')   return txn.type === 'topup';
    if (filter === 'pending') return txn.status === 'pending';
    if (filter === 'refund')  return txn.type === 'refund';
    return true;
  };

  juneItems.filter(matchesFilter).forEach(txn => container.appendChild(buildTxnItem(txn)));
  if (containerMay) {
    mayItems.filter(matchesFilter).forEach(txn => containerMay.appendChild(buildTxnItem(txn)));
  }
}

function buildTxnItem(txn) {
  const item = document.createElement('div');
  item.className = 'txn-item';
  item.setAttribute('data-type', txn.type);

  const iconClass = txn.type === 'topup' ? 'topup' :
                    txn.type === 'refund' ? 'refund' :
                    txn.status === 'pending' ? 'pending' : 'payment';

  const icon = AppData.serviceIcons[txn.service] || 'ti-medical-cross';
  const amountClass = txn.type === 'topup' ? 'in' : txn.status === 'pending' ? 'pend' : 'out';
  const amountPrefix = txn.type === 'topup' || txn.type === 'refund' ? '+' : '-';

  let statusHtml = '';
  if (txn.status === 'pending') {
    statusHtml = '<span class="txn-status pending">Pending</span>';
  } else if (txn.type === 'refund') {
    statusHtml = '<span class="txn-status refund">Refund</span>';
  }

  item.innerHTML = `
    <div class="txn-icon ${iconClass}"><i class="ti ${icon}"></i></div>
    <div class="txn-info">
      <div class="txn-name">${txn.provider}</div>
      <div class="txn-meta">
        <span>${AppData.formatDate(txn.date)}</span>
        ${statusHtml}
      </div>
    </div>
    <div class="txn-amount ${amountClass}">${amountPrefix}$${txn.amount.toFixed(2)}</div>
  `;
  return item;
}

function renderClaims() {
  const container = $('claims-list');
  if (!container) return;
  container.innerHTML = '';

  AppData.claims.forEach(claim => {
    const card = document.createElement('div');
    card.className = `claim-card ${claim.status}`;

    const statusLabel = claim.status === 'approved' ? 'Approved' :
                        claim.status === 'rejected' ? 'Rejected' : 'Pending';
    const badgeClass  = claim.status === 'approved' ? 'green' :
                        claim.status === 'rejected' ? 'red' : 'amber';

    const reimb = claim.reimbursed !== null
      ? `<div style="font-size:12px;color:var(--color-text-3);margin-top:2px;">Reimbursed: $${(claim.reimbursed||0).toFixed(2)}</div>`
      : '';

    card.innerHTML = `
      <div class="claim-header">
        <div class="claim-name">${claim.service}</div>
        <span class="badge ${badgeClass}">${statusLabel}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:4px;">
        <div>
          <div class="claim-date">${AppData.formatDate(claim.date)}</div>
          ${reimb}
        </div>
        <div class="claim-amount">$${claim.amount.toFixed(2)}</div>
      </div>
    `;
    container.appendChild(card);
  });
}

/* ---- Balance sync ---- */
function syncBalance() {
  const el = $('home-balance');
  if (el) el.textContent = AppData.wallet.balance.toFixed(2);
}

/* ---- App init ---- */
function initApp() {
  /* Loader animation */
  setTimeout(() => { $('loader-fill').style.width = '100%'; }, 100);

  /* After splash */
  setTimeout(() => {
    $('splash').classList.add('hide');
    goToScreen('screen-login', false);
  }, 1900);

  setGreeting();
  renderHomeTransactions();
  renderHistory();
  renderClaims();
}

document.addEventListener('DOMContentLoaded', initApp);
