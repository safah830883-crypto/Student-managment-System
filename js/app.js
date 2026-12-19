/* ==========================================================================
   Application Shell, Hash Router, Global Search & Event Wiring
   ========================================================================== */
window.SMS = window.SMS || {};

SMS.App = (function () {
  const routes = [
    'dashboard',
    'students',
    'teachers',
    'courses',
    'classes',
    'attendance',
    'grades',
    'payments',
    'reports',
    'settings'
  ];

  let currentPage = 'dashboard';

  function applyShellSettings() {
    const s = SMS.Store.getSettings();
    document.documentElement.setAttribute('data-theme', s.theme === 'dark' ? 'dark' : 'light');
    document.body.classList.toggle('compact-tables', Boolean(s.compactTables));

    const shell = document.getElementById('app-shell');
    if (shell) shell.classList.toggle('sidebar-collapsed', Boolean(s.sidebarCollapsed));

    const setText = function (id, val) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText('brand-name', s.schoolName || 'EduCore');
    setText('brand-tagline', s.tagline || 'Student Management');
    setText('academic-year-label', s.academicYear || '2026–2027');
    setText('admin-name', s.adminName || 'Administrator');
    setText('admin-email', s.email || 'admin@educore.edu');
    setText('admin-avatar', SMS.UI.initials(s.adminName || 'AD'));
    setText('footer-school', `${s.schoolName || 'EduCore'} — Student Management System`);

    const themeIcon = document.getElementById('theme-toggle-icon');
    if (themeIcon) themeIcon.innerHTML = SMS.Icons.get(s.theme === 'dark' ? 'sun' : 'moon');
    updateBadges();
  }

  function updateBadges() {
    const stuBadge = document.getElementById('badge-students');
    if (stuBadge) stuBadge.textContent = SMS.Store.getAll('students').length;

    const overdueCount = SMS.Store.getAll('payments').filter(function (p) {
      return SMS.Store.getPaymentStatus(p) === 'Overdue';
    }).length;
    const dot = document.getElementById('notif-dot');
    if (dot) dot.hidden = overdueCount === 0;
  }

  function renderNotifications() {
    const listEl = document.getElementById('notifications-list');
    if (!listEl) return;
    const overdue = SMS.Store.getAll('payments').filter(function (p) {
      return SMS.Store.getPaymentStatus(p) === 'Overdue';
    });
    const acts = SMS.Store.getAll('activities').slice(0, 5);

    const items = [];
    overdue.slice(0, 2).forEach(function (p) {
      const bal = Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0));
      items.push(`
        <div class="notif-item">
          <div class="activity-icon tone-danger">${SMS.Icons.get('alert-circle', 'svg-icon-sm')}</div>
          <div class="notif-item-body">
            <strong>Overdue invoice:</strong> ${SMS.UI.esc(SMS.Store.studentName(p.studentId))} owes ${SMS.UI.money(bal)}.
            <small>Due ${SMS.UI.formatDate(p.dueDate)}</small>
          </div>
        </div>
      `);
    });
    acts.forEach(function (a) {
      items.push(`
        <div class="notif-item">
          <div class="activity-icon tone-primary">${SMS.Icons.get('bell', 'svg-icon-sm')}</div>
          <div class="notif-item-body">
            ${SMS.UI.esc(a.message)}
            <small>${SMS.UI.timeAgo(a.timestamp)}</small>
          </div>
        </div>
      `);
    });

    listEl.innerHTML = items.length ? items.join('') : '<div style="padding:18px;text-align:center;" class="text-muted">All caught up!</div>';
  }

  function navigate(page, updateHash) {
    const target = routes.includes(page) ? page : 'dashboard';
    currentPage = target;
    if (updateHash !== false && location.hash !== '#' + target) {
      location.hash = '#' + target;
    }

    // Active nav highlight
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-nav') === target);
    });

    // Close mobile sidebar
    document.getElementById('app-shell').classList.remove('mobile-nav-open');

    const mod = SMS.Pages[target];
    const main = document.getElementById('main-content');
    if (mod && main) {
      document.getElementById('topbar-title').textContent = mod.title || target;
      document.getElementById('topbar-subtitle').textContent = mod.subtitle || '';
      document.title = `${mod.title || target} — ${SMS.Store.getSettings().schoolName || 'EduCore'}`;
      main.innerHTML = '';
      mod.render(main);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    updateBadges();
  }

  function refreshCurrentPage() {
    updateBadges();
    const mod = SMS.Pages[currentPage];
    const main = document.getElementById('main-content');
    if (mod && main) mod.render(main);
  }

  function bindGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const resultsBox = document.getElementById('global-search-results');
    if (!input || !resultsBox) return;

    function closeSearch() { resultsBox.hidden = true; }

    input.addEventListener('input', function () {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        resultsBox.hidden = true;
        return;
      }

      const { Store, UI, Icons } = SMS;
      const stu = Store.getAll('students').filter(function (s) {
        return `${s.id} ${s.firstName} ${s.lastName} ${s.email}`.toLowerCase().includes(q);
      }).slice(0, 4);
      const tch = Store.getAll('teachers').filter(function (t) {
        return `${t.id} ${t.name} ${t.department}`.toLowerCase().includes(q);
      }).slice(0, 3);
      const crs = Store.getAll('courses').filter(function (c) {
        return `${c.code} ${c.name} ${c.department}`.toLowerCase().includes(q);
      }).slice(0, 3);

      let html = '';
      if (stu.length) {
        html += '<div class="search-group-title">Students</div>';
        stu.forEach(function (s) {
          html += `<button type="button" class="search-result-item" data-sr-type="student" data-sr-id="${UI.esc(s.id)}">${UI.avatar(s.firstName + ' ' + s.lastName, 'avatar-sm')}<div class="search-result-meta"><strong>${UI.esc(s.firstName + ' ' + s.lastName)}</strong><small>${UI.esc(s.id)} &bull; ${UI.esc(Store.className(s.classId))}</small></div></button>`;
        });
      }
      if (tch.length) {
        html += '<div class="search-group-title">Teachers</div>';
        tch.forEach(function (t) {
          html += `<button type="button" class="search-result-item" data-sr-type="teacher" data-sr-id="${UI.esc(t.id)}">${UI.avatar(t.name, 'avatar-sm')}<div class="search-result-meta"><strong>${UI.esc(t.name)}</strong><small>${UI.esc(t.department)}</small></div></button>`;
        });
      }
      if (crs.length) {
        html += '<div class="search-group-title">Courses</div>';
        crs.forEach(function (c) {
          html += `<button type="button" class="search-result-item" data-sr-type="course" data-sr-id="${UI.esc(c.id)}"><div class="activity-icon tone-info">${Icons.get('book-open', 'svg-icon-sm')}</div><div class="search-result-meta"><strong>${UI.esc(c.name)}</strong><small>${UI.esc(c.code)}</small></div></button>`;
        });
      }

      if (!html) {
        html = '<div style="padding:18px;text-align:center;" class="text-muted">No matching records found.</div>';
      }

      resultsBox.innerHTML = html;
      resultsBox.hidden = false;

      resultsBox.querySelectorAll('[data-sr-type]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const type = btn.getAttribute('data-sr-type');
          const id = btn.getAttribute('data-sr-id');
          closeSearch();
          input.value = '';
          if (type === 'student') {
            navigate('students');
            SMS.Pages.students.openProfileModal(id);
          } else if (type === 'teacher') {
            navigate('teachers');
          } else if (type === 'course') {
            navigate('courses');
          }
        });
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'SELECT') {
        e.preventDefault();
        input.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('#global-search-wrap')) closeSearch();
    });
  }

  function bindEvents() {
    // Nav clicks
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        navigate(link.getAttribute('data-nav'));
      });
    });

    window.addEventListener('hashchange', function () {
      const h = location.hash.replace('#', '');
      if (h && h !== currentPage) navigate(h, false);
    });

    // Mobile drawer
    const shell = document.getElementById('app-shell');
    document.getElementById('mobile-menu-btn').addEventListener('click', function () {
      shell.classList.toggle('mobile-nav-open');
    });
    document.getElementById('sidebar-backdrop').addEventListener('click', function () {
      shell.classList.remove('mobile-nav-open');
    });

    // Desktop sidebar collapse
    document.getElementById('sidebar-collapse-btn').addEventListener('click', function () {
      const next = !SMS.Store.getSettings().sidebarCollapsed;
      SMS.Store.updateSettings({ sidebarCollapsed: next });
      shell.classList.toggle('sidebar-collapsed', next);
    });

    // Theme toggle
    document.getElementById('theme-toggle-btn').addEventListener('click', function () {
      const next = SMS.Store.getSettings().theme === 'dark' ? 'light' : 'dark';
      SMS.Store.updateSettings({ theme: next });
      applyShellSettings();
      if (currentPage === 'settings') refreshCurrentPage();
    });

    // Dropdown toggles (Quick Add & Notifications)
    const quickBtn = document.getElementById('quick-add-btn');
    const quickMenu = document.getElementById('quick-add-menu');
    const notifBtn = document.getElementById('notifications-btn');
    const notifMenu = document.getElementById('notifications-menu');

    quickBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      notifMenu.hidden = true;
      quickMenu.hidden = !quickMenu.hidden;
    });

    notifBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      quickMenu.hidden = true;
      renderNotifications();
      notifMenu.hidden = !notifMenu.hidden;
    });

    document.getElementById('notif-view-all').addEventListener('click', function () {
      notifMenu.hidden = true;
      navigate('dashboard');
    });

    quickMenu.querySelectorAll('[data-quick-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        quickMenu.hidden = true;
        const a = btn.getAttribute('data-quick-action');
        if (a === 'student') SMS.Pages.students.openFormModal();
        else if (a === 'teacher') SMS.Pages.teachers.openFormModal();
        else if (a === 'course') SMS.Pages.courses.openFormModal();
        else if (a === 'class') SMS.Pages.classes.openFormModal();
        else if (a === 'attendance') navigate('attendance');
        else if (a === 'payment') SMS.Pages.payments.openInvoiceModal();
      });
    });

    document.addEventListener('click', function () {
      quickMenu.hidden = true;
      notifMenu.hidden = true;
    });

    bindGlobalSearch();
  }

  function init() {
    SMS.Icons.hydrate(document);
    applyShellSettings();
    bindEvents();
    SMS.onStoreChange = updateBadges;
    const initial = location.hash.replace('#', '') || 'dashboard';
    navigate(initial, true);
  }

  return { init, navigate, refreshCurrentPage, applyShellSettings };
})();

document.addEventListener('DOMContentLoaded', function () {
  SMS.App.init();
});
