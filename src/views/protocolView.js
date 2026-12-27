import { icons } from '../utils/icons.js';
import {
  esc,
  clamp,
  formatDateShort,
  buildLineChartSVG,
  computeSevenDayAvgWeight
} from '../utils/helpers.js';
import { renderHeatmapCard } from '../utils/analytics.js';

const SUP_STATUSES = ['Not Required', 'Optional (Clearance)', 'Food First', 'Conditional', 'Active'];

export function renderProtocolView(state, selectedDate, heatmapMode = 'all') {
  const log = state.dailyLogs[selectedDate] || { liverChecks: {} };
  const liverChecked = log.liverChecks || {};
  const liverScore = Object.keys(liverChecked).length;

  const sorted = [...state.measurements].sort((a, b) => a.date.localeCompare(b.date));
  const latestOf = (field, fallback) => {
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i][field] !== null && sorted[i][field] !== undefined && sorted[i][field] !== '') {
        return Number(sorted[i][field]);
      }
    }
    return fallback;
  };

  const avg7 = computeSevenDayAvgWeight(sorted);

  const weightPoints = sorted
    .filter((m) => m.weight !== null && m.weight !== undefined)
    .map((m) => ({ label: formatDateShort(m.date), value: Number(m.weight) }));

  const waistPoints = sorted
    .filter((m) => m.waist !== null && m.waist !== undefined)
    .map((m) => ({ label: formatDateShort(m.date), value: Number(m.waist) }));

  const bellyPoints = sorted
    .filter((m) => m.belly !== null && m.belly !== undefined)
    .map((m) => ({ label: formatDateShort(m.date), value: Number(m.belly) }));

  return `
    <div class="page-header">
      <div>
        <div class="page-kicker">Liver Health &amp; 90-Day Telemetry</div>
        <h1 class="page-title">Protocol &amp; Progress</h1>
        <p class="page-subtitle">
          Track fatty-liver nutrition adherence, supplements, and your 21-day review metrics against Phase 1 aspirations.
        </p>
      </div>
      <button class="btn btn-gold" data-action="open-measurement-modal">
        ${icons.plus(15)} Log Measurement
      </button>
    </div>

    <!-- 90-Day Target Cards -->
    <section class="targets-grid">
      ${state.progressTargets
        .map((t) => {
          const current = latestOf(t.id, t.start);
          const delta = current - t.start;
          const totalGoalSpan = t.direction === 'down' ? Math.max(0.1, t.start - t.targetHigh) : 0.75;
          const progressVal = t.direction === 'down' ? t.start - current : current - t.start;
          const pct = clamp((progressVal / totalGoalSpan) * 100, 0, 100);
          return `
            <article class="target-metric-card">
              <div class="card-label">${esc(t.label)}</div>
              <div class="target-big-val tabular">
                ${current.toFixed(1)}<span class="target-unit">${esc(t.unit)}</span>
              </div>
              <div class="target-range">
                Start ${t.start} ${esc(t.unit)} → Goal ${esc(t.targetLabel)}
              </div>
              <div class="phase-track" style="margin-bottom:8px;">
                <div class="phase-track-fill" style="width:${pct.toFixed(1)}%; background:${t.direction === 'down' ? 'linear-gradient(90deg, var(--sage), #a3cba9)' : 'linear-gradient(90deg, var(--gold), var(--gold-light))'}"></div>
              </div>
              <div style="font-size:11.5px; color:var(--text-muted);" class="mono">
                ${delta === 0 ? 'At starting baseline' : `${delta > 0 ? '+' : ''}${delta.toFixed(1)} ${esc(t.unit)} vs Day 1`}
              </div>
            </article>
          `;
        })
        .join('')}
    </section>

    <!-- 90-Day Streak & Consistency Heatmap -->
    <section style="margin-bottom:24px;">
      ${renderHeatmapCard(state, selectedDate, heatmapMode, { compact: false })}
    </section>

    <!-- Charts -->
    <section class="tables-two-col">
      <div class="card card-gold">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <div class="card-label">7-Day Average: ${avg7 ? `${avg7.avg.toFixed(2)} kg (n=${avg7.count})` : '—'}</div>
            <h2 class="card-title">Body Weight Trend</h2>
          </div>
          <span class="pill pill-veg mono">Goal 80–82 kg</span>
        </div>
        ${buildLineChartSVG(weightPoints, {
          unit: 'kg',
          color: '#D4AF72',
          targetBand: { low: 80, high: 82, label: '80–82 kg' },
          emptyText: 'Add weight logs to visualize your 21-day trend.'
        })}
      </div>

      <div class="card">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <div class="card-label">Abdominal Fat Benchmarks</div>
            <h2 class="card-title">Waist &amp; Belly Trend</h2>
          </div>
          <span class="pill mono">Inches</span>
        </div>
        <div style="display:grid; grid-template-columns:1fr; gap:14px;">
          <div>
            <div style="font-size:11px; letter-spacing:0.1em; text-transform:uppercase; color:var(--sage); margin-bottom:4px;">Waist (Goal 35.5–37 in)</div>
            ${buildLineChartSVG(waistPoints, {
              height: 120,
              unit: 'in',
              color: '#7FA68F',
              targetBand: { low: 35.5, high: 37, label: '35.5–37' }
            })}
          </div>
          <div>
            <div style="font-size:11px; letter-spacing:0.1em; text-transform:uppercase; color:var(--bronze); margin-bottom:4px;">Belly (Goal 38.5–40 in)</div>
            ${buildLineChartSVG(bellyPoints, {
              height: 120,
              unit: 'in',
              color: '#C6866A',
              targetBand: { low: 38.5, high: 40, label: '38.5–40' }
            })}
          </div>
        </div>
      </div>
    </section>

    <!-- Liver Rules & Supplements -->
    <section class="protocol-grid">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-label">Daily Adherence · ${esc(formatDateShort(selectedDate))}</div>
            <h2 class="card-title">${state.liverRules.length} Fatty Liver Considerations</h2>
          </div>
          <span class="pill pill-veg mono">${liverScore} / ${state.liverRules.length}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${state.liverRules
            .map((rule, idx) => {
              const checked = Boolean(liverChecked[rule.id]);
              return `
                <button class="rule-row ${checked ? 'checked' : ''}" data-action="toggle-liver-rule" data-rule-id="${esc(rule.id)}">
                  <span class="rule-num">${String(idx + 1).padStart(2, '0')}</span>
                  <span class="rule-text">${esc(rule.text)}</span>
                  <span class="check-circle ${checked ? 'checked' : ''}" style="width:21px;height:21px;">${icons.check(11)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:20px;">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Clinician-Aligned Approach</div>
              <h2 class="card-title">Supplement Plan</h2>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${state.supplements
              .map(
                (sup) => `
              <div style="padding:12px 14px; border-radius:12px; background:rgba(255,255,255,0.025); border:1px solid var(--border);">
                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:5px; flex-wrap:wrap;">
                  <strong style="font-size:13.5px; color:var(--text-primary);">${esc(sup.name)}</strong>
                  <select
                    class="inline-select inline-select-sm"
                    data-action="sup-status"
                    data-sup-id="${esc(sup.id)}"
                  >
                    ${SUP_STATUSES.map((st) => `<option value="${esc(st)}" ${st === sup.status ? 'selected' : ''}>${esc(st)}</option>`).join('')}
                  </select>
                </div>
                <div style="font-size:12.5px; color:var(--text-secondary);">${esc(sup.plan)}</div>
              </div>
            `
              )
              .join('')}
          </div>
          <p style="margin-top:12px; font-size:11.5px; color:var(--text-muted); font-style:italic;">
            Creatine is not a fatty liver treatment. Discuss its use with your clinician, particularly given liver history and kidney-function screening.
          </p>
        </div>

        <div class="card">
          <div class="card-header" style="margin-bottom:10px;">
            <div>
              <div class="card-label">Every 21 Days</div>
              <h2 class="card-title">Review Checklist</h2>
            </div>
          </div>
          <ul class="highlight-list" style="margin-top:0;">
            ${state.reviewChecklist.map((item) => `<li>${esc(item)}</li>`).join('')}
          </ul>
          <p style="margin-top:12px; font-size:12px; color:var(--gold-light);">
            Adjust calories only after reviewing the actual 21-day trend.
          </p>
        </div>
      </div>
    </section>

    <!-- Measurement History Log Table -->
    <section class="card" style="margin-bottom:24px;">
      <div class="card-header">
        <div>
          <div class="card-label">Recorded History</div>
          <h2 class="card-title">Measurement Log</h2>
        </div>
        <button class="btn btn-sm" data-action="open-measurement-modal">${icons.plus(13)} New Entry</button>
      </div>
      <div style="overflow-x:auto;">
        <table class="lux-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Weight</th>
              <th>Waist</th>
              <th>Belly</th>
              <th>Biceps</th>
              <th>Sleep</th>
              <th>Notes</th>
              <th style="width:40px;"></th>
            </tr>
          </thead>
          <tbody>
            ${[...sorted]
              .reverse()
              .map(
                (m) => `
              <tr>
                <td class="mono">${esc(formatDateShort(m.date))}</td>
                <td class="mono">${m.weight ? `${m.weight} kg` : '—'}</td>
                <td class="mono">${m.waist ? `${m.waist} in` : '—'}</td>
                <td class="mono">${m.belly ? `${m.belly} in` : '—'}</td>
                <td class="mono">${m.biceps ? `${m.biceps} in` : '—'}</td>
                <td class="mono">${m.sleepHours ? `${m.sleepHours}h (${m.sleepQuality || '—'}/5)` : '—'}</td>
                <td style="font-size:12px;">${esc(m.notes || '')}</td>
                <td>
                  ${m.id !== 'baseline-entry' ? `
                    <button class="btn-icon danger" data-action="delete-measurement" data-id="${esc(m.id)}" title="Delete entry">
                      ${icons.trash(13)}
                    </button>
                  ` : '<span class="pill" style="font-size:9px;padding:1px 6px;">Base</span>'}
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="quote-callout">
      <div class="card-label" style="color:var(--gold); margin-bottom:10px;">Phase 1 · Final Objective</div>
      <blockquote>“${esc(state.meta.objective)}”</blockquote>
    </section>
  `;
}

