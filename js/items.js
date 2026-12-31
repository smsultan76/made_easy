
/* =========================================================
   ITEMS MODULE
   Manages dynamic product rows in the form.
   ========================================================= */

window.ItemsModule = (function () {
    let counter = 0;

    function addRow(name = '', price = '', qty = 1) {
        counter++;
        const container = document.getElementById('items-container');
        if (!container) return;

        const row = document.createElement('div');
        row.className = 'item-row';
        row.id = `item-row-${counter}`;

        row.innerHTML = `
            <input type="text" class="form-control item-name" placeholder="পণ্যের নাম"
                   value="${escapeAttr(name)}" oninput="updateVoucher()">
            <input type="number" class="form-control item-price" placeholder="দর"
                   value="${price}" min="0" step="any" oninput="updateVoucher()">
            <input type="number" class="form-control item-qty" placeholder="পরিমাণ"
                   value="${qty}" min="1" oninput="updateVoucher()">
            <button type="button" class="btn-danger" onclick="ItemsModule.removeRow('${counter}')">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        container.appendChild(row);
    }

    function removeRow(id) {
        const el = document.getElementById(`item-row-${id}`);
        if (el) el.remove();
        if (typeof updateVoucher === 'function') updateVoucher();
    }

    function clearAll() {
        const container = document.getElementById('items-container');
        if (container) container.innerHTML = '';
        counter = 0;
    }

    function getRows() {
        const rows = [];
        document.querySelectorAll('.item-row').forEach(row => {
            const name = row.querySelector('.item-name').value.trim();
            const price = parseFloat(row.querySelector('.item-price').value) || 0;
            const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
            if (name || price || qty) rows.push({ name, price, qty });
        });
        return rows;
    }

    function escapeAttr(v) {
        return String(v).replace(/"/g, '&quot;').replace(/</g, '&lt;');
    }

    return { addRow, removeRow, clearAll, getRows };
})();

/* Global shims used by inline handlers */
window.addItemRow = () => ItemsModule.addRow();
window.removeItemRow = (id) => ItemsModule.removeRow(id);