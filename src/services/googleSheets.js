import { computeDailyTotals } from '../utils/helpers.js';
import appsScriptSource from '../../google-sheets/Code.gs?raw';

const CONFIG_KEY = 'form90_sheets_config_v1';
export const DEFAULT_SHEET_NAME = 'FORM 90 — Physique Transformation';
export const DEFAULT_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1bnjMZd4mP6Nv2S34gZry8Nr50vJ3AVmYwkJ0pSZvhW8/edit';

export function getSheetsConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) {
      return {
        webAppUrl: '',
        token: '',
        autoSync: true,
        lastSyncedAt: '',
        sheetName: DEFAULT_SHEET_NAME,
        sheetUrl: DEFAULT_SHEET_URL
      };
    }
    const parsed = JSON.parse(raw);
    return {
      webAppUrl: String(parsed.webAppUrl || '').trim(),
      token: String(parsed.token || '').trim(),
      autoSync: parsed.autoSync !== false,
      lastSyncedAt: String(parsed.lastSyncedAt || ''),
      sheetName: String(parsed.sheetName || DEFAULT_SHEET_NAME),
      sheetUrl: String(parsed.sheetUrl || DEFAULT_SHEET_URL)
    };
  } catch {
    return {
      webAppUrl: '',
      token: '',
      autoSync: true,
      lastSyncedAt: '',
      sheetName: DEFAULT_SHEET_NAME,
      sheetUrl: DEFAULT_SHEET_URL
    };
  }
}

export function saveSheetsConfig(config) {
  const clean = {
    webAppUrl: String(config.webAppUrl || '').trim(),
    token: String(config.token || '').trim(),
    autoSync: Boolean(config.autoSync),
    lastSyncedAt: String(config.lastSyncedAt || ''),
    sheetName: String(config.sheetName || ''),
    sheetUrl: String(config.sheetUrl || '')
  };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
  return clean;
}

export function getAppsScriptCode() {
  return appsScriptSource;
}

function validateUrl(url) {
  if (!url) throw new Error('Please paste your Google Apps Script Web App URL first.');
  if (/\/dev(\?|$)/i.test(url)) {
    throw new Error('You pasted the /dev test URL. Copy the /exec Web App URL from Deploy → Manage deployments.');
  }
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(\?|$)/i.test(url)) {
    throw new Error('URL must look like https://script.google.com/macros/s/.../exec');
  }
}

async function parseAppsScriptResponse(res, fallbackMsg) {
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    if (/accounts\.google\.com|ServiceLogin|Sign in/i.test(text) || /<html/i.test(text)) {
      throw new Error(
        'Google returned a login/HTML page instead of JSON. In Apps Script → Deploy → Manage deployments → Edit: set "Who has access" to "Anyone" and deploy a new version.'
      );
    }
    throw new Error(fallbackMsg || 'Unexpected response from Google Apps Script.');
  }
  if (!data.ok) {
    throw new Error(data.error || fallbackMsg || 'Apps Script returned an error.');
  }
  return data;
}

