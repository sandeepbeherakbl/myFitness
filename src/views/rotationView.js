import { icons } from '../utils/icons.js';
import { esc } from '../utils/helpers.js';

const PROTEIN_OPTIONS = ['Soy chunks', 'Tofu', 'Chicken', 'Fish', 'Paneer', 'Eggs', 'Soya Bhurji', 'Grilled Fish', 'Sprouts & Dal'];

export function renderRotationView(state, selectedDate) {
  const activeDayIndex = new Date(`${selectedDate}T00:00:00`).getDay();
  const vegCount = state.weeklyRotation.filter((d) => d.diet === 'veg').length;
  const officeCount = state.weeklyRotation.filter((d) => d.officeDay).length;

  const renderSelect = (dayIndex, field, value) => {
    const isStandard = PROTEIN_OPTIONS.includes(value);
    const options = isStandard ? PROTEIN_OPTIONS : [value, ...PROTEIN_OPTIONS];
    return `
      <select
        class="inline-select inline-select-sm"
        data-action="rot-protein"
        data-day-index="${dayIndex}"
        data-field="${field}"
      >
        ${options
          .map((opt) => `<option value="${esc(opt)}" ${opt === value ? 'selected' : ''}>${esc(opt)}</option>`)
          .join('')}
      </select>
    `;
  };

  return `
    <div class="page-header">
      <div>
        <div class="page-kicker">Weekly Rhythm</div>
        <h1 class="page-title">Meal Rotation</h1>
        <p class="page-subtitle">
          Adjust any day's diet mode, lunch/dinner protein, or office-day tag. New daily logs inherit this schedule automatically.
        </p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <span class="pill pill-veg">${vegCount} Veg Days</span>
        <span class="pill pill-nonveg">${7 - vegCount} Non-Veg Days</span>
        <span class="pill pill-gold">${officeCount} Office Days</span>
      </div>
    </div>

    <div class="rotation-grid">
      ${state.weeklyRotation
        .map((day) => {
          const isToday = day.dayIndex === activeDayIndex;
          return `
            <article class="rotation-card ${isToday ? 'is-today' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <div>
                  <div class="card-label" style="margin-bottom:2px;">${isToday ? 'Selected Day' : esc(day.short)}</div>
                  <div class="rotation-day-name">${esc(day.day)}</div>
                </div>
                <span class="pill ${day.diet === 'veg' ? 'pill-veg' : 'pill-nonveg'}">
                  ${day.diet === 'veg' ? 'Veg' : 'Non-Veg'}
                </span>
              </div>

              <div class="mode-switch" style="width:100%; justify-content:center;">
                <button
                  style="flex:1; justify-content:center;"
                  class="${day.diet === 'veg' ? 'active-veg' : ''}"
                  data-action="rot-diet"
                  data-day-index="${day.dayIndex}"
                  data-diet="veg"
                >
                  ${icons.leaf(13)} Veg
                </button>
                <button
                  style="flex:1; justify-content:center;"
                  class="${day.diet === 'nonveg' ? 'active-nonveg' : ''}"
                  data-action="rot-diet"
                  data-day-index="${day.dayIndex}"
                  data-diet="nonveg"
                >
                  ${icons.flame(13)} Non-Veg
                </button>
              </div>

              <div class="rotation-slot-row">
                <span class="rotation-slot-label">Lunch</span>
                ${renderSelect(day.dayIndex, 'lunch', day.lunch)}
              </div>

              <div class="rotation-slot-row">
                <span class="rotation-slot-label">Dinner</span>
                ${renderSelect(day.dayIndex, 'dinner', day.dinner)}
              </div>

              <div style="display:flex; align-items:center; justify-content:space-between; padding-top:4px; border-top:1px solid var(--border);">
                <label style="display:inline-flex; align-items:center; gap:8px; font-size:12px; color:var(--text-secondary); cursor:pointer;">
                  <input
                    type="checkbox"
                    data-action="rot-office"
                    data-day-index="${day.dayIndex}"
                    ${day.officeDay ? 'checked' : ''}
                    style="accent-color:var(--gold);"
                  />
                  Office Day (10 AM–2 PM)
                </label>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>

    <div class="card" style="margin-top:24px;">
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <div class="card-label">Logistics · Two Office Days Weekly</div>
          <h2 class="card-title">Office-Day Meal Management</h2>
        </div>
        <span class="pill pill-gold">${icons.briefcase(12)} 10 AM – 2 PM</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px;">
        ${state.officeTips
          .map(
            (tip, i) => `
          <div style="padding:14px; border-radius:12px; background:rgba(255,255,255,0.025); border:1px solid var(--border); font-size:13px; color:var(--text-secondary);">
            <div class="mono" style="color:var(--gold); font-size:11px; margin-bottom:6px;">0${i + 1}</div>
            ${esc(tip)}
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

