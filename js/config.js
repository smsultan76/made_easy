/* =========================================================
   CONFIG MODULE
   ========================================================= */

window.CONFIG = {
    APP_NAME: 'Made Easy by Sultan',
    DATA_URL: 'data/defaults.json',
    STORAGE_KEY: 'sultan_vouchers',
    LOCALE: 'bn-BD',
    CURRENCY: '৳',
    DEFAULT_LOGO: 'logo.jpg',

    ROUTES: {
        '/':        { view: 'home',      title: 'হোম পেজ' },
        '/create':  { view: 'generator', title: 'ভাউচার তৈরি ফরম' },
        '/history': { view: 'history',   title: 'ভাউচার ইতিহাস' }
    }
};

/* ---------- Bengali numeral helpers ---------- */
window.toBengaliNumerals = function (num) {
    if (num === null || num === undefined || isNaN(num)) return '০';
    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    return String(num).replace(/\d/g, d => bnDigits[d]);
};

/* 1234 -> ১,২৩৪ (with thousands separators, Bengali digits) */
window.formatBnWithComma = function (num) {
    const n = Math.round(Number(num) || 0);
    const str = Math.abs(n).toString();
    let out = '';
    for (let i = 0; i < str.length; i++) {
        if (i > 0 && (str.length - i) % 3 === 0) out += ',';
        out += str[i];
    }
    const sign = n < 0 ? '-' : '';
    return sign + window.toBengaliNumerals(out);
};

/* Voucher number: INV-YYMMDD_HHMMSS  (Bengali numerals) */
window.generateVoucherNo = function (date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    const yy = pad(date.getFullYear() % 100);
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const HH = pad(date.getHours());
    const MM = pad(date.getMinutes());
    const SS = pad(date.getSeconds());
    return window.toBengaliNumerals(`INV-${yy}${mm}${dd}_${HH}${MM}${SS}`);
};