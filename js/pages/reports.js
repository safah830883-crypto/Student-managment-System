/* ==========================================================================
   Page 9: Reports (Overview, Academic, Attendance & Financial Reports)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.reports = (function () {
  const state = { tab: 'overview' };

  function renderOverview(body) {
    const { Store, UI, Charts } = SMS;
    const students = Store.getAll('students');
    const teachers = Store.getAll('teachers');
    const courses = Store.getAll('courses');
    const classes = Store.getAll('classes');
    const grades = Store.getAll('grades');
    const payments = Store.getAll('payments');
    const attendance = Store.getAll('attendance');

    const totalExpected = payments.reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
    const totalPaid = payments.reduce(function (s, p) { return s + (Number(p.paidAmount) || 0); }, 0);
    const payroll = teachers.filter(function (t) { return t.status === 'Active'; }).reduce(function (s, t) { return s + (Number(t.salary) || 0); }, 0);

    const maleCount = students.filter(function (s) { return s.gender === 'Male'; }).length;
    const femaleCount = students.filter(function (s) { return s.gender === 'Female'; }).length;

    const courseAvg = courses.map(function (c, idx) {
      const list = grades.filter(function (g) { return g.courseId === c.id; });
      const avg = list.length ? Math.round(list.reduce(function (s, g) { return s + Store.computeGradeInfo(g.score, g.maxScore).percentage; }, 0) / list.length) : 0;
      const palette = ['#4f46e5', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];
      return { label: c.code.split('-')[0], value: avg, color: palette[idx % palette.length] };
    });

    const attCounts = { Present: 0, Late: 0, Excused: 0, Absent: 0 };
    attendance.forEach(function (a) { if (attCounts[a.status] !== undefined) attCounts[a.status]++; });

    body.innerHTML = `
      <div class="section-stack">
        <div class="grid grid-4">
          <div class="kpi-card"><div><div class="kpi-label">Active Students</div><div class="kpi-value">${students.filter(function (s) { return s.status === 'Active'; }).length}</div><div class="kpi-meta">${maleCount}M / ${femaleCount}F</div></div></div>
          <div class="kpi-card"><div><div class="kpi-label">Active Faculty</div><div class="kpi-value">${teachers.filter(function (t) { return t.status === 'Active'; }).length}</div><div class="kpi-meta">Payroll ${UI.money(payroll)}/mo</div></div></div>
          <div class="kpi-card"><div><div class="kpi-label">Fee Collection</div><div class="kpi-value">${totalExpected ? Math.round((totalPaid / totalExpected) * 100) : 0}%</div><div class="kpi-meta">${UI.money(totalPaid)} collected</div></div></div>
          <div class="kpi-card"><div><div class="kpi-label">Classes Running</div><div class="kpi-value">${classes.filter(function (c) { return c.status === 'Active'; }).length}</div><div class="kpi-meta">${courses.filter(function (c) { return c.status === 'Active'; }).length} active courses</div></div></div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <div class="card-header"><h2 class="card-title">Average Score by Course (%)</h2></div>
            <div class="card-body">${Charts.barChart(courseAvg, { format: function (v) { return v + '%'; } })}</div>
          </div>
          <div class="card">
            <div class="card-header"><h2 class="card-title">Gender Distribution</h2></div>
            <div class="card-body">
              ${Charts.donutChart([
                { label: 'Female', value: femaleCount, color: '#ec4899' },
                { label: 'Male', value: maleCount, color: '#4f46e5' }
              ], { centerValue: students.length, centerLabel: 'Students' })}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderAcademic(body) {
    const { Store, UI, Icons } = SMS;
    const students = Store.getAll('students');
    const grades = Store.getAll('grades');

    const rows = students.map(function (s) {
      const my = grades.filter(function (g) { return g.studentId === s.id; });
      const avgPct = my.length ? Math.round(my.reduce(function (sum, g) { return sum + Store.computeGradeInfo(g.score, g.maxScore).percentage; }, 0) / my.length * 10) / 10 : 0;
      const gpa = my.length ? (my.reduce(function (sum, g) { return sum + Store.computeGradeInfo(g.score, g.maxScore).gpa; }, 0) / my.length) : 0;
      return { student: s, count: my.length, avgPct, gpa };
    }).sort(function (a, b) { return b.avgPct - a.avgPct; });

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div><h2 class="card-title">Academic Standing &amp; Rankings</h2><p class="card-subtitle">Sorted by cumulative average score</p></div>
          <button type="button" class="btn btn-secondary btn-sm no-print" id="rep-acad-csv">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead><tr><th>Rank</th><th>Student</th><th>Class</th><th class="text-center">Courses Graded</th><th class="text-right">Average %</th><th class="text-center">GPA</th><th>Standing</th></tr></thead>
            <tbody>
              ${rows.map(function (r, idx) {
                const standing = r.count === 0 ? 'Unranked' : r.avgPct >= 88 ? 'Honors' : r.avgPct >= 60 ? 'Good' : 'At Risk';
                const badgeCls = standing === 'Honors' ? 'badge-success' : standing === 'Good' ? 'badge-primary' : standing === 'At Risk' ? 'badge-danger' : 'badge-neutral';
                return `
                  <tr>
                    <td class="fw-700">#${idx + 1}</td>
                    <td class="fw-600">${UI.esc(r.student.firstName + ' ' + r.student.lastName)}</td>
                    <td>${UI.esc(Store.className(r.student.classId))}</td>
                    <td class="text-center">${r.count}</td>
                    <td class="text-right fw-700">${r.count ? r.avgPct + '%' : '—'}</td>
                    <td class="text-center">${r.count ? r.gpa.toFixed(2) : '—'}</td>
                    <td><span class="badge ${badgeCls}">${standing}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelector('#rep-acad-csv').addEventListener('click', function () {
      UI.exportCSV('academic-report.csv', ['Rank', 'Student ID', 'Name', 'Class', 'Courses Graded', 'Average %', 'GPA'], rows.map(function (r, i) {
        return [i + 1, r.student.id, r.student.firstName + ' ' + r.student.lastName, Store.className(r.student.classId), r.count, r.avgPct, r.gpa.toFixed(2)];
      }));
    });
  }

  function renderFinancial(body) {
    const { Store, UI, Icons, Charts } = SMS;
    const payments = Store.getAll('payments');
    const byCat = {};
    payments.forEach(function (p) {
      if (!byCat[p.category]) byCat[p.category] = { billed: 0, collected: 0, count: 0 };
      byCat[p.category].billed += Number(p.amount) || 0;
      byCat[p.category].collected += Number(p.paidAmount) || 0;
      byCat[p.category].count++;
    });
    const catKeys = Object.keys(byCat);
    const chartData = catKeys.map(function (k, i) {
      const palette = ['#4f46e5', '#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6'];
      return { label: k, value: Math.round(byCat[k].collected), color: palette[i % palette.length] };
    });

    body.innerHTML = `
      <div class="section-stack">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Revenue Collected by Fee Category</h2>
            <button type="button" class="btn btn-secondary btn-sm no-print" id="rep-fin-csv">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
          </div>
          <div class="card-body">${Charts.barChart(chartData, { yPrefix: Store.getSettings().currency || '$', format: function (v) { return UI.money(v); } })}</div>
        </div>
        <div class="card">
          <div class="card-header"><h2 class="card-title">Financial Breakdown Table</h2></div>
          <div class="table-responsive">
            <table class="data-table">
              <thead><tr><th>Category</th><th class="text-center">Invoices</th><th class="text-right">Total Billed</th><th class="text-right">Collected</th><th class="text-right">Outstanding</th><th class="text-right">Collection %</th></tr></thead>
              <tbody>
                ${catKeys.map(function (k) {
                  const row = byCat[k];
                  const bal = Math.max(0, row.billed - row.collected);
                  const pct = row.billed ? Math.round((row.collected / row.billed) * 100) : 0;
                  return `
                    <tr>
                      <td class="fw-600">${UI.esc(k)}</td>
                      <td class="text-center">${row.count}</td>
                      <td class="text-right">${UI.money(row.billed)}</td>
                      <td class="text-right" style="color:var(--success);font-weight:600;">${UI.money(row.collected)}</td>
                      <td class="text-right fw-600">${UI.money(bal)}</td>
                      <td class="text-right">${pct}%</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    body.querySelector('#rep-fin-csv').addEventListener('click', function () {
      UI.exportCSV('financial-report.csv', ['Category', 'Invoices', 'Billed', 'Collected', 'Outstanding'], catKeys.map(function (k) {
        const r = byCat[k];
        return [k, r.count, r.billed, r.collected, Math.max(0, r.billed - r.collected)];
      }));
    });
  }

  function renderAttendance(body) {
    const { Store, UI, Icons } = SMS;
    const classes = Store.getAll('classes');
    const records = Store.getAll('attendance');

    const classRows = classes.map(function (c) {
      const my = records.filter(function (r) { return r.classId === c.id; });
      const p = my.filter(function (r) { return r.status === 'Present'; }).length;
      const l = my.filter(function (r) { return r.status === 'Late'; }).length;
      const a = my.filter(function (r) { return r.status === 'Absent'; }).length;
      const e = my.filter(function (r) { return r.status === 'Excused'; }).length;
      const rate = my.length ? Math.round(((p + l) / my.length) * 100) : 0;
      return { cls: c, total: my.length, p, l, a, e, rate };
    });

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div><h2 class="card-title">Class Attendance Summary</h2><p class="card-subtitle">Comparison across all classes</p></div>
          <button type="button" class="btn btn-secondary btn-sm no-print" id="rep-att-csv">${Icons.get('download', 'svg-icon-sm')} Export CSV</button>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead><tr><th>Class</th><th class="text-center">Total Logs</th><th class="text-center">Present</th><th class="text-center">Late</th><th class="text-center">Absent</th><th class="text-center">Excused</th><th>Rate</th></tr></thead>
            <tbody>
              ${classRows.map(function (r) {
                const prog = r.rate >= 85 ? 'progress-success' : r.rate >= 70 ? 'progress-warning' : 'progress-danger';
                return `
                  <tr>
                    <td class="fw-600">${UI.esc(r.cls.name)}</td>
                    <td class="text-center">${r.total}</td>
                    <td class="text-center">${r.p}</td>
                    <td class="text-center">${r.l}</td>
                    <td class="text-center">${r.a}</td>
                    <td class="text-center">${r.e}</td>
                    <td style="min-width:170px;">
                      <div style="display:flex;align-items:center;gap:10px;">
                        <div class="progress" style="flex:1;"><div class="progress-fill ${prog}" style="width:${r.total ? r.rate : 0}%"></div></div>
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
    `;

    body.querySelector('#rep-att-csv').addEventListener('click', function () {
      UI.exportCSV('attendance-summary-report.csv', ['Class', 'Logs', 'Present', 'Late', 'Absent', 'Excused', 'Rate %'], classRows.map(function (r) {
        return [r.cls.name, r.total, r.p, r.l, r.a, r.e, r.rate];
      }));
    });
  }

  function render(container) {
    const { Icons } = SMS;
    container.innerHTML = `
      <div class="section-stack">
        <div class="page-toolbar no-print">
          <div class="tabs" style="border-bottom:none;">
            <button type="button" class="tab-btn ${state.tab === 'overview' ? 'active' : ''}" data-rtab="overview">Executive Overview</button>
            <button type="button" class="tab-btn ${state.tab === 'academic' ? 'active' : ''}" data-rtab="academic">Academic Performance</button>
            <button type="button" class="tab-btn ${state.tab === 'attendance' ? 'active' : ''}" data-rtab="attendance">Attendance Report</button>
            <button type="button" class="tab-btn ${state.tab === 'financial' ? 'active' : ''}" data-rtab="financial">Financial Report</button>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="rep-print-btn">${Icons.get('printer', 'svg-icon-sm')} Print Report</button>
        </div>
        <div id="reports-body"></div>
      </div>
    `;

    const body = container.querySelector('#reports-body');
    const draw = function () {
      if (state.tab === 'overview') renderOverview(body);
      else if (state.tab === 'academic') renderAcademic(body);
      else if (state.tab === 'attendance') renderAttendance(body);
      else renderFinancial(body);
    };

    container.querySelectorAll('[data-rtab]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tab = b.getAttribute('data-rtab');
        container.querySelectorAll('[data-rtab]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        draw();
      });
    });

    container.querySelector('#rep-print-btn').addEventListener('click', function () { window.print(); });
    draw();
  }

  return {
    title: 'Reports & Analytics',
    subtitle: 'Generate executive summaries, academic rankings, attendance, and financial reports.',
    render
  };
})();
