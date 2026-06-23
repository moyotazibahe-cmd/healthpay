/* ============================================
   HEALTHPAY — PAYMENTS
   js/payments.js · EcoCash payment flow
   ============================================ */

'use strict';

/* ---- Payment state ---- */
const PayState = {
  service:  'Consultation Fee',
  provider: '',
  ref:      '',
  amount:   0,
  fee:      0,
  total:    0,
  pin:      '',
};

/* ============================================================
   PAY SCREEN
   ============================================================ */

function updatePaySummary() {
  const amountInput = $('pay-amount');
  const amount = parseFloat(amountInput.value) || 0;

  if (amount <= 0) {
    $('pay-summary').style.display = 'none';
    return;
  }

  const fee   = Math.round(amount * AppData.wallet.feeRate * 100) / 100;
  const total = Math.round((amount + fee) * 100) / 100;

  $('sum-amount').textContent = '$' + amount.toFixed(2);
  $('sum-fee').textContent    = '$' + fee.toFixed(2);
  $('sum-total').textContent  = '$' + total.toFixed(2);
  $('pay-summary').style.display = 'block';
}

function proceedToPin() {
  /* Read form values */
  const chips    = $$('#pay-service-chips .chip.active');
  const service  = chips.length ? chips[0].dataset.val : 'Consultation Fee';
  const provider = $('pay-provider').value.trim();
  const ref      = $('pay-ref').value.trim();
  const amount   = parseFloat($('pay-amount').value);

  /* Validate */
  if (!provider) { showToast('Please enter a provider or hospital name'); return; }
  if (!amount || amount < 0.01) { showToast('Please enter a valid amount'); return; }
  if (amount > AppData.wallet.balance) {
    showToast('Insufficient wallet balance. Please top up first.'); return;
  }

  /* Persist to state */
  PayState.service  = service;
  PayState.provider = provider;
  PayState.ref      = ref || 'N/A';
  PayState.amount   = amount;
  PayState.fee      = Math.round(amount * AppData.wallet.feeRate * 100) / 100;
  PayState.total    = Math.round((amount + PayState.fee) * 100) / 100;

  /* Update PIN screen label */
  $('pin-amount-label').textContent =
    `Paying $${PayState.total.toFixed(2)} · ${PayState.provider}`;

  /* Reset PIN entry */
  resetPin();
  State.screenHistory.push('screen-pay');
  goToScreen('screen-pin', false);
}

/* ============================================================
   PIN SCREEN
   ============================================================ */

function resetPin() {
  PayState.pin = '';
  for (let i = 0; i < 4; i++) {
    const dot = $('d' + i);
    if (dot) { dot.classList.remove('filled', 'shake'); }
  }
}

function enterPin(digit) {
  if (PayState.pin.length >= 4) return;

  PayState.pin += digit;
  const idx = PayState.pin.length - 1;
  const dot = $('d' + idx);
  if (dot) dot.classList.add('filled');

  if (PayState.pin.length === 4) {
    setTimeout(authorisePayment, 280);
  }
}

function deletePin() {
  if (!PayState.pin.length) return;
  const idx = PayState.pin.length - 1;
  const dot = $('d' + idx);
  if (dot) dot.classList.remove('filled');
  PayState.pin = PayState.pin.slice(0, -1);
}

function authorisePayment() {
  /* Demo: any 4-digit PIN works */
  goToScreen('screen-processing', false);

  /* Simulate EcoCash processing delay */
  const steps = [
    [500,  'Contacting EcoCash servers…'],
    [1200, 'Verifying your wallet balance…'],
    [2000, 'Authorising payment…'],
    [2700, 'Confirming with provider…'],
  ];

  steps.forEach(([delay, msg]) => {
    setTimeout(() => {
      const el = $('processing-msg');
      if (el) el.textContent = msg;
    }, delay);
  });

  setTimeout(completePayment, 3200);
}

