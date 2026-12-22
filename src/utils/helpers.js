export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function parseLocalDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysISO(iso, days) {
  const dt = parseLocalDate(iso);
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDaysISO(startISO, currentISO) {
  const a = parseLocalDate(startISO);
  const b = parseLocalDate(currentISO);
  return Math.round((b - a) / 86400000);
}

export function formatDateLong(iso) {
  return parseLocalDate(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });
}

export function formatDateShort(iso) {
  return parseLocalDate(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

export function formatNumber(n, decimals = 0) {
  const num = Number(n) || 0;
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function macroCalories(protein, carbs, fat) {
  return Math.round((Number(protein) || 0) * 4 + (Number(carbs) || 0) * 4 + (Number(fat) || 0) * 9);
}

export function getMealEffectiveMode(meal, dayLog) {
  return dayLog.mealOverrides?.[meal.id] || dayLog.dietMode || 'veg';
}

export function getMealMacros(meal, mode) {
  const m = mode === 'nonveg' ? meal.nonVegMacros : meal.vegMacros;
  return {
    kcal: Number(m?.kcal) || 0,
    protein: Number(m?.protein) || 0,
    carbs: Number(m?.carbs) || 0,
    fat: Number(m?.fat) || 0,
    fibre: Number(m?.fibre) || 0
  };
}

export function getMealDescription(meal, mode, rotationDay) {
  const base = mode === 'nonveg' ? meal.nonVegText : meal.vegText;
  if (!meal.rotationSlot || !rotationDay) return base;
  const rotLabel = meal.rotationSlot === 'lunch' ? rotationDay.lunch : rotationDay.dinner;
  return base; // keep exact editable text; rotation badge shows protein choice
}

export function computeDailyTotals(state, dateISO) {
  const log = state.dailyLogs[dateISO] || {
    dietMode: (state.weeklyRotation.find((r) => r.dayIndex === parseLocalDate(dateISO).getDay()) || state.weeklyRotation[0]).diet,
    completedMeals: {},
    mealOverrides: {},
    nutsChecked: {},
    oilTsp: 0
  };

  const planned = { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 };
  const logged = { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 };
  let totalMeals = 0;
  let completedMealsCount = 0;

  for (const meal of state.meals) {
    if (meal.category === 'training') continue;
    totalMeals += 1;
    const mode = getMealEffectiveMode(meal, log);
    const macros = getMealMacros(meal, mode);
    planned.kcal += macros.kcal;
    planned.protein += macros.protein;
    planned.carbs += macros.carbs;
    planned.fat += macros.fat;
    planned.fibre += macros.fibre;

    if (log.completedMeals?.[meal.id]) {
      completedMealsCount += 1;
      logged.kcal += macros.kcal;
      logged.protein += macros.protein;
      logged.carbs += macros.carbs;
      logged.fat += macros.fat;
      logged.fibre += macros.fibre;
    }
  }

  // Standalone nuts & seeds (e.g. Pumpkin seeds 5 g)
  for (const nut of state.nutsAndSeeds) {
    if (!nut.standalone) continue;
    const scale = nut.qty > 0 ? nut.qty / 5 : 0;
    const nKcal = (nut.kcal || 0) * scale;
    const nP = (nut.protein || 0) * scale;
    const nC = (nut.carbs || 0) * scale;
    const nF = (nut.fat || 0) * scale;
    const nFib = (nut.fibre || 0) * scale;
    planned.kcal += nKcal;
    planned.protein += nP;
    planned.carbs += nC;
    planned.fat += nF;
    planned.fibre += nFib;
    if (log.nutsChecked?.[nut.id]) {
      logged.kcal += nKcal;
      logged.protein += nP;
      logged.carbs += nC;
      logged.fat += nF;
      logged.fibre += nFib;
    }
  }

  // Extra measured oil (1 tsp ≈ 4.5 g fat ≈ 40 kcal)
  const oilTsp = Number(log.oilTsp) || 0;
  if (oilTsp > 0) {
    const oilFat = oilTsp * 4.5;
    const oilKcal = oilTsp * 40;
    logged.fat += oilFat;
    logged.kcal += oilKcal;
    planned.fat += oilFat;
    planned.kcal += oilKcal;
  }

  const roundTotals = (t) => ({
    kcal: Math.round(t.kcal),
    protein: Math.round(t.protein * 10) / 10,
    carbs: Math.round(t.carbs * 10) / 10,
    fat: Math.round(t.fat * 10) / 10,
    fibre: Math.round(t.fibre * 10) / 10
  });

  return {
    planned: roundTotals(planned),
    logged: roundTotals(logged),
    totalMeals,
    completedMealsCount
  };
}

export function buildLineChartSVG(points, options = {}) {
  const {
    width = 620,
    height = 220,
    unit = 'kg',
    color = '#D4AF72',
    targetBand = null, // { low, high, label }
    emptyText = 'Log more entries to reveal your trend line.'
  } = options;

  const valid = points.filter((p) => p.value !== null && p.value !== undefined && !Number.isNaN(Number(p.value)));
  if (!valid.length) {
    return `<div class="chart-empty">${esc(emptyText)}</div>`;
  }

  const padL = 48;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const vals = valid.map((p) => Number(p.value));
  if (targetBand) {
    vals.push(targetBand.low, targetBand.high);
  }
  let minV = Math.min(...vals);
  let maxV = Math.max(...vals);
  if (minV === maxV) {
    minV -= 1;
    maxV += 1;
  } else {
    const pad = (maxV - minV) * 0.16;
    minV -= pad;
    maxV += pad;
  }

  const xOf = (idx) => (valid.length === 1 ? padL + plotW / 2 : padL + (idx / (valid.length - 1)) * plotW);
  const yOf = (v) => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;

  const gridLines = 4;
  let gridSVG = '';
  for (let i = 0; i <= gridLines; i++) {
    const v = minV + ((maxV - minV) * i) / gridLines;
    const y = yOf(v);
    gridSVG += `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4" />
      <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" fill="#7A7872" font-size="10.5" font-family="JetBrains Mono, monospace" text-anchor="end">${v.toFixed(1)}</text>
    `;
  }

  let bandSVG = '';
  if (targetBand) {
    const yTop = yOf(targetBand.high);
    const yBot = yOf(targetBand.low);
    bandSVG = `
      <rect x="${padL}" y="${yTop.toFixed(1)}" width="${plotW}" height="${Math.max(4, yBot - yTop).toFixed(1)}" fill="rgba(107, 158, 120, 0.12)" stroke="rgba(107, 158, 120, 0.35)" stroke-dasharray="4 3" rx="3" />
      <text x="${width - padR - 6}" y="${(yTop + 13).toFixed(1)}" fill="#8AB896" font-size="9.5" font-family="Plus Jakarta Sans, sans-serif" text-anchor="end" letter-spacing="0.06em">TARGET ${esc(targetBand.label)}</text>
    `;
  }

  const coords = valid.map((p, i) => ({ x: xOf(i), y: yOf(Number(p.value)), label: p.label, value: Number(p.value) }));
  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const dotsSVG = coords
    .map(
      (c) => `
      <g>
        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#121417" stroke="${color}" stroke-width="2" />
        <title>${esc(c.label)}: ${c.value} ${esc(unit)}</title>
      </g>
    `
    )
    .join('');

  const labelStep = valid.length <= 6 ? 1 : Math.ceil(valid.length / 6);
  const xLabelsSVG = coords
    .map((c, i) => {
      if (i !== 0 && i !== coords.length - 1 && i % labelStep !== 0) return '';
      return `<text x="${c.x.toFixed(1)}" y="${height - 10}" fill="#7A7872" font-size="10" font-family="JetBrains Mono, monospace" text-anchor="middle">${esc(c.label)}</text>`;
    })
    .join('');

  const gradId = `chart-grad-${color.replace('#', '')}`;

  return `
    <svg viewBox="0 0 ${width} ${height}" class="trend-svg" role="img" aria-label="Trend chart">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.28" />
          <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      ${gridSVG}
      ${bandSVG}
      ${coords.length > 1 ? `<path d="${areaPath}" fill="url(#${gradId})" />` : ''}
      ${coords.length > 1 ? `<path d="${linePath}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
      ${dotsSVG}
      ${xLabelsSVG}
    </svg>
  `;
}

export function computeSevenDayAvgWeight(measurements) {
  const withWeight = measurements
    .filter((m) => m.weight !== null && m.weight !== undefined && !Number.isNaN(Number(m.weight)))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!withWeight.length) return null;
  const recent = withWeight.slice(-7);
  const sum = recent.reduce((acc, m) => acc + Number(m.weight), 0);
  return { avg: sum / recent.length, count: recent.length };
}

