import { addDaysISO, esc, formatDateShort } from './helpers.js';

/**
 * Epley estimated 1RM formula (returns 0 if invalid / bodyweight).
 */
export function estimate1RM(weight, reps) {
  const w = parseFloat(weight);
  const r = parseFloat(reps);
  if (!Number.isFinite(w) || w <= 0) return 0;
  if (!Number.isFinite(r) || r <= 0) return w;
  if (r === 1) return w;
  return Math.round(w * (1 + r / 30) * 10) / 10;
}

/**
 * Play a soft, refined Web Audio harmonic chime when rest countdown finishes.
 */
export function playRestChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 warm triad

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.0001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.9);
    });

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([120, 60, 120]);
    }
  } catch {
    // AudioContext may be blocked until user gesture; fail gracefully
  }
}

/**
 * Compute 90-day adherence heatmap metrics across Diet, Workout, Water, and Liver Rules.
 */
export function computeHeatmapData(state, selectedDate, mode = 'all') {
  const startISO = state.meta.startDate;
  const duration = Number(state.meta.durationDays) || 90;
  const waterGoalMl = (Number(state.targets?.waterGoalL) || 3) * 1000;
  const totalMeals = Math.max(1, (state.meals || []).filter((m) => m.category !== 'training').length);
  const totalLiver = Math.max(1, (state.liverRules || []).length);

  const days = [];
  let activeDays = 0;
  let scoreSum = 0;

  for (let i = 0; i < duration; i++) {
    const dateISO = addDaysISO(startISO, i);
    const dLog = state.dailyLogs?.[dateISO];
    const wLog = state.workoutLogs?.[dateISO];

    const mealsDone = dLog ? Object.keys(dLog.completedMeals || {}).filter((id) => {
      const m = state.meals.find((x) => x.id === id);
      return m && m.category !== 'training';
    }).length : 0;
    const dietHit = mealsDone / totalMeals >= 0.7;

    const dayIdx = new Date(`${dateISO}T00:00:00`).getDay();
    const wDay = state.workout?.days?.find((d) => d.dayIndex === dayIdx);
    const wTotal = wDay?.exercises?.length || 0;
    const wDone = wLog && wDay
      ? wDay.exercises.filter((e) => wLog.completedExercises?.[e.id]).length
      : 0;
    const workoutHit = wDay?.isRecovery
      ? Boolean(wLog?.cardioDone || (wLog?.steps || 0) >= 6000)
      : (wTotal > 0 && wDone / wTotal >= 0.6);

    const waterHit = dLog ? (dLog.waterMl || 0) >= waterGoalMl * 0.8 : false;
    const liverHit = dLog ? Object.keys(dLog.liverChecks || {}).length / totalLiver >= 0.8 : false;

    const combinedScore = (dietHit ? 1 : 0) + (workoutHit ? 1 : 0) + (waterHit ? 1 : 0) + (liverHit ? 1 : 0);

    let level = 0;
    if (mode === 'all') level = combinedScore;
    else if (mode === 'diet') level = dietHit ? 4 : mealsDone > 0 ? 2 : 0;
    else if (mode === 'workout') level = workoutHit ? 4 : (wDone > 0 || wLog?.cardioDone) ? 2 : 0;
    else if (mode === 'water') level = waterHit ? 4 : (dLog?.waterMl || 0) >= waterGoalMl * 0.4 ? 2 : 0;
    else if (mode === 'liver') {
      const cnt = dLog ? Object.keys(dLog.liverChecks || {}).length : 0;
      level = liverHit ? 4 : cnt >= 4 ? 2 : cnt > 0 ? 1 : 0;
    }

    if (level > 0) activeDays += 1;
    scoreSum += combinedScore;

    days.push({
      dayNum: i + 1,
      dateISO,
      level,
      combinedScore,
      dietHit,
      workoutHit,
      waterHit,
      liverHit,
      mealsDone,
      totalMeals,
      wDone,
      wTotal,
      waterL: Number((((dLog?.waterMl || 0) / 1000)).toFixed(2)),
      isSelected: dateISO === selectedDate,
      isFuture: dateISO > new Date().toISOString().slice(0, 10)
    });
  }

  // Compute current & best streaks based on days up to selectedDate (or today)
  let bestStreak = 0;
  let running = 0;
  for (const d of days) {
    if (d.level > 0) {
      running += 1;
      if (running > bestStreak) bestStreak = running;
    } else {
      running = 0;
    }
  }

  // Current streak ending at selectedDate (or previous day if today not logged yet)
  let currentStreak = 0;
  const selIdx = days.findIndex((d) => d.dateISO === selectedDate);
  const startBack = selIdx !== -1 ? selIdx : days.length - 1;
  for (let i = startBack; i >= 0; i--) {
    if (days[i].level > 0) {
      currentStreak += 1;
    } else if (i === startBack) {
      continue; // give grace for today still in progress
    } else {
      break;
    }
  }

  const avgScore = activeDays ? ((scoreSum / (activeDays * 4)) * 100).toFixed(0) : '0';

  return {
    days,
    currentStreak,
    bestStreak,
    activeDays,
    avgScore: Number(avgScore)
  };
}