export function buildSheetTables(state) {
  // 1. Daily_Nutrition
  const dailyDates = Object.keys(state.dailyLogs || {}).sort();
  const dailyNutrition = {
    headers: [
      'Date', 'Diet Mode', 'Office Day', 'Kcal Logged', 'Kcal Planned',
      'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Fibre (g)',
      'Water (L)', 'Oil (tsp)', 'Meals Done', 'Nuts Checked', 'Liver Rules Done', 'Note'
    ],
    rows: dailyDates.map((dateISO) => {
      const log = state.dailyLogs[dateISO] || {};
      const totals = computeDailyTotals(state, dateISO);
      return [
        dateISO,
        log.dietMode === 'veg' ? 'Vegetarian' : 'Non-Vegetarian',
        log.officeDay ? 'Yes' : 'No',
        totals.logged.kcal,
        totals.planned.kcal,
        totals.logged.protein,
        totals.logged.carbs,
        totals.logged.fat,
        totals.logged.fibre,
        Number(((log.waterMl || 0) / 1000).toFixed(2)),
        Number(log.oilTsp || 0),
        `${totals.completedMealsCount}/${totals.totalMeals}`,
        `${Object.keys(log.nutsChecked || {}).length}/${state.nutsAndSeeds.length}`,
        `${Object.keys(log.liverChecks || {}).length}/${state.liverRules.length}`,
        log.note || ''
      ];
    })
  };

  // 2. Workout_Logs
  const workoutDates = Object.keys(state.workoutLogs || {}).sort();
  const workoutLogs = {
    headers: [
      'Date', 'Split', 'Exercises Done', 'Total Exercises',
      'Cardio Done', 'Warm-up Done', 'Mobility Done', 'Steps', 'Sets Logged', 'Note'
    ],
    rows: workoutDates.map((dateISO) => {
      const wLog = state.workoutLogs[dateISO] || {};
      const dayIdx = new Date(`${dateISO}T00:00:00`).getDay();
      const day = state.workout?.days?.find((d) => d.dayIndex === dayIdx);
      const exDone = day ? day.exercises.filter((e) => wLog.completedExercises?.[e.id]).length : 0;
      const exTotal = day ? day.exercises.length : 0;
      const setsSummary = Object.entries(wLog.setsLogged || {})
        .map(([id, v]) => `${id}: ${v.weight || 'BW'}x${v.reps || '-'}`)
        .join('; ');
      return [
        dateISO,
        day ? day.title : '',
        exDone,
        exTotal,
        wLog.cardioDone ? 'Yes' : 'No',
        Object.keys(wLog.warmupDone || {}).length,
        Object.keys(wLog.mobilityDone || {}).length,
        Number(wLog.steps || 0),
        setsSummary,
        wLog.note || ''
      ];
    })
  };

  // 3. Measurements
  const measurements = {
    headers: ['Date', 'Weight (kg)', 'Waist (in)', 'Belly (in)', 'Biceps (in)', 'Sleep (hrs)', 'Sleep Quality', 'Protein Hit', 'Notes'],
    rows: [...(state.measurements || [])]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((m) => [
        m.date,
        m.weight ?? '',
        m.waist ?? '',
        m.belly ?? '',
        m.biceps ?? '',
        m.sleepHours ?? '',
        m.sleepQuality ?? '',
        m.proteinHit ? 'Yes' : 'No',
        m.notes || ''
      ])
  };

  // 4. Exercise_PRs
  const exNameMap = {};
  (state.workout?.days || []).forEach((d) => {
    d.exercises.forEach((e) => {
      exNameMap[e.id] = `${d.short}: ${e.name}`;
    });
  });
  const exercisePRs = {
    headers: ['Exercise ID', 'Exercise', 'Last Weight (kg)', 'Last Reps', 'Date'],
    rows: Object.entries(state.exerciseHistory || {}).map(([id, h]) => [
      id,
      exNameMap[id] || id,
      h.weight || '',
      h.reps || '',
      h.date || ''
    ])
  };

  // 5. Diet_Plan
  const dietPlan = {
    headers: ['Time', 'Meal', 'Category', 'Vegetarian Option', 'Veg Kcal', 'Veg Protein', 'Non-Veg Option', 'Non-Veg Kcal', 'Non-Veg Protein', 'Notes'],
    rows: (state.meals || []).map((m) => [
      m.time,
      m.title,
      m.category,
      m.vegText,
      m.vegMacros?.kcal ?? 0,
      m.vegMacros?.protein ?? 0,
      m.nonVegText,
      m.nonVegMacros?.kcal ?? 0,
      m.nonVegMacros?.protein ?? 0,
      m.notes || ''
    ])
  };

  // 6. Workout_Plan
  const workoutRows = [];
  (state.workout?.days || []).forEach((d) => {
    if (!d.exercises.length) {
      workoutRows.push([d.day, d.title, `${d.cardio.name} (${d.cardio.duration})`, 'Active Recovery', '', '', 'recovery', '', '']);
      return;
    }
    d.exercises.forEach((e) => {
      workoutRows.push([
        d.day,
        d.title,
        `${d.cardio.name} (${d.cardio.duration})`,
        e.name,
        e.sets,
        e.reps,
        e.kind,
        e.muscle || '',
        e.notes || ''
      ]);
    });
  });
  const workoutPlan = {
    headers: ['Day', 'Split', 'Cardio', 'Exercise', 'Sets', 'Reps', 'Type', 'Muscle', 'Notes'],
    rows: workoutRows
  };

  return { dailyNutrition, workoutLogs, measurements, exercisePRs, dietPlan, workoutPlan };
}

function isLocalDev() {
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  );
}

async function requestAppsScript({ url, method = 'GET', body = null, fallbackMsg }) {
  // On localhost, route via Vite's same-origin proxy to avoid browser CORS blocks on
  // Google's 302 redirect (script.google.com -> script.googleusercontent.com) and see real errors.
  if (isLocalDev()) {
    try {
      const proxyRes = await fetch('/__sheets_proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, method, body })
      });
      return await parseAppsScriptResponse(proxyRes, fallbackMsg);
    } catch (err) {
      // If proxy returned a diagnostic Apps Script error (HTML/login/token), surface it directly
      if (err && err.message && !/Failed to fetch/i.test(err.message)) {
        throw err;
      }
      // Otherwise fall through to direct fetch
    }
  }

  let res;
  try {
    const opts = { method, redirect: 'follow' };
    if (method === 'POST') {
      opts.headers = { 'Content-Type': 'text/plain;charset=utf-8' };
      opts.body = typeof body === 'string' ? body : JSON.stringify(body || {});
    }
    res = await fetch(url, opts);
  } catch {
    throw new Error(
      'Could not reach Google Apps Script (CORS/Network block). Check that: (1) Deployment "Who has access" is set to "Anyone", (2) the URL ends in /exec, and (3) you authorized the script.'
    );
  }
  return parseAppsScriptResponse(res, fallbackMsg);
}

export async function testSheetsConnection(config) {
  validateUrl(config.webAppUrl);
  const url = new URL(config.webAppUrl);
  url.searchParams.set('action', 'ping');
  if (config.token) url.searchParams.set('token', config.token);

  return requestAppsScript({
    url: url.toString(),
    method: 'GET',
    fallbackMsg: 'Connection test failed.'
  });
}

export async function pushToSheets(state, config) {
  validateUrl(config.webAppUrl);
  const payload = {
    action: 'push',
    token: config.token || '',
    tables: buildSheetTables(state),
    state
  };

  return requestAppsScript({
    url: config.webAppUrl,
    method: 'POST',
    body: payload,
    fallbackMsg: 'Failed to push data to Google Sheets.'
  });
}

export async function pullFromSheets(config) {
  validateUrl(config.webAppUrl);
  const url = new URL(config.webAppUrl);
  url.searchParams.set('action', 'pull');
  if (config.token) url.searchParams.set('token', config.token);

  return requestAppsScript({
    url: url.toString(),
    method: 'GET',
    fallbackMsg: 'Failed to pull data from Google Sheets.'
  });
}