function completePayment() {
  /* Deduct balance */
  AppData.wallet.balance = Math.round(
    (AppData.wallet.balance - PayState.total) * 100
  ) / 100;

  /* Create transaction record */
  const txn = {
    id:       AppData.generateTxnId(),
    type:     'payment',
    service:  PayState.service,
    provider: PayState.provider,
    ref:      PayState.ref,
    amount:   PayState.total,
    date:     new Date(),
    status:   'success',
  };

  AppData.addTransaction(txn);

  /* Optionally submit insurance claim */
  const claimBox = $('claim-insurance');
  if (claimBox && claimBox.checked) {
    AppData.claims.unshift({
      id:          'CLM-' + Date.now().toString(36).toUpperCase(),
      service:     PayState.service + ' — ' + PayState.provider,
      amount:      PayState.amount,
      date:        new Date(),
      status:      'pending',
      reimbursed:  null,
    });
  }

  /* Populate receipt */
  $('r-txid').textContent     = txn.id;
  $('r-service').textContent  = PayState.service;
  $('r-provider').textContent = PayState.provider;
  $('r-ref').textContent      = PayState.ref;
  $('r-date').textContent     = AppData.formatDateTime(txn.date);
  $('r-fee').textContent      = '$' + PayState.fee.toFixed(2);
  $('r-total').textContent    = '$' + PayState.total.toFixed(2);

  $('success-msg').textContent =
    `$${PayState.total.toFixed(2)} sent to ${PayState.provider} via EcoCash.`;

  /* Sync displays */
  syncBalance();
  renderHomeTransactions();
  renderHistory(State.filterActive);
  if ($('screen-claims').classList.contains('active')) renderClaims();

  goToScreen('screen-success', false);
}

function finishPayment() {
  /* Reset pay form */
  $('pay-provider').value = '';
  $('pay-ref').value      = '';
  $('pay-amount').value   = '';
  $('pay-summary').style.display = 'none';
  if ($('claim-insurance')) $('claim-insurance').checked = false;
  $$('#pay-service-chips .chip').forEach((c, i) => c.classList.toggle('active', i === 0));

  resetPin();
  navTo('home');
}

function shareReceipt() {
  const text = [
    'HealthPay EcoCash Receipt',
    `TXN: ${$('r-txid').textContent}`,
    `Service: ${$('r-service').textContent}`,
    `Provider: ${$('r-provider').textContent}`,
    `Amount: ${$('r-total').textContent}`,
    `Date: ${$('r-date').textContent}`,
    'Powered by EcoCash Zimbabwe',
  ].join('\n');

  if (navigator.share) {
    navigator.share({ title: 'HealthPay Receipt', text });
  } else {
    navigator.clipboard.writeText(text)
      .then(() => showToast('Receipt copied to clipboard'))
      .catch(() => showToast('Copy failed — please screenshot'));
  }
}

/* ============================================================
   TOP UP SCREEN
   ============================================================ */

function pickTopup(el) {
  $$('#topup-chips .amount-chip').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  $('topup-amount').value = el.dataset.val;
  updateTopupPreview();
}

function clearChipSelection() {
  $$('#topup-chips .amount-chip').forEach(b => b.classList.remove('selected'));
  updateTopupPreview();
}

function updateTopupPreview() {
  const amt    = parseFloat($('topup-amount').value) || 0;
  const newBal = Math.round((AppData.wallet.balance + amt) * 100) / 100;
  const el     = $('topup-preview');
  if (el) el.textContent = '$' + newBal.toFixed(2);
}

function doTopup() {
  const amt = parseFloat($('topup-amount').value);

  if (!amt || amt < 1) {
    showToast('Please enter an amount of at least $1');
    return;
  }

  /* Show processing */
  goToScreen('screen-processing', false);
  $('processing-msg').textContent = 'Requesting funds from EcoCash…';

  setTimeout(() => {
    $('processing-msg').textContent = 'Crediting your health wallet…';
  }, 900);

  setTimeout(() => {
    /* Credit balance */
    AppData.wallet.balance = Math.round((AppData.wallet.balance + amt) * 100) / 100;

    const txn = {
      id:       AppData.generateTxnId(),
      type:     'topup',
      service:  'Wallet Top-up',
      provider: 'EcoCash',
      ref:      'TOPUP-' + Date.now(),
      amount:   amt,
      date:     new Date(),
      status:   'success',
    };

    AppData.addTransaction(txn);

    /* Populate receipt for top-up */
    $('r-txid').textContent     = txn.id;
    $('r-service').textContent  = 'Wallet Top-up';
    $('r-provider').textContent = 'EcoCash';
    $('r-ref').textContent      = txn.ref;
    $('r-date').textContent     = AppData.formatDateTime(txn.date);
    $('r-fee').textContent      = '$0.00';
    $('r-total').textContent    = '+$' + amt.toFixed(2);

    $('success-msg').textContent =
      `$${amt.toFixed(2)} has been added to your HealthPay wallet via EcoCash.`;

    syncBalance();
    renderHomeTransactions();
    renderHistory(State.filterActive);

    /* Reset form */
    $('topup-amount').value = '';
    $$('#topup-chips .amount-chip').forEach(b => b.classList.remove('selected'));
    $('topup-preview').textContent = '$' + AppData.wallet.balance.toFixed(2);

    goToScreen('screen-success', false);
  }, 1800);
}
