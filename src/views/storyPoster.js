import { icons } from '../utils/icons.js';
import {
  esc,
  clamp,
  formatDateLong,
  formatNumber,
  computeDailyTotals,
  diffDaysISO
} from '../utils/helpers.js';
import { computeHeatmapData } from '../utils/analytics.js';

const THEMES = {
  obsidian: {
    label: 'Obsidian',
    bgTop: '#1d1912',
    bgMid: '#0d0f13',
    bgBot: '#07080a',
    cardBg: 'rgba(255,255,255,0.035)',
    border: 'rgba(212,175,114,0.34)',
    accent: '#D4AF72',
    accentLight: '#F0DCAD',
    secondary: '#7FA68F',
    text: '#F4F1EA',
    muted: '#9C988F',
    badgeBg: 'rgba(212,175,114,0.16)'
  },
  emerald: {
    label: 'Emerald',
    bgTop: '#10221a',
    bgMid: '#0b1210',
    bgBot: '#060908',
    cardBg: 'rgba(127,166,143,0.06)',
    border: 'rgba(127,166,143,0.38)',
    accent: '#88C19B',
    accentLight: '#CBEBD4',
    secondary: '#D4AF72',
    text: '#F2F5F2',
    muted: '#93A699',
    badgeBg: 'rgba(127,166,143,0.18)'
  },
  ivory: {
    label: 'Ivory',
    bgTop: '#FAF6EE',
    bgMid: '#F3ECE0',
    bgBot: '#E9DFCE',
    cardBg: 'rgba(20,18,14,0.045)',
    border: 'rgba(168,132,68,0.38)',
    accent: '#9E7532',
    accentLight: '#6F501C',
    secondary: '#3D6B52',
    text: '#171512',
    muted: '#6B655B',
    badgeBg: 'rgba(158,117,50,0.14)'
  }
};

export function gatherStoryStats(state, selectedDate) {
  const dayIdx = new Date(`${selectedDate}T00:00:00`).getDay();
  const totals = computeDailyTotals(state, selectedDate);
  const targets = state.targets;
  const dLog = state.dailyLogs?.[selectedDate] || {};
  const wLog = state.workoutLogs?.[selectedDate] || {};
  const wDay = state.workout?.days?.find((d) => d.dayIndex === dayIdx) || null;

  const wDone = wDay ? wDay.exercises.filter((e) => wLog.completedExercises?.[e.id]).length : 0;
  const wTotal = wDay ? wDay.exercises.length : 0;
  const wPct = wTotal ? Math.round((wDone / wTotal) * 100) : (wLog.cardioDone ? 100 : 0);

  const kcalPct = clamp(Math.round((totals.logged.kcal / Math.max(1, targets.calories)) * 100), 0, 100);
  const waterL = Number(((dLog.waterMl || 0) / 1000).toFixed(2));
  const waterGoalL = Number(targets.waterGoalL || 3);
  const liverDone = Object.keys(dLog.liverChecks || {}).length;
  const liverTotal = state.liverRules?.length || 10;
  const steps = Number(wLog.steps || 0);
  const stepsGoal = state.workout?.meta?.stepsGoal || 10000;

  const hm = computeHeatmapData(state, selectedDate, 'all');
  const rawDay = diffDaysISO(state.meta.startDate, selectedDate) + 1;
  const dayBadge = rawDay <= 0
    ? `PRE-LAUNCH · T−${1 - rawDay}D`
    : `DAY ${rawDay} OF ${state.meta.durationDays}`;

  // Count PRs set on this exact date
  let prsToday = 0;
  Object.values(state.exerciseLogHistory || {}).forEach((hist) => {
    if (!Array.isArray(hist) || hist.length < 2) return;
    const todayEntry = hist.find((h) => h.date === selectedDate);
    if (!todayEntry) return;
    const prevBest = hist
      .filter((h) => h.date < selectedDate)
      .reduce((mx, h) => Math.max(mx, Number(h.est1RM) || 0), 0);
    if (prevBest > 0 && Number(todayEntry.est1RM) > prevBest) prsToday += 1;
  });

  const dietHit = totals.totalMeals > 0 && totals.completedMealsCount / totals.totalMeals >= 0.7;
  const gymHit = wDay?.isRecovery ? Boolean(wLog.cardioDone || steps >= 6000) : (wTotal > 0 && wDone / wTotal >= 0.6);
  const stampText = (dietHit || gymHit || totals.logged.kcal > 0 || wDone > 0) ? 'ACHIEVED' : 'CHECK-IN';

  return {
    dateLabel: formatDateLong(selectedDate).toUpperCase(),
    dayBadge,
    stampText,
    brand: state.meta.brandName || 'myFitness',
    phase: state.meta.phaseTitle || 'Phase 1',
    totals,
    targets,
    kcalPct,
    waterL,
    waterGoalL,
    liverDone,
    liverTotal,
    steps,
    stepsGoal,
    workoutTitle: wDay ? wDay.title : 'Workout',
    cardioLabel: wDay ? `${wDay.cardio.duration}${wLog.cardioDone ? ' ✓' : ''}` : '—',
    cardioDone: Boolean(wLog.cardioDone),
    isRecovery: Boolean(wDay?.isRecovery),
    wDone,
    wTotal,
    wPct,
    prsToday,
    streak: hm.currentStreak,
    dietMode: dLog.dietMode === 'veg' ? 'VEG' : 'NON-VEG'
  };
}

