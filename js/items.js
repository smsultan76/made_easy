/* =========================================================
   ITEMS MODULE  (fixed per-row delete)
   ========================================================= */

window.ItemsModule = (function () {
    let counter = 0;

    function addRow(name = '', price = '', qty = 1) {
        const container = document.getElementById('items-container');
        if (!container) return;

        counter++;
        const rowId = `item-row-${counter}`;

        const row = document.createElement('div');
        row.className = 'item-row';
        row.id = rowId;
        row.dataset.rowId = rowId;   // <-- unique id kept on the node

        row.innerHTML = `
            <input type="text" class="form-control item-name" placeholder="পণ্যের নাম"
                   value="${escapeAttr(name)}">
            <input type="number" class="form-control item-price" placeholder="দর"
                   value="${price}" min="0" step="any">
            <input type="number" class="form-control item-qty" placeholder="পরিমাণ"
                   value="${qty}" min="1" step="any">
            <button type="button" class="btn-danger" title="এই আইটেম মুছুন">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        /* Bind recalc */
        row.querySelector('.item-name').addEventListener('input', recalc);
        row.querySelector('.item-price').addEventListener('input', recalc);
        row.querySelector('.item-qty').addEventListener('input', recalc);

        /* FIX: bind delete to THIS row's own id, captured in closure */
        row.querySelector('.btn-danger').addEventListener('click', function () {
            removeRowById(rowId);
        });

        container.appendChild(row);
        recalc();
    }

    /* Remove by the row's own DOM id — works for any row, not just the last */
    function removeRowById(rowId) {
        const el = document.getElementById(rowId);
        if (el) {
            el.remove();
            recalc();
        }
    }

    function clearAll() {
        const container = document.getElementById('items-container');
        if (container) container.innerHTML = '';
        counter = 0;
    }

    function getRows() {
        const rows = [];
        document.querySelectorAll('.item-row').forEach(row => {
            const nameEl  = row.querySelector('.item-name');
            const priceEl = row.querySelector('.item-price');
            const qtyEl   = row.querySelector('.item-qty');
            if (!nameEl || !priceEl || !qtyEl) return;

            const name  = (nameEl.value || '').trim();
            const price = parseFloat(priceEl.value) || 0;
            const qty   = parseFloat(qtyEl.value)   || 0;

            if (name || price || qty) rows.push({ name, price, qty });
        });
        return rows;
    }

    function recalc() {
        if (document.getElementById('voucher-paper') &&
            typeof window.updateVoucher === 'function') {
            window.updateVoucher();
        }
    }

    function escapeAttr(v) {
        return String(v ?? '').replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    /* Expose public API */
    return { addRow, removeRowById, clearAll, getRows, recalc };
})();

/* Global shims */
window.addItemRow = () => ItemsModule.addRow();
window.removeItemRow = (id) => ItemsModule.removeRowById(id);