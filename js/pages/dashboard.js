/* ==========================================================================
   Page 1: Dashboard
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.dashboard = {
  title: 'Dashboard',
  subtitle: 'Welcome back — live snapshot of students, academics, attendance, and fees.',

  render(container) {
    const { Store, UI, Icons, Charts } = SMS;
    const students = Store.getAll('students');
    const teachers = Store.getAll('teachers');
    const courses = Store.getAll('courses');
    const classes = Store.getAll('classes');
    const attendance = Store.getAll('attendance');
    const grades = Store.getAll('grades');
    const payments = Store.getAll('payments');
    const activities = Store.getAll('activities').slice(0, 7);

    const activeStudents = students.filter(function (s) { return s.status === 'Active'; }).length;
    const activeTeachers = teachers.filter(function (t) { return t.status === 'Active'; }).length;
    const activeCourses = courses.filter(function (c) { return c.status === 'Active'; }).length;

    // Fee summary
    let totalCollected = 0;
    let totalExpected = 0;
    let overdueCount = 0;
    payments.forEach(function (p) {
      totalExpected += Number(p.amount) || 0;
      totalCollected += Number(p.paidAmount) || 0;
      if (Store.getPaymentStatus(p) === 'Overdue') overdueCount++;
    });
    const collectionRate = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;

    // Attendance summary
    const attCounts = { Present: 0, Late: 0, Excused: 0, Absent: 0 };
    attendance.forEach(function (a) {
      if (attCounts[a.status] !== undefined) attCounts[a.status]++;
    });
    const attTotal = attendance.length;
    const attRate = attTotal > 0 ? Math.round(((attCounts.Present + attCounts.Late) / attTotal) * 100) : 0;

    // Average grade
    const avgScore = grades.length > 0
      ? Math.round(grades.reduce(function (sum, g) { return sum + (g.maxScore > 0 ? (g.score / g.maxScore) * 100 : 0); }, 0) / grades.length)
      : 0;

    // Students per class bar chart
    const classChartData = classes.map(function (c, i) {
      const count = students.filter(function (s) { return s.classId === c.id; }).length;
      const palette = ['#4f46e5', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b'];
      return { label: c.name.replace('Grade ', 'G'), value: count, color: palette[i % palette.length] };
    });

    // Grade distribution
    const gradeDist = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    grades.forEach(function (g) {
      const info = Store.computeGradeInfo(g.score, g.maxScore);
      const bucket = info.grade[0];
      if (gradeDist[bucket] !== undefined) gradeDist[bucket]++;
    });
    const gradeTotal = Math.max(1, grades.length);

    // Pending / overdue fees list
    const dueInvoices = payments
      .filter(function (p) { return Store.getPaymentStatus(p) !== 'Paid'; })
      .slice(0, 5);

    const actIconMap = {
      student: { icon: 'user-plus', tone: 'tone-primary' },
      teacher: { icon: 'user-check', tone: 'tone-purple' },
      course: { icon: 'book-open', tone: 'tone-info' },
      class: { icon: 'layers', tone: 'tone-info' },
      attendance: { icon: 'calendar-check', tone: 'tone-success' },
      grade: { icon: 'award', tone: 'tone-warning' },
      payment: { icon: 'credit-card', tone: 'tone-success' },
      settings: { icon: 'settings', tone: 'tone-primary' }
    };

    container.innerHTML = `
      <div class="section-stack">
        <!-- Required Primary KPI Row -->
        <div class="grid grid-4">
          <div class="kpi-card clickable" data-go="students">
            <div>
              <div class="kpi-label">Total Students</div>
              <div class="kpi-value">${students.length}</div>
              <div class="kpi-meta">
                <span class="kpi-trend up">${activeStudents} active</span>
                <span>enrolled</span>
              </div>
            </div>
            <div class="kpi-icon tone-primary">${Icons.get('users', 'svg-icon-lg')}</div>
          </div>

          <div class="kpi-card clickable" data-go="teachers">
            <div>
              <div class="kpi-label">Total Teachers</div>
              <div class="kpi-value">${teachers.length}</div>
              <div class="kpi-meta">
                <span class="kpi-trend info">${activeTeachers} active</span>
                <span>faculty</span>
              </div>
            </div>
            <div class="kpi-icon tone-purple">${Icons.get('user-check', 'svg-icon-lg')}</div>
          </div>

          <div class="kpi-card clickable" data-go="courses">
            <div>
              <div class="kpi-label">Total Courses</div>
              <div class="kpi-value">${courses.length}</div>
              <div class="kpi-meta">
                <span class="kpi-trend up">${activeCourses} running</span>
                <span>curriculum</span>
              </div>
            </div>
            <div class="kpi-icon tone-info">${Icons.get('book-open', 'svg-icon-lg')}</div>
          </div>

          <div class="kpi-card clickable" data-go="classes">
            <div>
              <div class="kpi-label">Total Classes</div>
              <div class="kpi-value">${classes.length}</div>
              <div class="kpi-meta">
                <span class="kpi-trend warn">${avgScore}% avg</span>
                <span>performance</span>
              </div>
            </div>
            <div class="kpi-icon tone-success">${Icons.get('layers', 'svg-icon-lg')}</div>
          </div>
        </div>

        <!-- Secondary Financial & Attendance Highlight Row -->
        <div class="grid grid-3">
          <div class="card">
            <div class="card-body" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div>
                <div class="kpi-label">Fees Collected</div>
                <div style="font-size:22px;font-weight:800;">${UI.money(totalCollected)}</div>
                <div class="text-muted" style="font-size:12px;margin-top:4px;">of ${UI.money(totalExpected)} expected (${collectionRate}%)</div>
              </div>
              <div class="kpi-icon tone-success">${Icons.get('dollar-sign')}</div>
            </div>
          </div>
          <div class="card">
            <div class="card-body" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div>
                <div class="kpi-label">Attendance Rate</div>
                <div style="font-size:22px;font-weight:800;">${attRate}%</div>
                <div class="text-muted" style="font-size:12px;margin-top:4px;">${attTotal} total recorded check-ins</div>
              </div>
              <div class="kpi-icon tone-info">${Icons.get('calendar-check')}</div>
            </div>
          </div>
          <div class="card">
            <div class="card-body" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div>
                <div class="kpi-label">Overdue Invoices</div>
                <div style="font-size:22px;font-weight:800;">${overdueCount}</div>
                <div class="text-muted" style="font-size:12px;margin-top:4px;">${UI.money(totalExpected - totalCollected)} outstanding balance</div>
              </div>
              <div class="kpi-icon ${overdueCount > 0 ? 'tone-danger' : 'tone-success'}">${Icons.get('alert-circle')}</div>
            </div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid grid-dashboard-main">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Enrollment by Class</h2>
                <p class="card-subtitle">Active student distribution across classes</p>
              </div>
              <button class="btn btn-secondary btn-sm" type="button" data-go="classes">View Classes</button>
            </div>
            <div class="card-body">
              ${Charts.barChart(classChartData, { ariaLabel: 'Enrollment by class bar chart' })}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Attendance Overview</h2>
                <p class="card-subtitle">All recorded attendance logs</p>
              </div>
              <button class="btn btn-secondary btn-sm" type="button" data-go="attendance">Mark Now</button>
            </div>
            <div class="card-body">
              ${Charts.donutChart([
                { label: 'Present', value: attCounts.Present, color: '#10b981' },
                { label: 'Late', value: attCounts.Late, color: '#f59e0b' },
                { label: 'Excused', value: attCounts.Excused, color: '#0ea5e9' },
                { label: 'Absent', value: attCounts.Absent, color: '#ef4444' }
              ], { centerValue: attRate + '%', centerLabel: 'On Time', ariaLabel: 'Attendance overview chart' })}
            </div>
          </div>
        </div>

        <!-- Bottom Grid: Recent Activities + Right Stack -->
        <div class="grid grid-dashboard-bottom">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Recent Activities</h2>
                <p class="card-subtitle">Latest updates across your school system</p>
              </div>
              <span class="badge badge-primary badge-no-dot">${activities.length} recent</span>
            </div>
            <div class="card-body card-body-flush">
              ${activities.length ? `
                <div class="activity-list">
                  ${activities.map(function (a) {
                    const meta = actIconMap[a.type] || { icon: 'bell', tone: 'tone-primary' };
                    return `
                      <div class="activity-item">
                        <div class="activity-icon ${meta.tone}">${Icons.get(meta.icon, 'svg-icon-sm')}</div>
                        <div class="activity-content">
                          <p>${UI.esc(a.message)}</p>
                          <small>${UI.timeAgo(a.timestamp)}</small>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : UI.emptyState('clock', 'No activity yet', 'Start managing records to see recent updates.')}
            </div>
          </div>

          <div class="section-stack" style="gap:18px;">
            <div class="card">
              <div class="card-header">
                <h2 class="card-title">Quick Actions</h2>
              </div>
              <div class="card-body">
                <div class="quick-actions-grid">
                  <button type="button" class="quick-action-tile" data-qa="student">
                    <span class="quick-action-icon tone-primary">${Icons.get('user-plus')}</span>
                    Add Student
                  </button>
                  <button type="button" class="quick-action-tile" data-qa="attendance">
                    <span class="quick-action-icon tone-success">${Icons.get('calendar-check')}</span>
                    Attendance
                  </button>
                  <button type="button" class="quick-action-tile" data-qa="grade">
                    <span class="quick-action-icon tone-warning">${Icons.get('award')}</span>
                    Add Grade
                  </button>
                  <button type="button" class="quick-action-tile" data-qa="payment">
                    <span class="quick-action-icon tone-info">${Icons.get('credit-card')}</span>
                    Collect Fee
                  </button>
                  <button type="button" class="quick-action-tile" data-qa="course">
                    <span class="quick-action-icon tone-purple">${Icons.get('book-open')}</span>
                    New Course
                  </button>
                  <button type="button" class="quick-action-tile" data-go="reports">
                    <span class="quick-action-icon tone-danger">${Icons.get('bar-chart-3')}</span>
                    Reports
                  </button>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <h2 class="card-title">Grade Distribution</h2>
                <button class="link-btn" type="button" data-go="grades">Open Grades</button>
              </div>
              <div class="card-body" style="display:flex;flex-direction:column;gap:11px;">
                ${[
                  { label: 'A / A+', key: 'A', cls: 'progress-success' },
                  { label: 'B / B+', key: 'B', cls: 'progress-primary' },
                  { label: 'C', key: 'C', cls: 'progress-primary' },
                  { label: 'D', key: 'D', cls: 'progress-warning' },
                  { label: 'F', key: 'F', cls: 'progress-danger' }
                ].map(function (b) {
                  const cnt = gradeDist[b.key];
                  const pct = Math.round((cnt / gradeTotal) * 100);
                  return `
                    <div class="grade-bar-row">
                      <strong>${b.label}</strong>
                      <div class="progress"><div class="progress-fill ${b.cls}" style="width:${pct}%"></div></div>
                      <span class="text-right text-muted">${cnt} (${pct}%)</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Pending Fee Balances -->
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Outstanding &amp; Pending Fees</h2>
              <p class="card-subtitle">Invoices requiring follow-up or collection</p>
            </div>
            <button class="btn btn-secondary btn-sm" type="button" data-go="payments">Manage Fees</button>
          </div>
          <div class="card-body card-body-flush">
            ${dueInvoices.length ? `
              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Student</th>
                      <th>Description</th>
                      <th>Due Date</th>
                      <th class="text-right">Balance</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${dueInvoices.map(function (p) {
                      const st = Store.getPaymentStatus(p);
                      const bal = (Number(p.amount) || 0) - (Number(p.paidAmount) || 0);
                      return `
                        <tr>
                          <td class="fw-600">${UI.esc(p.id)}</td>
                          <td>${UI.esc(Store.studentName(p.studentId))}</td>
                          <td>${UI.esc(p.title)}</td>
                          <td>${UI.formatDate(p.dueDate)}</td>
                          <td class="text-right fw-700">${UI.money(bal)}</td>
                          <td>${UI.badge(st)}</td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : UI.emptyState('check-circle', 'All fees are settled', 'There are no pending or overdue invoices.')}
          </div>
        </div>
      </div>
    `;

    // Navigation & quick actions
    container.querySelectorAll('[data-go]').forEach(function (el) {
      el.addEventListener('click', function () {
        SMS.App.navigate(el.getAttribute('data-go'));
      });
    });

    container.querySelectorAll('[data-qa]').forEach(function (el) {
      el.addEventListener('click', function () {
        const action = el.getAttribute('data-qa');
        if (action === 'student') SMS.Pages.students.openFormModal();
        else if (action === 'attendance') SMS.App.navigate('attendance');
        else if (action === 'grade') SMS.Pages.grades.openFormModal();
        else if (action === 'payment') SMS.Pages.payments.openInvoiceModal();
        else if (action === 'course') SMS.Pages.courses.openFormModal();
      });
    });
  }
};
