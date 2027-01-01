/* =========================================================
   CONFIG MODULE  (fixed number formatting)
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

/* ---------- Bengali numeral converter ---------- */
window.toBengaliNumerals = function (num) {
    if (num === null || num === undefined) return '০';
    const s = String(num);
    const bn = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    return s.replace(/\d/g, d => bn[d]);
};

/* ---------- Safe number formatter ----------
   Accepts a number OR a numeric string (no commas).
   Returns "১,২৩৪" style with thousands separators.
   Handles decimals: 1234.5 -> ১,২৩৪.৫
   */
window.formatBnWithComma = function (value) {
    /* Coerce safely: strip commas, spaces, then parse */
    let raw = value;
    if (typeof raw === 'string') {
        raw = raw.replace(/[,\s]/g, '').replace(/[^\d.\-]/g, '');
    }
    let n = Number(raw);
    if (!isFinite(n)) n = 0;

    /* Round to 2 decimals but drop trailing .00 */
    const rounded = Math.round(n * 100) / 100;
    const isInt = Number.isInteger(rounded);

    /* Split integer & fractional parts */
    let [intPart, fracPart] = rounded.toString().split('.');
    const negative = intPart.startsWith('-');
    if (negative) intPart = intPart.slice(1);

    /* Add thousands separators to integer part */
    let withComma = '';
    for (let i = 0; i < intPart.length; i++) {
        if (i > 0 && (intPart.length - i) % 3 === 0) withComma += ',';
        withComma += intPart[i];
    }

    /* Convert digits to Bengali */
    let result = window.toBengaliNumerals(withComma);

    /* Append fractional part if present */
    if (!isInt && fracPart) {
        fracPart = fracPart.replace(/0+$/, '');  /* trim trailing zeros */
        if (fracPart) result += '.' + window.toBengaliNumerals(fracPart);
    }

    return (negative ? '-' : '') + result;
};

/* ---------- Voucher number generator ----------
   Format: INV-YYMMDD_HHMMSS
   Example: INV-260101_143210  (Bengali: INV-২৬০১০১_১৪৩২১০)
   */
window.generateVoucherNo = function (date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    const yy = pad(date.getFullYear() % 100);
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const HH = pad(date.getHours());
    const MM = pad(date.getMinutes());
    const SS = pad(date.getSeconds());
    const raw = `INV-${yy}${mm}${dd}_${HH}${MM}${SS}`;
    /* Convert only the numeric characters to Bengali */
    return window.toBengaliNumerals(raw);
};