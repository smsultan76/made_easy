/* =========================================================
   API MODULE
   Abstracts all data I/O. Swap implementations here when
   a real backend (REST/GraphQL) is ready.
   ========================================================= */

window.API = {

    /* Fetch default voucher data */
    async fetchDefaults() {
        try {
            const res = await fetch(CONFIG.DATA_URL, { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to load defaults');
            return await res.json();
        } catch (err) {
            console.warn('[API] Falling back to inline defaults:', err.message);
            return {
                shop: { name: 'সুলতান ট্রেডার্স', contact: '০১৭০০-১২৩৪৫৬', address: 'নিউ মার্কেট, ঢাকা', logo: '' },
                customer: { name: 'মেসার্স আবির এন্ড ব্রাদার্স', voucherNo: 'INV-1001' },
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

    /* Save a voucher (currently localStorage; swap for POST) */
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

    /* List saved vouchers */
    listVouchers() {
        try {
            return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY)) || [];
        } catch { return []; }
    },

    /* Delete a voucher */
    deleteVoucher(id) {
        const all = this.listVouchers().filter(v => v.id !== id);
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(all));
        return true;
    }
};