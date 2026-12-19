/* ==========================================================================
   Page 6: Attendance Management (Daily Marking + History & Analytics)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.attendance = (function () {
  const state = {
    tab: 'mark',
    classId: '',
    date: new Date().toISOString().slice(0, 10),
    draft: {}
  };

  function setSelectedClass(id) {
    state.classId = id;
    state.tab = 'mark';
  }

  function loadDraftForSelection() {
    const { Store } = SMS;
    const students = Store.getAll('students').filter(function (s) { return s.classId === state.classId; });
    const existing = Store.getAll('attendance').filter(function (a) {
      return a.classId === state.classId && a.date === state.date;
    });
    state.draft = {};
    students.forEach(function (s) {
      const rec = existing.find(function (r) { return r.studentId === s.id; });
      state.draft[s.id] = {
        status: rec ? rec.status : 'Present',
        note: rec ? (rec.note || '') : ''
      };
    });
    return existing.length > 0;
  }

  function updateSummaryBadges(container) {
    const counts = { Present: 0, Absent: 0, Late: 0, Excused: 0 };
    Object.keys(state.draft).forEach(function (sid) {
      const st = state.draft[sid].status;
      if (counts[st] !== undefined) counts[st]++;
    });
    const elP = container.querySelector('#att-cnt-present');
    const elA = container.querySelector('#att-cnt-absent');
    const elL = container.querySelector('#att-cnt-late');
    const elE = container.querySelector('#att-cnt-excused');
    if (elP) elP.textContent = counts.Present;
    if (elA) elA.textContent = counts.Absent;
    if (elL) elL.textContent = counts.Late;
    if (elE) elE.textContent = counts.Excused;
  }

  function renderMarkTab(container) {
    const { Store, UI, Icons } = SMS;
    const classes = Store.getAll('classes');
    if (!state.classId && classes.length) state.classId = classes[0].id;
    const alreadySaved = loadDraftForSelection();
    const students = Store.getAll('students').filter(function (s) { return s.classId === state.classId; });

    const body = container.querySelector('#attendance-tab-body');
    body.innerHTML = `
      <div class="section-stack" style="gap:16px;">
        <div class="card">
          <div class="card-body">
            <div class="page-toolbar">
              <div class="toolbar-filters">
                <div class="form-group" style="min-width:190px;">
                  <label class="form-label">Class</label>
                  <select class="select" id="att-class-select">
                    ${classes.map(function (c) {
                      return `<option value="${UI.esc(c.id)}" ${state.classId === c.id ? 'selected' : ''}>${UI.esc(c.name)}</option>`;
                    }).join('')}
                  </select>
                </div>
                <div class="form-group" style="min-width:170px;">
                  <label class="form-label">Date</label>
                  <input type="date" class="input" id="att-date-select" value="${UI.esc(state.date)}" />
                </div>
              </div>
              <div class="toolbar-actions" style="align-self:flex-end;">
                <button type="button" class="btn btn-secondary btn-sm" id="att-all-present">${Icons.get('check', 'svg-icon-sm')} All Present</button>
                <button type="button" class="btn btn-secondary btn-sm" id="att-all-absent">All Absent</button>
                <button type="button" class="btn btn-primary btn-sm" id="att-save-btn">${Icons.get('save', 'svg-icon-sm')} Save Attendance</button>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-4">
          <div class="kpi-card"><div><div class="kpi-label">Present</div><div class="kpi-value" id="att-cnt-present" style="color:var(--success)">0</div></div><div class="kpi-icon tone-success">${Icons.get('check-circle')}</div></div>
          <div class="kpi-card"><div><div class="kpi-label">Absent</div><div class="kpi-value" id="att-cnt-absent" style="color:var(--danger)">0</div></div><div class="kpi-icon tone-danger">${Icons.get('alert-circle')}</div></div>
          <div class="kpi-card"><div><div class="kpi-label">Late</div><div class="kpi-value" id="att-cnt-late" style="color:var(--warning)">0</div></div><div class="kpi-icon tone-warning">${Icons.get('clock')}</div></div>
          <div class="kpi-card"><div><div class="kpi-label">Excused</div><div class="kpi-value" id="att-cnt-excused" style="color:var(--info)">0</div></div><div class="kpi-icon tone-info">${Icons.get('file-text')}</div></div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${UI.esc(Store.className(state.classId))} — ${UI.formatDate(state.date)}</h2>
              <p class="card-subtitle">${alreadySaved ? 'Loaded previously saved attendance. Edit and click Save to update.' : 'Not saved yet for this date. Review and click Save Attendance.'}</p>
            </div>
            ${alreadySaved ? '<span class="badge badge-success">Saved</span>' : '<span class="badge badge-warning">Draft</span>'}
          </div>
          <div class="card-body card-body-flush">
            ${students.length ? `
              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>ID</th>
                      <th>Status</th>
                      <th>Remarks / Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${students.map(function (s) {
                      const d = state.draft[s.id] || { status: 'Present', note: '' };
                      return `
                        <tr data-sid="${UI.esc(s.id)}">
                          <td>
                            <div class="entity-cell">
                              ${UI.avatar(s.firstName + ' ' + s.lastName, 'avatar-sm')}
                              <strong>${UI.esc(s.firstName + ' ' + s.lastName)}</strong>
                            </div>
                          </td>
                          <td class="fw-600">${UI.esc(s.id)}</td>
                          <td>
                            <div class="att-toggle-group">
                              ${['Present', 'Absent', 'Late', 'Excused'].map(function (st) {
                                const active = d.status === st ? `active-${st.toLowerCase()}` : '';
                                return `<button type="button" class="att-pill ${active}" data-att-sid="${UI.esc(s.id)}" data-att-status="${st}">${st}</button>`;
                              }).join('')}
                            </div>
                          </td>
                          <td><input type="text" class="input" style="padding:6px 10px;" placeholder="Optional note..." data-att-note="${UI.esc(s.id)}" value="${UI.esc(d.note)}" /></td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : UI.emptyState('users', 'No students in this class', 'Assign students to this class to take attendance.')}
          </div>
        </div>
      </div>
    `;

    updateSummaryBadges(body);

    body.querySelector('#att-class-select').addEventListener('change', function (e) {
      state.classId = e.target.value;
      renderMarkTab(container);
    });
    body.querySelector('#att-date-select').addEventListener('change', function (e) {
      state.date = e.target.value;
      renderMarkTab(container);
    });

    body.querySelectorAll('[data-att-sid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sid = btn.getAttribute('data-att-sid');
        const st = btn.getAttribute('data-att-status');
        state.draft[sid].status = st;
        const row = body.querySelector(`tr[data-sid="${sid}"]`);
        row.querySelectorAll('.att-pill').forEach(function (p) {
          p.className = 'att-pill' + (p.getAttribute('data-att-status') === st ? ` active-${st.toLowerCase()}` : '');
        });
        updateSummaryBadges(body);
      });
    });

    body.querySelectorAll('[data-att-note]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        state.draft[inp.getAttribute('data-att-note')].note = inp.value;
      });
    });

    const bulkMark = function (status) {
      students.forEach(function (s) { state.draft[s.id].status = status; });
      body.querySelectorAll('.att-pill').forEach(function (p) {
        const st = p.getAttribute('data-att-status');
        p.className = 'att-pill' + (st === status ? ` active-${status.toLowerCase()}` : '');
      });
      updateSummaryBadges(body);
    };

    body.querySelector('#att-all-present').addEventListener('click', function () { bulkMark('Present'); });
    body.querySelector('#att-all-absent').addEventListener('click', function () { bulkMark('Absent'); });

    body.querySelector('#att-save-btn').addEventListener('click', function () {
      if (!students.length) return UI.toast('No students to save attendance for.', 'warning');
      const entries = students.map(function (s) {
        return { studentId: s.id, status: state.draft[s.id].status, note: state.draft[s.id].note };
      });
      Store.saveAttendanceBatch(state.classId, state.date, entries);
      UI.toast(`Attendance saved for ${Store.className(state.classId)}.`, 'success');
      renderMarkTab(container);
    });
  }

  function renderHistoryTab(container) {
    const { Store, UI, Icons } = SMS;
    const students = Store.getAll('students');
    const records = Store.getAll('attendance');
    const body = container.querySelector('#attendance-tab-body');

    // Compute per-student rates
    const stats = students.map(function (s) {
      const my = records.filter(function (r) { return r.studentId === s.id; });
      const p = my.filter(function (r) { return r.status === 'Present'; }).length;
      const l = my.filter(function (r) { return r.status === 'Late'; }).length;
      const a = my.filter(function (r) { return r.status === 'Absent'; }).length;
      const e = my.filter(function (r) { return r.status === 'Excused'; }).length;
      const rate = my.length ? Math.round(((p + l) / my.length) * 100) : 100;
      return { student: s, total: my.length, p, l, a, e, rate };
    }).sort(function (x, y) { return x.rate - y.rate; });

    const recent = records.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 25);

    body.innerHTML = `
      <div class="section-stack">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Student Attendance Rates</h2>
              <p class="card-subtitle">Cumulative summary across all recorded dates</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="att-export-csv">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr><th>Student</th><th>Class</th><th class="text-center">Present</th><th class="text-center">Late</th><th class="text-center">Absent</th><th class="text-center">Excused</th><th>Attendance Rate</th></tr>
              </thead>
              <tbody>
                ${stats.map(function (r) {
                  const progCls = r.rate >= 85 ? 'progress-success' : r.rate >= 70 ? 'progress-warning' : 'progress-danger';
                  return `
                    <tr>
                      <td class="fw-600">${UI.esc(r.student.firstName + ' ' + r.student.lastName)}</td>
                      <td>${UI.esc(Store.className(r.student.classId))}</td>
                      <td class="text-center">${r.p}</td>
                      <td class="text-center">${r.l}</td>
                      <td class="text-center">${r.a}</td>
                      <td class="text-center">${r.e}</td>
                      <td style="min-width:170px;">
                        <div style="display:flex;align-items:center;gap:10px;">
                          <div class="progress" style="flex:1;"><div class="progress-fill ${progCls}" style="width:${r.total ? r.rate : 0}%"></div></div>
                          <strong>${r.total ? r.rate + '%' : '—'}</strong>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">Recent Attendance Log</h2></div>
          <div class="table-responsive">
            <table class="data-table">
              <thead><tr><th>Date</th><th>Student</th><th>Class</th><th>Status</th><th>Note</th></tr></thead>
              <tbody>
                ${recent.map(function (r) {
                  return `
                    <tr>
                      <td>${UI.formatDate(r.date)}</td>
                      <td class="fw-600">${UI.esc(Store.studentName(r.studentId))}</td>
                      <td>${UI.esc(Store.className(r.classId))}</td>
                      <td>${UI.badge(r.status)}</td>
                      <td class="text-muted">${UI.esc(r.note || '—')}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    body.querySelector('#att-export-csv').addEventListener('click', function () {
      const rows = records.map(function (r) {
        return [r.date, Store.className(r.classId), r.studentId, Store.studentName(r.studentId), r.status, r.note || ''];
      });
      UI.exportCSV('attendance-records.csv', ['Date', 'Class', 'Student ID', 'Student Name', 'Status', 'Note'], rows);
    });
  }

  function render(container) {
    container.innerHTML = `
      <div class="section-stack">
        <div class="tabs">
          <button type="button" class="tab-btn ${state.tab === 'mark' ? 'active' : ''}" data-att-tab="mark">Mark Daily Attendance</button>
          <button type="button" class="tab-btn ${state.tab === 'history' ? 'active' : ''}" data-att-tab="history">History &amp; Analytics</button>
        </div>
        <div id="attendance-tab-body"></div>
      </div>
    `;

    container.querySelectorAll('[data-att-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-att-tab');
        container.querySelectorAll('[data-att-tab]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        if (state.tab === 'mark') renderMarkTab(container);
        else renderHistoryTab(container);
      });
    });

    if (state.tab === 'mark') renderMarkTab(container);
    else renderHistoryTab(container);
  }

  return {
    title: 'Attendance Management',
    subtitle: 'Record daily student attendance, review logs, and monitor attendance rates.',
    render,
    setSelectedClass
  };
})();