/**
 * Build reusable Heatmap HTML block (compact or full).
 */
export function renderHeatmapCard(state, selectedDate, mode = 'all', { compact = false } = {}) {
  const data = computeHeatmapData(state, selectedDate, mode);
  const modes = [
    { id: 'all', label: 'All' },
    { id: 'diet', label: 'Diet' },
    { id: 'workout', label: 'Workout' },
    { id: 'water', label: 'Water' },
    { id: 'liver', label: 'Liver' }
  ];

  const tilesHTML = data.days
    .map((d) => {
      const tip = `${formatDateShort(d.dateISO)} (Day ${d.dayNum}) · Score ${d.combinedScore}/4 · Diet ${d.mealsDone}/${d.totalMeals} · Water ${d.waterL}L`;
      return `
        <button
          type="button"
          class="hm-cell hm-lvl-${d.level} ${d.isSelected ? 'is-selected' : ''}"
          data-action="heatmap-jump"
          data-date="${esc(d.dateISO)}"
          title="${esc(tip)}"
          aria-label="${esc(tip)}"
        ></button>
      `;
    })
    .join('');

  return `
    <div class="card heatmap-card">
      <div class="card-header" style="margin-bottom:12px; flex-wrap:wrap; gap:10px;">
        <div>
          <div class="card-label">90-Day Consistency</div>
          <h3 class="card-title" style="font-size:${compact ? '22px' : '26px'};">Streak &amp; Activity Heatmap</h3>
        </div>
        <div class="filter-pills no-print">
          ${modes
            .map(
              (m) => `
            <button
              type="button"
              class="filter-pill ${mode === m.id ? 'active' : ''}"
              style="padding:4px 10px; font-size:11px;"
              data-action="set-heatmap-mode"
              data-mode="${m.id}"
            >${m.label}</button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="hm-stats-row">
        <div class="hm-stat">
          <span class="hm-stat-val mono" style="color:var(--gold-light);">${data.currentStreak}d</span>
          <span class="hm-stat-lbl">Current Streak</span>
        </div>
        <div class="hm-stat">
          <span class="hm-stat-val mono">${data.bestStreak}d</span>
          <span class="hm-stat-lbl">Best Streak</span>
        </div>
        <div class="hm-stat">
          <span class="hm-stat-val mono" style="color:#9ec9aa;">${data.activeDays} / 90</span>
          <span class="hm-stat-lbl">Active Days</span>
        </div>
        <div class="hm-stat">
          <span class="hm-stat-val mono">${data.avgScore}%</span>
          <span class="hm-stat-lbl">Avg Score</span>
        </div>
      </div>

      <div class="hm-grid-wrap">
        <div class="hm-grid">
          ${tilesHTML}
        </div>
      </div>

      <div class="hm-legend">
        <span>Day 1 (${esc(formatDateShort(state.meta.startDate))})</span>
        <div style="display:flex; align-items:center; gap:5px;">
          <span>Less</span>
          <span class="hm-swatch hm-lvl-0"></span>
          <span class="hm-swatch hm-lvl-1"></span>
          <span class="hm-swatch hm-lvl-2"></span>
          <span class="hm-swatch hm-lvl-3"></span>
          <span class="hm-swatch hm-lvl-4"></span>
          <span>More</span>
        </div>
        <span>Day ${data.days.length}</span>
      </div>
    </div>
  `;
}

/**
 * Compute weekly total training volume (sets × reps × weight) across logged dates.
 */
export function computeWeeklyVolumeSeries(state) {
  const startMs = new Date(`${state.meta.startDate}T00:00:00`).getTime();
  const buckets = new Map();

  Object.entries(state.workoutLogs || {}).forEach(([dateISO, wLog]) => {
    const dtMs = new Date(`${dateISO}T00:00:00`).getTime();
    const weekNum = Math.max(1, Math.floor((dtMs - startMs) / (7 * 86400000)) + 1);
    let vol = 0;

    Object.entries(wLog.setsLogged || {}).forEach(([exId, entry]) => {
      const w = parseFloat(entry.weight) || 0;
      const r = parseFloat(entry.reps) || 0;
      if (w <= 0 || r <= 0) return;
      // Find exercise sets count (default 3)
      let sets = 3;
      for (const d of state.workout?.days || []) {
        const found = d.exercises.find((e) => e.id === exId);
        if (found) {
          sets = Number(found.sets) || 3;
          break;
        }
      }
      vol += w * r * sets;
    });

    if (vol > 0) {
      buckets.set(weekNum, (buckets.get(weekNum) || 0) + Math.round(vol));
    }
  });

  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([week, volume]) => ({ label: `Wk ${week}`, volume }));
}

export function buildBarChartSVG(bars, { width = 560, height = 200, color = '#7FA68F', emptyText = 'Log weighted sets to see weekly training volume.' } = {}) {
  if (!bars.length) {
    return `<div class="chart-empty">${esc(emptyText)}</div>`;
  }
  const padL = 52;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxV = Math.max(...bars.map((b) => b.volume), 100);
  const gap = 12;
  const barW = Math.min(48, Math.max(14, (plotW - gap * (bars.length - 1)) / bars.length));
  const totalUsedW = barW * bars.length + gap * (bars.length - 1);
  const startX = padL + (plotW - totalUsedW) / 2;

  let gridSVG = '';
  for (let i = 0; i <= 3; i++) {
    const val = (maxV * i) / 3;
    const y = padT + plotH - (val / maxV) * plotH;
    gridSVG += `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4" />
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" fill="#7A7872" font-size="10" font-family="JetBrains Mono, monospace" text-anchor="end">${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : Math.round(val)}</text>
    `;
  }

  const rectsSVG = bars
    .map((b, i) => {
      const h = Math.max(4, (b.volume / maxV) * plotH);
      const x = startX + i * (barW + gap);
      const y = padT + plotH - h;
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${color}" fill-opacity="0.78" />
          <title>${esc(b.label)}: ${b.volume.toLocaleString()} kg total volume</title>
          <text x="${(x + barW / 2).toFixed(1)}" y="${height - 10}" fill="#7A7872" font-size="10" font-family="JetBrains Mono, monospace" text-anchor="middle">${esc(b.label)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" class="trend-svg" role="img" aria-label="Weekly volume chart">
      ${gridSVG}
      ${rectsSVG}
    </svg>
  `;
}

/**
 * Extract Personal Records across all exercises from exerciseLogHistory.
 */
export function computeExercisePRList(state) {
  const rows = [];
  for (const d of state.workout?.days || []) {
    for (const ex of d.exercises) {
      const hist = state.exerciseLogHistory?.[ex.id] || [];
      if (!hist.length) continue;
      let bestWeight = 0;
      let best1RM = 0;
      let bestEntry = hist[0];
      for (const h of hist) {
        const w = parseFloat(h.weight) || 0;
        const e1 = Number(h.est1RM) || estimate1RM(h.weight, h.reps);
        if (w > bestWeight) bestWeight = w;
        if (e1 >= best1RM) {
          best1RM = e1;
          bestEntry = h;
        }
      }
      rows.push({
        exId: ex.id,
        dayIndex: d.dayIndex,
        dayShort: d.short,
        name: ex.name,
        muscle: ex.muscle || '',
        sessions: hist.length,
        bestWeight,
        best1RM,
        bestReps: bestEntry.reps,
        date: bestEntry.date
      });
    }
  }
  return rows.sort((a, b) => b.best1RM - a.best1RM);
}

