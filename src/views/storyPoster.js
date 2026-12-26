import { icons } from '../utils/icons.js';
import {
  esc,
  clamp,
  formatDateLong,
  formatNumber,
  computeDailyTotals
} from '../utils/helpers.js';
import { computeHeatmapData } from '../utils/analytics.js';

const THEMES = {
  obsidian: {
    label: 'Gold',
    swatch: '#D4AF72',
    bgImg: '/images/bg-obsidian.svg',
    scrimTop: 'rgba(10, 9, 7, 0.34)',
    scrimMid: 'rgba(9, 10, 12, 0.56)',
    scrimBot: 'rgba(5, 6, 8, 0.92)',
    glassBg: 'rgba(12, 13, 16, 0.44)',
    border: 'rgba(231, 207, 160, 0.42)',
    accent: '#E2B96F',
    accentLight: '#F9E8BE',
    accentGlow: 'rgba(212, 175, 114, 0.42)',
    secondary: '#93D4AC',
    text: '#F7F4ED',
    muted: 'rgba(235, 229, 216, 0.68)',
    crestBg: 'linear-gradient(155deg, rgba(231, 207, 160, 0.24), rgba(14, 13, 10, 0.72))',
    stampBg: 'rgba(212, 175, 114, 0.22)'
  },
  emerald: {
    label: 'Emerald',
    swatch: '#4AD482',
    bgImg: '/images/bg-emerald.svg',
    scrimTop: 'rgba(6, 36, 22, 0.2)',
    scrimMid: 'rgba(5, 22, 14, 0.42)',
    scrimBot: 'rgba(3, 12, 8, 0.88)',
    glassBg: 'rgba(6, 24, 16, 0.5)',
    border: 'rgba(110, 231, 164, 0.48)',
    accent: '#5EE094',
    accentLight: '#D2FBE2',
    accentGlow: 'rgba(94, 224, 148, 0.45)',
    secondary: '#E7CFA0',
    text: '#F2FAF5',
    muted: 'rgba(212, 238, 222, 0.74)',
    crestBg: 'linear-gradient(155deg, rgba(94, 224, 148, 0.28), rgba(6, 24, 16, 0.76))',
    stampBg: 'rgba(94, 224, 148, 0.22)'
  },
  amber: {
    label: 'Amber',
    swatch: '#F4723B',
    bgImg: '/images/bg-amber.svg',
    scrimTop: 'rgba(48, 14, 8, 0.2)',
    scrimMid: 'rgba(28, 10, 7, 0.44)',
    scrimBot: 'rgba(14, 5, 4, 0.88)',
    glassBg: 'rgba(28, 10, 7, 0.52)',
    border: 'rgba(249, 138, 86, 0.48)',
    accent: '#F97A42',
    accentLight: '#FFD9C2',
    accentGlow: 'rgba(249, 122, 66, 0.48)',
    secondary: '#F5C478',
    text: '#FDF4EE',
    muted: 'rgba(245, 218, 204, 0.74)',
    crestBg: 'linear-gradient(155deg, rgba(249, 122, 66, 0.28), rgba(32, 10, 7, 0.78))',
    stampBg: 'rgba(249, 122, 66, 0.22)'
  },
  blue: {
    label: 'Sapphire',
    swatch: '#6E9FD4',
    bgImg: '/images/bg-blue.svg',
    scrimTop: 'rgba(10, 22, 42, 0.24)',
    scrimMid: 'rgba(7, 15, 28, 0.46)',
    scrimBot: 'rgba(4, 8, 16, 0.9)',
    glassBg: 'rgba(10, 20, 36, 0.48)',
    border: 'rgba(138, 182, 232, 0.4)',
    accent: '#7AAAE0',
    accentLight: '#D4E6FA',
    accentGlow: 'rgba(110, 159, 212, 0.4)',
    secondary: '#94BFE8',
    text: '#F2F6FC',
    muted: 'rgba(206, 222, 240, 0.72)',
    crestBg: 'linear-gradient(155deg, rgba(122, 170, 224, 0.24), rgba(9, 17, 30, 0.78))',
    stampBg: 'rgba(110, 159, 212, 0.2)'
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
  const steps = Number(wLog.steps || 0);
  const hm = computeHeatmapData(state, selectedDate, 'all');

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
    stampText,
    brand: state.meta.brandName || 'myFitness',
    totals,
    targets,
    kcalPct,
    steps,
    workoutTitle: wDay ? wDay.title : 'Training',
    cardioLabel: wDay ? `${wDay.cardio.duration}${wLog.cardioDone ? ' ✓' : ''}` : '—',
    isRecovery: Boolean(wDay?.isRecovery),
    wDone,
    wTotal,
    wPct,
    prsToday,
    streak: hm.currentStreak,
    dietMode: dLog.dietMode === 'veg' ? 'VEG' : 'NON-VEG'
  };
}

