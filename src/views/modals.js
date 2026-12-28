import { icons } from '../utils/icons.js';
import { esc, formatNumber, getMealEffectiveMode, getMealMacros } from '../utils/helpers.js';

export function renderMealDetailModal(meal, state, selectedDate) {
  const dayOfWeek = new Date(`${selectedDate}T00:00:00`).getDay();
  const rotDay = state.weeklyRotation.find((r) => r.dayIndex === dayOfWeek) || state.weeklyRotation[0];
  const log = state.dailyLogs[selectedDate] || {
    dietMode: rotDay.diet,
    officeDay: Boolean(rotDay.officeDay),
    completedMeals: {},
    mealOverrides: {}
  };

  const mode = getMealEffectiveMode(meal, log);
  const isDone = Boolean(log.completedMeals?.[meal.id]);
  const isOverridden = Boolean(log.mealOverrides?.[meal.id]);
  const macros = getMealMacros(meal, mode);
  const desc = mode === 'nonveg' ? meal.nonVegText : meal.vegText;
  const altMode = mode === 'veg' ? 'nonveg' : 'veg';
  const altDesc = altMode === 'nonveg' ? meal.nonVegText : meal.vegText;
  const isOfficeHighlighted = log.officeDay && meal.officePack;

  const mealIndex = state.meals.findIndex((m) => m.id === meal.id);

  // Pull live customized recipe ingredients when linked
  const linkedRecipe = meal.recipeId
    ? state.recipes.find((r) => r.id === meal.recipeId)
    : null;

  const parseTextItems = (text) =>
    text
      .split('+')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const match = part.match(/^([0-9]+(?:[–-][0-9]+)?\s*(?:g|gm|ml|tsp|tbsp|whole|scoop|cup|slice|pcs)?)\s+(.+)$/i);
        if (match) return { portion: match[1].trim(), label: match[2].trim() };
        return { portion: 'Portion', label: part };
      });

  let plateItems;
  if (linkedRecipe && meal.sameBoth) {
    plateItems = linkedRecipe.ingredients.map((i) => ({
      label: i.name,
      portion: `${i.qty} ${i.unit}`
    }));
  } else if (linkedRecipe && !meal.sameBoth) {
    // Show protein addition from Veg/Non-Veg text FIRST, then live recipe ingredients
    const nonRecipeParts = parseTextItems(desc).filter((it) => !/abc\s*juice|abc\s*blend/i.test(it.label));
    const recipeParts = linkedRecipe.ingredients.map((i) => ({
      label: `${i.name} (ABC)`,
      portion: `${i.qty} ${i.unit}`
    }));
    plateItems = [...nonRecipeParts, ...recipeParts];
  } else {
    plateItems = parseTextItems(desc);
  }

  const macroKcalSum = Math.max(1, macros.protein * 4 + macros.carbs * 4 + macros.fat * 9);
  const pPct = Math.round(((macros.protein * 4) / macroKcalSum) * 100);
  const cPct = Math.round(((macros.carbs * 4) / macroKcalSum) * 100);
  const fPct = Math.round(((macros.fat * 9) / macroKcalSum) * 100);

  let badges = `<span class="pill pill-gold mono">${esc(meal.time)}</span>`;
  if (meal.rotationSlot === 'lunch') {
    badges += ` <span class="pill ${mode === 'veg' ? 'pill-veg' : 'pill-nonveg'}">${esc(mode === 'veg' ? 'Soy chunks' : rotDay.lunch)}</span>`;
  } else if (meal.rotationSlot === 'dinner') {
    const vegDinnerLabel = rotDay.diet === 'veg' ? rotDay.dinner : 'Paneer';
    badges += ` <span class="pill ${mode === 'veg' ? 'pill-veg' : 'pill-nonveg'}">${esc(mode === 'veg' ? vegDinnerLabel : rotDay.dinner)}</span>`;
  } else if (!meal.sameBoth && !meal.isWorkout) {
    badges += ` <span class="pill ${mode === 'veg' ? 'pill-veg' : 'pill-nonveg'}">${mode === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}</span>`;
  }
  if (isOverridden) badges += ` <span class="pill pill-gold">Swapped for today</span>`;
  if (isOfficeHighlighted) badges += ` <span class="pill pill-gold">${icons.briefcase(11)} Pack &amp; carry</span>`;

  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-panel meal-detail-modal" role="dialog" aria-modal="true" aria-labelledby="detailModalTitle">
        <div class="modal-head">
          <div>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
              ${badges}
            </div>
            <h2 class="card-title" id="detailModalTitle" style="font-size:32px; line-height:1.1;">${esc(meal.title)}</h2>
          </div>
          <button type="button" class="btn-icon" data-action="close-modal" aria-label="Close popup">${icons.close(18)}</button>
        </div>

        <!-- Primary Action Bar -->
        <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:20px;">
          <button
            type="button"
            class="btn ${isDone ? '' : 'btn-gold'}"
            data-action="toggle-meal"
            data-meal-id="${esc(meal.id)}"
          >
            ${icons.check(15)} ${isDone ? 'Completed — Undo' : 'Mark Meal Completed'}
          </button>

          ${!meal.sameBoth && !meal.isWorkout ? `
            <div class="mode-switch">
              <button
                type="button"
                class="${mode === 'veg' ? 'active-veg' : ''}"
                data-action="set-meal-mode"
                data-meal-id="${esc(meal.id)}"
                data-mode="veg"
              >${icons.leaf(13)} Veg</button>
              <button
                type="button"
                class="${mode === 'nonveg' ? 'active-nonveg' : ''}"
                data-action="set-meal-mode"
                data-meal-id="${esc(meal.id)}"
                data-mode="nonveg"
              >${icons.flame(13)} Non-Veg</button>
            </div>
          ` : ''}
        </div>

        <!-- Clear "What to Eat" Plate Breakdown -->
        <div class="detail-plate-box">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <div class="section-divider" style="margin:0;">${meal.isWorkout ? 'Session Window' : 'Exactly What to Eat'}</div>
            ${linkedRecipe ? `<span class="pill pill-gold" style="font-size:10px;">Synced with Recipe</span>` : ''}
          </div>

          ${meal.isWorkout ? `
            <p style="font-size:14.5px; color:var(--text-primary); line-height:1.6;">
              ${esc(desc)}
            </p>
            <div style="margin-top:10px; font-size:12.5px; color:var(--text-secondary);">
              Scheduled Window: <strong class="mono" style="color:var(--gold-light);">${esc(state.baseline.gymTiming)}</strong>
            </div>
          ` : `
            <div class="detail-item-list">
              ${plateItems
                .map(
                  (it, i) => `
                <div class="detail-item-row">
                  <span class="detail-item-idx mono">${String(i + 1).padStart(2, '0')}</span>
                  <span class="detail-item-name">${esc(it.label)}</span>
                  <span class="detail-item-qty mono">${esc(it.portion)}</span>
                </div>
              `
                )
                .join('')}
            </div>
          `}
        </div>

        ${!meal.isWorkout && meal.category !== 'hydration' ? `
          <!-- Macro Grid -->
          <div class="section-divider">Estimated Nutrition</div>
          <div class="detail-macro-grid">
            <div class="detail-macro-tile is-gold">
              <div class="detail-macro-num">${formatNumber(macros.kcal)}</div>
              <div class="detail-macro-lbl">kcal</div>
            </div>
            <div class="detail-macro-tile">
              <div class="detail-macro-num" style="color:#E7CFA0;">${formatNumber(macros.protein, macros.protein % 1 ? 1 : 0)}g</div>
              <div class="detail-macro-lbl">Protein · ${pPct}%</div>
            </div>
            <div class="detail-macro-tile">
              <div class="detail-macro-num" style="color:#9EC9AA;">${formatNumber(macros.carbs, macros.carbs % 1 ? 1 : 0)}g</div>
              <div class="detail-macro-lbl">Carbs · ${cPct}%</div>
            </div>
            <div class="detail-macro-tile">
              <div class="detail-macro-num" style="color:#DFAC94;">${formatNumber(macros.fat, macros.fat % 1 ? 1 : 0)}g</div>
              <div class="detail-macro-lbl">Fat · ${fPct}%</div>
            </div>
            <div class="detail-macro-tile">
              <div class="detail-macro-num" style="color:#A9CBE2;">${formatNumber(macros.fibre, macros.fibre % 1 ? 1 : 0)}g</div>
              <div class="detail-macro-lbl">Fibre</div>
            </div>
          </div>

          <div class="macro-split-bar" aria-hidden="true">
            <span style="width:${pPct}%; background:#D4AF72;"></span>
            <span style="width:${cPct}%; background:#7FA68F;"></span>
            <span style="width:${fPct}%; background:#C6866A;"></span>
          </div>
        ` : ''}

        ${!meal.sameBoth && !meal.isWorkout ? `
          <div class="detail-alt-box">
            <div style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:var(--text-muted); margin-bottom:4px;">
              Alternative ${altMode === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'} Option
            </div>
            <div style="font-size:13px; color:var(--text-secondary);">${esc(altDesc)}</div>
          </div>
        ` : ''}

        ${meal.notes ? `
          <div class="section-divider">Prep &amp; Measurement Guide</div>
          <p style="font-size:13.5px; color:var(--text-secondary); line-height:1.6;">
            ${esc(meal.notes)}
          </p>
        ` : ''}

        ${linkedRecipe && linkedRecipe.highlights?.length ? `
          <ul class="highlight-list">
            ${linkedRecipe.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
          </ul>
        ` : ''}

        <div class="modal-foot" style="justify-content:space-between; flex-wrap:wrap;">
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn-icon" data-action="move-meal" data-meal-id="${esc(meal.id)}" data-dir="-1" title="Move earlier" ${mealIndex === 0 ? 'disabled style="opacity:0.3"' : ''}>
              ${icons.arrowUp(15)}
            </button>
            <button type="button" class="btn-icon" data-action="move-meal" data-meal-id="${esc(meal.id)}" data-dir="1" title="Move later" ${mealIndex === state.meals.length - 1 ? 'disabled style="opacity:0.3"' : ''}>
              ${icons.arrowDown(15)}
            </button>
            <button type="button" class="btn-icon danger" data-action="delete-meal" data-meal-id="${esc(meal.id)}" title="Delete meal">
              ${icons.trash(14)}
            </button>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-sm" data-action="edit-meal" data-meal-id="${esc(meal.id)}">
              ${icons.edit(14)} Edit Meal
            </button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="close-modal">Close</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderMealEditorModal(meal, isNew) {
  const m = meal || {
    id: '',
    time: '12:00 PM',
    title: '',
    category: 'meal',
    isWorkout: false,
    officePack: false,
    sameBoth: false,
    vegText: '',
    nonVegText: '',
    vegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
    nonVegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
    waterBonusMl: 0,
    notes: ''
  };

  const vm = m.vegMacros || { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 };
  const nvm = m.nonVegMacros || { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 };

  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="mealModalTitle">
        <div class="modal-head">
          <div>
            <div class="card-label">${isNew ? 'Add Dynamic Entry' : 'Modify Nutrition Entry'}</div>
            <h2 class="card-title" id="mealModalTitle" style="font-size:26px;">${isNew ? 'New Meal Slot' : esc(m.title)}</h2>
          </div>
          <button class="btn-icon" data-action="close-modal" aria-label="Close modal">${icons.close(18)}</button>
        </div>

        <form id="mealEditorForm" data-is-new="${isNew ? '1' : '0'}" data-meal-id="${esc(m.id)}">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label" for="meal-title">Meal Name</label>
              <input id="meal-title" name="title" class="input-luxury" required value="${esc(m.title)}" placeholder="e.g., Evening Snack" />
            </div>
            <div class="form-field">
              <label class="form-label" for="meal-time">Time Slot</label>
              <input id="meal-time" name="time" class="input-luxury mono" required value="${esc(m.time)}" placeholder="e.g., 4:30 PM" />
            </div>
            <div class="form-field">
              <label class="form-label" for="meal-category">Category</label>
              <select id="meal-category" name="category" class="inline-select">
                <option value="meal" ${m.category === 'meal' ? 'selected' : ''}>Main Meal</option>
                <option value="snack" ${m.category === 'snack' ? 'selected' : ''}>Snack</option>
                <option value="blend" ${m.category === 'blend' ? 'selected' : ''}>Blend / Shake</option>
                <option value="beverage" ${m.category === 'beverage' ? 'selected' : ''}>Beverage</option>
                <option value="hydration" ${m.category === 'hydration' ? 'selected' : ''}>Hydration</option>
                <option value="training" ${m.category === 'training' ? 'selected' : ''}>Workout Slot</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label" for="meal-water">Water Bonus (ml)</label>
              <input id="meal-water" name="waterBonusMl" type="number" min="0" step="50" class="input-luxury mono" value="${Number(m.waterBonusMl) || 0}" />
            </div>
          </div>

          <div style="display:flex; gap:18px; flex-wrap:wrap; margin-top:14px;">
            <label style="display:inline-flex; align-items:center; gap:8px; font-size:13px; color:var(--text-secondary); cursor:pointer;">
              <input type="checkbox" name="sameBoth" id="meal-same-both" ${m.sameBoth ? 'checked' : ''} style="accent-color:var(--gold);" />
              Same option for Veg &amp; Non-Veg
            </label>
            <label style="display:inline-flex; align-items:center; gap:8px; font-size:13px; color:var(--text-secondary); cursor:pointer;">
              <input type="checkbox" name="officePack" ${m.officePack ? 'checked' : ''} style="accent-color:var(--gold);" />
              Highlight on Office Days (Pack &amp; Carry)
            </label>
          </div>

          <div class="section-divider">Vegetarian Option</div>
          <div class="form-field" style="margin-bottom:10px;">
            <label class="form-label" for="meal-veg-text">Description / Portions</label>
            <input id="meal-veg-text" name="vegText" class="input-luxury" value="${esc(m.vegText)}" placeholder="e.g., 150 g low-fat paneer + cucumber" />
          </div>
          <div class="form-grid-5">
            <div class="form-field"><label class="form-label">kcal</label><input name="veg_kcal" type="number" step="1" min="0" class="input-luxury mono" value="${vm.kcal}" /></div>
            <div class="form-field"><label class="form-label">Protein g</label><input name="veg_protein" type="number" step="0.5" min="0" class="input-luxury mono" value="${vm.protein}" /></div>
            <div class="form-field"><label class="form-label">Carbs g</label><input name="veg_carbs" type="number" step="0.5" min="0" class="input-luxury mono" value="${vm.carbs}" /></div>
            <div class="form-field"><label class="form-label">Fat g</label><input name="veg_fat" type="number" step="0.5" min="0" class="input-luxury mono" value="${vm.fat}" /></div>
            <div class="form-field"><label class="form-label">Fibre g</label><input name="veg_fibre" type="number" step="0.5" min="0" class="input-luxury mono" value="${vm.fibre}" /></div>
          </div>

          <div id="nonVegSection" style="${m.sameBoth ? 'opacity:0.45; pointer-events:none;' : ''}">
            <div class="section-divider">Non-Vegetarian Option</div>
            <div class="form-field" style="margin-bottom:10px;">
              <label class="form-label" for="meal-nonveg-text">Description / Portions</label>
              <input id="meal-nonveg-text" name="nonVegText" class="input-luxury" value="${esc(m.nonVegText)}" placeholder="e.g., 2 whole eggs + 3 egg whites + 150 g guava" />
            </div>
            <div class="form-grid-5">
              <div class="form-field"><label class="form-label">kcal</label><input name="nonveg_kcal" type="number" step="1" min="0" class="input-luxury mono" value="${nvm.kcal}" /></div>
              <div class="form-field"><label class="form-label">Protein g</label><input name="nonveg_protein" type="number" step="0.5" min="0" class="input-luxury mono" value="${nvm.protein}" /></div>
              <div class="form-field"><label class="form-label">Carbs g</label><input name="nonveg_carbs" type="number" step="0.5" min="0" class="input-luxury mono" value="${nvm.carbs}" /></div>
              <div class="form-field"><label class="form-label">Fat g</label><input name="nonveg_fat" type="number" step="0.5" min="0" class="input-luxury mono" value="${nvm.fat}" /></div>
              <div class="form-field"><label class="form-label">Fibre g</label><input name="nonveg_fibre" type="number" step="0.5" min="0" class="input-luxury mono" value="${nvm.fibre}" /></div>
            </div>
          </div>

          <div class="section-divider">Notes &amp; Measurement Instructions</div>
          <div class="form-field">
            <textarea name="notes" class="textarea-luxury" style="min-height:68px;" placeholder="Raw vs cooked, oil instructions, label tips...">${esc(m.notes || '')}</textarea>
          </div>

          <div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn-gold">${icons.check(15)} ${isNew ? 'Add Meal' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function renderMeasurementModal(defaultDate) {
  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-panel" style="max-width:540px;" role="dialog" aria-modal="true" aria-labelledby="measureModalTitle">
        <div class="modal-head">
          <div>
            <div class="card-label">21-Day Review &amp; Daily Check-in</div>
            <h2 class="card-title" id="measureModalTitle" style="font-size:26px;">Log Body Measurements</h2>
          </div>
          <button class="btn-icon" data-action="close-modal" aria-label="Close modal">${icons.close(18)}</button>
        </div>

        <form id="measurementForm">
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label" for="ms-date">Date</label>
              <input id="ms-date" name="date" type="date" class="input-luxury mono" required value="${esc(defaultDate)}" />
            </div>
            <div class="form-field">
              <label class="form-label" for="ms-weight">Weight (kg)</label>
              <input id="ms-weight" name="weight" type="number" step="0.1" min="30" max="200" class="input-luxury mono" placeholder="e.g., 85.4" />
            </div>
            <div class="form-field">
              <label class="form-label" for="ms-waist">Waist (in)</label>
              <input id="ms-waist" name="waist" type="number" step="0.1" min="20" max="70" class="input-luxury mono" placeholder="e.g., 37.5" />
            </div>
            <div class="form-field">
              <label class="form-label" for="ms-belly">Belly (in)</label>
              <input id="ms-belly" name="belly" type="number" step="0.1" min="20" max="75" class="input-luxury mono" placeholder="e.g., 40.4" />
            </div>
            <div class="form-field">
              <label class="form-label" for="ms-biceps">Biceps (in)</label>
              <input id="ms-biceps" name="biceps" type="number" step="0.1" min="8" max="25" class="input-luxury mono" placeholder="e.g., 13.1" />
            </div>
            <div class="form-field">
              <label class="form-label" for="ms-sleep">Sleep (hours)</label>
              <input id="ms-sleep" name="sleepHours" type="number" step="0.5" min="0" max="16" class="input-luxury mono" placeholder="8" />
            </div>
            <div class="form-field">
              <label class="form-label" for="ms-quality">Sleep Quality (1–5)</label>
              <input id="ms-quality" name="sleepQuality" type="number" min="1" max="5" class="input-luxury mono" placeholder="4" />
            </div>
            <div class="form-field full">
              <label style="display:inline-flex; align-items:center; gap:8px; font-size:13px; color:var(--text-secondary); cursor:pointer;">
                <input type="checkbox" name="proteinHit" checked style="accent-color:var(--gold);" />
                Hit daily protein target consistency
              </label>
            </div>
            <div class="form-field full">
              <label class="form-label" for="ms-notes">Strength / Review Note</label>
              <textarea id="ms-notes" name="notes" class="textarea-luxury" style="min-height:72px;" placeholder="Strength progression, waist notes, energy..."></textarea>
            </div>
          </div>

          <div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn-gold">${icons.check(15)} Save Entry</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function renderConfirmModal({ title, message, confirmLabel, actionId }) {
  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-panel" style="max-width:440px;" role="dialog" aria-modal="true">
        <div class="modal-head">
          <div>
            <div class="card-label">Confirm Action</div>
            <h2 class="card-title" style="font-size:24px;">${esc(title)}</h2>
          </div>
          <button type="button" class="btn-icon" data-action="close-modal">${icons.close(18)}</button>
        </div>
        <p style="font-size:13.5px; color:var(--text-secondary); line-height:1.6;">${esc(message)}</p>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-danger" data-action="confirm-action" data-confirm-id="${esc(actionId)}">${esc(confirmLabel)}</button>
        </div>
      </div>
    </div>
  `;
}

export function renderExerciseDetailModal(ex, day, state, selectedDate, timerState) {
  const log = state.workoutLogs?.[selectedDate] || { completedExercises: {}, setsLogged: {} };
  const isDone = Boolean(log.completedExercises?.[ex.id]);
  const logged = log.setsLogged?.[ex.id] || { weight: '', reps: '' };
  const prev = state.exerciseHistory?.[ex.id];
  const exIndex = day.exercises.findIndex((item) => item.id === ex.id);
  const restSecondsDefault = ex.kind === 'compound' ? 150 : 75;
  const restLabel = ex.kind === 'compound' ? '2–3 minutes' : '60–90 seconds';
  const kindClass = ex.kind === 'compound' ? 'pill-gold' : ex.kind === 'core' ? 'pill-blue' : 'pill-veg';

  const mins = String(Math.floor((timerState.remaining || 0) / 60)).padStart(2, '0');
  const secs = String((timerState.remaining || 0) % 60).padStart(2, '0');

  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-panel meal-detail-modal" role="dialog" aria-modal="true" aria-labelledby="exModalTitle">
        <div class="modal-head">
          <div>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
              <span class="pill pill-gold mono">${esc(day.day)}</span>
              <span class="pill ${kindClass}" style="text-transform:capitalize;">${esc(ex.kind)}</span>
              <span class="pill">${esc(ex.muscle || 'Strength')}</span>
            </div>
            <h2 class="card-title" id="exModalTitle" style="font-size:30px; line-height:1.12;">${esc(ex.name)}</h2>
          </div>
          <button type="button" class="btn-icon" data-action="close-modal" aria-label="Close popup">${icons.close(18)}</button>
        </div>

        <div class="detail-macro-grid" style="grid-template-columns:repeat(3, minmax(0, 1fr)); margin-bottom:18px;">
          <div class="detail-macro-tile is-gold">
            <div class="detail-macro-num">${ex.sets}</div>
            <div class="detail-macro-lbl">Working Sets</div>
          </div>
          <div class="detail-macro-tile">
            <div class="detail-macro-num" style="color:#E7CFA0;">${esc(ex.reps)}</div>
            <div class="detail-macro-lbl">Rep Range</div>
          </div>
          <div class="detail-macro-tile">
            <div class="detail-macro-num" style="color:#9EC9AA; font-size:20px;">${restLabel}</div>
            <div class="detail-macro-lbl">Target Rest</div>
          </div>
        </div>

        <!-- Live Weight & Reps Logger -->
        <div class="detail-plate-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
            <div class="section-divider" style="margin:0;">Log Top Working Set</div>
            ${prev ? `<span class="pill mono" style="font-size:10.5px;">Last best: ${esc(prev.weight || 'BW')} × ${esc(prev.reps || '—')}</span>` : ''}
          </div>
          <form id="logExerciseForm" data-ex-id="${esc(ex.id)}" data-day-index="${day.dayIndex}" class="log-exercise-form">
            <div class="form-field">
              <label class="form-label">Weight (kg)</label>
              <input name="weight" class="input-luxury mono" placeholder="${esc(prev?.weight || 'e.g. 20')}" value="${esc(logged.weight)}" />
            </div>
            <div class="form-field">
              <label class="form-label">Reps Done</label>
              <input name="reps" class="input-luxury mono" placeholder="${esc(prev?.reps || 'e.g. 10')}" value="${esc(logged.reps)}" />
            </div>
            <button type="submit" class="btn btn-gold log-exercise-submit">${icons.check(14)} Save &amp; Tick</button>
          </form>
        </div>

        <!-- Built-in Rest Countdown Timer -->
        <div class="rest-timer-box">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
            <div>
              <div class="card-label" style="margin-bottom:2px;">Rest Countdown Timer</div>
              <div class="mono" id="restTimerDisplay" style="font-size:32px; color:var(--gold-light); line-height:1.1;">${mins}:${secs}</div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="60">60s</button>
              <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="90">90s</button>
              <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="120">2m</button>
              <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="180">3m</button>
            </div>
          </div>
          <div style="display:flex; gap:8px; margin-top:12px;">
            <button type="button" class="btn btn-sm btn-gold" id="restTimerToggleBtn" data-action="timer-toggle" data-default="${restSecondsDefault}">
              ${timerState.running ? 'Pause Timer' : 'Start Rest'}
            </button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="timer-reset" data-seconds="${restSecondsDefault}">Reset</button>
          </div>
        </div>

        ${ex.notes ? `
          <div class="section-divider">Form &amp; Overload Cue</div>
          <p style="font-size:13.5px; color:var(--text-secondary); line-height:1.6;">${esc(ex.notes)}</p>
        ` : ''}

        <div class="modal-foot" style="justify-content:space-between; flex-wrap:wrap;">
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn-icon" data-action="move-exercise" data-day-index="${day.dayIndex}" data-ex-id="${esc(ex.id)}" data-dir="-1" title="Move up" ${exIndex === 0 ? 'disabled style="opacity:0.3"' : ''}>
              ${icons.arrowUp(15)}
            </button>
            <button type="button" class="btn-icon" data-action="move-exercise" data-day-index="${day.dayIndex}" data-ex-id="${esc(ex.id)}" data-dir="1" title="Move down" ${exIndex === day.exercises.length - 1 ? 'disabled style="opacity:0.3"' : ''}>
              ${icons.arrowDown(15)}
            </button>
            <button type="button" class="btn-icon danger" data-action="delete-exercise" data-day-index="${day.dayIndex}" data-ex-id="${esc(ex.id)}" title="Delete exercise">
              ${icons.trash(14)}
            </button>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-sm ${isDone ? '' : 'btn-gold'}" data-action="toggle-exercise" data-ex-id="${esc(ex.id)}">
              ${icons.check(13)} ${isDone ? 'Completed' : 'Mark Done'}
            </button>
            <button type="button" class="btn btn-sm" data-action="edit-exercise" data-day-index="${day.dayIndex}" data-ex-id="${esc(ex.id)}">
              ${icons.edit(13)} Edit
            </button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="close-modal">Close</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderExerciseEditorModal(ex, dayIndex, isNew) {
  const e = ex || {
    id: '',
    name: '',
    sets: 3,
    reps: '10–12',
    kind: 'compound',
    muscle: '',
    notes: ''
  };
  return `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-panel" style="max-width:520px;" role="dialog" aria-modal="true">
        <div class="modal-head">
          <div>
            <div class="card-label">${isNew ? 'Add Exercise' : 'Modify Exercise'}</div>
            <h2 class="card-title" style="font-size:26px;">${isNew ? 'New Movement' : esc(e.name)}</h2>
          </div>
          <button type="button" class="btn-icon" data-action="close-modal">${icons.close(18)}</button>
        </div>

        <form id="exerciseEditorForm" data-is-new="${isNew ? '1' : '0'}" data-day-index="${dayIndex}" data-ex-id="${esc(e.id)}">
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label">Exercise Name</label>
              <input name="name" class="input-luxury" required value="${esc(e.name)}" placeholder="e.g., Incline dumbbell press" />
            </div>
            <div class="form-field">
              <label class="form-label">Working Sets</label>
              <input name="sets" type="number" min="1" max="10" class="input-luxury mono" required value="${e.sets}" />
            </div>
            <div class="form-field">
              <label class="form-label">Rep Range / Duration</label>
              <input name="reps" class="input-luxury mono" required value="${esc(e.reps)}" placeholder="e.g., 8–12 or 30–45 sec" />
            </div>
            <div class="form-field">
              <label class="form-label">Type (Sets Rest Hint)</label>
              <select name="kind" class="inline-select">
                <option value="compound" ${e.kind === 'compound' ? 'selected' : ''}>Compound (2–3 min rest)</option>
                <option value="isolation" ${e.kind === 'isolation' ? 'selected' : ''}>Isolation (60–90 sec rest)</option>
                <option value="core" ${e.kind === 'core' ? 'selected' : ''}>Core / Abs</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Target Muscle</label>
              <input name="muscle" class="input-luxury" value="${esc(e.muscle || '')}" placeholder="e.g., Upper Chest" />
            </div>
            <div class="form-field full">
              <label class="form-label">Form / Overload Cue</label>
              <textarea name="notes" class="textarea-luxury" style="min-height:72px;" placeholder="Controlled eccentric, 1–3 RIR...">${esc(e.notes || '')}</textarea>
            </div>
          </div>

          <div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn-gold">${icons.check(15)} ${isNew ? 'Add Exercise' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

