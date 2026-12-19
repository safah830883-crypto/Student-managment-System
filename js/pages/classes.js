/* ==========================================================================
   Page 5: Classes Management (Classrooms, Homeroom Teachers & Rosters)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.classes = (function () {
  const state = { search: '', status: '' };

  function renderGrid(container) {
    const { Store, UI, Icons } = SMS;
    const students = Store.getAll('students');
    const classes = Store.getAll('classes').filter(function (c) {
      const q = state.search.trim().toLowerCase();
      if (q) {
        const hay = `${c.id} ${c.name} ${c.level} ${c.room} ${Store.teacherName(c.teacherId)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.status && c.status !== state.status) return false;
      return true;
    });

    const wrap = container.querySelector('#classes-grid-wrap');
    wrap.innerHTML = classes.length ? `
      <div class="grid grid-2">
        ${classes.map(function (c) {
          const enrolled = students.filter(function (s) { return s.classId === c.id; });
          const cap = Math.max(1, Number(c.capacity) || 30);
          const pct = Math.min(100, Math.round((enrolled.length / cap) * 100));
          const progCls = pct >= 90 ? 'progress-danger' : pct >= 70 ? 'progress-warning' : 'progress-primary';
          return `
            <div class="entity-card">
              <div class="entity-card-top">
                <div>
                  <span class="badge badge-info badge-no-dot" style="margin-bottom:6px;">${UI.esc(c.level)}</span>
                  <h3>${UI.esc(c.name)}</h3>
                </div>
                ${UI.badge(c.status)}
              </div>
              <div class="entity-card-meta">
                <div>${Icons.get('user-check', 'svg-icon-sm')} <span>Homeroom: <strong>${UI.esc(Store.teacherName(c.teacherId))}</strong></span></div>
                <div>${Icons.get('map-pin', 'svg-icon-sm')} <span>${UI.esc(c.room || 'Room TBA')}</span></div>
                <div>${Icons.get('clock', 'svg-icon-sm')} <span>${UI.esc(c.schedule || 'Schedule TBA')}</span></div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
                  <span class="text-muted">Capacity</span>
                  <strong>${enrolled.length} / ${cap} students (${pct}%)</strong>
                </div>
                <div class="progress"><div class="progress-fill ${progCls}" style="width:${pct}%"></div></div>
              </div>
              <div class="entity-card-footer">
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-soft btn-xs" data-roster="${UI.esc(c.id)}">${Icons.get('users', 'svg-icon-sm')} Roster (${enrolled.length})</button>
                  <button type="button" class="btn btn-secondary btn-xs" data-take-att="${UI.esc(c.id)}">${Icons.get('calendar-check', 'svg-icon-sm')} Attendance</button>
                </div>
                <div class="table-actions">
                  <button type="button" class="icon-btn icon-btn-sm" data-edit="${UI.esc(c.id)}">${Icons.get('edit', 'svg-icon-sm')}</button>
                  <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" data-del="${UI.esc(c.id)}">${Icons.get('trash', 'svg-icon-sm')}</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    ` : `<div class="card">${UI.emptyState('layers', 'No classes found', 'Create a class to start grouping students.')}</div>`;

    wrap.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openFormModal(b.getAttribute('data-edit')); });
    });
    wrap.querySelectorAll('[data-roster]').forEach(function (b) {
      b.addEventListener('click', function () { openRosterModal(b.getAttribute('data-roster')); });
    });
    wrap.querySelectorAll('[data-take-att]').forEach(function (b) {
      b.addEventListener('click', function () {
        SMS.Pages.attendance.setSelectedClass(b.getAttribute('data-take-att'));
        SMS.App.navigate('attendance');
      });
    });
    wrap.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', async function () {
        const id = b.getAttribute('data-del');
        const c = Store.getById('classes', id);
        if (!c) return;
        const ok = await UI.confirm({ title: 'Delete Class', message: `Delete class "${c.name}"? Students in this class will remain in the system.`, confirmLabel: 'Delete' });
        if (!ok) return;
        Store.remove('classes', id, 'class', `Deleted class ${c.name}.`);
        UI.toast('Class deleted.', 'success');
        SMS.App.refreshCurrentPage();
      });
    });
  }

  function render(container) {
    const { UI, Icons } = SMS;

    container.innerHTML = `
      <div class="section-stack">
        <div class="page-toolbar">
          <div class="toolbar-filters">
            <div class="search-field">
              <span class="search-icon">${Icons.get('search', 'svg-icon-sm')}</span>
              <input type="text" class="input" id="cls-search" placeholder="Search classes, rooms, teachers..." value="${UI.esc(state.search)}" />
            </div>
            <select class="select select-inline" id="cls-status-filter">
              <option value="">All Status</option>
              <option value="Active" ${state.status === 'Active' ? 'selected' : ''}>Active</option>
              <option value="Inactive" ${state.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
            </select>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-primary btn-sm" id="cls-add-btn">${Icons.get('plus', 'svg-icon-sm')} Add Class</button>
          </div>
        </div>

        <div id="classes-grid-wrap"></div>
      </div>
    `;

    container.querySelector('#cls-search').addEventListener('input', function (e) { state.search = e.target.value; renderGrid(container); });
    container.querySelector('#cls-status-filter').addEventListener('change', function (e) { state.status = e.target.value; renderGrid(container); });
    container.querySelector('#cls-add-btn').addEventListener('click', function () { openFormModal(); });

    renderGrid(container);
  }

  function openRosterModal(classId) {
    const { Store, UI } = SMS;
    const c = Store.getById('classes', classId);
    if (!c) return;
    const roster = Store.getAll('students').filter(function (s) { return s.classId === c.id; });
    UI.openModal({
      title: `${c.name} — Student Roster`,
      size: 'lg',
      body: roster.length ? `
        <table class="data-table" style="min-width:100%;">
          <thead><tr><th>Student</th><th>ID</th><th>Contact</th><th>Status</th></tr></thead>
          <tbody>
            ${roster.map(function (s) {
              return `
                <tr>
                  <td>
                    <div class="entity-cell">
                      ${UI.avatar(s.firstName + ' ' + s.lastName, 'avatar-sm')}
                      <div class="entity-meta"><strong>${UI.esc(s.firstName + ' ' + s.lastName)}</strong><small>${UI.esc(s.gender)}</small></div>
                    </div>
                  </td>
                  <td class="fw-600">${UI.esc(s.id)}</td>
                  <td>${UI.esc(s.email || s.phone || '—')}</td>
                  <td>${UI.badge(s.status)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      ` : '<p class="text-muted">No students are currently enrolled in this class.</p>'
    });
  }

  function openFormModal(classId) {
    const { Store, UI } = SMS;
    const existing = classId ? Store.getById('classes', classId) : null;
    const teachers = Store.getAll('teachers');

    UI.openModal({
      title: existing ? `Edit Class — ${existing.name}` : 'Create New Class',
      body: `
        <form id="class-form" class="form-grid">
          <div class="form-group">
            <label class="form-label">Class Name <span class="req">*</span></label>
            <input class="input" name="name" required value="${UI.esc(existing ? existing.name : '')}" placeholder="e.g. Grade 11 - B" />
          </div>
          <div class="form-group">
            <label class="form-label">Level <span class="req">*</span></label>
            <input class="input" name="level" required value="${UI.esc(existing ? existing.level : 'Grade 10')}" placeholder="e.g. Grade 10" />
          </div>
          <div class="form-group">
            <label class="form-label">Room / Location</label>
            <input class="input" name="room" value="${UI.esc(existing ? existing.room : '')}" placeholder="e.g. Block A - 102" />
          </div>
          <div class="form-group">
            <label class="form-label">Capacity</label>
            <input class="input" type="number" min="1" max="200" name="capacity" value="${existing ? existing.capacity : 30}" />
          </div>
          <div class="form-group">
            <label class="form-label">Homeroom Teacher</label>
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
            <input class="input" name="schedule" value="${UI.esc(existing ? existing.schedule : 'Mon–Fri, 08:00–13:30')}" placeholder="e.g. Mon–Fri, 08:00–13:30" />
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
        <button type="button" class="btn btn-primary" id="save-class-btn">${existing ? 'Save Changes' : 'Create Class'}</button>
      `,
      onOpen: function (overlay, close) {
        const form = overlay.querySelector('#class-form');
        overlay.querySelector('#save-class-btn').addEventListener('click', function () {
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const payload = {
            name: String(fd.get('name')).trim(),
            level: String(fd.get('level')).trim(),
            room: String(fd.get('room')).trim(),
            capacity: Number(fd.get('capacity')) || 30,
            teacherId: String(fd.get('teacherId')),
            schedule: String(fd.get('schedule')).trim(),
            status: String(fd.get('status'))
          };
          if (existing) {
            Store.update('classes', existing.id, payload, 'class', `Updated class ${payload.name}.`);
            UI.toast('Class updated.', 'success');
          } else {
            payload.id = 'CLS-' + Date.now().toString().slice(-4);
            Store.add('classes', payload, 'class', `Created new class ${payload.name}.`);
            UI.toast('Class created.', 'success');
          }
          close();
          SMS.App.refreshCurrentPage();
        });
      }
    });
  }

  return {
    title: 'Classes Management',
    subtitle: 'Manage class sections, capacities, rooms, homeroom teachers, and student rosters.',
    render,
    openFormModal
  };
})();
