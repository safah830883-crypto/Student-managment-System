/* ==========================================================================
   Page 7: Grades and Results (Records + Printable Report Cards)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.grades = (function () {
  const state = {
    tab: 'records',
    search: '',
    courseId: '',
    classId: '',
    term: '',
    reportStudentId: ''
  };

  function getFiltered() {
    const { Store } = SMS;
    return Store.getAll('grades').filter(function (g) {
      const stu = Store.getById('students', g.studentId);
      if (state.courseId && g.courseId !== state.courseId) return false;
      if (state.term && g.term !== state.term) return false;
      if (state.classId && (!stu || stu.classId !== state.classId)) return false;
      const q = state.search.trim().toLowerCase();
      if (q) {
        const hay = `${Store.studentName(g.studentId)} ${Store.courseName(g.courseId)} ${g.term} ${g.remarks}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderRecordsTab(container) {
    const { Store, UI, Icons } = SMS;
    const classes = Store.getAll('classes');
    const courses = Store.getAll('courses');
    const terms = Array.from(new Set(Store.getAll('grades').map(function (g) { return g.term; }).filter(Boolean)));
    const body = container.querySelector('#grades-tab-body');

    body.innerHTML = `
      <div class="section-stack" style="gap:16px;">
        <div class="page-toolbar">
          <div class="toolbar-filters">
            <div class="search-field">
              <span class="search-icon">${Icons.get('search', 'svg-icon-sm')}</span>
              <input type="text" class="input" id="grd-search" placeholder="Search student or course..." value="${UI.esc(state.search)}" />
            </div>
            <select class="select select-inline" id="grd-class-filter">
              <option value="">All Classes</option>
              ${classes.map(function (c) { return `<option value="${UI.esc(c.id)}" ${state.classId === c.id ? 'selected' : ''}>${UI.esc(c.name)}</option>`; }).join('')}
            </select>
            <select class="select select-inline" id="grd-course-filter">
              <option value="">All Courses</option>
              ${courses.map(function (c) { return `<option value="${UI.esc(c.id)}" ${state.courseId === c.id ? 'selected' : ''}>${UI.esc(c.code)} — ${UI.esc(c.name)}</option>`; }).join('')}
            </select>
            <select class="select select-inline" id="grd-term-filter">
              <option value="">All Terms</option>
              ${terms.map(function (t) { return `<option value="${UI.esc(t)}" ${state.term === t ? 'selected' : ''}>${UI.esc(t)}</option>`; }).join('')}
            </select>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="grd-export-btn">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
            <button type="button" class="btn btn-primary btn-sm" id="grd-add-btn">${Icons.get('plus', 'svg-icon-sm')} Record Grade</button>
          </div>
        </div>

        <div id="grades-summary-kpis" class="grid grid-3"></div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">Grade Entries</h2></div>
          <div id="grades-table-wrap"></div>
        </div>
      </div>
    `;

    function drawRows() {
      const rows = getFiltered();
      const kpiWrap = body.querySelector('#grades-summary-kpis');
      const avg = rows.length ? Math.round(rows.reduce(function (s, g) { return s + Store.computeGradeInfo(g.score, g.maxScore).percentage; }, 0) / rows.length * 10) / 10 : 0;
      const passed = rows.filter(function (g) { return Store.computeGradeInfo(g.score, g.maxScore).passed; }).length;
      const passRate = rows.length ? Math.round((passed / rows.length) * 100) : 0;

      kpiWrap.innerHTML = `
        <div class="kpi-card"><div><div class="kpi-label">Records Shown</div><div class="kpi-value">${rows.length}</div></div><div class="kpi-icon tone-primary">${Icons.get('file-text')}</div></div>
        <div class="kpi-card"><div><div class="kpi-label">Average Score</div><div class="kpi-value">${avg}%</div></div><div class="kpi-icon tone-info">${Icons.get('trending-up')}</div></div>
        <div class="kpi-card"><div><div class="kpi-label">Pass Rate</div><div class="kpi-value">${passRate}%</div></div><div class="kpi-icon tone-success">${Icons.get('award')}</div></div>
      `;

      const wrap = body.querySelector('#grades-table-wrap');
      if (!rows.length) {
        wrap.innerHTML = UI.emptyState('award', 'No grade records found', 'Record student scores to see calculated grades and GPA.');
        return;
      }

      wrap.innerHTML = `
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Term</th>
                <th class="text-right">Score</th>
                <th class="text-center">Grade</th>
                <th class="text-center">GPA</th>
                <th>Result</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(function (g) {
                const info = Store.computeGradeInfo(g.score, g.maxScore);
                return `
                  <tr>
                    <td class="fw-600">${UI.esc(Store.studentName(g.studentId))}</td>
                    <td>${UI.esc(Store.courseName(g.courseId))}</td>
                    <td>${UI.esc(g.term)}</td>
                    <td class="text-right fw-600">${g.score} / ${g.maxScore} <span class="text-muted">(${info.percentage}%)</span></td>
                    <td class="text-center">${UI.gradeBadge(info.grade)}</td>
                    <td class="text-center fw-600">${info.gpa.toFixed(1)}</td>
                    <td>${UI.badge(info.passed ? 'Pass' : 'Fail')}</td>
                    <td class="text-right">
                      <div class="table-actions">
                        <button type="button" class="icon-btn icon-btn-sm" title="Edit" data-edit="${UI.esc(g.id)}">${Icons.get('edit', 'svg-icon-sm')}</button>
                        <button type="button" class="icon-btn icon-btn-sm icon-btn-danger" title="Delete" data-del="${UI.esc(g.id)}">${Icons.get('trash', 'svg-icon-sm')}</button>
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
          const ok = await UI.confirm({ title: 'Delete Grade Record', message: 'Remove this grade entry permanently?', confirmLabel: 'Delete' });
          if (!ok) return;
          Store.remove('grades', id, 'grade', 'Deleted a grade record.');
          UI.toast('Grade removed.', 'success');
          SMS.App.refreshCurrentPage();
        });
      });
    }

    body.querySelector('#grd-search').addEventListener('input', function (e) { state.search = e.target.value; drawRows(); });
    body.querySelector('#grd-class-filter').addEventListener('change', function (e) { state.classId = e.target.value; drawRows(); });
    body.querySelector('#grd-course-filter').addEventListener('change', function (e) { state.courseId = e.target.value; drawRows(); });
    body.querySelector('#grd-term-filter').addEventListener('change', function (e) { state.term = e.target.value; drawRows(); });
    body.querySelector('#grd-add-btn').addEventListener('click', function () { openFormModal(); });
    body.querySelector('#grd-export-btn').addEventListener('click', function () {
      const rows = getFiltered().map(function (g) {
        const info = Store.computeGradeInfo(g.score, g.maxScore);
        return [Store.studentName(g.studentId), Store.courseName(g.courseId), g.term, g.score, g.maxScore, info.percentage + '%', info.grade, info.gpa.toFixed(1), info.passed ? 'Pass' : 'Fail', g.remarks || ''];
      });
      UI.exportCSV('grades-results.csv', ['Student', 'Course', 'Term', 'Score', 'Max', 'Percent', 'Grade', 'GPA', 'Status', 'Remarks'], rows);
    });

    drawRows();
  }

  function renderReportCardTab(container) {
    const { Store, UI, Icons } = SMS;
    const students = Store.getAll('students');
    const settings = Store.getSettings();
    if (!state.reportStudentId && students.length) state.reportStudentId = students[0].id;
    const stu = Store.getById('students', state.reportStudentId);
    const body = container.querySelector('#grades-tab-body');

    const grades = stu ? Store.getAll('grades').filter(function (g) { return g.studentId === stu.id; }) : [];
    const avgPct = grades.length ? Math.round(grades.reduce(function (s, g) { return s + Store.computeGradeInfo(g.score, g.maxScore).percentage; }, 0) / grades.length * 10) / 10 : 0;
    const avgGpa = grades.length ? (grades.reduce(function (s, g) { return s + Store.computeGradeInfo(g.score, g.maxScore).gpa; }, 0) / grades.length).toFixed(2) : '0.00';

    const att = stu ? Store.getAll('attendance').filter(function (a) { return a.studentId === stu.id; }) : [];
    const attPresent = att.filter(function (a) { return a.status === 'Present' || a.status === 'Late'; }).length;
    const attRate = att.length ? Math.round((attPresent / att.length) * 100) + '%' : 'N/A';

    body.innerHTML = `
      <div class="section-stack">
        <div class="page-toolbar no-print">
          <div class="toolbar-filters">
            <select class="select select-inline" id="rc-student-select" style="min-width:260px;">
              ${students.map(function (s) {
                return `<option value="${UI.esc(s.id)}" ${state.reportStudentId === s.id ? 'selected' : ''}>${UI.esc(s.firstName + ' ' + s.lastName)} (${UI.esc(Store.className(s.classId))})</option>`;
              }).join('')}
            </select>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-primary btn-sm" id="rc-print-btn">${Icons.get('printer', 'svg-icon-sm')} Print Report Card</button>
          </div>
        </div>

        ${stu ? `
          <div class="card">
            <div class="card-body">
              <div class="receipt-box">
                <div class="receipt-header">
                  <div>
                    <h2 style="margin:0;font-size:20px;">${UI.esc(settings.schoolName)}</h2>
                    <p class="text-muted" style="margin:3px 0 0;">Official Student Report Card &bull; Academic Year ${UI.esc(settings.academicYear)}</p>
                  </div>
                  <div class="text-right">
                    <div class="fw-700">${UI.esc(stu.firstName + ' ' + stu.lastName)}</div>
                    <div class="text-muted">${UI.esc(stu.id)} &bull; ${UI.esc(Store.className(stu.classId))}</div>
                  </div>
                </div>

                <div class="grid grid-3" style="margin-bottom:20px;">
                  <div class="detail-item"><label>Average Percentage</label><span style="font-size:18px;">${grades.length ? avgPct + '%' : '—'}</span></div>
                  <div class="detail-item"><label>Cumulative GPA</label><span style="font-size:18px;">${grades.length ? avgGpa : '—'}</span></div>
                  <div class="detail-item"><label>Attendance Rate</label><span style="font-size:18px;">${attRate}</span></div>
                </div>

                ${grades.length ? `
                  <table class="data-table" style="min-width:100%;">
                    <thead><tr><th>Course</th><th>Term</th><th class="text-right">Score</th><th class="text-center">Grade</th><th class="text-center">GPA</th><th>Remarks</th></tr></thead>
                    <tbody>
                      ${grades.map(function (g) {
                        const info = Store.computeGradeInfo(g.score, g.maxScore);
                        return `
                          <tr>
                            <td class="fw-600">${UI.esc(Store.courseName(g.courseId))}</td>
                            <td>${UI.esc(g.term)}</td>
                            <td class="text-right">${g.score} / ${g.maxScore} (${info.percentage}%)</td>
                            <td class="text-center">${UI.gradeBadge(info.grade)}</td>
                            <td class="text-center">${info.gpa.toFixed(1)}</td>
                            <td class="text-muted">${UI.esc(g.remarks || '—')}</td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                ` : '<p class="text-muted">No grades recorded for this student yet.</p>'}
              </div>
            </div>
          </div>
        ` : UI.emptyState('users', 'No students available', 'Enroll students to generate report cards.')}
      </div>
    `;

    const sel = body.querySelector('#rc-student-select');
    if (sel) sel.addEventListener('change', function (e) { state.reportStudentId = e.target.value; renderReportCardTab(container); });
    const pr = body.querySelector('#rc-print-btn');
    if (pr) pr.addEventListener('click', function () { window.print(); });
  }

  function render(container) {
    container.innerHTML = `
      <div class="section-stack">
        <div class="tabs no-print">
          <button type="button" class="tab-btn ${state.tab === 'records' ? 'active' : ''}" data-g-tab="records">Grade Records</button>
          <button type="button" class="tab-btn ${state.tab === 'report' ? 'active' : ''}" data-g-tab="report">Student Report Cards</button>
        </div>
        <div id="grades-tab-body"></div>
      </div>
    `;
    container.querySelectorAll('[data-g-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tab = b.getAttribute('data-g-tab');
        container.querySelectorAll('[data-g-tab]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        if (state.tab === 'records') renderRecordsTab(container);
        else renderReportCardTab(container);
      });
    });
    if (state.tab === 'records') renderRecordsTab(container);
    else renderReportCardTab(container);
  }

  function openFormModal(gradeId) {
    const { Store, UI } = SMS;
    const existing = gradeId ? Store.getById('grades', gradeId) : null;
    const students = Store.getAll('students');
    const courses = Store.getAll('courses');
    const today = new Date().toISOString().slice(0, 10);

    UI.openModal({
      title: existing ? 'Edit Grade Record' : 'Record Student Grade',
      body: `
        <form id="grade-form" class="form-grid">
          <div class="form-group">
            <label class="form-label">Student <span class="req">*</span></label>
            <select class="select" name="studentId" required>
              ${students.map(function (s) {
                return `<option value="${UI.esc(s.id)}" ${existing && existing.studentId === s.id ? 'selected' : ''}>${UI.esc(s.firstName + ' ' + s.lastName)} (${UI.esc(s.id)})</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Course <span class="req">*</span></label>
            <select class="select" name="courseId" required>
              ${courses.map(function (c) {
                return `<option value="${UI.esc(c.id)}" ${existing && existing.courseId === c.id ? 'selected' : ''}>${UI.esc(c.code)} — ${UI.esc(c.name)}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Term / Exam <span class="req">*</span></label>
            <input class="input" name="term" required value="${UI.esc(existing ? existing.term : 'Term 1 - 2026')}" placeholder="e.g. Term 1 - 2026" />
          </div>
          <div class="form-group">
            <label class="form-label">Date</label>
            <input class="input" type="date" name="date" value="${UI.esc(existing ? existing.date : today)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Score <span class="req">*</span></label>
            <input class="input" type="number" min="0" step="0.5" name="score" id="grd-inp-score" required value="${existing ? existing.score : 85}" />
          </div>
          <div class="form-group">
            <label class="form-label">Max Score <span class="req">*</span></label>
            <input class="input" type="number" min="1" step="1" name="maxScore" id="grd-inp-max" required value="${existing ? existing.maxScore : 100}" />
          </div>
          <div class="form-group span-2">
            <div class="detail-item" style="display:flex;justify-content:space-between;align-items:center;">
              <span class="text-muted">Auto-calculated Result Preview:</span>
              <span id="grd-preview"></span>
            </div>
          </div>
          <div class="form-group span-2">
            <label class="form-label">Teacher Remarks</label>
            <textarea class="textarea" name="remarks" placeholder="Optional feedback on student performance...">${UI.esc(existing ? existing.remarks : '')}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
        <button type="button" class="btn btn-primary" id="save-grade-btn">${existing ? 'Save Changes' : 'Save Grade'}</button>
      `,
      onOpen: function (overlay, close) {
        const scoreEl = overlay.querySelector('#grd-inp-score');
        const maxEl = overlay.querySelector('#grd-inp-max');
        const prevEl = overlay.querySelector('#grd-preview');
        function updatePreview() {
          const info = Store.computeGradeInfo(scoreEl.value, maxEl.value);
          prevEl.innerHTML = `${info.percentage}% &nbsp; ${UI.gradeBadge(info.grade)} &nbsp; <strong>GPA ${info.gpa.toFixed(1)}</strong>`;
        }
        scoreEl.addEventListener('input', updatePreview);
        maxEl.addEventListener('input', updatePreview);
        updatePreview();

        const form = overlay.querySelector('#grade-form');
        overlay.querySelector('#save-grade-btn').addEventListener('click', function () {
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const payload = {
            studentId: String(fd.get('studentId')),
            courseId: String(fd.get('courseId')),
            term: String(fd.get('term')).trim(),
            date: String(fd.get('date')),
            score: Number(fd.get('score')) || 0,
            maxScore: Math.max(1, Number(fd.get('maxScore')) || 100),
            remarks: String(fd.get('remarks')).trim()
          };
          if (existing) {
            Store.update('grades', existing.id, payload, 'grade', `Updated grade for ${Store.studentName(payload.studentId)} in ${Store.courseName(payload.courseId)}.`);
            UI.toast('Grade updated.', 'success');
          } else {
            payload.id = Store.generateId('GRD', 'grades');
            Store.add('grades', payload, 'grade', `Recorded grade (${payload.score}/${payload.maxScore}) for ${Store.studentName(payload.studentId)}.`);
            UI.toast('Grade recorded.', 'success');
          }
          close();
          SMS.App.refreshCurrentPage();
        });
      }
    });
  }

  return {
    title: 'Grades & Results',
    subtitle: 'Manage academic scores, auto-calculate GPA, and print student report cards.',
    render,
    openFormModal
  };
})();
