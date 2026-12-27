import { icons } from '../utils/icons.js';
import {
  esc,
  formatDateLong,
  formatDateShort,
  formatNumber,
  clamp,
  macroCalories,
  getMealEffectiveMode,
  computeDailyTotals,
  diffDaysISO
} from '../utils/helpers.js';
import { renderHeatmapCard } from '../utils/analytics.js';

export function renderDashboardView(state, selectedDate, heatmapMode = 'all') {
  const dayOfWeek = new Date(`${selectedDate}T00:00:00`).getDay();
  const rotDay = state.weeklyRotation.find((r) => r.dayIndex === dayOfWeek) || state.weeklyRotation[0];
  const log = state.dailyLogs[selectedDate] || {
    dietMode: rotDay.diet,
    officeDay: Boolean(rotDay.officeDay),
    completedMeals: {},
    mealOverrides: {},
    nutsChecked: {},
    liverChecks: {},
    waterMl: 0,
    oilTsp: 0,
    note: ''
  };

  const totals = computeDailyTotals(state, selectedDate);
  const targets = state.targets;
  const rawPhaseDay = diffDaysISO(state.meta.startDate, selectedDate) + 1;
  const daysUntilStart = 1 - rawPhaseDay;
  const phaseKickerText = rawPhaseDay <= 0
    ? `${state.meta.phaseTitle} · Starts in ${daysUntilStart} day${daysUntilStart === 1 ? '' : 's'} (${formatDateShort(state.meta.startDate)})`
    : `${state.meta.phaseTitle} · Day ${rawPhaseDay} of ${state.meta.durationDays}`;

  // Calorie Ring SVG math
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const loggedPct = clamp(totals.logged.kcal / Math.max(1, targets.calories), 0, 1);
  const plannedPct = clamp(totals.planned.kcal / Math.max(1, targets.calories), 0, 1);
  const loggedOffset = circumference * (1 - loggedPct);
  const plannedOffset = circumference * (1 - plannedPct);
  const kcalRemaining = targets.calories - totals.logged.kcal;

  const macroDerivedTarget = macroCalories(targets.protein, targets.carbs, targets.fat);
  const macroDerivedPlanned = macroCalories(totals.planned.protein, totals.planned.carbs, totals.planned.fat);

  // Macro bar helper
  const renderMacroBar = (label, color, logged, planned, target, unit = 'g') => {
    const lPct = clamp((logged / Math.max(1, target)) * 100, 0, 100);
    const pPct = clamp((planned / Math.max(1, target)) * 100, 0, 100);
    return `
      <div class="macro-bar-item">
        <div class="macro-bar-head">
          <span class="macro-bar-name">
            <span class="macro-dot" style="background:${color}"></span>
            ${esc(label)}
          </span>
          <span class="macro-bar-nums">
            <strong>${formatNumber(logged, unit === 'g' && logged % 1 ? 1 : 0)}</strong>
            / ${formatNumber(target)}${unit}
            <span style="color:var(--text-muted); margin-left:6px;">(plan ${formatNumber(planned, planned % 1 ? 1 : 0)})</span>
          </span>
        </div>
        <div class="macro-track">
          <div class="macro-track-planned" style="width:${pPct.toFixed(1)}%; background:${color}"></div>
          <div class="macro-track-fill" style="width:${lPct.toFixed(1)}%; background:${color}"></div>
        </div>
      </div>
    `;
  };

  // Water metrics
  const waterGoalMl = Math.round((Number(targets.waterGoalL) || 3) * 1000);
  const waterPct = clamp(((log.waterMl || 0) / Math.max(1, waterGoalMl)) * 100, 0, 100);
  const liverCheckedCount = Object.keys(log.liverChecks || {}).length;
  const liverTotal = state.liverRules.length;
  const nutsCheckedCount = Object.keys(log.nutsChecked || {}).length;

  // Find next pending meal for Spotlight card
  const nextMeal = state.meals.find((m) => !log.completedMeals?.[m.id] && m.category !== 'training') || null;

  // Latest body weight
  const sortedMeasurements = [...state.measurements].sort((a, b) => a.date.localeCompare(b.date));
  const latestWeightEntry = [...sortedMeasurements].reverse().find((m) => m.weight !== null && m.weight !== undefined);
  const currentWeight = latestWeightEntry ? Number(latestWeightEntry.weight) : state.baseline.weight;
  const mealPct = Math.round((totals.completedMealsCount / Math.max(1, totals.totalMeals)) * 100);

  // Today's workout summary
  const todayWorkout = state.workout?.days?.find((d) => d.dayIndex === dayOfWeek) || null;
  const wLog = state.workoutLogs?.[selectedDate] || {
    completedExercises: {},
    cardioDone: false,
    warmupDone: {},
    mobilityDone: {},
    steps: 0
  };
  const wDone = todayWorkout ? todayWorkout.exercises.filter((e) => wLog.completedExercises?.[e.id]).length : 0;
  const wTotal = todayWorkout ? todayWorkout.exercises.length : 0;
  const wPct = wTotal ? Math.round((wDone / wTotal) * 100) : (wLog.cardioDone ? 100 : 0);
  const nextExercise = todayWorkout ? todayWorkout.exercises.find((e) => !wLog.completedExercises?.[e.id]) || null : null;
  const steps = Number(wLog.steps) || 0;
  const stepsGoal = state.workout?.meta?.stepsGoal || 10000;
  const wkNum = state.workout?.meta?.currentWeek || 1;
  const activePhase = state.workout?.progressionPhases?.find((p) => wkNum >= p.startWeek && wkNum <= p.endWeek) || null;
  const warmupDoneCount = state.workout?.warmup ? state.workout.warmup.filter((w) => wLog.warmupDone?.[w.id]).length : 0;
  const warmupTotal = state.workout?.warmup?.length || 6;

  // Nuts & Seeds compact checklist
  const nutsHTML = state.nutsAndSeeds
    .map((n) => {
      const checked = Boolean(log.nutsChecked?.[n.id]);
      return `
        <button type="button" class="check-item ${checked ? 'checked' : ''}" data-action="toggle-nut" data-nut-id="${esc(n.id)}">
          <span class="check-circle ${checked ? 'checked' : ''}" style="width:20px;height:20px;">${icons.check(11)}</span>
          <div style="min-width:0;">
            <div class="check-item-title">${esc(n.name)}${n.standalone ? ' <span class="pill pill-gold" style="padding:1px 6px;font-size:9px;margin-left:4px;">+kcal</span>' : ''}</div>
            <div class="check-item-sub">${esc(n.nutrients)} · ${esc(n.where)}</div>
          </div>
          <span class="check-item-right">${n.qty} ${esc(n.unit)}</span>
        </button>
      `;
    })
    .join('');

  return `
    <div class="page-header">
      <div>
        <div class="page-kicker">${esc(phaseKickerText)}</div>
        <h1 class="page-title">${esc(formatDateLong(selectedDate))}</h1>
        <p class="page-subtitle">
          Rotation: <strong style="color:var(--text-primary)">${rotDay.diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}</strong>
          (Lunch: ${esc(rotDay.lunch)}, Dinner: ${esc(rotDay.dinner)}) · Your executive overview for today.
        </p>
      </div>

      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;" class="no-print">
        <div class="mode-switch" role="group" aria-label="Day diet mode">
          <button type="button" class="${log.dietMode === 'veg' ? 'active-veg' : ''}" data-action="set-day-mode" data-mode="veg">
            ${icons.leaf(14)} Veg
          </button>
          <button type="button" class="${log.dietMode === 'nonveg' ? 'active-nonveg' : ''}" data-action="set-day-mode" data-mode="nonveg">
            ${icons.flame(14)} Non-Veg
          </button>
        </div>

        <button type="button" class="mode-toggle-btn ${log.officeDay ? 'on' : ''}" data-action="toggle-office">
          ${icons.briefcase(14)} Office Day
        </button>

        <button type="button" class="btn btn-gold" data-action="nav" data-view="diet">
          ${icons.book(14)} Diet Plan
        </button>

        <button type="button" class="btn" style="border-color:var(--gold-line); color:var(--gold-light);" data-action="nav" data-view="workout">
          ${icons.dumbbell(14)} Workout Plan
        </button>

        <button type="button" class="btn" style="border-color:var(--sage-line); color:#b8dfc3; background:var(--sage-dim);" data-action="open-story-poster">
          ${icons.sparkles(14)} Day-End Story
        </button>
      </div>
    </div>

    ${log.officeDay ? `
      <div class="office-banner">
        <div class="office-banner-icon">${icons.briefcase(18)}</div>
        <div>
          <div class="office-banner-title">Office Day Protocol Active (10:00 AM – 2:00 PM)</div>
          <div class="office-banner-text">
            Carry your 10:30 AM protein snack and 1:00 PM lunch container. Keep the 4:30 PM evening snack ready and hold your exact ~${formatNumber(targets.calories)} kcal target.
          </div>
        </div>
      </div>
    ` : ''}

    <section class="dashboard-hero-grid">
      <!-- Macro Hero Card -->
      <div class="card card-gold">
        <div class="card-header" style="margin-bottom:14px;">
          <div>
            <div class="card-label">Energy &amp; Macro Reconciliation</div>
            <h2 class="card-title">Daily Nutrition Target</h2>
          </div>
          <button type="button" class="btn btn-sm btn-ghost no-print" data-action="nav" data-view="settings">
            ${icons.sliders(13)} Edit Targets
          </button>
        </div>

        <div class="macro-hero">
          <div class="ring-wrap">
            <svg class="ring-svg" viewBox="0 0 200 200">
              <defs>
                <linearGradient id="goldRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#e7cfa0" />
                  <stop offset="100%" stop-color="#c3974d" />
                </linearGradient>
              </defs>
              <circle class="ring-track" cx="100" cy="100" r="${radius}" />
              <circle
                class="ring-fill-planned"
                cx="100" cy="100" r="${radius}"
                stroke-dasharray="${circumference.toFixed(1)}"
                stroke-dashoffset="${plannedOffset.toFixed(1)}"
              />
              <circle
                class="ring-fill-logged"
                cx="100" cy="100" r="${radius}"
                stroke-dasharray="${circumference.toFixed(1)}"
                stroke-dashoffset="${loggedOffset.toFixed(1)}"
              />
            </svg>
            <div class="ring-center">
              <div class="ring-value">${formatNumber(totals.logged.kcal)}</div>
              <div class="ring-unit">kcal logged</div>
              <div class="ring-sub">
                ${kcalRemaining >= 0 ? `${formatNumber(kcalRemaining)} left` : `${formatNumber(Math.abs(kcalRemaining))} over`}
              </div>
            </div>
          </div>

          <div class="macro-bars">
            ${renderMacroBar('Protein', '#D4AF72', totals.logged.protein, totals.planned.protein, targets.protein)}
            ${renderMacroBar('Carbohydrates', '#7FA68F', totals.logged.carbs, totals.planned.carbs, targets.carbs)}
            ${renderMacroBar('Fat', '#C6866A', totals.logged.fat, totals.planned.fat, targets.fat)}
            ${renderMacroBar(`Fibre (${targets.fibreMin}–${targets.fibreMax} g)`, '#7AA2BD', totals.logged.fibre, totals.planned.fibre, targets.fibreMax)}
          </div>
        </div>

        <div class="macro-reconcile">
          <span>
            Target: <strong class="mono" style="color:var(--text-primary)">${formatNumber(targets.calories)} kcal</strong>
            (macro-sum ${formatNumber(macroDerivedTarget)} kcal)
          </span>
          <span>
            Planned menu: <strong class="mono" style="color:var(--gold-light)">${formatNumber(totals.planned.kcal)} kcal</strong>
            (macro-sum ${formatNumber(macroDerivedPlanned)} kcal)
          </span>
        </div>
      </div>

      <!-- Hydration + Telemetry Column -->
      <div class="telemetry-stack">
        <div class="card hydration-card">
          <div class="card-header" style="margin-bottom:8px;">
            <div>
              <div class="card-label">Daily Hydration · ${targets.waterMinL}–${targets.waterMaxL} L</div>
              <h2 class="card-title">Water Intake</h2>
            </div>
            <span class="pill pill-blue mono">${Math.round(waterPct)}%</span>
          </div>

          <div class="hydration-body">
            <div class="water-vessel" aria-label="Water level">
              <div class="water-fill" style="height:${waterPct.toFixed(1)}%"></div>
            </div>
            <div>
              <div class="water-value tabular">${((log.waterMl || 0) / 1000).toFixed(2)} <span style="font-size:16px;color:var(--slate-blue);">L</span></div>
              <div class="water-meta">Goal: ${targets.waterGoalL} L (${formatNumber(waterGoalMl)} ml)</div>
              <div class="water-meta mono" style="color:var(--text-muted);">${formatNumber(log.waterMl || 0)} ml logged today</div>
            </div>
          </div>

          <div class="quick-actions-row no-print">
            <button type="button" class="btn btn-sm" data-action="add-water" data-ml="250">+250 ml</button>
            <button type="button" class="btn btn-sm" data-action="add-water" data-ml="350">+350 ml</button>
            <button type="button" class="btn btn-sm" data-action="add-water" data-ml="500">+500 ml</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="add-water" data-ml="-250">−250</button>
          </div>
        </div>

        <div class="mini-metrics-row">
          <div class="stat-chip-card">
            <div class="stat-chip-top">
              <span>Measured Oil</span>
              <span class="mono" style="color:var(--bronze);">~${Math.round((log.oilTsp || 0) * 40)} kcal</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="stat-chip-val tabular">${(log.oilTsp || 0).toFixed(1)} <small style="font-size:13px;color:var(--text-muted);">tsp</small></span>
              <div class="stepper-inline no-print">
                <button type="button" data-action="add-oil" data-tsp="-0.5" title="Remove 0.5 tsp">−</button>
                <button type="button" data-action="add-oil" data-tsp="0.5" title="Add 0.5 tsp">+</button>
              </div>
            </div>
          </div>

          <div class="stat-chip-card" style="cursor:pointer;" data-action="nav" data-view="protocol">
            <div class="stat-chip-top">
              <span>Liver Rules</span>
              ${icons.shield(14)}
            </div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;">
              <span class="stat-chip-val tabular">${liverCheckedCount}<small style="font-size:15px;color:var(--text-muted);"> / ${liverTotal}</small></span>
              <span class="pill pill-veg" style="font-size:10px;padding:2px 8px;">Adherence</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Twin Pillar Summaries: Diet & Workout -->
    <section class="dual-pillar-grid">
      <!-- DIET PILLAR -->
      <article class="card card-gold pillar-card">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <div class="card-label" style="color:var(--gold);">Nutrition Pillar · Today</div>
            <h2 class="card-title" style="font-size:26px;">Diet Summary</h2>
          </div>
          <span class="pill ${log.dietMode === 'veg' ? 'pill-veg' : 'pill-nonveg'}">
            ${log.dietMode === 'veg' ? 'Vegetarian' : 'Non-Veg'}
          </span>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px; color:var(--text-secondary); margin-bottom:6px;">
          <span><strong class="mono" style="color:var(--text-primary);">${totals.completedMealsCount} / ${totals.totalMeals}</strong> meals completed</span>
          <span class="mono" style="color:var(--gold-light);">${mealPct}%</span>
        </div>
        <div class="phase-track" style="height:6px; margin-bottom:16px;">
          <div class="phase-track-fill" style="width:${mealPct}%"></div>
        </div>

        <div class="pillar-mini-stats">
          <div>
            <div class="pillar-mini-lbl">Calories</div>
            <div class="pillar-mini-val mono">${formatNumber(totals.logged.kcal)} <small>/ ${formatNumber(totals.planned.kcal)}</small></div>
          </div>
          <div>
            <div class="pillar-mini-lbl">Protein</div>
            <div class="pillar-mini-val mono" style="color:var(--gold-light);">${formatNumber(totals.logged.protein, totals.logged.protein % 1 ? 1 : 0)} <small>/ ${targets.protein}g</small></div>
          </div>
          <div>
            <div class="pillar-mini-lbl">Rotation</div>
            <div class="pillar-mini-val" style="font-size:12.5px;">${esc(rotDay.lunch)} · ${esc(rotDay.dinner)}</div>
          </div>
        </div>

        ${nextMeal ? `
          <div
            class="pillar-next-row"
            data-action="open-meal-detail"
            data-meal-id="${esc(nextMeal.id)}"
            role="button"
            tabindex="0"
          >
            <div style="min-width:0;">
              <div class="card-label" style="margin-bottom:2px;">Next Meal · ${esc(nextMeal.time)}</div>
              <div style="font-size:14.5px; font-weight:600; color:var(--text-primary);">${esc(nextMeal.title)}</div>
              <div style="font-size:12px; color:var(--text-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                ${esc(getMealEffectiveMode(nextMeal, log) === 'nonveg' ? nextMeal.nonVegText : nextMeal.vegText)}
              </div>
            </div>
            <span class="diet-card-cta">Open ${icons.chevronRight(13)}</span>
          </div>
        ` : `
          <div class="pillar-next-row" style="cursor:default; border-color:var(--sage-line);">
            <div style="font-size:13.5px; color:#b8dfc3;">All meals logged today. Great discipline.</div>
          </div>
        `}

        <div class="pillar-card-foot">
          <span class="mono" style="font-size:11.5px; color:var(--text-muted);">Hydration: ${((log.waterMl || 0) / 1000).toFixed(2)} L · Oil: ${(log.oilTsp || 0).toFixed(1)} tsp</span>
          <button type="button" class="btn btn-sm btn-gold" data-action="nav" data-view="diet">
            Open Diet Plan ${icons.chevronRight(13)}
          </button>
        </div>
      </article>

      <!-- WORKOUT PILLAR -->
      <article class="card pillar-card">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <div class="card-label" style="color:var(--gold);">Training Pillar · ${esc(state.baseline.gymTiming)}</div>
            <h2 class="card-title" style="font-size:26px;">${todayWorkout ? esc(todayWorkout.title) : 'Workout Plan'}</h2>
          </div>
          <span class="pill pill-gold mono">Wk ${wkNum}${activePhase ? ` · ${esc(activePhase.name.split(' ')[0])}` : ''}</span>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px; color:var(--text-secondary); margin-bottom:6px;">
          <span>${todayWorkout?.isRecovery
            ? 'Active recovery day — gentle walk'
            : `<strong class="mono" style="color:var(--text-primary);">${wDone} / ${wTotal}</strong> exercises completed`}</span>
          <span class="mono" style="color:var(--sage);">${wPct}%</span>
        </div>
        <div class="phase-track" style="height:6px; margin-bottom:16px;">
          <div class="phase-track-fill" style="width:${wPct}%; background:linear-gradient(90deg, var(--sage), #a3cba9);"></div>
        </div>

        <div class="pillar-mini-stats">
          <div>
            <div class="pillar-mini-lbl">Cardio</div>
            <div class="pillar-mini-val" style="font-size:12.5px; color:${wLog.cardioDone ? '#b8dfc3' : 'var(--text-primary)'};">
              ${todayWorkout ? `${esc(todayWorkout.cardio.duration)}${wLog.cardioDone ? ' ✓' : ''}` : '—'}
            </div>
          </div>
          <div>
            <div class="pillar-mini-lbl">Steps</div>
            <div class="pillar-mini-val mono">${formatNumber(steps)} <small>/ ${formatNumber(stepsGoal)}</small></div>
          </div>
          <div>
            <div class="pillar-mini-lbl">Warm-up</div>
            <div class="pillar-mini-val mono">${warmupDoneCount} <small>/ ${warmupTotal}</small></div>
          </div>
        </div>

        ${nextExercise && todayWorkout ? `
          <div
            class="pillar-next-row"
            data-action="open-exercise-detail"
            data-day-index="${todayWorkout.dayIndex}"
            data-ex-id="${esc(nextExercise.id)}"
            role="button"
            tabindex="0"
          >
            <div style="min-width:0;">
              <div class="card-label" style="margin-bottom:2px;">Next Lift · ${esc(nextExercise.muscle || 'Strength')}</div>
              <div style="font-size:14.5px; font-weight:600; color:var(--text-primary);">${esc(nextExercise.name)}</div>
              <div class="mono" style="font-size:12px; color:var(--gold-light);">${nextExercise.sets} sets × ${esc(nextExercise.reps)}</div>
            </div>
            <span class="diet-card-cta">Log ${icons.chevronRight(13)}</span>
          </div>
        ` : `
          <div class="pillar-next-row" style="cursor:default; border-color:var(--sage-line);">
            <div style="font-size:13.5px; color:#b8dfc3;">
              ${todayWorkout?.isRecovery ? `Recovery walk: ${esc(todayWorkout.cardio.duration)} (${esc(todayWorkout.cardio.intensity)})` : 'All strength exercises completed today.'}
            </div>
          </div>
        `}

        <div class="pillar-card-foot">
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <span class="mono" style="font-size:11.5px; color:var(--text-muted);">Steps:</span>
            <button type="button" class="btn btn-sm" style="padding:4px 9px; font-size:11px;" data-action="add-steps" data-steps="1000">+1k</button>
            <button type="button" class="btn btn-sm" style="padding:4px 9px; font-size:11px;" data-action="add-steps" data-steps="2000">+2k</button>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" style="border-color:var(--gold-line); color:var(--gold-light);" data-action="gym-start" data-day-index="${todayWorkout ? todayWorkout.dayIndex : dayOfWeek}">
              ${icons.flame(13)} Live Gym
            </button>
            <button type="button" class="btn btn-sm btn-gold" data-action="nav" data-view="workout">
              Workout ${icons.chevronRight(13)}
            </button>
          </div>
        </div>
      </article>
    </section>

    <!-- Compact Weight & Review Strip -->
    <section class="diet-summary-strip" style="grid-template-columns:repeat(3, 1fr); margin-bottom:24px;">
      <div class="summary-strip-item" style="cursor:pointer;" data-action="nav" data-view="protocol">
        <span class="summary-strip-label">Current Weight → Goal</span>
        <span class="summary-strip-val mono">${currentWeight.toFixed(1)} kg <small>→ 80–82 kg</small></span>
      </div>
      <div class="summary-strip-item" style="cursor:pointer;" data-action="nav" data-view="protocol">
        <span class="summary-strip-label">Waist / Belly Baseline</span>
        <span class="summary-strip-val mono">${state.baseline.waist}" / ${state.baseline.belly}" <small>in</small></span>
      </div>
      <div class="summary-strip-item" style="cursor:pointer;" data-action="nav" data-view="rotation">
        <span class="summary-strip-label">Daily Routine</span>
        <span class="summary-strip-val mono" style="font-size:15px;">${esc(state.baseline.wakeUp)} – ${esc(state.baseline.bedtime)}</span>
      </div>
    </section>

    <!-- 90-Day Streak & Consistency Heatmap -->
    <section style="margin-bottom:24px;">
      ${renderHeatmapCard(state, selectedDate, heatmapMode, { compact: true })}
    </section>

    <!-- Lower Utility Grid -->
    <section class="tables-two-col">
      <div class="card">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <div class="card-label">Included in Allowance</div>
            <h3 class="card-title" style="font-size:22px;">Daily Nuts &amp; Seeds</h3>
          </div>
          <span class="pill pill-gold mono">${nutsCheckedCount}/${state.nutsAndSeeds.length}</span>
        </div>
        <div class="check-list">
          ${nutsHTML}
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:20px;">
        <div class="card">
          <div class="card-header" style="margin-bottom:10px;">
            <div>
              <div class="card-label">Quick Reference</div>
              <h3 class="card-title" style="font-size:22px;">Measurement Rules</h3>
            </div>
            <button type="button" class="btn btn-sm btn-ghost no-print" data-action="nav" data-view="recipes">Full Guide</button>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px 14px; font-size:12.5px;">
            ${state.measurementRules
              .map(
                (r) => `
              <div>
                <div style="color:var(--text-primary);font-weight:500;">${esc(r.item)}</div>
                <div style="color:var(--text-muted);font-size:11.5px;">${esc(r.rule)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header" style="margin-bottom:10px;">
            <div>
              <div class="card-label">Daily Journal</div>
              <h3 class="card-title" style="font-size:22px;">Notes &amp; Adjustments</h3>
            </div>
          </div>
          <textarea
            class="textarea-luxury"
            data-action="day-note"
            placeholder="Record meal swaps, oil used, digestion, energy before the 6 AM workout, or sleep quality..."
          >${esc(log.note || '')}</textarea>
        </div>
      </div>
    </section>
  `;
}
