/* =========================================================
   VOUCHER MODULE  (fixed)
   ========================================================= */

window.VoucherModule = (function () {

    function renderPreview(data) {
        if (!document.getElementById('voucher-paper')) return;

        /* ---- Shop header ---- */
        setText('v-shopName', data.shop.name || 'দোকানের নাম');
        const addrEl = document.getElementById('v-shopAddress');
        if (addrEl) addrEl.innerHTML =
            `<i class="fa-solid fa-location-dot"></i> ${escapeHtml(data.shop.address || 'ঠিকানা')}`;
        const contEl = document.getElementById('v-shopContact');
        if (contEl) contEl.innerHTML =
            `<i class="fa-solid fa-phone"></i> ${escapeHtml(data.shop.contact || 'মোবাইল')}`;

        /* ---- Logo ---- */
        const logoBox = document.getElementById('v-logo-container');
        if (logoBox) {
            const logoSrc = data.shop.logo || CONFIG.DEFAULT_LOGO;
            logoBox.innerHTML = `<img src="${logoSrc}" class="v-logo-img" alt="Logo"
                onerror="this.style.display='none'">`;
        }

        /* ---- Meta ---- */
        setText('v-custName', data.customer.name || '—');
        /* Voucher number is text, NOT numeric — never pass through formatBn */
        setText('v-voucherNo', data.customer.voucherNo || '—');

        const now = new Date();
        setText('v-date', now.toLocaleDateString('bn-BD', {
            year: 'numeric', month: 'long', day: 'numeric'
        }));
        setText('v-time', now.toLocaleTimeString('bn-BD', {
            hour: '2-digit', minute: '2-digit'
        }));

        /* ---- Items ---- */
        const tbody = document.getElementById('v-items-body');
        if (!tbody) return;

        tbody.innerHTML = '';
        let subtotal = 0;

        if (!data.items || !data.items.length) {
            tbody.innerHTML = `<tr><td colspan="5" class="v-empty">কোনো আইটেম যোগ করা হয়নি</td></tr>`;
        } else {
            data.items.forEach((it, idx) => {
                const price = toNum(it.price);
                const qty   = toNum(it.qty);
                const lineTotal = price * qty;
                subtotal += lineTotal;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="text-center">${toBengaliNumerals(idx + 1)}</td>
                    <td>${escapeHtml(it.name || '—')}</td>
                    <td class="text-right">${formatBnWithComma(price)}</td>
                    <td class="text-center">${toBengaliNumerals(qty)}</td>
                    <td class="text-right"><strong>${formatBnWithComma(lineTotal)}</strong></td>
                `;
                tbody.appendChild(tr);
            });
        }

        /* ---- Totals ---- */
        const prevDue  = toNum(data.adjustments.prevDue);
        const discount = toNum(data.adjustments.discount);
        const paid     = toNum(data.adjustments.paid);

        const grandTotal = Math.max(0, subtotal + prevDue - discount);
        const due        = Math.max(0, grandTotal - paid);

        setText('v-subtotal',   formatBnWithComma(subtotal));
        setText('v-prevDue',    formatBnWithComma(prevDue));
        setText('v-discount',   formatBnWithComma(discount));
        setText('v-grandTotal', formatBnWithComma(grandTotal));
        setText('v-paid',       formatBnWithComma(paid));
        setText('v-due',        formatBnWithComma(due));

        return { subtotal, prevDue, discount, grandTotal, paid, due };
    }

    function collectFormData() {
        return {
            shop: {
                name:    val('shopName'),
                contact: val('shopContact'),
                address: val('shopAddress'),
                logo:    window._logoDataUrl || CONFIG.DEFAULT_LOGO
            },
            customer: {
                name:      val('custName'),
                voucherNo: val('voucherNo')
            },
            items: ItemsModule.getRows(),
            adjustments: {
                prevDue:  toNum(val('prevDue')),
                discount: toNum(val('discount')),
                paid:     toNum(val('paidAmount'))
            }
        };
    }

    function populateForm(data) {
        if (!data) return;

        setVal('shopName',    data.shop?.name    || '');
        setVal('shopContact', data.shop?.contact || '');
        setVal('shopAddress', data.shop?.address || '');
        setVal('custName',    data.customer?.name      || '');
        setVal('voucherNo',   data.customer?.voucherNo || '');

        setVal('prevDue',    data.adjustments?.prevDue  ?? 0);
        setVal('discount',   data.adjustments?.discount ?? 0);
        setVal('paidAmount', data.adjustments?.paid     ?? 0);

        ItemsModule.clearAll();
        (data.items || []).forEach(it =>
            ItemsModule.addRow(it.name, it.price, it.qty)
        );
        if (!data.items || !data.items.length) ItemsModule.addRow();

        window._logoDataUrl = data.shop?.logo || CONFIG.DEFAULT_LOGO;
        updateVoucher();
    }

    /* ---------- Helpers ---------- */
    function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
    function setVal(id, v) { const el = document.getElementById(id); if (el) el.value = v; }
    function setText(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }

    /* Convert any value (including Bengali digits) to a plain number */
    function toNum(v) {
        if (typeof v === 'number') return isFinite(v) ? v : 0;
        let s = String(v ?? '').trim();
        if (!s) return 0;

        /* Map Bengali → ASCII digits */
        const bn = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
        s = s.replace(/[০-৯]/g, ch => bn.indexOf(ch));

        /* Strip anything that's not digit, dot or minus */
        s = s.replace(/[^\d.\-]/g, '');
        const n = parseFloat(s);
        return isFinite(n) ? n : 0;
    }

    function escapeHtml(s) {
        return String(s ?? '').replace(/[&<>"']/g, c => ({
            '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
        }[c]));
    }

    return { renderPreview, collectFormData, populateForm };
})();

window.updateVoucher = function () {
    if (!document.getElementById('voucher-paper')) return;
    const data = VoucherModule.collectFormData();
    VoucherModule.renderPreview(data);
};