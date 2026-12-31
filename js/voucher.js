/* =========================================================
   VOUCHER MODULE
   Reads form inputs, computes totals, updates preview.
   ========================================================= */

window.VoucherModule = (function () {

    function renderPreview(data) {
        if (!document.getElementById('voucher-paper')) return;

        // ---- Shop header ----
        setText('v-shopName', data.shop.name || 'দোকানের নাম');
        document.getElementById('v-shopAddress').innerHTML =
            `<i class="fa-solid fa-location-dot"></i> ${data.shop.address || 'ঠিকানা'}`;
        document.getElementById('v-shopContact').innerHTML =
            `<i class="fa-solid fa-phone"></i> মোবাইল: ${data.shop.contact || 'মোবাইল'}`;

        // ---- Logo ----
        const logoBox = document.getElementById('v-logo-container');
        if (data.shop.logo) {
            logoBox.innerHTML = `<img src="${data.shop.logo}" class="v-logo-img" alt="Logo">`;
        } else {
            logoBox.innerHTML = '';
        }

        // ---- Meta ----
        setText('v-custName', data.customer.name || '—');
        setText('v-voucherNo', data.customer.voucherNo || '—');
        setText('v-date', new Date().toLocaleDateString('bn-BD', {
            year: 'numeric', month: 'long', day: 'numeric'
        }));

        // ---- Items ----
        const tbody = document.getElementById('v-items-body');
        tbody.innerHTML = '';
        let subtotal = 0;

        if (!data.items.length) {
            tbody.innerHTML =
                `<tr><td colspan="5" style="text-align:center;color:#94a3b8;">কোনো আইটেম যোগ করা হয়নি</td></tr>`;
        } else {
            data.items.forEach((it, idx) => {
                const lineTotal = it.price * it.qty;
                subtotal += lineTotal;
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="text-center">${toBengaliNumerals(idx + 1)}</td>
                    <td>${escapeHtml(it.name || '—')}</td>
                    <td class="text-right">${formatBnWithComma(it.price)}</td>
                    <td class="text-center">${toBengaliNumerals(it.qty)}</td>
                    <td class="text-right">${formatBnWithComma(lineTotal)}</td>
                `;
                tbody.appendChild(tr);
            });
        }

        // ---- Totals ----
        const prevDue  = data.adjustments.prevDue  || 0;
        const discount = data.adjustments.discount || 0;
        const paid     = data.adjustments.paid     || 0;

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

    /* Collect form -> plain data object (used for save/history) */
    function collectFormData() {
        return {
            shop: {
                name:    val('shopName'),
                contact: val('shopContact'),
                address: val('shopAddress'),
                logo:    window._logoDataUrl || ''
            },
            customer: {
                name:      val('custName'),
                voucherNo: val('voucherNo')
            },
            items: ItemsModule.getRows(),
            adjustments: {
                prevDue:  parseFloat(val('prevDue'))    || 0,
                discount: parseFloat(val('discount'))   || 0,
                paid:     parseFloat(val('paidAmount')) || 0
            }
        };
    }

    /* Populate form fields from a saved data object */
    function populateForm(data) {
        if (!data) return;
        setVal('shopName',    data.shop?.name    || '');
        setVal('shopContact', data.shop?.contact || '');
        setVal('shopAddress', data.shop?.address || '');
        setVal('custName',    data.customer?.name      || '');
        setVal('voucherNo',   data.customer?.voucherNo || '');

        // Adjustments
        setVal('prevDue',    data.adjustments?.prevDue  ?? 0);
        setVal('discount',   data.adjustments?.discount ?? 0);
        setVal('paidAmount', data.adjustments?.paid     ?? 0);

        // Items
        ItemsModule.clearAll();
        (data.items || []).forEach(it => ItemsModule.addRow(it.name, it.price, it.qty));
        if (!data.items || !data.items.length) {
            ItemsModule.addRow();
        }

        // Logo
        window._logoDataUrl = data.shop?.logo || '';
        updateVoucher();
    }

    /* ---------- Helpers ---------- */
    function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
    function setVal(id, v) { const el = document.getElementById(id); if (el) el.value = v; }
    function setText(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }
    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, c => ({
            '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
        }[c]));
    }

    return { renderPreview, collectFormData, populateForm };
})();

/* Global function bound to form inputs (used by inline oninput) */
window.updateVoucher = function () {
    const data = VoucherModule.collectFormData();
    VoucherModule.renderPreview(data);
};