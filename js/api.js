/* =========================================================
   API MODULE
   ========================================================= */

window.API = {

    /* Fetch defaults from data/defaults.json (with inline fallback) */
    async fetchDefaults() {
        try {
            const res = await fetch(CONFIG.DATA_URL, { cache: 'no-store' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            console.log('[API] Loaded defaults from', CONFIG.DATA_URL);
            return data;
        } catch (err) {
            console.warn('[API] Failed to load JSON, using inline fallback:', err.message);
            return {
                shop: {
                    name: 'সুলতান ট্রেডার্স',
                    contact: '০১৭০০-১২৩৪৫৬',
                    address: 'নিউ মার্কেট, ঢাকা',
                    logo: CONFIG.DEFAULT_LOGO
                },
                customer: { name: 'মেসার্স আবির এন্ড ব্রাদার্স', voucherNo: '' },
                items: [
                    { name: 'রাইস কুকার (২.৮ লিটার)', price: 2800, qty: 1 },
                    { name: 'ইলেকট্রিক কেটলি', price: 850, qty: 2 }
                ],
                adjustments: { prevDue: 0, discount: 0, paid: 0 },
                currency: '৳',
                locale: 'bn-BD'
            };
        }
    },

    async saveVoucher(voucher) {
        const all = this.listVouchers();
        all.unshift({
            id: 'V-' + Date.now(),
            savedAt: new Date().toISOString(),
            ...voucher
        });
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(all.slice(0, 50)));
        return true;
    },

    listVouchers() {
        try {
            return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY)) || [];
        } catch { return []; }
    },

    deleteVoucher(id) {
        const all = this.listVouchers().filter(v => v.id !== id);
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(all));
        return true;
    }
};