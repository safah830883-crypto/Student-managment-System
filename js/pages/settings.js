/* ==========================================================================
   Page 10: Settings (School Profile, Theme, Grading Scale, Backup & Reset)
   ========================================================================== */
window.SMS = window.SMS || {};
SMS.Pages = SMS.Pages || {};

SMS.Pages.settings = {
  title: 'Settings',
  subtitle: 'Configure school details, appearance preferences, grading scale, and data backups.',

  render(container) {
    const { Store, UI, Icons } = SMS;
    const s = Store.getSettings();

    container.innerHTML = `
      <div class="section-stack">
        <div class="grid grid-2">
          <!-- School Information -->
          <div class="card">
            <div class="card-header">
              <div><h2 class="card-title">School Profile</h2><p class="card-subtitle">Shown on sidebar, receipts, and report cards</p></div>
            </div>
            <div class="card-body">
              <form id="settings-school-form" class="form-grid">
                <div class="form-group span-2">
                  <label class="form-label">School / Institution Name</label>
                  <input class="input" name="schoolName" value="${UI.esc(s.schoolName)}" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Tagline</label>
                  <input class="input" name="tagline" value="${UI.esc(s.tagline)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Academic Year</label>
                  <input class="input" name="academicYear" value="${UI.esc(s.academicYear)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Admin Display Name</label>
                  <input class="input" name="adminName" value="${UI.esc(s.adminName)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Currency Symbol</label>
                  <input class="input" name="currency" maxlength="4" value="${UI.esc(s.currency)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Official Email</label>
                  <input class="input" type="email" name="email" value="${UI.esc(s.email)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Official Phone</label>
                  <input class="input" name="phone" value="${UI.esc(s.phone)}" />
                </div>
                <div class="form-group span-2">
                  <label class="form-label">Address</label>
                  <input class="input" name="address" value="${UI.esc(s.address)}" />
                </div>
                <div class="form-group span-2" style="align-items:flex-end;">
                  <button type="submit" class="btn btn-primary btn-sm">${Icons.get('save', 'svg-icon-sm')} Save School Profile</button>
                </div>
              </form>
            </div>
          </div>

          <!-- Appearance & Grading Scale -->
          <div class="section-stack" style="gap:18px;">
            <div class="card">
              <div class="card-header"><h2 class="card-title">Appearance &amp; Display</h2></div>
              <div class="card-body section-stack" style="gap:14px;">
                <div class="form-group">
                  <label class="form-label">Color Theme</label>
                  <div class="segmented" style="width:fit-content;">
                    <button type="button" class="${s.theme === 'light' ? 'active' : ''}" data-set-theme="light">${Icons.get('sun', 'svg-icon-sm')} Light Mode</button>
                    <button type="button" class="${s.theme === 'dark' ? 'active' : ''}" data-set-theme="dark">${Icons.get('moon', 'svg-icon-sm')} Dark Mode</button>
                  </div>
                </div>
                <label class="checkbox-row">
                  <input type="checkbox" id="opt-compact" ${s.compactTables ? 'checked' : ''} />
                  <span>Use compact row spacing in data tables</span>
                </label>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <div><h2 class="card-title">Data Backup &amp; Storage</h2><p class="card-subtitle">All data is stored locally in your browser</p></div>
              </div>
              <div class="card-body section-stack" style="gap:12px;">
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary btn-sm" id="btn-export-json">${Icons.get('download', 'svg-icon-sm')} Export JSON Backup</button>
                  <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                    ${Icons.get('upload', 'svg-icon-sm')} Import JSON Backup
                    <input type="file" id="inp-import-json" accept="application/json" hidden />
                  </label>
                </div>
                <div style="padding-top:10px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                  <span class="text-muted" style="font-size:12.5px;">Restore default sample students, teachers, courses, and fees.</span>
                  <button type="button" class="btn btn-danger-soft btn-sm" id="btn-reset-demo">${Icons.get('refresh', 'svg-icon-sm')} Reset Demo Data</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Grading Scale Table -->
        <div class="card">
          <div class="card-header">
            <div><h2 class="card-title">Grading Scale Configuration</h2><p class="card-subtitle">Used to auto-calculate letter grades and GPA across the system</p></div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-save-scale">${Icons.get('save', 'svg-icon-sm')} Save Scale</button>
          </div>
          <div class="table-responsive">
            <table class="data-table" style="min-width:480px;">
              <thead><tr><th>Letter Grade</th><th>Minimum Percentage (%)</th><th>GPA Points</th></tr></thead>
              <tbody id="scale-tbody">
                ${(s.gradingScale || []).map(function (row, idx) {
                  return `
                    <tr>
                      <td class="fw-700">${UI.gradeBadge(row.grade)}</td>
                      <td><input type="number" class="input" style="max-width:120px;" min="0" max="100" data-scale-min="${idx}" value="${row.min}" /></td>
                      <td><input type="number" class="input" style="max-width:120px;" min="0" max="4" step="0.1" data-scale-gpa="${idx}" value="${row.gpa}" /></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#settings-school-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.updateSettings({
        schoolName: String(fd.get('schoolName')).trim(),
        tagline: String(fd.get('tagline')).trim(),
        academicYear: String(fd.get('academicYear')).trim(),
        adminName: String(fd.get('adminName')).trim(),
        currency: String(fd.get('currency')).trim() || '$',
        email: String(fd.get('email')).trim(),
        phone: String(fd.get('phone')).trim(),
        address: String(fd.get('address')).trim()
      });
      SMS.App.applyShellSettings();
      UI.toast('School profile saved.', 'success');
    });

    container.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const theme = btn.getAttribute('data-set-theme');
        Store.updateSettings({ theme });
        SMS.App.applyShellSettings();
        container.querySelectorAll('[data-set-theme]').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        UI.toast(`Switched to ${theme} mode.`, 'info');
      });
    });

    container.querySelector('#opt-compact').addEventListener('change', function (e) {
      Store.updateSettings({ compactTables: e.target.checked });
      SMS.App.applyShellSettings();
    });

    container.querySelector('#btn-save-scale').addEventListener('click', function () {
      const updated = (Store.getSettings().gradingScale || []).map(function (row, idx) {
        return {
          grade: row.grade,
          min: Number(container.querySelector(`[data-scale-min="${idx}"]`).value) || 0,
          gpa: Number(container.querySelector(`[data-scale-gpa="${idx}"]`).value) || 0
        };
      });
      Store.updateSettings({ gradingScale: updated });
      UI.toast('Grading scale updated.', 'success');
    });

    container.querySelector('#btn-export-json').addEventListener('click', function () {
      const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `educore-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      UI.toast('Backup JSON exported.', 'success');
    });

    container.querySelector('#inp-import-json').addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          Store.importJSON(String(reader.result));
          SMS.App.applyShellSettings();
          UI.toast('Backup imported successfully!', 'success');
          SMS.App.refreshCurrentPage();
        } catch (err) {
          UI.toast('Invalid JSON backup file.', 'danger');
        }
      };
      reader.readAsText(file);
    });

    container.querySelector('#btn-reset-demo').addEventListener('click', async function () {
      const ok = await UI.confirm({
        title: 'Reset Demo Data',
        message: 'This will replace all current records with the default sample dataset. Continue?',
        confirmLabel: 'Reset Data'
      });
      if (!ok) return;
      Store.resetDemo();
      SMS.App.applyShellSettings();
      UI.toast('Demo data restored.', 'info');
      SMS.App.refreshCurrentPage();
    });
  }
};
