/* ==========================================================================
   Reusable UI Helpers: escaping, formatters, badges, modals, toasts, CSV
   ========================================================================== */
window.SMS = window.SMS || {};

SMS.UI = (function () {
  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function avatarColorIndex(str) {
    let hash = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      hash = (hash * 31 + s.charCodeAt(i)) % 6;
    }
    return Math.abs(hash) % 6;
  }

  function avatar(name, sizeClass) {
    const cls = sizeClass ? `avatar ${sizeClass}` : 'avatar';
    const c = avatarColorIndex(name);
    return `<div class="${cls} avatar-c${c}" aria-hidden="true">${esc(initials(name))}</div>`;
  }

  function money(amount) {
    const sym = (SMS.Store.getSettings().currency || '$');
    const num = Number(amount) || 0;
    return sym + num.toLocaleString('en-US', { minimumFractionDigits: num % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
    if (isNaN(d.getTime())) return esc(iso);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function timeAgo(iso) {
    if (!iso) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    const days = Math.floor(diffSec / 86400);
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return formatDate(iso);
  }

  function badge(status) {
    const s = String(status || 'Unknown');
    const map = {
      'Active': 'badge-success',
      'Present': 'badge-success',
      'Paid': 'badge-success',
      'Pass': 'badge-success',
      'Graduated': 'badge-primary',
      'Partial': 'badge-warning',
      'Late': 'badge-warning',
      'Pending': 'badge-warning',
      'On Leave': 'badge-warning',
      'Excused': 'badge-info',
      'Inactive': 'badge-neutral',
      'Absent': 'badge-danger',
      'Overdue': 'badge-danger',
      'Fail': 'badge-danger',
      'Suspended': 'badge-danger'
    };
    const cls = map[s] || 'badge-neutral';
    return `<span class="badge ${cls}">${esc(s)}</span>`;
  }

  function gradeBadge(letter) {
    const g = String(letter || 'F');
    let cls = 'badge-neutral';
    if (g.startsWith('A')) cls = 'badge-success';
    else if (g.startsWith('B')) cls = 'badge-info';
    else if (g.startsWith('C')) cls = 'badge-primary';
    else if (g.startsWith('D')) cls = 'badge-warning';
    else cls = 'badge-danger';
    return `<span class="badge badge-no-dot ${cls}">${esc(g)}</span>`;
  }

  function toast(message, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const t = type || 'success';
    const iconMap = {
      success: 'check-circle',
      danger: 'alert-circle',
      warning: 'alert-circle',
      info: 'bell'
    };
    const toneMap = {
      success: 'color:var(--success)',
      danger: 'color:var(--danger)',
      warning: 'color:var(--warning)',
      info: 'color:var(--info)'
    };
    const el = document.createElement('div');
    el.className = `toast toast-${t}`;
    el.innerHTML = `
      <span style="${toneMap[t] || ''}">${SMS.Icons.get(iconMap[t] || 'check-circle')}</span>
      <span>${esc(message)}</span>
      <button type="button" class="toast-close" aria-label="Close">${SMS.Icons.get('x', 'svg-icon-sm')}</button>
    `;
    root.appendChild(el);
    const removeToast = function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    };
    el.querySelector('.toast-close').addEventListener('click', removeToast);
    setTimeout(removeToast, 3400);
  }

  function openModal(opts) {
    const root = document.getElementById('modal-root');
    if (!root) return null;
    const sizeCls = opts.size ? `modal-${opts.size}` : '';
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-dialog ${sizeCls}" role="dialog" aria-modal="true" aria-labelledby="modal-title-el">
        <div class="modal-header">
          <h2 id="modal-title-el">${esc(opts.title || '')}</h2>
          <button type="button" class="icon-btn icon-btn-sm modal-close-btn" aria-label="Close modal">${SMS.Icons.get('x')}</button>
        </div>
        <div class="modal-body">${opts.body || ''}</div>
        ${opts.footer !== false ? `<div class="modal-footer">${opts.footer || '<button type="button" class="btn btn-secondary modal-close-btn">Close</button>'}</div>` : ''}
      </div>
    `;
    root.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    function close() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (!root.querySelector('.modal-overlay')) {
        document.body.style.overflow = '';
      }
      document.removeEventListener('keydown', onKey);
      if (typeof opts.onClose === 'function') opts.onClose();
    }

    function onKey(e) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);

    overlay.querySelectorAll('.modal-close-btn').forEach(function (btn) {
      btn.addEventListener('click', close);
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    if (typeof opts.onOpen === 'function') {
      opts.onOpen(overlay, close);
    }

    const firstInput = overlay.querySelector('input:not([type="hidden"]), select, textarea');
    if (firstInput) setTimeout(function () { firstInput.focus(); }, 60);

    return { el: overlay, close };
  }

  function confirm(opts) {
    return new Promise(function (resolve) {
      let resolved = false;
      const m = openModal({
        title: opts.title || 'Confirm Action',
        size: 'sm',
        body: `<p style="margin:0;color:var(--text-secondary);line-height:1.6;">${esc(opts.message || 'Are you sure you want to continue?')}</p>`,
        footer: `
          <button type="button" class="btn btn-secondary modal-close-btn">Cancel</button>
          <button type="button" class="btn ${opts.danger === false ? 'btn-primary' : 'btn-danger'}" id="confirm-ok-btn">${esc(opts.confirmLabel || 'Delete')}</button>
        `,
        onClose: function () {
          if (!resolved) resolve(false);
        },
        onOpen: function (overlay, close) {
          overlay.querySelector('#confirm-ok-btn').addEventListener('click', function () {
            resolved = true;
            close();
            resolve(true);
          });
        }
      });
      return m;
    });
  }

  function exportCSV(filename, headers, rows) {
    const csvLines = [];
    const escapeCell = function (val) {
      const s = String(val == null ? '' : val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    csvLines.push(headers.map(escapeCell).join(','));
    rows.forEach(function (r) {
      csvLines.push(r.map(escapeCell).join(','));
    });
    const blob = new Blob([csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast(`Exported ${rows.length} record(s) to ${filename}`, 'info');
  }

  function emptyState(icon, title, message, actionHtml) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">${SMS.Icons.get(icon || 'search', 'svg-icon-lg')}</div>
        <h3>${esc(title)}</h3>
        <p>${esc(message)}</p>
        ${actionHtml || ''}
      </div>
    `;
  }

  return {
    esc,
    initials,
    avatar,
    money,
    formatDate,
    timeAgo,
    badge,
    gradeBadge,
    toast,
    openModal,
    confirm,
    exportCSV,
    emptyState
  };
})();
