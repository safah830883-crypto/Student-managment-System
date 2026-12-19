/* ==========================================================================
   Pure SVG Chart Helpers (responsive, crisp on retina, zero CDN deps)
   ========================================================================== */
window.SMS = window.SMS || {};

SMS.Charts = (function () {
  function esc(s) {
    return SMS.UI.esc(s);
  }

  function barChart(data, opts) {
    const options = opts || {};
    const width = options.width || 560;
    const height = options.height || 235;
    const pad = { top: 20, right: 16, bottom: 38, left: 46 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;

    if (!data || data.length === 0) {
      return SMS.UI.emptyState('bar-chart-3', 'No chart data', 'Add records to see analytics.');
    }

    const maxVal = Math.max(1, ...data.map(function (d) { return Number(d.value) || 0; }));
    const niceMax = Math.ceil(maxVal / (maxVal > 100 ? 100 : maxVal > 20 ? 10 : 2)) * (maxVal > 100 ? 100 : maxVal > 20 ? 10 : 2);
    const step = innerW / data.length;
    const barW = Math.min(44, Math.max(16, step * 0.56));
    const color = options.color || '#4f46e5';
    const formatter = options.format || function (v) { return v; };

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + innerH - (innerH * i / 4);
      const val = Math.round(niceMax * i / 4);
      grid += `
        <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="var(--border)" stroke-dasharray="${i === 0 ? 'none' : '4 4'}" />
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)">${esc(options.yPrefix ? options.yPrefix + val : val)}</text>
      `;
    }

    let bars = '';
    data.forEach(function (d, idx) {
      const val = Number(d.value) || 0;
      const barH = Math.max(2, (val / niceMax) * innerH);
      const x = pad.left + idx * step + (step - barW) / 2;
      const y = pad.top + innerH - barH;
      const fill = d.color || color;
      bars += `
        <g>
          <title>${esc(d.label)}: ${esc(formatter(val))}</title>
          <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="6" fill="${fill}" opacity="0.92"></rect>
          <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-secondary)">${esc(formatter(val))}</text>
          <text x="${x + barW / 2}" y="${height - 14}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${esc(d.label)}</text>
        </g>
      `;
    });

    return `
      <div class="chart-wrap">
        <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(options.ariaLabel || 'Bar chart')}">
          ${grid}
          ${bars}
        </svg>
      </div>
    `;
  }

  function donutChart(segments, opts) {
    const options = opts || {};
    const size = options.size || 176;
    const stroke = options.stroke || 22;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const total = segments.reduce(function (sum, s) { return sum + (Number(s.value) || 0); }, 0);

    let offset = 0;
    let arcs = '';
    if (total === 0) {
      arcs = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-hover)" stroke-width="${stroke}" />`;
    } else {
      segments.forEach(function (s) {
        const val = Number(s.value) || 0;
        if (val <= 0) return;
        const dash = (val / total) * c;
        arcs += `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${dash} ${c - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${size / 2} ${size / 2})" stroke-linecap="butt"><title>${esc(s.label)}: ${val}</title></circle>`;
        offset += dash;
      });
    }

    const centerVal = options.centerValue != null ? options.centerValue : total;
    const centerLabel = options.centerLabel || 'Total';

    const legendRows = segments.map(function (s) {
      const pct = total > 0 ? Math.round((Number(s.value) / total) * 100) : 0;
      return `
        <div class="donut-stat-row">
          <span class="legend-item">
            <span class="legend-dot" style="background:${s.color}"></span>
            <span>${esc(s.label)}</span>
          </span>
          <strong>${s.value} <span class="text-muted" style="font-weight:500;font-size:12px;">(${pct}%)</span></strong>
        </div>
      `;
    }).join('');

    return `
      <div class="donut-layout">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(options.ariaLabel || 'Donut chart')}">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-hover)" stroke-width="${stroke}" />
          ${arcs}
          <text x="${size / 2}" y="${size / 2 - 2}" text-anchor="middle" font-size="24" font-weight="800" fill="var(--text)">${esc(centerVal)}</text>
          <text x="${size / 2}" y="${size / 2 + 16}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--text-muted)">${esc(centerLabel)}</text>
        </svg>
        <div class="donut-stats">${legendRows}</div>
      </div>
    `;
  }

  return { barChart, donutChart };
})();
