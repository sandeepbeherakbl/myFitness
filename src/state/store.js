import { createDefaultPlan, SCHEMA_VERSION, getTodayISO, DEFAULT_START_DATE } from '../data/defaultPlan.js';
import { estimate1RM } from '../utils/analytics.js';

const STORAGE_KEY = 'form90_phase1_state_v1';

class Store {
  constructor() {
    this.listeners = new Set();
    this.undoSnapshot = null;
    this.undoLabel = '';
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultPlan();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.meals || !parsed.targets) {
        return createDefaultPlan();
      }
      // Merge top-level defaults gently so future fields don't break
      const def = createDefaultPlan();
      const merged = {
        ...def,
        ...parsed,
        meta: { ...def.meta, ...(parsed.meta || {}) },
        baseline: { ...def.baseline, ...(parsed.baseline || {}) },
        targets: { ...def.targets, ...(parsed.targets || {}) },
        dailyLogs: parsed.dailyLogs || {},
        workout: parsed.workout && Array.isArray(parsed.workout.days) ? parsed.workout : def.workout,
        workoutLogs: parsed.workoutLogs || {},
        exerciseHistory: parsed.exerciseHistory || {},
        exerciseLogHistory: parsed.exerciseLogHistory || {},
        measurements: Array.isArray(parsed.measurements) && parsed.measurements.length
          ? parsed.measurements
          : def.measurements,
        schemaVersion: SCHEMA_VERSION
      };

