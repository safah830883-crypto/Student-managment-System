/* ==========================================================================
   Page 8: Payments and Fees (Invoices, Payments, Partial Balances & Receipts)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.payments = (function () {
  const state = { search: '', status: '', category: '' };

  function getFiltered() {
    const { Store } = SMS;
    return Store.getAll('payments').filter(function (p) {
      const st = Store.getPaymentStatus(p);
      if (state.status && st !== state.status) return false;
      if (state.category && p.category !== state.category) return false;
      const q = state.search.trim().toLowerCase();
      if (q) {
        const hay = `${p.id} ${Store.studentName(p.studentId)} ${p.title} ${p.category} ${p.method}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderTable(container) {
    const { Store, UI, Icons } = SMS;
    const rows = getFiltered();
    const wrap = container.querySelector('#payments-table-wrap');

    if (!rows.length) {
      wrap.innerHTML = UI.emptyState('credit-card', 'No invoices found', 'Create a fee invoice or adjust your search filters.');
      return;
    }

    wrap.innerHTML = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Student</th>
              <th>Description</th>
              <th>Due Date</th>
              <th class="text-right">Total</th>
              <th class="text-right">Paid</th>
              <th class="text-right">Balance</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(function (p) {
              const st = Store.getPaymentStatus(p);
              const bal = Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0));
              return `
                <tr>
                  <td class="fw-600">${UI.esc(p.id)}</td>
                  <td class="fw-600">${UI.esc(Store.studentName(p.studentId))}</td>
                  <td>
                    <div class="entity-meta">
                      <span>${UI.esc(p.title)}</span>
                      <small>${UI.esc(p.category)}${p.method ? ' &bull; ' + UI.esc(p.method) : ''}</small>
                    </div>
                  </td>
                  <td>${UI.formatDate(p.dueDate)}</td>
                  <td class="text-right">${UI.money(p.amount)}</td>
                  <td class="text-right" style="color:var(--success);font-weight:600;">${UI.money(p.paidAmount)}</td>
                  <td class="text-right fw-700">${UI.money(bal)}</td>
                  <td>${UI.badge(st)}</td>
                  <td class="text-right">
                    <div class="table-actions">
                      ${st !== 'Paid' ? `<button type="button" class="btn btn-soft btn-xs" title="Record payment" data-pay="${UI.esc(p.id)}">Pay</button>` : ''}
                      <button type="button" class="icon-btn icon-btn-sm" title="View receipt" data-receipt="${UI.esc(p.id)}">${Icons.get('receipt', 'svg-icon-sm')}</button>
                      <button type="button" class="icon-btn icon-btn-sm" title="Edit invoice" data-edit="${UI.esc(p.id)}">${Icons.get('edit', 'svg-icon-sm')}</button>
                      <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" title="Delete" data-del="${UI.esc(p.id)}">${Icons.get('trash', 'svg-icon-sm')}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    wrap.querySelectorAll('[data-pay]').forEach(function (b) {
      b.addEventListener('click', function () { openCollectModal(b.getAttribute('data-pay')); });
    });
    wrap.querySelectorAll('[data-receipt]').forEach(function (b) {
      b.addEventListener('click', function () { openReceiptModal(b.getAttribute('data-receipt')); });
    });
    wrap.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openInvoiceModal(b.getAttribute('data-edit')); });
    });
    wrap.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', async function () {
        const id = b.getAttribute('data-del');
        const ok = await UI.confirm({ title: 'Delete Invoice', message: `Delete invoice ${id}?`, confirmLabel: 'Delete' });
        if (!ok) return;
        Store.remove('payments', id, 'payment', `Deleted fee invoice ${id}.`);
        UI.toast('Invoice deleted.', 'success');
        SMS.App.refreshCurrentPage();
      });
    });
  }

  function render(container) {
    const { Store, UI, Icons } = SMS;
    const all = Store.getAll('payments');
    let expected = 0, collected = 0, overdue = 0;
    all.forEach(function (p) {
      expected += Number(p.amount) || 0;
      collected += Number(p.paidAmount) || 0;
      if (Store.getPaymentStatus(p) === 'Overdue') overdue += Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0));
    });
    const balance = Math.max(0, expected - collected);
    const rate = expected > 0 ? Math.round((collected / expected) * 100) : 0;
    const categories = Array.from(new Set(all.map(function (p) { return p.category; }).filter(Boolean)));

    container.innerHTML = `
      <div class="section-stack">
        <div class="grid grid-4">
          <div class="kpi-card"><div><div class="kpi-label">Total Collected</div><div class="kpi-value" style="font-size:24px;">${UI.money(collected)}</div><div class="kpi-meta"><span class="kpi-trend up">${rate}% collected</span></div></div><div class="kpi-icon tone-success">${Icons.get('check-circle')}</div></div>
          <div class="kpi-card"><div><div class="kpi-label">Outstanding Balance</div><div class="kpi-value" style="font-size:24px;">${UI.money(balance)}</div><div class="kpi-meta"><span>across open invoices</span></div></div><div class="kpi-icon tone-warning">${Icons.get('clock')}</div></div>
          <div class="kpi-card"><div><div class="kpi-label">Overdue Amount</div><div class="kpi-value" style="font-size:24px;">${UI.money(overdue)}</div><div class="kpi-meta"><span>past due date</span></div></div><div class="kpi-icon tone-danger">${Icons.get('alert-circle')}</div></div>
          <div class="kpi-card"><div><div class="kpi-label">Total Billed</div><div class="kpi-value" style="font-size:24px;">${UI.money(expected)}</div><div class="kpi-meta"><span>${all.length} total invoices</span></div></div><div class="kpi-icon tone-primary">${Icons.get('credit-card')}</div></div>
        </div>

        <div class="page-toolbar">
          <div class="toolbar-filters">
            <div class="search-field">
              <span class="search-icon">${Icons.get('search', 'svg-icon-sm')}</span>
              <input type="text" class="input" id="pay-search" placeholder="Search invoice, student, title..." value="${UI.esc(state.search)}" />
            </div>
            <select class="select select-inline" id="pay-status-filter">
              <option value="">All Status</option>
              <option value="Paid" ${state.status === 'Paid' ? 'selected' : ''}>Paid</option>
              <option value="Partial" ${state.status === 'Partial' ? 'selected' : ''}>Partial</option>
              <option value="Pending" ${state.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Overdue" ${state.status === 'Overdue' ? 'selected' : ''}>Overdue</option>
            </select>
            <select class="select select-inline" id="pay-cat-filter">
              <option value="">All Categories</option>
              ${categories.map(function (c) { return `<option value="${UI.esc(c)}" ${state.category === c ? 'selected' : ''}>${UI.esc(c)}</option>`; }).join('')}
            </select>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="pay-export-btn">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
            <button type="button" class="btn btn-primary btn-sm" id="pay-add-btn">${Icons.get('plus', 'svg-icon-sm')} New Invoice / Fee</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">Fee Invoices &amp; Payment Ledger</h2></div>
          <div id="payments-table-wrap"></div>
        </div>
      </div>
    `;

    container.querySelector('#pay-search').addEventListener('input', function (e) { state.search = e.target.value; renderTable(container); });
    container.querySelector('#pay-status-filter').addEventListener('change', function (e) { state.status = e.target.value; renderTable(container); });
    container.querySelector('#pay-cat-filter').addEventListener('change', function (e) { state.category = e.target.value; renderTable(container); });
    container.querySelector('#pay-add-btn').addEventListener('click', function () { openInvoiceModal(); });
    container.querySelector('#pay-export-btn').addEventListener('click', function () {
      const rows = getFiltered().map(function (p) {
        const bal = Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0));
        return [p.id, Store.studentName(p.studentId), p.title, p.category, p.amount, p.paidAmount, bal, p.dueDate, p.paidDate || '', p.method || '', Store.getPaymentStatus(p)];
      });
      UI.exportCSV('payments-fees.csv', ['Invoice ID', 'Student', 'Title', 'Category', 'Amount', 'Paid', 'Balance', 'Due Date', 'Paid Date', 'Method', 'Status'], rows);
    });

    renderTable(container);
  }

  function openInvoiceModal(paymentId) {
    const { Store, UI } = SMS;
    const existing = paymentId ? Store.getById('payments', paymentId) : null;
    const students = Store.getAll('students');
    const today = new Date().toISOString().slice(0, 10);

    UI.openModal({
      title: existing ? `Edit Invoice — ${existing.id}` : 'Create Fee Invoice',
      body: `
        <form id="invoice-form" class="form-grid">
          <div class="form-group span-2">
            <label class="form-label">Student <span class="req">*</span></label>
            <select class="select" name="studentId" required>
              ${students.map(function (s) {
                return `<option value="${UI.esc(s.id)}" ${existing && existing.studentId === s.id ? 'selected' : ''}>${UI.esc(s.firstName + ' ' + s.lastName)} (${UI.esc(Store.className(s.classId))})</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group span-2">
            <label class="form-label">Fee Title <span class="req">*</span></label>
            <input class="input" name="title" required value="${UI.esc(existing ? existing.title : 'Term 2 Tuition Fee')}" placeholder="e.g. Term 2 Tuition Fee" />
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select class="select" name="category">
              ${['Tuition', 'Lab Fee', 'Transport', 'Exam Fee', 'Library', 'Uniform', 'Other'].map(function (c) {
                return `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Due Date <span class="req">*</span></label>
            <input class="input" type="date" name="dueDate" required value="${UI.esc(existing ? existing.dueDate : today)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Total Amount <span class="req">*</span></label>
            <input class="input" type="number" min="0" step="0.01" name="amount" required value="${existing ? existing.amount : 1200}" />
          </div>
          <div class="form-group">
            <label class="form-label">Amount Paid</label>
            <input class="input" type="number" min="0" step="0.01" name="paidAmount" value="${existing ? existing.paidAmount : 0}" />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <select class="select" name="method">
              <option value="">Not yet paid</option>
              ${['Bank Transfer', 'Card', 'Cash', 'Mobile Money', 'Online Portal'].map(function (m) {
                return `<option value="${m}" ${existing && existing.method === m ? 'selected' : ''}>${m}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Payment Date</label>
            <input class="input" type="date" name="paidDate" value="${UI.esc(existing ? existing.paidDate : '')}" />
          </div>
          <div class="form-group span-2">
            <label class="form-label">Notes</label>
            <input class="input" name="notes" value="${UI.esc(existing ? existing.notes : '')}" placeholder="Optional reference or notes..." />
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
        <button type="button" class="btn btn-primary" id="save-invoice-btn">${existing ? 'Save Changes' : 'Create Invoice'}</button>
      `,
      onOpen: function (overlay, close) {
        const form = overlay.querySelector('#invoice-form');
        overlay.querySelector('#save-invoice-btn').addEventListener('click', function () {
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const amount = Number(fd.get('amount')) || 0;
          const paidAmount = Math.min(amount, Number(fd.get('paidAmount')) || 0);
          const payload = {
            studentId: String(fd.get('studentId')),
            title: String(fd.get('title')).trim(),
            category: String(fd.get('category')),
            dueDate: String(fd.get('dueDate')),
            amount,
            paidAmount,
            method: String(fd.get('method')),
            paidDate: String(fd.get('paidDate')) || (paidAmount > 0 ? today : ''),
            notes: String(fd.get('notes')).trim()
          };
          payload.status = Store.getPaymentStatus(payload);
          if (existing) {
            Store.update('payments', existing.id, payload, 'payment', `Updated invoice ${existing.id} (${Store.studentName(payload.studentId)}).`);
            UI.toast('Invoice updated.', 'success');
          } else {
            payload.id = Store.generateId('INV', 'payments');
            Store.add('payments', payload, 'payment', `Created invoice ${payload.id} for ${Store.studentName(payload.studentId)} (${UI.money(payload.amount)}).`);
            UI.toast('Invoice created.', 'success');
          }
          close();
          SMS.App.refreshCurrentPage();
        });
      }
    });
  }

  function openCollectModal(paymentId) {
    const { Store, UI } = SMS;
    const p = Store.getById('payments', paymentId);
    if (!p) return;
    const balance = Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0));
    const today = new Date().toISOString().slice(0, 10);

    UI.openModal({
      title: `Record Payment — ${p.id}`,
      size: 'sm',
      body: `
        <p style="margin-top:0;color:var(--text-secondary);">
          <strong>${UI.esc(Store.studentName(p.studentId))}</strong> &bull; ${UI.esc(p.title)}<br/>
          Remaining Balance: <strong>${UI.money(balance)}</strong>
        </p>
        <form id="collect-form" class="section-stack" style="gap:12px;">
          <div class="form-group">
            <label class="form-label">Payment Amount <span class="req">*</span></label>
            <input class="input" type="number" name="addAmount" min="0.01" max="${balance}" step="0.01" required value="${balance}" />
          </div>
          <div class="form-group">
            <label class="form-label">Method</label>
            <select class="select" name="method">
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Mobile Money">Mobile Money</option>
              <option value="Online Portal">Online Portal</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Payment Date</label>
            <input class="input" type="date" name="paidDate" value="${today}" />
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
        <button type="button" class="btn btn-success" id="confirm-collect-btn">Confirm Payment</button>
      `,
      onOpen: function (overlay, close) {
        const form = overlay.querySelector('#collect-form');
        overlay.querySelector('#confirm-collect-btn').addEventListener('click', function () {
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const addAmt = Number(fd.get('addAmount')) || 0;
          const newPaid = Math.min(Number(p.amount) || 0, (Number(p.paidAmount) || 0) + addAmt);
          const patch = {
            paidAmount: newPaid,
            method: String(fd.get('method')),
            paidDate: String(fd.get('paidDate')) || today
          };
          patch.status = Store.getPaymentStatus(Object.assign({}, p, patch));
          Store.update('payments', p.id, patch, 'payment', `Received ${UI.money(addAmt)} from ${Store.studentName(p.studentId)} (${p.id}).`);
          UI.toast(`Payment of ${UI.money(addAmt)} recorded!`, 'success');
          close();
          SMS.App.refreshCurrentPage();
        });
      }
    });
  }

  function openReceiptModal(paymentId) {
    const { Store, UI, Icons } = SMS;
    const p = Store.getById('payments', paymentId);
    if (!p) return;
    const settings = Store.getSettings();
    const st = Store.getPaymentStatus(p);
    const bal = Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0));

    UI.openModal({
      title: `Payment Receipt — ${p.id}`,
      body: `
        <div class="receipt-box">
          <div class="receipt-header">
            <div>
              <h3 style="margin:0;font-size:18px;">${UI.esc(settings.schoolName)}</h3>
              <small class="text-muted">${UI.esc(settings.address || '')}<br/>${UI.esc(settings.email || '')} &bull; ${UI.esc(settings.phone || '')}</small>
            </div>
            <div class="text-right">
              <div class="fw-700">${UI.esc(p.id)}</div>
              ${UI.badge(st)}
            </div>
          </div>
          <div class="detail-grid" style="margin-bottom:16px;">
            <div class="detail-item"><label>Student</label><span>${UI.esc(Store.studentName(p.studentId))} (${UI.esc(p.studentId)})</span></div>
            <div class="detail-item"><label>Category</label><span>${UI.esc(p.category)}</span></div>
            <div class="detail-item"><label>Due Date</label><span>${UI.formatDate(p.dueDate)}</span></div>
            <div class="detail-item"><label>Payment Date</label><span>${p.paidDate ? UI.formatDate(p.paidDate) : '—'}</span></div>
          </div>
          <table class="data-table" style="min-width:100%;">
            <thead><tr><th>Description</th><th class="text-right">Amount</th></tr></thead>
            <tbody>
              <tr><td>${UI.esc(p.title)}</td><td class="text-right fw-600">${UI.money(p.amount)}</td></tr>
              <tr><td>Amount Paid (${UI.esc(p.method || '—')})</td><td class="text-right" style="color:var(--success);font-weight:700;">- ${UI.money(p.paidAmount)}</td></tr>
              <tr><td><strong>Remaining Balance</strong></td><td class="text-right"><strong>${UI.money(bal)}</strong></td></tr>
            </tbody>
          </table>
          ${p.notes ? `<p class="text-muted" style="font-size:12.5px;margin-bottom:0;"><strong>Note:</strong> ${UI.esc(p.notes)}</p>` : ''}
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Close</button>
        <button type="button" class="btn btn-primary" id="print-receipt-btn">${Icons.get('printer', 'svg-icon-sm')} Print Receipt</button>
      `,
      onOpen: function (overlay) {
        overlay.querySelector('#print-receipt-btn').addEventListener('click', function () { window.print(); });
      }
    });
  }

  return {
    title: 'Payments & Fees',
    subtitle: 'Track school fees, record partial or full payments, and print receipts.',
    render,
    openInvoiceModal
  };
})();
