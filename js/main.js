/* =========================================================
   MAIN MODULE  (fixed — voucher number persistence)
   ========================================================= */

(async function bootstrap() {

    document.getElementById('year').textContent = new Date().getFullYear();
    window._logoDataUrl = CONFIG.DEFAULT_LOGO;

    /* Load defaults from JSON */
    const defaults = await API.fetchDefaults();
    console.log('[App] Defaults loaded:', defaults);

    /* =====================================================
       HOME
       ===================================================== */
    Router.register('/', () => `
        <section class="home-view">
            <div class="hero-section">
                <h2>স্বাগতম! আপনার ভাউচার সার্ভিস নির্বাচন করুন</h2>
                <p>কয়েক ক্লিকেই আপনার দোকানের জন্য প্রফেশনাল ক্যাশ মেমো বা ভাউচার তৈরি করুন।</p>
            </div>
            <div class="cards-grid">
                <div class="card" onclick="Router.navigate('/create')">
                    <div class="card-icon"><i class="fa-solid fa-file-invoice-dollar"></i></div>
                    <h3>ভাউচার বানান</h3>
                    <p>দোকানের নাম, ঠিকানা, পণ্য তালিকা, পরিমাণ, একক দর, ছাড় এবং আগের পাওনা হিসাব করে তাৎক্ষণিক প্রিন্ট বা ডাউনলোডযোগ্য ভাউচার তৈরি করুন।</p>
                    <div class="card-btn">ভাউচার তৈরি করুন <i class="fa-solid fa-arrow-right"></i></div>
                </div>
            </div>
        </section>
    `);

    /* =====================================================
       GENERATOR
       ===================================================== */
    Router.register('/create', () => `
        <section class="generator-view">
            <div class="builder-grid">

                <div class="form-section" id="form-section">
                    <div class="section-title"><i class="fa-solid fa-store"></i> দোকানের তথ্য</div>
                    <div class="form-group">
                        <label for="shopName">দোকানের নাম</label>
                        <input type="text" id="shopName" class="form-control"
                               value="${escapeAttr(defaults.shop.name)}">
                    </div>
                    <div class="two-col">
                        <div class="form-group">
                            <label for="shopContact">মোবাইল নম্বর</label>
                            <input type="text" id="shopContact" class="form-control"
                                   value="${escapeAttr(defaults.shop.contact)}">
                        </div>
                        <div class="form-group">
                            <label for="shopAddress">দোকানের ঠিকানা</label>
                            <input type="text" id="shopAddress" class="form-control"
                                   value="${escapeAttr(defaults.shop.address)}">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="shopLogo">লোগো পরিবর্তন (ঐচ্ছিক)</label>
                        <input type="file" id="shopLogo" class="form-control"
                               accept="image/*" onchange="loadLogo(event)">
                    </div>

                    <div class="section-title" style="margin-top:1.5rem;">
                        <i class="fa-solid fa-user"></i> কাস্টমারের তথ্য
                    </div>
                    <div class="two-col">
                        <div class="form-group">
                            <label for="custName">ক্রেতার নাম</label>
                            <input type="text" id="custName" class="form-control"
                                   value="${escapeAttr(defaults.customer.name)}">
                        </div>
                        <div class="form-group">
                            <label for="voucherNo">ভাউচার নম্বর</label>
                            <div style="display:flex;gap:6px;">
                                <input type="text" id="voucherNo" class="form-control" value="">
                                <button type="button" class="btn-icon" title="নতুন নম্বর"
                                        onclick="regenVoucherNo()">
                                    <i class="fa-solid fa-rotate"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="section-title" style="margin-top:1.5rem;">
                        <i class="fa-solid fa-list-check"></i> পণ্য তালিকা
                    </div>
                    <div class="items-form-header">
                        <span>আইটেম নাম</span>
                        <span>একক দর (৳)</span>
                        <span>পরিমাণ</span>
                        <span></span>
                    </div>
                    <div id="items-container"></div>
                    <button type="button" class="btn-add" onclick="addItemRow()">
                        <i class="fa-solid fa-plus"></i> নতুন আইটেম
                    </button>

                    <div class="section-title" style="margin-top:1.5rem;">
                        <i class="fa-solid fa-calculator"></i> হিসেব ও সমন্বয়
                    </div>
                    <div class="two-col">
                        <div class="form-group">
                            <label for="prevDue">আগের পাওনা (৳)</label>
                            <input type="number" id="prevDue" class="form-control"
                                   value="${defaults.adjustments.prevDue}" min="0">
                        </div>
                        <div class="form-group">
                            <label for="discount">ডিসকাউন্ট/ছাড় (৳)</label>
                            <input type="number" id="discount" class="form-control"
                                   value="${defaults.adjustments.discount}" min="0">
                        </div>
                    </div>
                    <div class="two-col">
                        <div class="form-group">
                            <label for="paidAmount">জমা/নগদ পরিশোধ (৳)</label>
                            <input type="number" id="paidAmount" class="form-control"
                                   value="${defaults.adjustments.paid}" min="0">
                        </div>
                    </div>
                </div>

                <div class="preview-section">
                    <div class="action-bar">
                        <button class="btn-sm" onclick="saveCurrentVoucher()">
                            <i class="fa-solid fa-floppy-disk"></i> সেভ
                        </button>
                        <button class="btn-print" onclick="window.print()">
                            <i class="fa-solid fa-print"></i> প্রিন্ট / PDF
                        </button>
                    </div>

                    <!-- ============ VOUCHER PAPER ============ -->
                    <div class="voucher-paper" id="voucher-paper">
                        <div class="v-topbar"></div>

                        <div class="v-header">
                            <div class="v-shop-info">
                                <h2 id="v-shopName"></h2>
                                <p id="v-shopAddress"></p>
                                <p id="v-shopContact"></p>
                            </div>
                            <div id="v-logo-container" class="v-logo-box"></div>
                        </div>

                        <!-- ===== NEW META: stacked, date+time together ===== -->
                        <div class="v-meta">
                            <div class="v-meta-item">
                                <span class="v-meta-label">ক্রেতার নাম</span>
                                <span class="v-meta-value" id="v-custName">—</span>
                            </div>
                            <div class="v-meta-item">
                                <span class="v-meta-label">মেমো নং</span>
                                <span class="v-meta-value" id="v-voucherNo">—</span>
                            </div>
                            <div class="v-meta-item">
                                <span class="v-meta-label">তারিখ ও সময়</span>
                                <span class="v-meta-value">
                                    <span id="v-date"></span>
                                    <span class="v-meta-sep">·</span>
                                    <span id="v-time"></span>
                                </span>
                            </div>
                        </div>
                        <!-- ===== /NEW META ===== -->

                        <table class="v-table">
                            <thead>
                                <tr>
                                    <th class="text-center" style="width:40px;">ক্রম</th>
                                    <th>পণ্যের বিবরণ</th>
                                    <th class="text-right">একক দর</th>
                                    <th class="text-center">পরিমাণ</th>
                                    <th class="text-right">মোট</th>
                                </tr>
                            </thead>
                            <tbody id="v-items-body"></tbody>
                        </table>

                        <div class="v-summary-container">
                            <table class="v-summary-table">
                                <tr><td>সাব-টোটাল</td><td class="text-right"><span id="v-subtotal">০</span> ৳</td></tr>
                                <tr><td>আগের পাওনা</td><td class="text-right"><span id="v-prevDue">০</span> ৳</td></tr>
                                <tr><td>ডিসকাউন্ট</td><td class="text-right">− <span id="v-discount">০</span> ৳</td></tr>
                                <tr class="total-row"><td>সর্বমোট</td><td class="text-right"><span id="v-grandTotal">০</span> ৳</td></tr>
                                <tr><td>জমা/পরিশোধ</td><td class="text-right"><span id="v-paid">০</span> ৳</td></tr>
                                <tr class="due-row"><td>অবশিষ্ট বকেয়া</td><td class="text-right"><span id="v-due">০</span> ৳</td></tr>
                            </table>
                        </div>

                        <div class="v-signatures">
                            <div class="sig-box"><div class="sig-line"></div><p>ক্রেতার স্বাক্ষর</p></div>
                            <div class="sig-box"><div class="sig-line"></div><p>বিক্রেতার স্বাক্ষর</p></div>
                        </div>

                        <div class="v-footer-note">
                            <i class="fa-solid fa-heart"></i> ধন্যবাদ! আবার আসবেন।
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `);

    /* =====================================================
       HISTORY
       ===================================================== */
    Router.register('/history', () => {
        const vouchers = API.listVouchers();
        const listHtml = vouchers.length
            ? vouchers.map(v => `
                <div class="history-item">
                    <div>
                        <h4>${escapeHtml(v.customer?.name || 'অজ্ঞাত')} — ${escapeHtml(v.customer?.voucherNo || '')}</h4>
                        <p>${new Date(v.savedAt).toLocaleString('bn-BD')}</p>
                    </div>
                    <div class="history-actions">
                        <button class="btn-sm primary" onclick="loadHistoryVoucher('${v.id}')">
                            <i class="fa-solid fa-folder-open"></i> লোড
                        </button>
                        <button class="btn-sm" onclick="deleteHistoryVoucher('${v.id}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `).join('')
            : `<p style="color:var(--text-muted);text-align:center;padding:2rem;">
                 কোনো সেভ করা ভাউচার নেই।
               </p>`;

        return `
            <section class="history-view">
                <h2><i class="fa-solid fa-clock-rotate-left"></i> ভাউচার ইতিহাস</h2>
                <div class="history-list">${listHtml}</div>
            </section>
        `;
    });

    /* =====================================================
       AFTER-ROUTE HOOK
       ===================================================== */
    window.onRouteRendered = function (path) {
        if (path !== '/create') return;

        /* Bind form inputs */
        ['shopName', 'shopContact', 'shopAddress', 'custName',
            'voucherNo', 'prevDue', 'discount', 'paidAmount'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.addEventListener('input', window.updateVoucher);
            });

        /* Populate items */
        ItemsModule.clearAll();
        (defaults.items || []).forEach(it =>
            ItemsModule.addRow(it.name, it.price, it.qty)
        );
        if (!defaults.items || !defaults.items.length) ItemsModule.addRow();

        /* =====================================================
           FIX: Voucher number — always generate if empty.
           This runs AFTER the input exists in DOM.
           ===================================================== */
        const voucherNoEl = document.getElementById('voucherNo');
        if (voucherNoEl) {
            if (!voucherNoEl.value || !voucherNoEl.value.trim()) {
                voucherNoEl.value = window.generateVoucherNo();
                console.log('[App] Auto-generated voucher no:', voucherNoEl.value);
            }
        }

        /* Logo default */
        window._logoDataUrl = defaults.shop.logo || CONFIG.DEFAULT_LOGO;

        /* First calculation */
        window.updateVoucher();

        /* Handle Load from history */
        if (window._pendingLoadVoucher) {
            VoucherModule.populateForm(window._pendingLoadVoucher);
            window._pendingLoadVoucher = null;
        }
    };

    /* =====================================================
       HELPERS
       ===================================================== */
    window.escapeAttr = (v) => String(v ?? '')
        .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
        .replace(/</g, '&lt;').replace(/>/g, '&gt;');

    window.escapeHtml = (v) => String(v ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    window.loadLogo = function (event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            window._logoDataUrl = e.target.result;
            window.updateVoucher();
        };
        reader.readAsDataURL(file);
    };

    window.regenVoucherNo = function () {
        const el = document.getElementById('voucherNo');
        if (el) {
            el.value = window.generateVoucherNo();
            window.updateVoucher();
        }
    };

    window.saveCurrentVoucher = async function () {
        await API.saveVoucher(VoucherModule.collectFormData());
        showToast('ভাউচার সেভ হয়েছে ✅');
    };

    window.loadHistoryVoucher = function (id) {
        const v = API.listVouchers().find(x => x.id === id);
        if (!v) return;
        window._pendingLoadVoucher = v;
        Router.navigate('/create');
    };

    window.deleteHistoryVoucher = function (id) {
        if (!confirm('এই ভাউচারটি মুছে ফেলবেন?')) return;
        API.deleteVoucher(id);
        Router.render();
        showToast('ভাউচার মুছে ফেলা হয়েছে');
    };

    function showToast(msg) {
        let t = document.querySelector('.toast');
        if (!t) {
            t = document.createElement('div');
            t.className = 'toast';
            document.body.appendChild(t);
        }
        t.textContent = msg;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 2500);
    }

    Router.init();

})();