      // Non-destructive v1 -> v2 migration: swap default 250 g tofu dinner -> 150–180 g paneer
      if ((parsed.schemaVersion || 1) < 2) {
        const dinner = merged.meals.find((m) => m.id === 'dinner');
        if (dinner && /250\s*g\s*tofu/i.test(dinner.vegText || '')) {
          dinner.vegText = '150–180 g paneer + 60 g atta + 200 g vegetables';
          dinner.vegMacros = { kcal: 555, protein: 37, carbs: 49, fat: 21, fibre: 6 };
          dinner.notes = 'Atta measured dry. Chicken/fish measured raw. Measure cooking oil separately. Reconcile paneer label macros.';
        }
        if (Array.isArray(merged.weeklyRotation)) {
          merged.weeklyRotation.forEach((d) => {
            if (d.diet === 'veg' && d.dinner === 'Tofu') d.dinner = 'Paneer';
          });
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v2 -> v3 migration: attach 6-month workout plan without touching diet logs
      if ((parsed.schemaVersion || 1) < 3) {
        if (!merged.workout || !Array.isArray(merged.workout.days)) {
          merged.workout = def.workout;
        }
        if (!merged.workoutLogs) merged.workoutLogs = {};
        if (!merged.exerciseHistory) merged.exerciseHistory = {};
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v3 -> v4 migration: seed exerciseLogHistory from existing exerciseHistory
      if ((parsed.schemaVersion || 1) < 4) {
        if (!merged.exerciseLogHistory) merged.exerciseLogHistory = {};
        Object.entries(merged.exerciseHistory || {}).forEach(([exId, h]) => {
          if (!merged.exerciseLogHistory[exId] && h && (h.weight || h.reps)) {
            merged.exerciseLogHistory[exId] = [{
              date: h.date || getTodayISO(),
              weight: h.weight || '',
              reps: h.reps || '',
              est1RM: estimate1RM(h.weight, h.reps)
            }];
          }
        });
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v4 -> v5 migration: set Phase 1 start date to Jan 4, 2027
      if ((parsed.schemaVersion || 1) < 5) {
        merged.meta.startDate = DEFAULT_START_DATE;
        if (Array.isArray(merged.measurements)) {
          const base = merged.measurements.find((m) => m.id === 'baseline-entry');
          if (base) base.date = DEFAULT_START_DATE;
          merged.measurements.sort((a, b) => a.date.localeCompare(b.date));
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v5 -> v6 migration: rename app branding to myFitness (keep Sheet name unchanged)
      if ((parsed.schemaVersion || 1) < 6) {
        merged.meta.brandName = 'myFitness';
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v6 -> v7 migration: refresh workout plan with HIIT cardio, expanded Abs & 6-month table
      if ((parsed.schemaVersion || 1) < 7) {
        const curWeek = merged.workout?.meta?.currentWeek || 1;
        merged.workout = def.workout;
        merged.workout.meta.currentWeek = curWeek;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v7 -> v8 migration: align Phase 1 workout plan to 3 months (90 days / 12 weeks)
      if ((parsed.schemaVersion || 1) < 8) {
        if (merged.workout) {
          merged.workout.meta = {
            ...def.workout.meta,
            currentWeek: Math.max(1, Math.min(12, Number(merged.workout.meta?.currentWeek) || 1))
          };
          merged.workout.progressionPhases = def.workout.progressionPhases;
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v8 -> v9 migration: morning gym (6–8 AM), updated 12-week Indian diet, 3 Veg / 4 Non-Veg, Skin-Support & Budget
      if ((parsed.schemaVersion || 1) < 9) {
        merged.meta.phaseSubtitle = def.meta.phaseSubtitle;
        merged.meta.objective = def.meta.objective;
        merged.baseline = { ...merged.baseline, ...def.baseline };
        merged.targets = { ...def.targets };
        merged.meals = def.meals;
        merged.weeklyRotation = def.weeklyRotation;
        merged.recipes = def.recipes;
        merged.nutsAndSeeds = def.nutsAndSeeds;
        merged.skinSupport = def.skinSupport;
        merged.budgetPlan = def.budgetPlan;
        merged.measurementRules = def.measurementRules;
        merged.micronutrients = def.micronutrients;
        merged.liverRules = def.liverRules;
        merged.supplements = def.supplements;
        merged.officeTips = def.officeTips;
        merged.reviewChecklist = def.reviewChecklist;
        if (merged.workout) {
          merged.workout.meta.gymTiming = def.workout.meta.gymTiming;
          merged.workout.dailyRoutine = def.workout.dailyRoutine;
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      // Non-destructive v9 -> v10 migration: fix 10:30 AM paneer (Veg) / eggs (Non-Veg) ordering & clear stale overrides
      if ((parsed.schemaVersion || 1) < 10) {
        const snack = merged.meals.find((m) => m.id === 'skin-protein-meal');
        const defSnack = def.meals.find((m) => m.id === 'skin-protein-meal');
        if (snack && defSnack) {
          snack.vegText = defSnack.vegText;
          snack.nonVegText = defSnack.nonVegText;
          snack.sameBoth = false;
        }
        Object.values(merged.dailyLogs || {}).forEach((log) => {
          if (log && log.mealOverrides) {
            delete log.mealOverrides['skin-protein-meal'];
            delete log.mealOverrides['protein-snack'];
          }
        });
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage write errors
        }
      }

      return merged;
    } catch {
      return createDefaultPlan();
    }
  }

  save() {
    this.state.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn('Unable to persist state:', err);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    for (const fn of this.listeners) {
      fn(this.state);
    }
  }

  captureUndo(label) {
    this.undoSnapshot = JSON.stringify(this.state);
    this.undoLabel = label;
  }

  canUndo() {
    return Boolean(this.undoSnapshot);
  }

  undo() {
    if (!this.undoSnapshot) return null;
    const label = this.undoLabel;
    this.state = JSON.parse(this.undoSnapshot);
    this.undoSnapshot = null;
    this.undoLabel = '';
    this.emit();
    return label;
  }

  getRotationForDate(dateISO) {
    const [y, m, d] = dateISO.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayIndex = dt.getDay();
    return (
      this.state.weeklyRotation.find((r) => r.dayIndex === dayIndex) ||
      this.state.weeklyRotation[0]
    );
  }

  getDayLog(dateISO = getTodayISO()) {
    if (!this.state.dailyLogs[dateISO]) {
      const rot = this.getRotationForDate(dateISO);
      this.state.dailyLogs[dateISO] = {
        dietMode: rot.diet, // 'veg' | 'nonveg'
        officeDay: Boolean(rot.officeDay),
        completedMeals: {}, // { [mealId]: true }
        mealOverrides: {}, // { [mealId]: 'veg' | 'nonveg' }
        nutsChecked: {}, // { [nutId]: true }
        liverChecks: {}, // { [ruleId]: true }
        waterMl: 0,
        oilTsp: 0,
        note: ''
      };
    }
    return this.state.dailyLogs[dateISO];
  }

  updateDayLog(dateISO, updater) {
    const log = this.getDayLog(dateISO);
    updater(log);
    this.emit();
  }

  toggleMealComplete(dateISO, mealId) {
    this.updateDayLog(dateISO, (log) => {
      const willComplete = !log.completedMeals[mealId];
      if (willComplete) {
        log.completedMeals[mealId] = true;
      } else {
        delete log.completedMeals[mealId];
      }
      // If meal carries an automatic hydration bonus (e.g. Wake-up water), nudge water gently
      const meal = this.state.meals.find((m) => m.id === mealId);
      if (meal && meal.waterBonusMl) {
        log.waterMl = Math.max(0, (log.waterMl || 0) + (willComplete ? meal.waterBonusMl : -meal.waterBonusMl));
      }
    });
  }

  setDayDietMode(dateISO, mode) {
    this.updateDayLog(dateISO, (log) => {
      log.dietMode = mode;
      log.mealOverrides = {}; // Clear per-meal overrides when switching full day mode
    });
  }

  toggleMealModeOverride(dateISO, mealId) {
    this.updateDayLog(dateISO, (log) => {
      const current = log.mealOverrides[mealId] || log.dietMode;
      const next = current === 'veg' ? 'nonveg' : 'veg';
      if (next === log.dietMode) {
        delete log.mealOverrides[mealId];
      } else {
        log.mealOverrides[mealId] = next;
      }
    });
  }

  adjustWater(dateISO, deltaMl) {
    this.updateDayLog(dateISO, (log) => {
      log.waterMl = Math.max(0, Math.min(8000, (log.waterMl || 0) + deltaMl));
    });
  }

  adjustOil(dateISO, deltaTsp) {
    this.updateDayLog(dateISO, (log) => {
      log.oilTsp = Math.max(0, Math.min(20, Number(((log.oilTsp || 0) + deltaTsp).toFixed(1))));
    });
  }

  toggleOfficeDay(dateISO) {
    this.updateDayLog(dateISO, (log) => {
      log.officeDay = !log.officeDay;
    });
  }

  toggleNutChecked(dateISO, nutId) {
    this.updateDayLog(dateISO, (log) => {
      if (log.nutsChecked[nutId]) delete log.nutsChecked[nutId];
      else log.nutsChecked[nutId] = true;
    });
  }

  toggleLiverRule(dateISO, ruleId) {
    this.updateDayLog(dateISO, (log) => {
      if (log.liverChecks[ruleId]) delete log.liverChecks[ruleId];
      else log.liverChecks[ruleId] = true;
    });
  }

  setDayNote(dateISO, note) {
    this.updateDayLog(dateISO, (log) => {
      log.note = note;
    });
  }

  // ---- Workout Plan & Daily Workout Logs ----
  getWorkoutDay(dayIndex) {
    return (
      this.state.workout.days.find((d) => d.dayIndex === dayIndex) ||
      this.state.workout.days[0]
    );
  }

  getWorkoutLog(dateISO = getTodayISO()) {
    if (!this.state.workoutLogs[dateISO]) {
      this.state.workoutLogs[dateISO] = {
        completedExercises: {},
        setsLogged: {}, // { [exId]: { weight: '40', reps: '10' } }
        cardioDone: false,
        warmupDone: {},
        mobilityDone: {},
        steps: 0,
        note: ''
      };
    }
    return this.state.workoutLogs[dateISO];
  }

  updateWorkoutLog(dateISO, updater) {
    const log = this.getWorkoutLog(dateISO);
    updater(log);
    this.emit();
  }

  toggleWorkoutExercise(dateISO, exId) {
    this.updateWorkoutLog(dateISO, (log) => {
      if (log.completedExercises[exId]) delete log.completedExercises[exId];
      else log.completedExercises[exId] = true;
    });
  }

  logExercisePerformance(dateISO, exId, weight, reps) {
    let isPR = false;
    const wStr = String(weight).trim();
    const rStr = String(reps).trim();
    const est1 = estimate1RM(wStr, rStr);

    this.updateWorkoutLog(dateISO, (log) => {
      log.setsLogged[exId] = { weight: wStr, reps: rStr };
      if (wStr || rStr) {
        log.completedExercises[exId] = true;
        this.state.exerciseHistory[exId] = {
          weight: wStr,
          reps: rStr,
          date: dateISO
        };
        if (!this.state.exerciseLogHistory) this.state.exerciseLogHistory = {};
        if (!Array.isArray(this.state.exerciseLogHistory[exId])) {
          this.state.exerciseLogHistory[exId] = [];
        }
        const hist = this.state.exerciseLogHistory[exId];
        const prevBest = hist
          .filter((h) => h.date !== dateISO)
          .reduce((mx, h) => Math.max(mx, Number(h.est1RM) || estimate1RM(h.weight, h.reps)), 0);

        if (est1 > 0 && prevBest > 0 && est1 > prevBest) {
          isPR = true;
        }

        const existingIdx = hist.findIndex((h) => h.date === dateISO);
        const entry = { date: dateISO, weight: wStr, reps: rStr, est1RM: est1 };
        if (existingIdx !== -1) {
          hist[existingIdx] = entry;
        } else {
          hist.push(entry);
          hist.sort((a, b) => a.date.localeCompare(b.date));
        }
      }
    });
    return { isPR, est1RM: est1 };
  }

  toggleWorkoutCardio(dateISO) {
    this.updateWorkoutLog(dateISO, (log) => {
      log.cardioDone = !log.cardioDone;
    });
  }

  toggleWarmupItem(dateISO, id) {
    this.updateWorkoutLog(dateISO, (log) => {
      if (log.warmupDone[id]) delete log.warmupDone[id];
      else log.warmupDone[id] = true;
    });
  }

  toggleMobilityItem(dateISO, id) {
    this.updateWorkoutLog(dateISO, (log) => {
      if (log.mobilityDone[id]) delete log.mobilityDone[id];
      else log.mobilityDone[id] = true;
    });
  }

  adjustSteps(dateISO, delta) {
    this.updateWorkoutLog(dateISO, (log) => {
      log.steps = Math.max(0, Math.min(50000, (Number(log.steps) || 0) + delta));
    });
  }

  setProgressionWeek(week) {
    const maxWeeks = this.state.workout?.meta?.durationWeeks || 12;
    this.state.workout.meta.currentWeek = Math.max(1, Math.min(maxWeeks, Number(week) || 1));
    this.emit();
  }

  saveExercise(dayIndex, exerciseData, isNew = false) {
    const day = this.getWorkoutDay(dayIndex);
    if (!day) return;
    this.captureUndo(isNew ? 'added exercise' : 'updated exercise');
    if (isNew) {
      day.exercises.push(exerciseData);
    } else {
      const idx = day.exercises.findIndex((ex) => ex.id === exerciseData.id);
      if (idx !== -1) day.exercises[idx] = { ...day.exercises[idx], ...exerciseData };
    }
    this.emit();
  }

  deleteExercise(dayIndex, exId) {
    const day = this.getWorkoutDay(dayIndex);
    if (!day) return;
    const target = day.exercises.find((ex) => ex.id === exId);
    if (!target) return;
    this.captureUndo(`removed "${target.name}"`);
    day.exercises = day.exercises.filter((ex) => ex.id !== exId);
    this.emit();
  }

  moveExercise(dayIndex, exId, direction) {
    const day = this.getWorkoutDay(dayIndex);
    if (!day) return;
    const idx = day.exercises.findIndex((ex) => ex.id === exId);
    if (idx === -1) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= day.exercises.length) return;
    const arr = day.exercises;
    [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
    this.emit();
  }

  // ---- Dynamic Meal CRUD ----
  saveMeal(mealData, isNew = false) {
    this.captureUndo(isNew ? 'added meal' : 'updated meal');
    if (isNew) {
      this.state.meals.push(mealData);
    } else {
      const idx = this.state.meals.findIndex((m) => m.id === mealData.id);
      if (idx !== -1) this.state.meals[idx] = { ...this.state.meals[idx], ...mealData };
    }
    this.emit();
  }

  deleteMeal(mealId) {
    const target = this.state.meals.find((m) => m.id === mealId);
    if (!target) return;
    this.captureUndo(`removed "${target.title}"`);
    this.state.meals = this.state.meals.filter((m) => m.id !== mealId);
    this.emit();
  }

  moveMeal(mealId, direction) {
    const idx = this.state.meals.findIndex((m) => m.id === mealId);
    if (idx === -1) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= this.state.meals.length) return;
    const arr = this.state.meals;
    [arr[idx], arr[swapIdx]] = [arr[swapIdx], arr[idx]];
    this.emit();
  }

  // ---- Weekly Rotation ----
  updateRotationDay(dayIndex, updates) {
    const day = this.state.weeklyRotation.find((d) => d.dayIndex === dayIndex);
    if (!day) return;
    Object.assign(day, updates);
    this.emit();
  }

  // ---- Recipes & Nuts ----
  updateRecipeIngredient(recipeId, ingId, qty) {
    const recipe = this.state.recipes.find((r) => r.id === recipeId);
    if (!recipe) return;
    const ing = recipe.ingredients.find((i) => i.id === ingId);
    if (!ing) return;
    ing.qty = Math.max(0, Number(qty) || 0);
    this.emit();
  }

  addRecipeIngredient(recipeId, ingredient) {
    const recipe = this.state.recipes.find((r) => r.id === recipeId);
    if (!recipe) return;
    recipe.ingredients.push(ingredient);
    this.emit();
  }

  removeRecipeIngredient(recipeId, ingId) {
    const recipe = this.state.recipes.find((r) => r.id === recipeId);
    if (!recipe) return;
    recipe.ingredients = recipe.ingredients.filter((i) => i.id !== ingId);
    this.emit();
  }

  updateNutQty(nutId, qty) {
    const nut = this.state.nutsAndSeeds.find((n) => n.id === nutId);
    if (!nut) return;
    nut.qty = Math.max(0, Number(qty) || 0);
    this.emit();
  }

  // ---- Supplements & Liver Rules ----
  updateSupplement(supId, updates) {
    const sup = this.state.supplements.find((s) => s.id === supId);
    if (!sup) return;
    Object.assign(sup, updates);
    this.emit();
  }

  // ---- Measurements ----
  addMeasurement(entry) {
    const existingIdx = this.state.measurements.findIndex((m) => m.date === entry.date);
    if (existingIdx !== -1) {
      this.state.measurements[existingIdx] = { ...this.state.measurements[existingIdx], ...entry };
    } else {
      this.state.measurements.push(entry);
    }
    this.state.measurements.sort((a, b) => a.date.localeCompare(b.date));
    this.emit();
  }

  deleteMeasurement(id) {
    this.captureUndo('removed measurement log');
    this.state.measurements = this.state.measurements.filter((m) => m.id !== id);
    this.emit();
  }

  // ---- Targets & Baseline ----
  updateTargets(updates) {
    Object.assign(this.state.targets, updates);
    this.emit();
  }

  updateBaseline(updates) {
    Object.assign(this.state.baseline, updates);
    this.emit();
  }

  updateMeta(updates) {
    Object.assign(this.state.meta, updates);
    this.emit();
  }

  // ---- Backup / Restore / Reset ----
  exportJSON() {
    return JSON.stringify(this.state, null, 2);
  }

  importJSON(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.meals) || !parsed.targets) {
      throw new Error('Invalid FORM 90 backup file structure.');
    }
    this.captureUndo('imported backup');
    const def = createDefaultPlan();
    this.state = {
      ...def,
      ...parsed,
      schemaVersion: SCHEMA_VERSION
    };
    this.emit();
  }

  resetToDefault() {
    this.captureUndo('reset to default Phase 1 plan');
    this.state = createDefaultPlan();
    this.emit();
  }
}

export const store = new Store();

