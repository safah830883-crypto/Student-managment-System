/* ==========================================================================
   Page 2: Students Management (Full CRUD, Search, Filters, Sort, Profile)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.students = (function () {
  const state = {
    search: '',
    classId: '',
    status: '',
    gender: '',
    sortBy: 'name',
    sortDir: 'asc',
    page: 1,
    pageSize: 8
  };

  function getFiltered() {
    const list = SMS.Store.getAll('students').filter(function (s) {
      const q = state.search.trim().toLowerCase();
      if (q) {
        const hay = `${s.id} ${s.firstName} ${s.lastName} ${s.email} ${s.phone} ${s.guardianName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.classId && s.classId !== state.classId) return false;
      if (state.status && s.status !== state.status) return false;
      if (state.gender && s.gender !== state.gender) return false;
      return true;
    });

    list.sort(function (a, b) {
      let va = '';
      let vb = '';
      if (state.sortBy === 'name') {
        va = `${a.firstName} ${a.lastName}`.toLowerCase();
        vb = `${b.firstName} ${b.lastName}`.toLowerCase();
      } else if (state.sortBy === 'id') {
        va = a.id; vb = b.id;
      } else if (state.sortBy === 'class') {
        va = SMS.Store.className(a.classId).toLowerCase();
        vb = SMS.Store.className(b.classId).toLowerCase();
      } else if (state.sortBy === 'enrollDate') {
        va = a.enrollDate || ''; vb = b.enrollDate || '';
      }
      if (va < vb) return state.sortDir === 'asc' ? -1 : 1;
      if (va > vb) return state.sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }

  function renderTableBody(container) {
    const { Store, UI, Icons } = SMS;
    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * state.pageSize;
    const pageRows = filtered.slice(start, start + state.pageSize);

    const tbodyWrap = container.querySelector('#students-table-wrap');
    const summaryEl = container.querySelector('#students-count-label');
    if (summaryEl) summaryEl.textContent = `${filtered.length} student${filtered.length === 1 ? '' : 's'} found`;

    if (!filtered.length) {
      tbodyWrap.innerHTML = UI.emptyState(
        'users',
        'No students match your filters',
        'Try clearing search filters or enroll a new student.',
        '<button type="button" class="btn btn-primary btn-sm" id="empty-add-student">' + Icons.get('plus', 'svg-icon-sm') + ' Add Student</button>'
      );
      const emptyBtn = tbodyWrap.querySelector('#empty-add-student');
      if (emptyBtn) emptyBtn.addEventListener('click', function () { openFormModal(); });
      return;
    }

    const arrow = function (key) {
      if (state.sortBy !== key) return '';
      return state.sortDir === 'asc' ? ' ↑' : ' ↓';
    };

    tbodyWrap.innerHTML = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th class="sortable" data-sort="name">Student${arrow('name')}</th>
              <th class="sortable" data-sort="id">ID${arrow('id')}</th>
              <th class="sortable" data-sort="class">Class${arrow('class')}</th>
              <th>Guardian</th>
              <th class="sortable" data-sort="enrollDate">Enrolled${arrow('enrollDate')}</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${pageRows.map(function (s) {
              const fullName = `${s.firstName} ${s.lastName}`;
              return `
                <tr>
                  <td>
                    <div class="entity-cell">
                      ${UI.avatar(fullName, 'avatar-sm')}
                      <div class="entity-meta">
                        <strong>${UI.esc(fullName)}</strong>
                        <small>${UI.esc(s.email || s.phone || '—')}</small>
                      </div>
                    </div>
                  </td>
                  <td class="fw-600">${UI.esc(s.id)}</td>
                  <td><span class="badge badge-neutral badge-no-dot">${UI.esc(Store.className(s.classId))}</span></td>
                  <td>
                    <div class="entity-meta">
                      <span>${UI.esc(s.guardianName || '—')}</span>
                      <small>${UI.esc(s.guardianPhone || '')}</small>
                    </div>
                  </td>
                  <td>${UI.formatDate(s.enrollDate)}</td>
                  <td>${UI.badge(s.status)}</td>
                  <td class="text-right">
                    <div class="table-actions">
                      <button type="button" class="icon-btn icon-btn-sm" title="View profile" data-view="${UI.esc(s.id)}">${Icons.get('eye', 'svg-icon-sm')}</button>
                      <button type="button" class="icon-btn icon-btn-sm" title="Edit student" data-edit="${UI.esc(s.id)}">${Icons.get('edit', 'svg-icon-sm')}</button>
                      <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" title="Delete student" data-del="${UI.esc(s.id)}">${Icons.get('trash', 'svg-icon-sm')}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div class="pagination-bar">
        <span>Showing ${start + 1}–${Math.min(start + state.pageSize, filtered.length)} of ${filtered.length}</span>
        <div class="pagination-controls">
          <button type="button" class="btn btn-secondary btn-xs" id="stu-prev" ${state.page <= 1 ? 'disabled' : ''}>Prev</button>
          <span style="padding:0 6px;font-weight:600;">Page ${state.page} / ${totalPages}</span>
          <button type="button" class="btn btn-secondary btn-xs" id="stu-next" ${state.page >= totalPages ? 'disabled' : ''}>Next</button>
        </div>
      </div>
    `;

    tbodyWrap.querySelectorAll('[data-sort]').forEach(function (th) {
      th.addEventListener('click', function () {
        const key = th.getAttribute('data-sort');
        if (state.sortBy === key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else { state.sortBy = key; state.sortDir = 'asc'; }
        renderTableBody(container);
      });
    });

    const prev = tbodyWrap.querySelector('#stu-prev');
    const next = tbodyWrap.querySelector('#stu-next');
    if (prev) prev.addEventListener('click', function () { state.page--; renderTableBody(container); });
    if (next) next.addEventListener('click', function () { state.page++; renderTableBody(container); });

    tbodyWrap.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () { openProfileModal(b.getAttribute('data-view')); });
    });
    tbodyWrap.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openFormModal(b.getAttribute('data-edit')); });
    });
    tbodyWrap.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () { deleteStudent(b.getAttribute('data-del')); });
    });
  }

  function render(container) {
    const { Store, UI, Icons } = SMS;
    const classes = Store.getAll('classes');

    container.innerHTML = `
      <div class="section-stack">
        <div class="page-toolbar">
          <div class="toolbar-filters">
            <div class="search-field">
              <span class="search-icon">${Icons.get('search', 'svg-icon-sm')}</span>
              <input type="text" class="input" id="stu-search" placeholder="Search by name, ID, email, guardian..." value="${UI.esc(state.search)}" />
            </div>
            <select class="select select-inline" id="stu-class-filter">
              <option value="">All Classes</option>
              ${classes.map(function (c) {
                return `<option value="${UI.esc(c.id)}" ${state.classId === c.id ? 'selected' : ''}>${UI.esc(c.name)}</option>`;
              }).join('')}
            </select>
            <select class="select select-inline" id="stu-status-filter">
              <option value="">All Status</option>
              <option value="Active" ${state.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="Inactive" ${state.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
              <option value="Graduated" ${state.status === 'Graduated' ? 'selected' : ''}>Graduated</option>
              <option value="Suspended" ${state.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
            </select>
            <select class="select select-inline" id="stu-gender-filter">
              <option value="">All Genders</option>
              <option value="Female" ${state.gender === 'Female' ? 'selected' : ''}>Female</option>
              <option value="Male" ${state.gender === 'Male' ? 'selected' : ''}>Male</option>
            </select>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="stu-export-btn">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
            <button type="button" class="btn btn-primary btn-sm" id="stu-add-btn">${Icons.get('plus', 'svg-icon-sm')} Add Student</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Student Directory</h2>
              <p class="card-subtitle" id="students-count-label"></p>
            </div>
            <button type="button" class="link-btn" id="stu-clear-filters">Reset filters</button>
          </div>
          <div id="students-table-wrap"></div>
        </div>
      </div>
    `;

    container.querySelector('#stu-search').addEventListener('input', function (e) {
      state.search = e.target.value; state.page = 1; renderTableBody(container);
    });
    container.querySelector('#stu-class-filter').addEventListener('change', function (e) {
      state.classId = e.target.value; state.page = 1; renderTableBody(container);
    });
    container.querySelector('#stu-status-filter').addEventListener('change', function (e) {
      state.status = e.target.value; state.page = 1; renderTableBody(container);
    });
    container.querySelector('#stu-gender-filter').addEventListener('change', function (e) {
      state.gender = e.target.value; state.page = 1; renderTableBody(container);
    });
    container.querySelector('#stu-clear-filters').addEventListener('click', function () {
      state.search = ''; state.classId = ''; state.status = ''; state.gender = ''; state.page = 1;
      render(container);
    });
    container.querySelector('#stu-add-btn').addEventListener('click', function () { openFormModal(); });
    container.querySelector('#stu-export-btn').addEventListener('click', function () {
      const rows = getFiltered().map(function (s) {
        return [s.id, s.firstName, s.lastName, s.gender, s.dob, s.email, s.phone, Store.className(s.classId), s.guardianName, s.guardianPhone, s.enrollDate, s.status];
      });
      UI.exportCSV('students-directory.csv', ['ID', 'First Name', 'Last Name', 'Gender', 'DOB', 'Email', 'Phone', 'Class', 'Guardian', 'Guardian Phone', 'Enrolled', 'Status'], rows);
    });

    renderTableBody(container);
  }

  function openFormModal(studentId) {
    const { Store, UI } = SMS;
    const existing = studentId ? Store.getById('students', studentId) : null;
    const classes = Store.getAll('classes');
    const today = new Date().toISOString().slice(0, 10);

    UI.openModal({
      title: existing ? `Edit Student — ${existing.id}` : 'Enroll New Student',
      size: 'lg',
      body: `
        <form id="student-form" class="form-grid">
          <div class="form-group">
            <label class="form-label">First Name <span class="req">*</span></label>
            <input class="input" name="firstName" required value="${UI.esc(existing ? existing.firstName : '')}" placeholder="e.g. Amina" />
          </div>
          <div class="form-group">
            <label class="form-label">Last Name <span class="req">*</span></label>
            <input class="input" name="lastName" required value="${UI.esc(existing ? existing.lastName : '')}" placeholder="e.g. Yusuf" />
          </div>
          <div class="form-group">
            <label class="form-label">Gender <span class="req">*</span></label>
            <select class="select" name="gender" required>
              <option value="Female" ${existing && existing.gender === 'Female' ? 'selected' : ''}>Female</option>
              <option value="Male" ${existing && existing.gender === 'Male' ? 'selected' : ''}>Male</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Date of Birth</label>
            <input class="input" type="date" name="dob" value="${UI.esc(existing ? existing.dob : '2010-01-01')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input class="input" type="email" name="email" value="${UI.esc(existing ? existing.email : '')}" placeholder="student@educore.edu" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input class="input" name="phone" value="${UI.esc(existing ? existing.phone : '')}" placeholder="+1 555-000-0000" />
          </div>
          <div class="form-group">
            <label class="form-label">Class <span class="req">*</span></label>
            <select class="select" name="classId" required>
              ${classes.map(function (c) {
                return `<option value="${UI.esc(c.id)}" ${existing && existing.classId === c.id ? 'selected' : ''}>${UI.esc(c.name)}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select class="select" name="status">
              <option value="Active" ${!existing || existing.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="Inactive" ${existing && existing.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
              <option value="Graduated" ${existing && existing.status === 'Graduated' ? 'selected' : ''}>Graduated</option>
              <option value="Suspended" ${existing && existing.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Guardian Name</label>
            <input class="input" name="guardianName" value="${UI.esc(existing ? existing.guardianName : '')}" placeholder="Parent / guardian full name" />
          </div>
          <div class="form-group">
            <label class="form-label">Guardian Phone</label>
            <input class="input" name="guardianPhone" value="${UI.esc(existing ? existing.guardianPhone : '')}" placeholder="+1 555-000-0000" />
          </div>
          <div class="form-group">
            <label class="form-label">Enrollment Date</label>
            <input class="input" type="date" name="enrollDate" value="${UI.esc(existing ? existing.enrollDate : today)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Address</label>
            <input class="input" name="address" value="${UI.esc(existing ? existing.address : '')}" placeholder="Street address" />
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
        <button type="button" class="btn btn-primary" id="save-student-btn">${existing ? 'Save Changes' : 'Enroll Student'}</button>
      `,
      onOpen: function (overlay, close) {
        const form = overlay.querySelector('#student-form');
        overlay.querySelector('#save-student-btn').addEventListener('click', function () {
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const payload = {
            firstName: String(fd.get('firstName')).trim(),
            lastName: String(fd.get('lastName')).trim(),
            gender: String(fd.get('gender')),
            dob: String(fd.get('dob')),
            email: String(fd.get('email')).trim(),
            phone: String(fd.get('phone')).trim(),
            classId: String(fd.get('classId')),
            status: String(fd.get('status')),
            guardianName: String(fd.get('guardianName')).trim(),
            guardianPhone: String(fd.get('guardianPhone')).trim(),
            enrollDate: String(fd.get('enrollDate')),
            address: String(fd.get('address')).trim()
          };
          if (existing) {
            Store.update('students', existing.id, payload, 'student', `Updated student record for ${payload.firstName} ${payload.lastName}.`);
            UI.toast('Student record updated.', 'success');
          } else {
            payload.id = Store.generateId('STU', 'students');
            Store.add('students', payload, 'student', `Enrolled new student ${payload.firstName} ${payload.lastName} into ${Store.className(payload.classId)}.`);
            UI.toast('Student enrolled successfully.', 'success');
          }
          close();
          SMS.App.refreshCurrentPage();
        });
      }
    });
  }

  function openProfileModal(studentId) {
    const { Store, UI } = SMS;
    const s = Store.getById('students', studentId);
    if (!s) return;
    const fullName = `${s.firstName} ${s.lastName}`;
    const att = Store.getAll('attendance').filter(function (a) { return a.studentId === s.id; });
    const grades = Store.getAll('grades').filter(function (g) { return g.studentId === s.id; });
    const invoices = Store.getAll('payments').filter(function (p) { return p.studentId === s.id; });
    const presentCount = att.filter(function (a) { return a.status === 'Present' || a.status === 'Late'; }).length;
    const attRate = att.length ? Math.round((presentCount / att.length) * 100) : 0;

    UI.openModal({
      title: 'Student Profile',
      size: 'lg',
      body: `
        <div class="profile-banner">
          ${UI.avatar(fullName, 'avatar-lg')}
          <div class="profile-info">
            <h3>${UI.esc(fullName)}</h3>
            <p>${UI.esc(s.id)} &bull; ${UI.esc(Store.className(s.classId))} &bull; Enrolled ${UI.formatDate(s.enrollDate)}</p>
          </div>
          ${UI.badge(s.status)}
        </div>

        <div class="tabs" style="margin-bottom:16px;">
          <button type="button" class="tab-btn active" data-ptab="overview">Overview</button>
          <button type="button" class="tab-btn" data-ptab="grades">Grades (${grades.length})</button>
          <button type="button" class="tab-btn" data-ptab="attendance">Attendance (${attRate}%)</button>
          <button type="button" class="tab-btn" data-ptab="fees">Fees (${invoices.length})</button>
        </div>

        <div id="profile-tab-overview">
          <div class="detail-grid">
            <div class="detail-item"><label>Email</label><span>${UI.esc(s.email || '—')}</span></div>
            <div class="detail-item"><label>Phone</label><span>${UI.esc(s.phone || '—')}</span></div>
            <div class="detail-item"><label>Gender</label><span>${UI.esc(s.gender || '—')}</span></div>
            <div class="detail-item"><label>Date of Birth</label><span>${UI.formatDate(s.dob)}</span></div>
            <div class="detail-item"><label>Guardian</label><span>${UI.esc(s.guardianName || '—')}</span></div>
            <div class="detail-item"><label>Guardian Phone</label><span>${UI.esc(s.guardianPhone || '—')}</span></div>
            <div class="detail-item" style="grid-column:1/-1;"><label>Address</label><span>${UI.esc(s.address || '—')}</span></div>
          </div>
        </div>

        <div id="profile-tab-grades" hidden>
          ${grades.length ? `
            <table class="data-table" style="min-width:100%;">
              <thead><tr><th>Course</th><th>Term</th><th class="text-right">Score</th><th>Grade</th></tr></thead>
              <tbody>
                ${grades.map(function (g) {
                  const info = Store.computeGradeInfo(g.score, g.maxScore);
                  return `<tr><td class="fw-600">${UI.esc(Store.courseName(g.courseId))}</td><td>${UI.esc(g.term)}</td><td class="text-right">${g.score}/${g.maxScore} (${info.percentage}%)</td><td>${UI.gradeBadge(info.grade)}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
          ` : '<p class="text-muted">No grade records yet.</p>'}
        </div>

        <div id="profile-tab-attendance" hidden>
          ${att.length ? `
            <p class="text-muted" style="margin-top:0;">Attendance rate: <strong>${attRate}%</strong> (${presentCount} of ${att.length} sessions present/late)</p>
            <table class="data-table" style="min-width:100%;">
              <thead><tr><th>Date</th><th>Status</th><th>Note</th></tr></thead>
              <tbody>
                ${att.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (a) {
                  return `<tr><td>${UI.formatDate(a.date)}</td><td>${UI.badge(a.status)}</td><td>${UI.esc(a.note || '—')}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
          ` : '<p class="text-muted">No attendance records yet.</p>'}
        </div>

        <div id="profile-tab-fees" hidden>
          ${invoices.length ? `
            <table class="data-table" style="min-width:100%;">
              <thead><tr><th>Invoice</th><th>Title</th><th class="text-right">Amount</th><th class="text-right">Paid</th><th>Status</th></tr></thead>
              <tbody>
                ${invoices.map(function (p) {
                  return `<tr><td class="fw-600">${UI.esc(p.id)}</td><td>${UI.esc(p.title)}</td><td class="text-right">${UI.money(p.amount)}</td><td class="text-right">${UI.money(p.paidAmount)}</td><td>${UI.badge(Store.getPaymentStatus(p))}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
          ` : '<p class="text-muted">No fee invoices yet.</p>'}
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Close</button>
        <button type="button" class="btn btn-primary" id="profile-edit-btn">Edit Student</button>
      `,
      onOpen: function (overlay, close) {
        overlay.querySelectorAll('[data-ptab]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const target = btn.getAttribute('data-ptab');
            overlay.querySelectorAll('[data-ptab]').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            ['overview', 'grades', 'attendance', 'fees'].forEach(function (name) {
              overlay.querySelector('#profile-tab-' + name).hidden = (name !== target);
            });
          });
        });
        overlay.querySelector('#profile-edit-btn').addEventListener('click', function () {
          close();
          openFormModal(s.id);
        });
      }
    });
  }

  async function deleteStudent(id) {
    const s = SMS.Store.getById('students', id);
    if (!s) return;
    const ok = await SMS.UI.confirm({
      title: 'Delete Student',
      message: `Are you sure you want to delete ${s.firstName} ${s.lastName} (${s.id})? This action cannot be undone.`,
      confirmLabel: 'Delete Student'
    });
    if (!ok) return;
    SMS.Store.remove('students', id, 'student', `Deleted student record ${s.firstName} ${s.lastName} (${s.id}).`);
    SMS.UI.toast('Student deleted.', 'success');
    SMS.App.refreshCurrentPage();
  }

  return {
    title: 'Students Management',
    subtitle: 'Enroll, search, filter, view profiles, and manage student records.',
    render,
    openFormModal,
    openProfileModal
  };
})();