export function renderStoryPosterModal(state, selectedDate, themeKey = 'obsidian') {
  const th = THEMES[themeKey] || THEMES.obsidian;
  const s = gatherStoryStats(state, selectedDate);
  const r = 48;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - s.kcalPct / 100);

  const macroBar = (lbl, val, target, color) => {
    const pct = clamp((val / Math.max(1, target)) * 100, 0, 100);
    return `
      <div class="sp-macro-row">
        <span class="sp-macro-lbl">${lbl}</span>
        <div class="sp-macro-track"><span style="width:${pct.toFixed(1)}%; background:${color};"></span></div>
        <span class="sp-macro-val">${Math.round(val)}<small>/${target}g</small></span>
      </div>
    `;
  };

  return `
    <div class="sp-backdrop" data-modal-backdrop>
      <div class="sp-shell" role="dialog" aria-modal="true" aria-label="Day-End Instagram Story Poster">
        <!-- 9:16 Single-Frame Poster Card (No Scrolling) -->
        <div
          class="sp-poster"
          style="
            background: radial-gradient(circle at 50% 0%, ${th.bgTop} 0%, ${th.bgMid} 52%, ${th.bgBot} 100%);
            border-color: ${th.border};
            color: ${th.text};
          "
        >
          <div class="sp-inner-frame" style="border-color:${th.border}; opacity:0.55;"></div>

          <!-- Top Brand + Achieved Stamp -->
          <div class="sp-head">
            <div>
              <div class="sp-brand" style="color:${th.accentLight};">${esc(s.brand)}</div>
              <div class="sp-kicker" style="color:${th.muted};">${esc(s.phase.toUpperCase())} · ${esc(s.dayBadge)}</div>
            </div>
            <div
              class="sp-achieved-tag"
              style="color:${th.accentLight}; border-color:${th.border}; background:${th.badgeBg};"
            >
              ${icons.check(11)} ${esc(s.stampText)}
            </div>
          </div>

          <div class="sp-date" style="color:${th.muted};">${esc(s.dateLabel)}</div>

          <!-- Hero Calorie Ring Block -->
          <div class="sp-kcal-block" style="background:${th.cardBg}; border-color:${th.border};">
            <div class="sp-ring-wrap">
              <svg viewBox="0 0 112 112" class="sp-ring-svg">
                <circle cx="56" cy="56" r="${r}" fill="none" stroke="${th.border}" stroke-width="6.5" opacity="0.5" />
                <circle
                  cx="56" cy="56" r="${r}"
                  fill="none"
                  stroke="${th.accent}"
                  stroke-width="6.5"
                  stroke-linecap="round"
                  stroke-dasharray="${circ.toFixed(1)}"
                  stroke-dashoffset="${offset.toFixed(1)}"
                />
              </svg>
              <div class="sp-ring-center">
                <div class="sp-kcal-num" style="color:${th.text};">${formatNumber(s.totals.logged.kcal)}</div>
                <div class="sp-kcal-sub" style="color:${th.accent};">OF ${formatNumber(s.targets.calories)}</div>
              </div>
            </div>

            <div class="sp-macros">
              <div class="sp-block-title" style="color:${th.accentLight};">CALORIE &amp; MACRO INTAKE · ${esc(s.dietMode)}</div>
              ${macroBar('PRO', s.totals.logged.protein, s.targets.protein, th.accent)}
              ${macroBar('CARB', s.totals.logged.carbs, s.targets.carbs, th.secondary)}
              ${macroBar('FAT', s.totals.logged.fat, s.targets.fat, '#C6866A')}
              ${macroBar('FIB', s.totals.logged.fibre, s.targets.fibreMax, '#7AA2BD')}
            </div>
          </div>

          <!-- Gym Progress Poster Block -->
          <div class="sp-gym-block" style="background:${th.cardBg}; border-color:${th.border};">
            <div class="sp-gym-top">
              <div>
                <div class="sp-block-title" style="color:${th.accent};">GYM PROGRESS</div>
                <div class="sp-gym-title" style="color:${th.text};">${esc(s.workoutTitle)}</div>
              </div>
              <div class="sp-gym-pct" style="color:${th.secondary};">${s.wPct}%</div>
            </div>

            <div class="sp-gym-track" style="background:${th.cardBg};">
              <span style="width:${s.wPct}%; background:${th.secondary};"></span>
            </div>

            <div class="sp-gym-grid">
              <div>
                <div class="sp-mini-lbl" style="color:${th.muted};">EXERCISES</div>
                <div class="sp-mini-val">${s.isRecovery ? 'REST' : `${s.wDone}/${s.wTotal}`}</div>
              </div>
              <div>
                <div class="sp-mini-lbl" style="color:${th.muted};">CARDIO</div>
                <div class="sp-mini-val">${esc(s.cardioLabel)}</div>
              </div>
              <div>
                <div class="sp-mini-lbl" style="color:${th.muted};">STEPS</div>
                <div class="sp-mini-val">${s.steps >= 1000 ? `${(s.steps / 1000).toFixed(1)}k` : s.steps}</div>
              </div>
            </div>
            ${s.prsToday > 0 ? `<div class="sp-pr-pill" style="color:${th.accentLight}; border-color:${th.border}; background:${th.badgeBg};">★ ${s.prsToday} NEW PR${s.prsToday > 1 ? 'S' : ''} SET TODAY</div>` : ''}
          </div>

          <!-- Bottom Telemetry Trio -->
          <div class="sp-trio">
            <div class="sp-trio-tile" style="background:${th.cardBg}; border-color:${th.border};">
              <div class="sp-mini-lbl" style="color:${th.muted};">WATER</div>
              <div class="sp-trio-val" style="color:${th.text};">${s.waterL}L</div>
            </div>
            <div class="sp-trio-tile" style="background:${th.cardBg}; border-color:${th.border};">
              <div class="sp-mini-lbl" style="color:${th.muted};">LIVER</div>
              <div class="sp-trio-val" style="color:${th.text};">${s.liverDone}/${s.liverTotal}</div>
            </div>
            <div class="sp-trio-tile" style="background:${th.cardBg}; border-color:${th.border};">
              <div class="sp-mini-lbl" style="color:${th.muted};">STREAK</div>
              <div class="sp-trio-val" style="color:${th.accentLight};">${s.streak}D</div>
            </div>
          </div>

          <div class="sp-footer" style="color:${th.muted};">
            <span>MEALS ${s.totals.completedMealsCount}/${s.totals.totalMeals}</span>
            <span>·</span>
            <span>DAILY TRACKER STORY</span>
          </div>
        </div>

        <!-- External Controls (Excluded from downloaded PNG) -->
        <div class="sp-controls no-print">
          <div class="sp-themes">
            ${Object.entries(THEMES)
              .map(
                ([key, t]) => `
              <button
                type="button"
                class="sp-theme-btn ${themeKey === key ? 'active' : ''}"
                data-action="set-story-theme"
                data-theme="${key}"
              >${esc(t.label)}</button>
            `
              )
              .join('')}
          </div>

          <div class="sp-actions">
            <button type="button" class="btn btn-sm btn-gold" data-action="download-story-png">
              ${icons.download(14)} Save Story PNG
            </button>
            <button type="button" class="btn btn-sm" data-action="close-modal">
              ${icons.close(14)} Close
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Render crisp 1080×1920 Instagram Story PNG and trigger Share (mobile) or Download.
 */
export async function exportStoryPosterPNG(state, selectedDate, themeKey = 'obsidian') {
  const th = THEMES[themeKey] || THEMES.obsidian;
  const s = gatherStoryStats(state, selectedDate);
  const W = 1080;
  const H = 1920;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const bg = ctx.createRadialGradient(W / 2, 180, 60, W / 2, H * 0.45, H * 0.9);
  bg.addColorStop(0, th.bgTop);
  bg.addColorStop(0.55, th.bgMid);
  bg.addColorStop(1, th.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle double poster border
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 3;
  roundRectPath(ctx, 48, 48, W - 96, H - 96, 54);
  ctx.stroke();

  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, 68, 68, W - 136, H - 136, 42);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Brand header
  ctx.fillStyle = th.accentLight;
  ctx.font = '600 68px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(s.brand, 108, 175);

  ctx.fillStyle = th.muted;
  ctx.font = '600 24px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`${s.phase.toUpperCase()}  ·  ${s.dayBadge}`, 110, 218);

  // ACHIEVED pill
  ctx.font = '700 25px -apple-system, BlinkMacSystemFont, sans-serif';
  const badgeTxt = `✓  ${s.stampText}`;
  const bw = ctx.measureText(badgeTxt).width + 58;
  roundRectPath(ctx, W - 108 - bw, 128, bw, 64, 32);
  ctx.fillStyle = th.badgeBg;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = th.accentLight;
  ctx.textAlign = 'center';
  ctx.fillText(badgeTxt, W - 108 - bw / 2, 169);

  // Date subtitle
  ctx.textAlign = 'left';
  ctx.fillStyle = th.muted;
  ctx.font = '500 24px ui-monospace, Menlo, monospace';
  ctx.fillText(s.dateLabel, 110, 305);

  // Calorie & Macro Card
  const cardX = 100;
  const cardW = W - 200;
  const cY = 360;
  const cH = 490;
  roundRectPath(ctx, cardX, cY, cardW, cH, 36);
  ctx.fillStyle = th.cardBg;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Calorie ring
  const cx = cardX + 195;
  const cy = cY + cH / 2;
  const rad = 128;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.strokeStyle = th.border;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.beginPath();
  ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (s.kcalPct / 100));
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = th.text;
  ctx.font = '500 72px Georgia, serif';
  ctx.fillText(formatNumber(s.totals.logged.kcal), cx, cy + 16);
  ctx.fillStyle = th.accent;
  ctx.font = '600 21px ui-monospace, Menlo, monospace';
  ctx.fillText(`OF ${formatNumber(s.targets.calories)} KCAL`, cx, cy + 56);

  // Macro bars on right
  const mX = cardX + 375;
  const mW = cardW - 425;
  ctx.textAlign = 'left';
  ctx.fillStyle = th.accentLight;
  ctx.font = '700 21px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`MACROS  ·  ${s.dietMode}`, mX, cY + 95);

  const macroRows = [
    ['PRO', s.totals.logged.protein, s.targets.protein, th.accent],
    ['CARB', s.totals.logged.carbs, s.targets.carbs, th.secondary],
    ['FAT', s.totals.logged.fat, s.targets.fat, '#C6866A'],
    ['FIB', s.totals.logged.fibre, s.targets.fibreMax, '#7AA2BD']
  ];
  macroRows.forEach(([lbl, val, tgt, col], idx) => {
    const ry = cY + 160 + idx * 80;
    ctx.fillStyle = th.muted;
    ctx.font = '600 22px ui-monospace, Menlo, monospace';
    ctx.fillText(lbl, mX, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = th.text;
    ctx.fillText(`${Math.round(val)}/${tgt}g`, mX + mW, ry);
    ctx.textAlign = 'left';
    roundRectPath(ctx, mX, ry + 14, mW, 14, 7);
    ctx.fillStyle = th.cardBg;
    ctx.fill();
    const fillW = Math.max(8, mW * clamp(val / Math.max(1, tgt), 0, 1));
    roundRectPath(ctx, mX, ry + 14, fillW, 14, 7);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // Gym Progress Card
  const gY = 895;
  const gH = s.prsToday > 0 ? 500 : 420;
  roundRectPath(ctx, cardX, gY, cardW, gH, 36);
  ctx.fillStyle = th.cardBg;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = th.accent;
  ctx.font = '700 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('GYM PROGRESS', cardX + 52, gY + 68);

  ctx.fillStyle = th.text;
  ctx.font = '500 50px Georgia, serif';
  ctx.fillText(s.workoutTitle.slice(0, 26), cardX + 52, gY + 132);

  ctx.textAlign = 'right';
  ctx.fillStyle = th.secondary;
  ctx.font = '600 54px ui-monospace, Menlo, monospace';
  ctx.fillText(`${s.wPct}%`, cardX + cardW - 52, gY + 132);

  // Gym bar
  const barX = cardX + 52;
  const barW = cardW - 104;
  roundRectPath(ctx, barX, gY + 168, barW, 18, 9);
  ctx.fillStyle = th.cardBg;
  ctx.fill();
  const gFillW = Math.max(10, barW * (s.wPct / 100));
  roundRectPath(ctx, barX, gY + 168, gFillW, 18, 9);
  ctx.fillStyle = th.secondary;
  ctx.fill();

  const stats = [
    ['EXERCISES', s.isRecovery ? 'REST' : `${s.wDone}/${s.wTotal}`],
    ['CARDIO', s.cardioLabel],
    ['STEPS', s.steps >= 1000 ? `${(s.steps / 1000).toFixed(1)}k` : String(s.steps)]
  ];
  stats.forEach(([lbl, val], idx) => {
    const sx = barX + (barW / 3) * idx + barW / 6;
    ctx.textAlign = 'center';
    ctx.fillStyle = th.muted;
    ctx.font = '600 21px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(lbl, sx, gY + 258);
    ctx.fillStyle = th.text;
    ctx.font = '600 48px ui-monospace, Menlo, monospace';
    ctx.fillText(val, sx, gY + 322);
  });

  if (s.prsToday > 0) {
    const prText = `★  ${s.prsToday} NEW PR${s.prsToday > 1 ? 'S' : ''} SET TODAY`;
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, sans-serif';
    const pw = ctx.measureText(prText).width + 64;
    roundRectPath(ctx, W / 2 - pw / 2, gY + 382, pw, 62, 31);
    ctx.fillStyle = th.badgeBg;
    ctx.fill();
    ctx.strokeStyle = th.border;
    ctx.stroke();
    ctx.fillStyle = th.accentLight;
    ctx.textAlign = 'center';
    ctx.fillText(prText, W / 2, gY + 422);
  }

  // Bottom Trio Tiles
  const tY = gY + gH + 45;
  const tH = 210;
  const tGap = 28;
  const tW = (cardW - tGap * 2) / 3;
  const trios = [
    ['WATER', `${s.waterL}L`, th.text],
    ['LIVER', `${s.liverDone}/${s.liverTotal}`, th.text],
    ['STREAK', `${s.streak}D`, th.accentLight]
  ];
  trios.forEach(([lbl, val, col], idx) => {
    const tx = cardX + idx * (tW + tGap);
    roundRectPath(ctx, tx, tY, tW, tH, 30);
    ctx.fillStyle = th.cardBg;
    ctx.fill();
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = th.muted;
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(lbl, tx + tW / 2, tY + 76);
    ctx.fillStyle = col;
    ctx.font = '500 62px Georgia, serif';
    ctx.fillText(val, tx + tW / 2, tY + 152);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = th.muted;
  ctx.font = '600 22px ui-monospace, Menlo, monospace';
  ctx.fillText(`MEALS ${s.totals.completedMealsCount}/${s.totals.totalMeals}   ·   DAILY TRACKER STORY   ·   ${s.brand.toUpperCase()}`, W / 2, H - 125);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not generate image.');
  const filename = `myFitness-story-${selectedDate}.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  // Use native Share Sheet on mobile (straight to Instagram Story!) if supported
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `myFitness — ${selectedDate}`,
        text: `Day-End Tracker · ${formatNumber(s.totals.logged.kcal)} kcal · ${s.workoutTitle}`
      });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
      // Fall through to direct download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return 'downloaded';
}