export function renderStoryPosterModal(state, selectedDate, themeKey = 'obsidian', customPhotoUrl = '', menuOpen = false) {
  const th = THEMES[themeKey] || THEMES.obsidian;
  const s = gatherStoryStats(state, selectedDate);
  const bgSrc = customPhotoUrl || th.bgImg;
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - s.kcalPct / 100);

  const macroRow = (lbl, val, tgt, col) => {
    const pct = clamp((val / Math.max(1, tgt)) * 100, 0, 100);
    return `
      <div class="px-macro-row">
        <span class="px-macro-lbl" style="color:${th.muted};">${lbl}</span>
        <div class="px-macro-bar"><span style="width:${pct.toFixed(1)}%; background:${col}; box-shadow:0 0 10px ${col};"></span></div>
        <span class="px-macro-val" style="color:${th.text};">${Math.round(val)}<small style="color:${th.muted};">/${tgt}g</small></span>
      </div>
    `;
  };

  return `
    <div class="sp-backdrop" data-modal-backdrop>
      <div class="sp-shell" role="dialog" aria-modal="true" aria-label="Day-End Story Poster">
        <!-- 9:16 Single-Frame Campaign Poster (Zero Scrolling) -->
        <div class="px-poster" style="color:${th.text}; border-color:${th.border};">
          <!-- Full-Bleed Background Artwork / Custom Gym Selfie -->
          <img src="${esc(bgSrc)}" alt="" class="px-bg-img" />
          <div
            class="px-scrim"
            style="background: linear-gradient(180deg, ${th.scrimTop} 0%, ${th.scrimMid} 48%, ${th.scrimBot} 100%);"
          ></div>
          <div
            class="px-glow-orb"
            style="background: radial-gradient(circle, ${th.accentGlow} 0%, transparent 68%);"
          ></div>

          <!-- Editorial Viewfinder Corner Ticks -->
          <span class="px-tick px-tl" style="border-color:${th.border};"></span>
          <span class="px-tick px-tr" style="border-color:${th.border};"></span>
          <span class="px-tick px-bl" style="border-color:${th.border};"></span>
          <span class="px-tick px-br" style="border-color:${th.border};"></span>
          <span class="px-vertical-tag" style="color:${th.muted};">DAILY LOG · ${esc(s.dietMode)}</span>

          <!-- Masthead: Brand + Date + Tilted Foil ACHIEVED Seal -->
          <div class="px-top-row">
            <div>
              <div class="px-brand" style="color:${th.accentLight};">${esc(s.brand)}</div>
              <div class="px-date" style="color:${th.muted};">${esc(s.dateLabel)}</div>
            </div>
            <div
              class="px-stamp"
              style="color:${th.accentLight}; border-color:${th.accent}; background:${th.stampBg}; box-shadow:0 0 18px ${th.accentGlow};"
            >
              ${icons.check(11)} ${esc(s.stampText)}
            </div>
          </div>

          <!-- HERO BIG STREAK BADGE (Top Centerpiece) -->
          <div class="px-streak-zone">
            <div
              class="px-streak-crest"
              style="background:${th.crestBg}; border-color:${th.accent}; box-shadow:0 0 38px ${th.accentGlow}, inset 0 1px 0 rgba(255,255,255,0.22);"
            >
              <div class="px-streak-flame" style="color:${th.accentLight};">${icons.flame(18)}</div>
              <div class="px-streak-num" style="color:${th.accentLight}; text-shadow:0 4px 20px ${th.accentGlow};">${s.streak}</div>
              <div class="px-streak-lbl" style="color:${th.accent};">DAY STREAK</div>
            </div>
          </div>

          <!-- Calorie & Macro Showcase (Sleek Open Glass Band) -->
          <div class="px-glass-band" style="background:${th.glassBg}; border-color:${th.border};">
            <div class="px-ring-wrap">
              <svg viewBox="0 0 104 104" class="px-ring-svg">
                <circle cx="52" cy="52" r="${r}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="6" />
                <circle
                  cx="52" cy="52" r="${r}"
                  fill="none"
                  stroke="${th.accent}"
                  stroke-width="6"
                  stroke-linecap="round"
                  stroke-dasharray="${circ.toFixed(1)}"
                  stroke-dashoffset="${offset.toFixed(1)}"
                  style="filter:drop-shadow(0 0 6px ${th.accentGlow});"
                />
              </svg>
              <div class="px-ring-center">
                <div class="px-kcal-big" style="color:${th.text};">${formatNumber(s.totals.logged.kcal)}</div>
                <div class="px-kcal-unit" style="color:${th.accent};">KCAL</div>
              </div>
            </div>

            <div class="px-macro-col">
              <div class="px-micro-head" style="color:${th.accentLight};">TARGET ${formatNumber(s.targets.calories)} · ${s.kcalPct}%</div>
              ${macroRow('PRO', s.totals.logged.protein, s.targets.protein, th.accent)}
              ${macroRow('CARB', s.totals.logged.carbs, s.targets.carbs, th.secondary)}
              ${macroRow('FAT', s.totals.logged.fat, s.targets.fat, '#DF9778')}
            </div>
          </div>

          <!-- Training Summary (Matching Frosted Glass Card — Clean & Professional) -->
          <div class="px-train-card" style="background:${th.glassBg}; border-color:${th.border};">
            <div class="px-train-head">
              <div style="min-width:0;">
                <div class="px-micro-head" style="color:${th.accent};">${s.isRecovery ? 'RECOVERY DAY' : 'TRAINING'}</div>
                <div class="px-train-title" style="color:${th.text};">${esc(s.workoutTitle)}</div>
              </div>
              <div class="px-train-pct-pill" style="color:${th.accentLight}; border-color:${th.border}; background:${th.stampBg};">
                ${s.wPct}%
              </div>
            </div>

            <div class="px-gym-track">
              <span style="width:${s.wPct}%; background:linear-gradient(90deg, ${th.accent}, ${th.accentLight}); box-shadow:0 0 12px ${th.accentGlow};"></span>
            </div>

            <div class="px-train-metrics" style="border-color:${th.border};">
              <div class="px-tm-cell">
                <span class="px-stat-lbl" style="color:${th.muted};">EXERCISES</span>
                <span class="px-tm-val" style="color:${th.text};">${s.isRecovery ? 'REST' : `${s.wDone} <small style="color:${th.muted};">/ ${s.wTotal}</small>`}</span>
              </div>
              <div class="px-tm-divider" style="background:${th.border};"></div>
              <div class="px-tm-cell">
                <span class="px-stat-lbl" style="color:${th.muted};">STEPS</span>
                <span class="px-tm-val" style="color:${th.text};">${s.steps >= 1000 ? `${(s.steps / 1000).toFixed(1)}k` : formatNumber(s.steps)}</span>
              </div>
            </div>

            ${s.prsToday > 0 ? `
              <div class="px-pr-ribbon" style="color:${th.accentLight}; border-color:${th.accent}; background:${th.stampBg};">
                ★ ${s.prsToday} NEW PR${s.prsToday > 1 ? 'S' : ''} UNLOCKED
              </div>
            ` : ''}
          </div>

          <div class="px-footer" style="color:${th.muted};">
            MEALS ${s.totals.completedMealsCount}/${s.totals.totalMeals}  ·  ${esc(s.brand).toUpperCase()}
          </div>
        </div>

        <!-- External Minimal Controls with Hidden 3-Dot Theme Dropdown -->
        <div class="sp-controls no-print">
          <div class="sp-actions">
            <button type="button" class="btn btn-sm btn-gold" data-action="download-story-png">
              ${icons.download(14)} Save Story PNG
            </button>

            <div class="sp-menu-wrap">
              <button
                type="button"
                class="btn btn-sm sp-dots-btn ${menuOpen ? 'open' : ''}"
                data-action="toggle-story-menu"
                aria-label="Theme & background options"
                title="Change theme or upload photo"
              >
                <span class="sp-dots-icon">⋯</span>
              </button>

              ${menuOpen ? `
                <div class="sp-dropdown" role="menu">
                  <div class="sp-dd-label">Poster Theme</div>
                  ${Object.entries(THEMES)
                    .map(
                      ([key, t]) => `
                    <button
                      type="button"
                      class="sp-dd-item ${themeKey === key && !customPhotoUrl ? 'active' : ''}"
                      data-action="set-story-theme"
                      data-theme="${key}"
                    >
                      <span class="sp-swatch" style="background:${t.swatch}; box-shadow:0 0 8px ${t.swatch}80;"></span>
                      <span>${esc(t.label)}</span>
                      ${themeKey === key && !customPhotoUrl ? `<span class="sp-dd-check">${icons.check(12)}</span>` : ''}
                    </button>
                  `
                    )
                    .join('')}
                  <div class="sp-dd-sep"></div>
                  <label class="sp-dd-item ${customPhotoUrl ? 'active' : ''}" style="cursor:pointer;">
                    <span class="sp-swatch" style="background:linear-gradient(135deg,#fff,#94a3b8);"></span>
                    <span>Upload My Photo</span>
                    <input type="file" accept="image/*" data-action="story-bg-upload" style="display:none;" />
                  </label>
                </div>
              ` : ''}
            </div>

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

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(ctx, img, W, H) {
  const ir = img.width / img.height;
  const cr = W / H;
  let dw = W;
  let dh = H;
  let dx = 0;
  let dy = 0;
  if (ir > cr) {
    dh = H;
    dw = H * ir;
    dx = (W - dw) / 2;
  } else {
    dw = W;
    dh = W / ir;
    dy = (H - dh) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

export async function exportStoryPosterPNG(state, selectedDate, themeKey = 'obsidian', customPhotoUrl = '') {
  const th = THEMES[themeKey] || THEMES.obsidian;
  const s = gatherStoryStats(state, selectedDate);
  const W = 1080;
  const H = 1920;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Solid fallback base
  ctx.fillStyle = '#07080a';
  ctx.fillRect(0, 0, W, H);

  // Full-bleed background image (custom gym selfie or cinematic SVG artwork)
  const bgImg = await loadImage(customPhotoUrl || th.bgImg);
  if (bgImg) {
    drawCoverImage(ctx, bgImg, W, H);
  }

  // Layered gradient scrim
  const scrim = ctx.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, th.scrimTop);
  scrim.addColorStop(0.48, th.scrimMid);
  scrim.addColorStop(1, th.scrimBot);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Glowing halo orb behind streak crest
  const orb = ctx.createRadialGradient(W / 2, 540, 20, W / 2, 540, 420);
  orb.addColorStop(0, th.accentGlow);
  orb.addColorStop(1, 'transparent');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 120, W, 860);

  // Corner viewfinder ticks
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 4;
  const m = 52;
  const tl = 56;
  // TL
  ctx.beginPath(); ctx.moveTo(m, m + tl); ctx.lineTo(m, m); ctx.lineTo(m + tl, m); ctx.stroke();
  // TR
  ctx.beginPath(); ctx.moveTo(W - m - tl, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + tl); ctx.stroke();
  // BL
  ctx.beginPath(); ctx.moveTo(m, H - m - tl); ctx.lineTo(m, H - m); ctx.lineTo(m + tl, H - m); ctx.stroke();
  // BR
  ctx.beginPath(); ctx.moveTo(W - m - tl, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - tl); ctx.stroke();

  // Masthead
  ctx.textAlign = 'left';
  ctx.fillStyle = th.accentLight;
  ctx.font = '600 72px Georgia, serif';
  ctx.fillText(s.brand, 102, 168);
  ctx.fillStyle = th.muted;
  ctx.font = '600 24px ui-monospace, Menlo, monospace';
  ctx.fillText(s.dateLabel, 106, 212);

  // Tilted Foil ACHIEVED Stamp
  ctx.save();
  ctx.translate(W - 220, 162);
  ctx.rotate(0.08);
  const stampTxt = `✓  ${s.stampText}`;
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, sans-serif';
  const sw = ctx.measureText(stampTxt).width + 64;
  roundRectPath(ctx, -sw / 2, -36, sw, 72, 36);
  ctx.fillStyle = th.stampBg;
  ctx.fill();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = th.accentLight;
  ctx.textAlign = 'center';
  ctx.fillText(stampTxt, 0, 10);
  ctx.restore();

  // BIG HERO STREAK CREST (Top Centerpiece)
  const crestCX = W / 2;
  const crestCY = 540;
  const crestR = 210;
  ctx.save();
  const cGrad = ctx.createLinearGradient(crestCX - crestR, crestCY - crestR, crestCX + crestR, crestCY + crestR);
  cGrad.addColorStop(0, th.stampBg);
  cGrad.addColorStop(1, 'rgba(10,10,12,0.78)');
  ctx.beginPath();
  ctx.arc(crestCX, crestCY, crestR, 0, Math.PI * 2);
  ctx.fillStyle = cGrad;
  ctx.fill();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 6;
  ctx.shadowColor = th.accentGlow;
  ctx.shadowBlur = 40;
  ctx.stroke();
  ctx.restore();

  // Outer dashed halo ring
  ctx.beginPath();
  ctx.arc(crestCX, crestCY, crestR + 26, 0, Math.PI * 2);
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.setLineDash([16, 14]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = th.accentLight;
  ctx.font = '700 42px -apple-system, sans-serif';
  ctx.fillText('🔥', crestCX, crestCY - 96);
  ctx.font = '600 184px Georgia, serif';
  ctx.fillText(String(s.streak), crestCX, crestCY + 60);
  ctx.fillStyle = th.accent;
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('DAY STREAK', crestCX, crestCY + 122);

  // Calorie & Macro Glass Band
  const bandX = 96;
  const bandW = W - 192;
  const bandY = 855;
  const bandH = 360;
  roundRectPath(ctx, bandX, bandY, bandW, bandH, 40);
  ctx.fillStyle = th.glassBg;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Ring
  const rCX = bandX + 180;
  const rCY = bandY + bandH / 2;
  const rad = 116;
  ctx.beginPath();
  ctx.arc(rCX, rCY, rad, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 16;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(rCX, rCY, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (s.kcalPct / 100));
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = th.text;
  ctx.font = '500 66px Georgia, serif';
  ctx.fillText(formatNumber(s.totals.logged.kcal), rCX, rCY + 14);
  ctx.fillStyle = th.accent;
  ctx.font = '700 22px ui-monospace, Menlo, monospace';
  ctx.fillText('KCAL', rCX, rCY + 52);

  // Macro bars
  const mX = bandX + 340;
  const mW = bandW - 392;
  ctx.textAlign = 'left';
  ctx.fillStyle = th.accentLight;
  ctx.font = '700 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`TARGET ${formatNumber(s.targets.calories)}  ·  ${s.kcalPct}%  ·  ${s.dietMode}`, mX, bandY + 86);

  [
    ['PRO', s.totals.logged.protein, s.targets.protein, th.accent],
    ['CARB', s.totals.logged.carbs, s.targets.carbs, th.secondary],
    ['FAT', s.totals.logged.fat, s.targets.fat, '#DF9778']
  ].forEach(([lbl, val, tgt, col], idx) => {
    const ry = bandY + 150 + idx * 78;
    ctx.fillStyle = th.muted;
    ctx.font = '700 22px ui-monospace, Menlo, monospace';
    ctx.fillText(lbl, mX, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = th.text;
    ctx.fillText(`${Math.round(val)}/${tgt}g`, mX + mW, ry);
    ctx.textAlign = 'left';
    roundRectPath(ctx, mX, ry + 14, mW, 13, 6.5);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fill();
    roundRectPath(ctx, mX, ry + 14, Math.max(8, mW * clamp(val / Math.max(1, tgt), 0, 1)), 13, 6.5);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // Training Frosted-Glass Card (Matches Calorie Band — Clean 2-Column Layout, Zero Cardio Clutter)
  const gY = 1265;
  const gH = s.prsToday > 0 ? 450 : 372;
  roundRectPath(ctx, bandX, gY, bandW, gH, 40);
  ctx.fillStyle = th.glassBg;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const innerX = bandX + 52;
  const innerW = bandW - 104;

  ctx.textAlign = 'left';
  ctx.fillStyle = th.accent;
  ctx.font = '700 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(s.isRecovery ? 'RECOVERY DAY' : 'TRAINING', innerX, gY + 68);

  // Truncate cleanly if long split title
  const maxTitleW = innerW - 165;
  ctx.font = '500 50px Georgia, serif';
  let displayTitle = s.workoutTitle;
  while (displayTitle.length > 6 && ctx.measureText(displayTitle).width > maxTitleW) {
    displayTitle = displayTitle.slice(0, -1).trimEnd();
  }
  if (displayTitle !== s.workoutTitle) displayTitle += '…';
  ctx.fillStyle = th.text;
  ctx.fillText(displayTitle, innerX, gY + 132);

  // Crisp % badge pill on top right
  const pctTxt = `${s.wPct}%`;
  ctx.font = '700 32px ui-monospace, Menlo, monospace';
  const pwBadge = ctx.measureText(pctTxt).width + 52;
  roundRectPath(ctx, bandX + bandW - 52 - pwBadge, gY + 80, pwBadge, 64, 32);
  ctx.fillStyle = th.stampBg;
  ctx.fill();
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = th.accentLight;
  ctx.textAlign = 'center';
  ctx.fillText(pctTxt, bandX + bandW - 52 - pwBadge / 2, gY + 123);

  // Glowing progress bar
  roundRectPath(ctx, innerX, gY + 178, innerW, 14, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  const gf = ctx.createLinearGradient(innerX, 0, innerX + innerW, 0);
  gf.addColorStop(0, th.accent);
  gf.addColorStop(1, th.accentLight);
  roundRectPath(ctx, innerX, gY + 178, Math.max(12, innerW * (s.wPct / 100)), 14, 7);
  ctx.fillStyle = gf;
  ctx.fill();

  // Clean hairline + 2-column executive metrics (EXERCISES | STEPS)
  const mTop = gY + 224;
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(innerX, mTop); ctx.lineTo(innerX + innerW, mTop); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W / 2, mTop + 26); ctx.lineTo(W / 2, mTop + 114); ctx.stroke();

  const leftCX = innerX + innerW * 0.25;
  const rightCX = innerX + innerW * 0.75;

  ctx.textAlign = 'center';
  ctx.fillStyle = th.muted;
  ctx.font = '700 20px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('EXERCISES', leftCX, mTop + 44);
  ctx.fillText('STEPS', rightCX, mTop + 44);

  ctx.fillStyle = th.text;
  ctx.font = '600 54px ui-monospace, Menlo, monospace';
  ctx.fillText(s.isRecovery ? 'REST' : `${s.wDone} / ${s.wTotal}`, leftCX, mTop + 108);
  ctx.fillText(s.steps >= 1000 ? `${(s.steps / 1000).toFixed(1)}k` : formatNumber(s.steps), rightCX, mTop + 108);

  if (s.prsToday > 0) {
    const prTxt = `★  ${s.prsToday} NEW PR${s.prsToday > 1 ? 'S' : ''} UNLOCKED`;
    ctx.font = '700 23px -apple-system, sans-serif';
    const prw = ctx.measureText(prTxt).width + 64;
    roundRectPath(ctx, W / 2 - prw / 2, gY + 362, prw, 56, 28);
    ctx.fillStyle = th.stampBg;
    ctx.fill();
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = th.accentLight;
    ctx.textAlign = 'center';
    ctx.fillText(prTxt, W / 2, gY + 398);
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = th.muted;
  ctx.font = '600 22px ui-monospace, Menlo, monospace';
  ctx.fillText(`MEALS ${s.totals.completedMealsCount}/${s.totals.totalMeals}   ·   ${s.brand.toUpperCase()}`, W / 2, H - 110);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not generate image.');
  const filename = `myFitness-story-${selectedDate}.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `myFitness — ${selectedDate}`,
        text: `${s.streak} Day Streak · ${formatNumber(s.totals.logged.kcal)} kcal · ${s.workoutTitle}`
      });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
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
