/* ==========================================================================
   Page 3: Teachers Management
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.teachers = (function () {
  const state = { search: '', department: '', status: '' };

  function getFiltered() {
    return SMS.Store.getAll('teachers').filter(function (t) {
      const q = state.search.trim().toLowerCase();
      if (q) {
        const hay = `${t.id} ${t.name} ${t.email} ${t.department} ${t.specialization}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.department && t.department !== state.department) return false;
      if (state.status && t.status !== state.status) return false;
      return true;
    });
  }

  function renderTable(container) {
    const { Store, UI, Icons } = SMS;
    const rows = getFiltered();
    const wrap = container.querySelector('#teachers-table-wrap');
    const courses = Store.getAll('courses');
    const classes = Store.getAll('classes');

    if (!rows.length) {
      wrap.innerHTML = UI.emptyState('user-check', 'No teachers found', 'Adjust filters or add a new faculty member.');
      return;
    }

    wrap.innerHTML = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Teacher</th>
              <th>Department</th>
              <th>Contact</th>
              <th>Assigned</th>
              <th class="text-right">Salary / Mo</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(function (t) {
              const cCount = courses.filter(function (c) { return c.teacherId === t.id; }).length;
              const clsCount = classes.filter(function (c) { return c.teacherId === t.id; }).length;
              return `
                <tr>
                  <td>
                    <div class="entity-cell">
                      ${UI.avatar(t.name, 'avatar-sm')}
                      <div class="entity-meta">
                        <strong>${UI.esc(t.name)}</strong>
                        <small>${UI.esc(t.id)} &bull; ${UI.esc(t.specialization || 'Faculty')}</small>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge badge-purple badge-no-dot">${UI.esc(t.department)}</span></td>
                  <td>
                    <div class="entity-meta">
                      <span>${UI.esc(t.email)}</span>
                      <small>${UI.esc(t.phone || '—')}</small>
                    </div>
                  </td>
                  <td>${cCount} course${cCount === 1 ? '' : 's'} &bull; ${clsCount} class${clsCount === 1 ? '' : 'es'}</td>
                  <td class="text-right fw-600">${UI.money(t.salary || 0)}</td>
                  <td>${UI.badge(t.status)}</td>
                  <td class="text-right">
                    <div class="table-actions">
                      <button type="button" class="icon-btn icon-btn-sm" title="Edit" data-edit="${UI.esc(t.id)}">${Icons.get('edit', 'svg-icon-sm')}</button>
                      <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" title="Delete" data-del="${UI.esc(t.id)}">${Icons.get('trash', 'svg-icon-sm')}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    wrap.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openFormModal(b.getAttribute('data-edit')); });
    });
    wrap.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', async function () {
        const id = b.getAttribute('data-del');
        const t = Store.getById('teachers', id);
        if (!t) return;
        const ok = await UI.confirm({ title: 'Delete Teacher', message: `Remove ${t.name} (${t.id}) from faculty?`, confirmLabel: 'Delete' });
        if (!ok) return;
        Store.remove('teachers', id, 'teacher', `Removed teacher ${t.name} (${t.id}).`);
        UI.toast('Teacher removed.', 'success');
        SMS.App.refreshCurrentPage();
      });
    });
  }

  function render(container) {
    const { Store, UI, Icons } = SMS;
    const departments = Array.from(new Set(Store.getAll('teachers').map(function (t) { return t.department; }).filter(Boolean))).sort();

    container.innerHTML = `
      <div class="section-stack">
        <div class="page-toolbar">
          <div class="toolbar-filters">
            <div class="search-field">
              <span class="search-icon">${Icons.get('search', 'svg-icon-sm')}</span>
              <input type="text" class="input" id="tch-search" placeholder="Search teachers, department, specialization..." value="${UI.esc(state.search)}" />
            </div>
            <select class="select select-inline" id="tch-dept-filter">
              <option value="">All Departments</option>
              ${departments.map(function (d) { return `<option value="${UI.esc(d)}" ${state.department === d ? 'selected' : ''}>${UI.esc(d)}</option>`; }).join('')}
            </select>
            <select class="select select-inline" id="tch-status-filter">
              <option value="">All Status</option>
              <option value="Active" ${state.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="On Leave" ${state.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
              <option value="Inactive" ${state.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="tch-export-btn">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
            <button type="button" class="btn btn-primary btn-sm" id="tch-add-btn">${Icons.get('plus', 'svg-icon-sm')} Add Teacher</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Faculty Directory</h2>
              <p class="card-subtitle">${Store.getAll('teachers').length} total teachers across ${departments.length} departments</p>
            </div>
          </div>
          <div id="teachers-table-wrap"></div>
        </div>
      </div>
    `;

    container.querySelector('#tch-search').addEventListener('input', function (e) { state.search = e.target.value; renderTable(container); });
    container.querySelector('#tch-dept-filter').addEventListener('change', function (e) { state.department = e.target.value; renderTable(container); });
    container.querySelector('#tch-status-filter').addEventListener('change', function (e) { state.status = e.target.value; renderTable(container); });
    container.querySelector('#tch-add-btn').addEventListener('click', function () { openFormModal(); });
    container.querySelector('#tch-export-btn').addEventListener('click', function () {
      const rows = getFiltered().map(function (t) { return [t.id, t.name, t.department, t.specialization, t.email, t.phone, t.hireDate, t.salary, t.status]; });
      UI.exportCSV('teachers-directory.csv', ['ID', 'Name', 'Department', 'Specialization', 'Email', 'Phone', 'Hire Date', 'Salary', 'Status'], rows);
    });

    renderTable(container);
  }

  function openFormModal(teacherId) {
    const { Store, UI } = SMS;
    const existing = teacherId ? Store.getById('teachers', teacherId) : null;
    const today = new Date().toISOString().slice(0, 10);

    UI.openModal({
      title: existing ? `Edit Teacher — ${existing.id}` : 'Add New Teacher',
      body: `
        <form id="teacher-form" class="form-grid">
          <div class="form-group span-2">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input class="input" name="name" required value="${UI.esc(existing ? existing.name : '')}" placeholder="e.g. Dr. Sarah Mitchell" />
          </div>
          <div class="form-group">
            <label class="form-label">Email <span class="req">*</span></label>
            <input class="input" type="email" name="email" required value="${UI.esc(existing ? existing.email : '')}" placeholder="name@educore.edu" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input class="input" name="phone" value="${UI.esc(existing ? existing.phone : '')}" placeholder="+1 555-310-0000" />
          </div>
          <div class="form-group">
            <label class="form-label">Department <span class="req">*</span></label>
            <input class="input" name="department" required value="${UI.esc(existing ? existing.department : '')}" placeholder="e.g. Mathematics" />
          </div>
          <div class="form-group">
            <label class="form-label">Specialization</label>
            <input class="input" name="specialization" value="${UI.esc(existing ? existing.specialization : '')}" placeholder="e.g. Calculus & Statistics" />
          </div>
          <div class="form-group">
            <label class="form-label">Monthly Salary</label>
            <input class="input" type="number" min="0" step="50" name="salary" value="${existing ? existing.salary : 5500}" />
          </div>
          <div class="form-group">
            <label class="form-label">Hire Date</label>
            <input class="input" type="date" name="hireDate" value="${UI.esc(existing ? existing.hireDate : today)}" />
          </div>
          <div class="form-group span-2">
            <label class="form-label">Status</label>
            <select class="select" name="status">
              <option value="Active" ${!existing || existing.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="On Leave" ${existing && existing.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
              <option value="Inactive" ${existing && existing.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
        <button type="button" class="btn btn-primary" id="save-teacher-btn">${existing ? 'Save Changes' : 'Add Teacher'}</button>
      `,
      onOpen: function (overlay, close) {
        const form = overlay.querySelector('#teacher-form');
        overlay.querySelector('#save-teacher-btn').addEventListener('click', function () {
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const payload = {
            name: String(fd.get('name')).trim(),
            email: String(fd.get('email')).trim(),
            phone: String(fd.get('phone')).trim(),
            department: String(fd.get('department')).trim(),
            specialization: String(fd.get('specialization')).trim(),
            salary: Number(fd.get('salary')) || 0,
            hireDate: String(fd.get('hireDate')),
            status: String(fd.get('status'))
          };
          if (existing) {
            Store.update('teachers', existing.id, payload, 'teacher', `Updated teacher profile for ${payload.name}.`);
            UI.toast('Teacher updated.', 'success');
          } else {
            payload.id = Store.generateId('TCH', 'teachers');
            Store.add('teachers', payload, 'teacher', `Added new teacher ${payload.name} (${payload.department}).`);
            UI.toast('Teacher added successfully.', 'success');
          }
          close();
          SMS.App.refreshCurrentPage();
        });
      }
    });
  }

  return {
    title: 'Teachers Management',
    subtitle: 'Manage faculty profiles, departments, class assignments, and compensation.',
    render,
    openFormModal
  };
})();
