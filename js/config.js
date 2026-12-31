/* =========================================================
   CONFIG MODULE
   Central configuration & default data.
   Backend integration: override via API.fetchDefaults()
   ========================================================= */

window.CONFIG = {
    APP_NAME: 'Made Easy by Sultan',
    DATA_URL: 'data/defaults.json',   // fallback JSON
    STORAGE_KEY: 'sultan_vouchers',   // localStorage for history
    LOCALE: 'bn-BD',
    CURRENCY: '৳',

    // Route definitions
    ROUTES: {
        '/':          { view: 'home',      title: 'হোম পেজ' },
        '/create':    { view: 'generator', title: 'ভাউচার তৈরি ফরম' },
        '/history':   { view: 'history',   title: 'ভাউচার ইতিহাস' }
    }
};

/* Bengali numeral helper (used globally) */
window.toBengaliNumerals = function (num) {
    if (num === null || num === undefined || isNaN(num)) return '০';
    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    return Number(num).toFixed(0).replace(/\d/g, d => bnDigits[d]);
};

/* Format number with Bengali locale + separators */
window.formatBn = function (num) {
    const n = Number(num) || 0;
    const withSep = n.toLocaleString('en-US');           // 1,234
    return window.toBengaliNumerals(withSep.replace(/,/g, ''));
};

/* Format with thousands separator in Bengali */
window.formatBnWithComma = function (num) {
    const n = Number(num) || 0;
    const parts = n.toFixed(0).split('').reverse();
    let out = '';
    for (let i = 0; i < parts.length; i++) {
        if (i && i % 3 === 0) out = ',' + out;
        out = parts[i] + out;
    }
    return window.toBengaliNumerals(out.replace(/,/g, ''));
};