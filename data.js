/* ============================================
   HEALTHPAY — DATA
   js/data.js · Mock data store
   ============================================ */

const AppData = {
  user: {
    name: 'Tapiwa Moyo',
    initials: 'TM',
    phone: '+263 77 ••• 4892',
    ecocash: '0773334892',
    since: 'March 2025',
    insurance: {
      provider: 'CIMAS Medical Aid',
      memberId: 'CIMAS-084-7721',
      limit: 2400,
      used: 840,
    }
  },

  wallet: {
    balance: 420.50,
    currency: 'USD',
    feeRate: 0.01,  // 1% EcoCash transaction fee
  },

  transactions: [
    {
      id: 'TXN-2026-0047',
      type: 'payment',
      service: 'Consultation Fee',
      provider: 'Parirenyatwa Hospital',
      ref: 'INV-2026-00912',
      amount: 45.00,
      date: new Date(2026, 5, 17, 9, 12),
      status: 'success',
    },
    {
      id: 'TXN-2026-0046',
      type: 'topup',
      service: 'Wallet Top-up',
      provider: 'EcoCash',
      ref: 'TOPUP-1718428480',
      amount: 200.00,
      date: new Date(2026, 5, 15, 14, 34),
      status: 'success',
    },
    {
      id: 'TXN-2026-0045',
      type: 'pending',
      service: 'Pharmacy',
      provider: 'TM Pharmacy',
      ref: 'INV-2026-00869',
      amount: 32.50,
      date: new Date(2026, 5, 14, 11, 0),
      status: 'pending',
    },
    {
      id: 'TXN-2026-0044',
      type: 'payment',
      service: 'Lab Tests',
      provider: 'Lancet Laboratories',
      ref: 'LAB-2026-4401',
      amount: 78.00,
      date: new Date(2026, 5, 12, 8, 30),
      status: 'success',
    },
    {
      id: 'TXN-2026-0043',
      type: 'topup',
      service: 'Wallet Top-up',
      provider: 'EcoCash',
      ref: 'TOPUP-1718168290',
      amount: 100.00,
      date: new Date(2026, 5, 10, 16, 0),
      status: 'success',
    },
    {
      id: 'TXN-2026-0042',
      type: 'payment',
      service: 'Radiology',
      provider: 'Avenues Clinic',
      ref: 'INV-2026-00801',
      amount: 120.00,
      date: new Date(2026, 5, 8, 10, 45),
      status: 'success',
    },
    {
      id: 'TXN-2026-0038',
      type: 'refund',
      service: 'Refund',
      provider: 'Avenues Clinic',
      ref: 'REF-2026-00791',
      amount: 20.00,
      date: new Date(2026, 4, 30, 9, 0),
      status: 'refund',
    },
    {
      id: 'TXN-2026-0035',
      type: 'payment',
      service: 'Dental',
      provider: 'SmileBright Dental',
      ref: 'INV-2026-00755',
      amount: 65.00,
      date: new Date(2026, 4, 22, 14, 0),
      status: 'success',
    },
    {
      id: 'TXN-2026-0030',
      type: 'topup',
      service: 'Wallet Top-up',
      provider: 'EcoCash',
      ref: 'TOPUP-1716120000',
      amount: 300.00,
      date: new Date(2026, 4, 19, 11, 0),
      status: 'success',
    },
  ],

  claims: [
    {
      id: 'CLM-2026-0022',
      service: 'Lab Tests — Lancet Laboratories',
      amount: 78.00,
      date: new Date(2026, 5, 12),
      status: 'approved',
      reimbursed: 62.40,
    },
    {
      id: 'CLM-2026-0021',
      service: 'Consultation — Avenues Clinic',
      amount: 60.00,
      date: new Date(2026, 5, 2),
      status: 'pending',
      reimbursed: null,
    },
    {
      id: 'CLM-2026-0019',
      service: 'Radiology — Avenues Clinic',
      amount: 120.00,
      date: new Date(2026, 5, 8),
      status: 'approved',
      reimbursed: 96.00,
    },
    {
      id: 'CLM-2026-0015',
      service: 'Dental — SmileBright Dental',
      amount: 65.00,
      date: new Date(2026, 4, 22),
      status: 'rejected',
      reimbursed: 0,
    },
  ],

  serviceIcons: {
    'Consultation Fee': 'ti-stethoscope',
    'Lab Tests':        'ti-test-pipe',
    'Pharmacy':         'ti-pill',
    'Radiology':        'ti-radioactive',
    'Surgery':          'ti-bandage',
    'Dental':           'ti-tooth',
    'Wallet Top-up':    'ti-arrow-bar-to-up',
    'Refund':           'ti-receipt-refund',
  },

  /**
   * Add a new transaction to the store.
   * @param {object} txn
   */
  addTransaction(txn) {
    this.transactions.unshift(txn);
  },

  /**
   * Format a date object to a readable string.
   * @param {Date} d
   * @returns {string}
   */
  formatDate(d) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today - 86400000);
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());

    const timeStr = d.toLocaleTimeString('en-ZW', { hour: '2-digit', minute: '2-digit' });

    if (day.getTime() === today.getTime()) return `Today, ${timeStr}`;
    if (day.getTime() === yesterday.getTime()) return `Yesterday, ${timeStr}`;

    return d.toLocaleDateString('en-ZW', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  /**
   * Format a full datetime for receipts.
   * @param {Date} d
   * @returns {string}
   */
  formatDateTime(d) {
    return d.toLocaleString('en-ZW', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  /**
   * Generate a unique transaction ID.
   * @returns {string}
   */
  generateTxnId() {
    return 'TXN-' + Date.now().toString(36).toUpperCase();
  },
};
