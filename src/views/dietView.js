import { icons } from '../utils/icons.js';
import {
  esc,
  formatDateLong,
  formatNumber,
  getMealEffectiveMode,
  getMealMacros,
  computeDailyTotals
} from '../utils/helpers.js';

export function renderDietView(state, selectedDate, filter = 'all') {
  const dayOfWeek = new Date(`${selectedDate}T00:00:00`).getDay();
  const rotDay = state.weeklyRotation.find((r) => r.dayIndex === dayOfWeek) || state.weeklyRotation[0];
  const log = state.dailyLogs[selectedDate] || {
    dietMode: rotDay.diet,
    officeDay: Boolean(rotDay.officeDay),
    completedMeals: {},
    mealOverrides: {}
  };

  const totals = computeDailyTotals(state, selectedDate);
  const targets = state.targets;

  const filteredMeals = state.meals.filter((meal) => {
    const isDone = Boolean(log.completedMeals?.[meal.id]);
    if (filter === 'remaining') return !isDone;
    if (filter === 'completed') return isDone;
    if (filter === 'office') return Boolean(meal.officePack);
    return true;
  });

  const remainingCount = state.meals.filter((m) => !log.completedMeals?.[m.id] && m.category !== 'training').length;
  const officeCount = state.meals.filter((m) => m.officePack).length;

  const cardsHTML = filteredMeals.length
    ? filteredMeals
        .map((meal) => {
          const mode = getMealEffectiveMode(meal, log);
          const isOverridden = Boolean(log.mealOverrides?.[meal.id]);
          const isDone = Boolean(log.completedMeals?.[meal.id]);
          const macros = getMealMacros(meal, mode);
          const desc = mode === 'nonveg' ? meal.nonVegText : meal.vegText;
          const isOfficeHighlighted = log.officeDay && meal.officePack;

          const items = desc
            .split('+')
            .map((s) => s.trim())
            .filter(Boolean);

          let badges = '';
          if (meal.rotationSlot === 'lunch') {
            badges += `<span class="pill ${mode === 'veg' ? 'pill-veg' : 'pill-nonveg'}">${esc(mode === 'veg' ? 'Soy chunks' : rotDay.lunch)}</span>`;
          } else if (meal.rotationSlot === 'dinner') {
            const vegDinnerLabel = rotDay.diet === 'veg' ? rotDay.dinner : 'Paneer';
            badges += `<span class="pill ${mode === 'veg' ? 'pill-veg' : 'pill-nonveg'}">${esc(mode === 'veg' ? vegDinnerLabel : rotDay.dinner)}</span>`;
          } else if (!meal.sameBoth && !meal.isWorkout) {
            badges += `<span class="pill ${mode === 'veg' ? 'pill-veg' : 'pill-nonveg'}">${mode === 'veg' ? 'Veg' : 'Non-Veg'}</span>`;
          }
          if (isOverridden) {
            badges += `<span class="pill pill-gold">Swapped</span>`;
          }
          if (isOfficeHighlighted) {
            badges += `<span class="pill pill-gold">${icons.briefcase(10)} Pack</span>`;
          }
          if (meal.isWorkout) {
            badges += `<span class="pill pill-gold">${icons.dumbbell(10)} Training</span>`;
          }

          return `
            <article
              class="diet-card ${isDone ? 'completed' : ''} ${meal.isWorkout ? 'is-workout' : ''} ${isOfficeHighlighted ? 'office-highlight' : ''}"
              data-action="open-meal-detail"
              data-meal-id="${esc(meal.id)}"
              role="button"
              tabindex="0"
              aria-label="Open details for ${esc(meal.title)}"
            >
              <div class="diet-card-top">
                <div class="diet-card-time">${esc(meal.time)}</div>
                <button
                  type="button"
                  class="check-circle ${isDone ? 'checked' : ''}"
                  data-action="toggle-meal"
                  data-meal-id="${esc(meal.id)}"
                  title="${isDone ? 'Mark pending' : 'Mark completed'}"
                  aria-label="Toggle ${esc(meal.title)}"
                >
                  ${icons.check(13)}
                </button>
              </div>

              <div class="diet-card-title-row">
                <h3 class="diet-card-title">${esc(meal.title)}</h3>
                <div class="diet-card-badges">${badges}</div>
              </div>

              <div class="diet-card-chips">
                ${items.slice(0, 4).map((item) => `<span class="food-chip">${esc(item)}</span>`).join('')}
                ${items.length > 4 ? `<span class="food-chip food-chip-more">+${items.length - 4} more</span>` : ''}
              </div>

              <div class="diet-card-foot">
                ${meal.isWorkout
                  ? `<span class="mono" style="font-size:11.5px; color:var(--gold-light);">${esc(state.baseline.gymTiming)}</span>`
                  : meal.category === 'hydration'
                    ? `<span class="mono" style="font-size:11.5px; color:var(--slate-blue);">+${meal.waterBonusMl || 350} ml water</span>`
                    : `
                      <div class="diet-card-macro-pill">
                        <span><strong>${formatNumber(macros.kcal)}</strong> kcal</span>
                        <span class="dot-sep">·</span>
                        <span><strong>${formatNumber(macros.protein, macros.protein % 1 ? 1 : 0)}g</strong> P</span>
                        <span class="dot-sep">·</span>
                        <span><strong>${formatNumber(macros.carbs, macros.carbs % 1 ? 1 : 0)}g</strong> C</span>
                        <span class="dot-sep">·</span>
                        <span><strong>${formatNumber(macros.fat, macros.fat % 1 ? 1 : 0)}g</strong> F</span>
                      </div>
                    `
                }
                <span class="diet-card-cta">
                  View details ${icons.chevronRight(13)}
                </span>
              </div>
            </article>
          `;
        })
        .join('')
    : `<div class="card" style="grid-column:1 / -1; text-align:center; padding:42px 24px; color:var(--text-muted);">No meals match this filter right now.</div>`;

  return `
    <div class="page-header">
      <div>
        <div class="page-kicker">Complete Daily Chart · ${esc(formatDateLong(selectedDate))}</div>
        <h1 class="page-title">Diet Plan</h1>
        <p class="page-subtitle">
          Click any meal card to see a clear, itemized breakdown of exactly what to eat, swap Veg/Non-Veg, or edit portions dynamically.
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
      </div>
    </div>

    <!-- Compact Day Summary Strip -->
    <section class="diet-summary-strip">
      <div class="summary-strip-item">
        <span class="summary-strip-label">Meals Logged</span>
        <span class="summary-strip-val mono">${totals.completedMealsCount} / ${totals.totalMeals}</span>
      </div>
      <div class="summary-strip-item">
        <span class="summary-strip-label">Logged / Planned</span>
        <span class="summary-strip-val mono">${formatNumber(totals.logged.kcal)} <small>/ ${formatNumber(totals.planned.kcal)} kcal</small></span>
      </div>
      <div class="summary-strip-item">
        <span class="summary-strip-label">Protein</span>
        <span class="summary-strip-val mono" style="color:var(--gold-light);">${formatNumber(totals.logged.protein, totals.logged.protein % 1 ? 1 : 0)} <small>/ ${targets.protein} g</small></span>
      </div>
      <div class="summary-strip-item">
        <span class="summary-strip-label">Rotation</span>
        <span class="summary-strip-val" style="font-size:13.5px;">${esc(rotDay.lunch)} · ${esc(rotDay.dinner)}</span>
      </div>
    </section>

    ${log.officeDay ? `
      <div class="office-banner">
        <div class="office-banner-icon">${icons.briefcase(18)}</div>
        <div>
          <div class="office-banner-title">Office Day Protocol Active (10:00 AM – 2:00 PM)</div>
          <div class="office-banner-text">
            Pack your 10:30 AM protein snack and 1:00 PM lunch container. Keep the 4:30 PM evening snack ready and hold your exact ~${formatNumber(targets.calories)} kcal target.
          </div>
        </div>
      </div>
    ` : ''}

    <!-- Filter & Action Toolbar -->
    <div class="timeline-toolbar no-print">
      <div class="filter-pills">
        <button type="button" class="filter-pill ${filter === 'all' ? 'active' : ''}" data-action="set-diet-filter" data-filter="all">
          All (${state.meals.length})
        </button>
        <button type="button" class="filter-pill ${filter === 'remaining' ? 'active' : ''}" data-action="set-diet-filter" data-filter="remaining">
          Remaining (${remainingCount})
        </button>
        <button type="button" class="filter-pill ${filter === 'completed' ? 'active' : ''}" data-action="set-diet-filter" data-filter="completed">
          Completed (${totals.completedMealsCount})
        </button>
        <button type="button" class="filter-pill ${filter === 'office' ? 'active' : ''}" data-action="set-diet-filter" data-filter="office">
          Office Pack (${officeCount})
        </button>
      </div>

      <div style="display:flex; gap:8px;">
        <button type="button" class="btn btn-sm" onclick="window.print()">${icons.printer(14)} Print</button>
        <button type="button" class="btn btn-sm btn-gold" data-action="new-meal">${icons.plus(14)} Add Meal</button>
      </div>
    </div>

    <!-- Interactive Cards Grid -->
    <section class="diet-cards-grid">
      ${cardsHTML}
    </section>
  `;
}

