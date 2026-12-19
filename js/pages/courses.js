/* ==========================================================================
   Page 4: Courses Management (Card & Table Views + Full CRUD)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.courses = (function () {
  const state = { search: '', department: '', status: '', view: 'grid' };

  function getFiltered() {
    return SMS.Store.getAll('courses').filter(function (c) {
      const q = state.search.trim().toLowerCase();
      if (q) {
        const hay = `${c.code} ${c.name} ${c.department} ${c.level} ${SMS.Store.teacherName(c.teacherId)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.department && c.department !== state.department) return false;
      if (state.status && c.status !== state.status) return false;
      return true;
    });
  }

  function renderList(container) {
    const { Store, UI, Icons } = SMS;
    const rows = getFiltered();
    const wrap = container.querySelector('#courses-list-wrap');
    const grades = Store.getAll('grades');

    if (!rows.length) {
      wrap.innerHTML = `<div class="card">${UI.emptyState('book-open', 'No courses found', 'Try adjusting filters or create a new course.')}</div>`;
      return;
    }

    if (state.view === 'grid') {
      wrap.innerHTML = `
        <div class="grid grid-3">
          ${rows.map(function (c) {
            const assessed = grades.filter(function (g) { return g.courseId === c.id; }).length;
            return `
              <div class="entity-card">
                <div class="entity-card-top">
                  <span class="badge badge-primary badge-no-dot">${UI.esc(c.code)}</span>
                  ${UI.badge(c.status)}
                </div>
                <div>
                  <h3>${UI.esc(c.name)}</h3>
                  <p class="text-muted" style="margin:5px 0 0;font-size:12.5px;line-height:1.45;">${UI.esc(c.description || 'No description provided.')}</p>
                </div>
                <div class="entity-card-meta">
                  <div>${Icons.get('user-check', 'svg-icon-sm')} <span>${UI.esc(Store.teacherName(c.teacherId))}</span></div>
                  <div>${Icons.get('layers', 'svg-icon-sm')} <span>${UI.esc(c.department)} &bull; ${UI.esc(c.level)} &bull; ${c.credits} credits</span></div>
                  <div>${Icons.get('clock', 'svg-icon-sm')} <span>${UI.esc(c.schedule || 'Schedule TBA')}</span></div>
                </div>
                <div class="entity-card-footer">
                  <small class="text-muted">${assessed} grade record${assessed === 1 ? '' : 's'}</small>
                  <div class="table-actions">
                    <button type="button" class="icon-btn icon-btn-sm" title="Edit course" data-edit="${UI.esc(c.id)}">${Icons.get('edit', 'svg-icon-sm')}</button>
                    <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" title="Delete course" data-del="${UI.esc(c.id)}">${Icons.get('trash', 'svg-icon-sm')}</button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      wrap.innerHTML = `
        <div class="card">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Course Name</th>
                  <th>Department</th>
                  <th>Instructor</th>
                  <th>Level</th>
                  <th class="text-center">Credits</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(function (c) {
                  return `
                    <tr>
                      <td><span class="badge badge-primary badge-no-dot">${UI.esc(c.code)}</span></td>
                      <td class="fw-600">${UI.esc(c.name)}</td>
                      <td>${UI.esc(c.department)}</td>
                      <td>${UI.esc(Store.teacherName(c.teacherId))}</td>
                      <td>${UI.esc(c.level)}</td>
                      <td class="text-center fw-600">${c.credits}</td>
                      <td>${UI.esc(c.schedule || '—')}</td>
                      <td>${UI.badge(c.status)}</td>
                      <td class="text-right">
                        <div class="table-actions">
                          <button type="button" class="icon-btn icon-btn-sm" data-edit="${UI.esc(c.id)}">${Icons.get('edit', 'svg-icon-sm')}</button>
                          <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-del="${UI.esc(c.id)}">${Icons.get('trash', 'svg-icon-sm')}</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    wrap.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openFormModal(b.getAttribute('data-edit')); });
    });
    wrap.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', async function () {
        const id = b.getAttribute('data-del');
        const c = Store.getById('courses', id);
        if (!c) return;
        const ok = await UI.confirm({ title: 'Delete Course', message: `Delete "${c.name}" (${c.code})?`, confirmLabel: 'Delete' });
        if (!ok) return;
        Store.remove('courses', id, 'course', `Deleted course ${c.name} (${c.code}).`);
        UI.toast('Course deleted.', 'success');
        SMS.App.refreshCurrentPage();
      });
    });
  }

  function render(container) {
    const { Store, UI, Icons } = SMS;
    const departments = Array.from(new Set(Store.getAll('courses').map(function (c) { return c.department; }).filter(Boolean))).sort();

    container.innerHTML = `
      <div class="section-stack">
        <div class="page-toolbar">
          <div class="toolbar-filters">
            <div class="search-field">
              <span class="search-icon">${Icons.get('search', 'svg-icon-sm')}</span>
              <input type="text" class="input" id="crs-search" placeholder="Search courses by code, title, instructor..." value="${UI.esc(state.search)}" />
            </div>
            <select class="select select-inline" id="crs-dept-filter">
              <option value="">All Departments</option>
              ${departments.map(function (d) { return `<option value="${UI.esc(d)}" ${state.department === d ? 'selected' : ''}>${UI.esc(d)}</option>`; }).join('')}
            </select>
            <select class="select select-inline" id="crs-status-filter">
              <option value="">All Status</option>
              <option value="Active" ${state.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="Inactive" ${state.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <div class="toolbar-actions">
            <div class="segmented" role="group" aria-label="View mode">
              <button type="button" class="${state.view === 'grid' ? 'active' : ''}" data-view="grid">${Icons.get('grid', 'svg-icon-sm')} Cards</button>
              <button type="button" class="${state.view === 'table' ? 'active' : ''}" data-view="table">${Icons.get('list', 'svg-icon-sm')} Table</button>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="crs-add-btn">${Icons.get('plus', 'svg-icon-sm')} Add Course</button>
          </div>
        </div>
        <div id="courses-list-wrap"></div>
      </div>
    `;

    container.querySelector('#crs-search').addEventListener('input', function (e) { state.search = e.target.value; renderList(container); });
    container.querySelector('#crs-dept-filter').addEventListener('change', function (e) { state.department = e.target.value; renderList(container); });
    container.querySelector('#crs-status-filter').addEventListener('change', function (e) { state.status = e.target.value; renderList(container); });
    container.querySelector('#crs-add-btn').addEventListener('click', function () { openFormModal(); });
    container.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.view = b.getAttribute('data-view');
        container.querySelectorAll('[data-view]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        renderList(container);
      });
    });

    renderList(container);
  }

  function openFormModal(courseId) {
    const { Store, UI } = SMS;
    const existing = courseId ? Store.getById('courses', courseId) : null;
    const teachers = Store.getAll('teachers');

    UI.openModal({
      title: existing ? `Edit Course — ${existing.code}` : 'Create New Course',
      body: `
        <form id="course-form" class="form-grid">
          <div class="form-group">
            <label class="form-label">Course Code <span class="req">*</span></label>
            <input class="input" name="code" required value="${UI.esc(existing ? existing.code : '')}" placeholder="e.g. MATH-102" />
          </div>
          <div class="form-group">
            <label class="form-label">Credits</label>
            <input class="input" type="number" min="1" max="10" name="credits" value="${existing ? existing.credits : 3}" />
          </div>
          <div class="form-group span-2">
            <label class="form-label">Course Name <span class="req">*</span></label>
            <input class="input" name="name" required value="${UI.esc(existing ? existing.name : '')}" placeholder="e.g. Linear Algebra" />
          </div>
          <div class="form-group">
            <label class="form-label">Department <span class="req">*</span></label>
            <input class="input" name="department" required value="${UI.esc(existing ? existing.department : '')}" placeholder="e.g. Mathematics" />
          </div>
          <div class="form-group">
            <label class="form-label">Grade Level</label>
            <input class="input" name="level" value="${UI.esc(existing ? existing.level : 'Grade 10')}" placeholder="e.g. Grade 10" />
          </div>
          <div class="form-group">
            <label class="form-label">Instructor</label>
            <select class="select" name="teacherId">
              <option value="">Unassigned</option>
              ${teachers.map(function (t) {
                return `<option value="${UI.esc(t.id)}" ${existing && existing.teacherId === t.id ? 'selected' : ''}>${UI.esc(t.name)}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select class="select" name="status">
              <option value="Active" ${!existing || existing.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="Inactive" ${existing && existing.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <div class="form-group span-2">
            <label class="form-label">Schedule</label>
            <input class="input" name="schedule" value="${UI.esc(existing ? existing.schedule : '')}" placeholder="e.g. Mon/Wed/Fri 09:00" />
          </div>
          <div class="form-group span-2">
            <label class="form-label">Description</label>
            <textarea class="textarea" name="description" placeholder="Brief summary of topics covered...">${UI.esc(existing ? existing.description : '')}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
        <button type="button" class="btn btn-primary" id="save-course-btn">${existing ? 'Save Changes' : 'Create Course'}</button>
      `,
      onOpen: function (overlay, close) {
        const form = overlay.querySelector('#course-form');
        overlay.querySelector('#save-course-btn').addEventListener('click', function () {
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const payload = {
            code: String(fd.get('code')).trim().toUpperCase(),
            name: String(fd.get('name')).trim(),
            department: String(fd.get('department')).trim(),
            level: String(fd.get('level')).trim(),
            credits: Number(fd.get('credits')) || 3,
            teacherId: String(fd.get('teacherId')),
            schedule: String(fd.get('schedule')).trim(),
            description: String(fd.get('description')).trim(),
            status: String(fd.get('status'))
          };
          if (existing) {
            Store.update('courses', existing.id, payload, 'course', `Updated course ${payload.name} (${payload.code}).`);
            UI.toast('Course updated.', 'success');
          } else {
            payload.id = Store.generateId('CRS', 'courses');
            Store.add('courses', payload, 'course', `Created new course ${payload.name} (${payload.code}).`);
            UI.toast('Course created.', 'success');
          }
          close();
          SMS.App.refreshCurrentPage();
        });
      }
    });
  }

  return {
    title: 'Courses Management',
    subtitle: 'Organize curriculum, assign instructors, and manage course schedules.',
    render,
    openFormModal
  };
})();
