import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

import { store } from './state/store.js';
import { getTodayISO } from './data/defaultPlan.js';
import { icons } from './utils/icons.js';
import { morphChildren } from './utils/morph.js';
import {
  esc,
  uid,
  addDaysISO,
  diffDaysISO,
  formatDateShort,
  clamp
} from './utils/helpers.js';

import { renderDashboardView } from './views/dashboardView.js';
import { renderDietView } from './views/dietView.js';
import { renderRotationView } from './views/rotationView.js';
import { renderRecipesView } from './views/recipesView.js';
import { renderProtocolView } from './views/protocolView.js';
import { renderWorkoutView } from './views/workoutView.js';
import { renderSettingsView } from './views/settingsView.js';
import { renderLiveGymMode, formatClock } from './views/gymModeView.js';
import { renderStoryPosterModal, exportStoryPosterPNG } from './views/storyPoster.js';
import { playRestChime } from './utils/analytics.js';
import {
  getSheetsConfig,
  saveSheetsConfig,
  getAppsScriptCode,
  testSheetsConnection,
  pushToSheets,
  pullFromSheets
} from './services/googleSheets.js';
import {
  renderMealDetailModal,
  renderMealEditorModal,
  renderMeasurementModal,
  renderConfirmModal,
  renderExerciseDetailModal,
  renderExerciseEditorModal
} from './views/modals.js';

const appEl = document.getElementById('app');

let deferredInstallPrompt = null;
const isStandalonePWA =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator?.standalone === true);

// Honor home-screen shortcut hashes like /#diet or /#workout
const initialHash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
let activeView = ['dashboard', 'diet', 'rotation', 'recipes', 'protocol', 'workout', 'settings'].includes(initialHash)
  ? initialHash
  : 'dashboard';
let dietFilter = 'all';
let workoutSubTab = 'session';
let workoutDayIndex = null;
let heatmapMode = 'all';
let prExerciseId = null;
let prMetric = 'est1RM';
let storyTheme = 'obsidian';
let storyCustomPhoto = '';
let storyMenuOpen = false;
let selectedDate = getTodayISO();
let sidebarOpen = false;
let activeModal = null; // { type: 'detail' | 'meal' | 'measurement' | 'confirm' | 'exDetail' | 'exEditor', payload }
let toasts = [];
let noteTimer = null;

// Live Gym Mode fullscreen state
const gymState = {
  active: false,
  dayIndex: 1,
  activeExIdx: 0,
  elapsedSec: 0,
  soundOn: true,
  clockId: null
};

function startGymClock() {
  stopGymClock();
  gymState.clockId = setInterval(() => {
    gymState.elapsedSec += 1;
    const el = document.getElementById('gymElapsedClock');
    if (el) el.textContent = formatClock(gymState.elapsedSec);
  }, 1000);
}

function stopGymClock() {
  if (gymState.clockId) {
    clearInterval(gymState.clockId);
    gymState.clockId = null;
  }
}

function renderGymOverlayRoot() {
  let root = document.getElementById('gymModeRoot');
  if (!root) {
    root = document.createElement('div');
    root.id = 'gymModeRoot';
    document.body.appendChild(root);
  }
  if (!gymState.active) {
    if (root.innerHTML !== '') root.innerHTML = '';
    return;
  }
  const html = renderLiveGymMode(store.state, selectedDate, gymState, restTimer);
  if (root.querySelector('.gym-overlay')) {
    morphChildren(root, html);
  } else {
    root.innerHTML = html;
  }
}
let sheetsConfig = getSheetsConfig();
let sheetsStatus = { state: sheetsConfig.webAppUrl ? 'connected' : 'idle', message: '' };
let autoSyncTimer = null;
let isApplyingRemotePull = false;

function scheduleAutoSync() {
  if (isApplyingRemotePull) return;
  if (!sheetsConfig.webAppUrl || !sheetsConfig.autoSync) return;
  clearTimeout(autoSyncTimer);
  autoSyncTimer = setTimeout(() => {
    runSheetsPush({ silent: true });
  }, 2500);
}

function syncSheetsConfigFromForm() {
  const form = document.getElementById('sheetsConfigForm');
  if (!form) return;
  const fd = new FormData(form);
  const urlVal = String(fd.get('webAppUrl') || '').trim();
  const tokenVal = String(fd.get('token') || '').trim();
  const autoSyncVal = Boolean(fd.get('autoSync'));
  if (
    urlVal !== sheetsConfig.webAppUrl ||
    tokenVal !== sheetsConfig.token ||
    autoSyncVal !== sheetsConfig.autoSync
  ) {
    sheetsConfig = saveSheetsConfig({
      ...sheetsConfig,
      webAppUrl: urlVal,
      token: tokenVal,
      autoSync: autoSyncVal
    });
  }
}

async function runSheetsPush({ silent = false } = {}) {
  if (!silent) syncSheetsConfigFromForm();
  if (!sheetsConfig.webAppUrl) {
    if (!silent) pushToast('Add your Google Apps Script Web App URL first.');
    return;
  }
  sheetsStatus = { state: 'syncing', message: 'Pushing latest data…' };
  updateShellUI();
  if (activeView === 'settings') renderApp();
  try {
    const res = await pushToSheets(store.state, sheetsConfig);
    sheetsConfig = saveSheetsConfig({
      ...sheetsConfig,
      lastSyncedAt: res.updatedAt || new Date().toISOString(),
      sheetName: res.sheetName || sheetsConfig.sheetName,
      sheetUrl: res.sheetUrl || sheetsConfig.sheetUrl
    });
    sheetsStatus = { state: 'connected', message: `Synced to ${res.sheetName || 'Google Sheet'}` };
    if (!silent) pushToast('All diet, workout & progress data pushed to Google Sheets.');
  } catch (err) {
    sheetsStatus = { state: 'error', message: err.message || 'Sync failed.' };
    if (!silent) pushToast(err.message || 'Google Sheets sync failed.');
  }
  updateShellUI();
  if (activeView === 'settings') renderApp();
}

async function runSheetsPull() {
  syncSheetsConfigFromForm();
  if (!sheetsConfig.webAppUrl) {
    pushToast('Add your Google Apps Script Web App URL first.');
    return;
  }
  sheetsStatus = { state: 'syncing', message: 'Pulling backup from Sheet…' };
  updateShellUI();
  if (activeView === 'settings') renderApp();
  try {
    const res = await pullFromSheets(sheetsConfig);
    isApplyingRemotePull = true;
    store.importJSON(JSON.stringify(res.state));
    isApplyingRemotePull = false;
    sheetsConfig = saveSheetsConfig({
      ...sheetsConfig,
      lastSyncedAt: res.updatedAt || new Date().toISOString(),
      sheetName: res.sheetName || sheetsConfig.sheetName
    });
    sheetsStatus = { state: 'connected', message: `Restored from ${res.sheetName || 'Google Sheet'}` };
    pushToast('Restored latest data from Google Sheets.', { undoable: true });
  } catch (err) {
    isApplyingRemotePull = false;
    sheetsStatus = { state: 'error', message: err.message || 'Pull failed.' };
    pushToast(err.message || 'Could not pull from Google Sheets.');
  }
  updateShellUI();
  renderApp();
}

async function runSheetsTest() {
  syncSheetsConfigFromForm();
  if (!sheetsConfig.webAppUrl) {
    pushToast('Paste your Web App /exec URL into the field first.');
    return;
  }
  sheetsStatus = { state: 'syncing', message: 'Testing connection…' };
  if (activeView === 'settings') renderApp();
  try {
    const res = await testSheetsConnection(sheetsConfig);
    sheetsConfig = saveSheetsConfig({
      ...sheetsConfig,
      sheetName: res.sheetName || sheetsConfig.sheetName,
      sheetUrl: res.sheetUrl || sheetsConfig.sheetUrl
    });
    sheetsStatus = { state: 'connected', message: `Connected to "${res.sheetName}"` };
    pushToast(`Connected to Google Sheet "${res.sheetName}".`);
  } catch (err) {
    sheetsStatus = { state: 'error', message: err.message || 'Connection failed.' };
    pushToast(err.message || 'Connection test failed.');
  }
  updateShellUI();
  if (activeView === 'settings') renderApp();
}

// Built-in Rest Countdown Timer state
const restTimer = {
  remaining: 90,
  total: 90,
  running: false,
  intervalId: null
};

function stopRestTimer() {
  if (restTimer.intervalId) {
    clearInterval(restTimer.intervalId);
    restTimer.intervalId = null;
  }
  restTimer.running = false;
}

function updateRestTimerDOM() {
  const el = document.getElementById('restTimerDisplay');
  if (el) {
    const m = String(Math.floor(restTimer.remaining / 60)).padStart(2, '0');
    const s = String(restTimer.remaining % 60).padStart(2, '0');
    el.textContent = `${m}:${s}`;
  }
  const btn = document.getElementById('restTimerToggleBtn');
  if (btn) btn.textContent = restTimer.running ? 'Pause Timer' : 'Start Rest';

  const ring = document.getElementById('gymRestRing');
  if (ring) {
    const r = 46;
    const circ = 2 * Math.PI * r;
    const pct = clamp(restTimer.remaining / Math.max(1, restTimer.total || 90), 0, 1);
    ring.setAttribute('stroke-dashoffset', (circ * (1 - pct)).toFixed(1));
  }
}

function startRestTimer(defaultSeconds = 90) {
  if (restTimer.remaining <= 0) restTimer.remaining = defaultSeconds;
  restTimer.total = Math.max(restTimer.remaining, defaultSeconds);
  stopRestTimer();
  restTimer.running = true;
  updateRestTimerDOM();
  restTimer.intervalId = setInterval(() => {
    restTimer.remaining = Math.max(0, restTimer.remaining - 1);
    updateRestTimerDOM();
    if (restTimer.remaining === 0) {
      stopRestTimer();
      updateRestTimerDOM();
      if (gymState.soundOn) playRestChime();
      pushToast('Rest complete — ready for your next set!');
    }
  }, 1000);
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'diet', label: 'Diet Plan', icon: 'book' },
  { id: 'rotation', label: 'Weekly Rotation', icon: 'calendar' },
  { id: 'recipes', label: 'Recipes & Pantry', icon: 'cup' },
  { id: 'protocol', label: 'Protocol & Health', icon: 'shield' },
  { id: 'workout', label: 'Workout Plan', icon: 'dumbbell' },
  { id: 'settings', label: 'Plan Settings', icon: 'sliders' }
];

function pushToast(message, { undoable = false } = {}) {
  const id = uid('toast');
  toasts.push({ id, message, undoable });
  renderToasts();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    renderToasts();
  }, undoable ? 5500 : 3200);
}

function renderToasts() {
  let stack = document.getElementById('toastStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toastStack';
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  stack.innerHTML = toasts
    .map(
      (t) => `
    <div class="toast">
      <span>${esc(t.message)}</span>
      ${t.undoable ? `
        <button class="btn btn-sm btn-gold" style="padding:4px 10px;" data-action="undo">
          ${icons.undo(12)} Undo
        </button>
      ` : ''}
    </div>
  `
    )
    .join('');
}

function renderModalRoot() {
  let root = document.getElementById('modalRoot');
  if (!root) {
    root = document.createElement('div');
    root.id = 'modalRoot';
    document.body.appendChild(root);
  }
  if (!activeModal) {
    if (root.innerHTML !== '') root.innerHTML = '';
    return;
  }
  if (activeModal.type === 'detail') {
    const meal = store.state.meals.find((m) => m.id === activeModal.payload.mealId);
    if (!meal) {
      activeModal = null;
      root.innerHTML = '';
      return;
    }
    const html = renderMealDetailModal(meal, store.state, selectedDate);
    if (root.querySelector('.meal-detail-modal')) {
      morphChildren(root, html);
    } else {
      root.innerHTML = html;
    }
  } else if (activeModal.type === 'exDetail') {
    const day = store.getWorkoutDay(activeModal.payload.dayIndex);
    const ex = day?.exercises?.find((x) => x.id === activeModal.payload.exId);
    if (!ex) {
      activeModal = null;
      root.innerHTML = '';
      return;
    }
    const html = renderExerciseDetailModal(ex, day, store.state, selectedDate, restTimer);
    if (root.querySelector('#exModalTitle')) {
      morphChildren(root, html);
    } else {
      root.innerHTML = html;
    }
  } else if (activeModal.type === 'exEditor') {
    root.innerHTML = renderExerciseEditorModal(
      activeModal.payload.ex,
      activeModal.payload.dayIndex,
      activeModal.payload.isNew
    );
  } else if (activeModal.type === 'meal') {
    root.innerHTML = renderMealEditorModal(activeModal.payload.meal, activeModal.payload.isNew);
  } else if (activeModal.type === 'measurement') {
    root.innerHTML = renderMeasurementModal(selectedDate);
  } else if (activeModal.type === 'story') {
    const html = renderStoryPosterModal(store.state, selectedDate, storyTheme, storyCustomPhoto, storyMenuOpen);
    if (root.querySelector('.px-poster')) {
      morphChildren(root, html);
    } else {
      root.innerHTML = html;
    }
  } else if (activeModal.type === 'confirm') {
    root.innerHTML = renderConfirmModal(activeModal.payload);
  }
}

let lastRenderedView = null;
let shellMounted = false;

function mountShell() {
  if (shellMounted) return;
  const state = store.state;
  appEl.innerHTML = `
    <div class="app-shell">
      <div class="sidebar-backdrop" id="sidebarBackdrop" data-action="close-sidebar"></div>

      <aside class="sidebar" id="appSidebar">
        <div class="brand">
          <div class="brand-mark" style="font-size:16px; letter-spacing:0.06em;">MF</div>
          <div>
            <div class="brand-title" id="brandTitle">${esc(state.meta.brandName)}</div>
            <div class="brand-sub" id="brandSub">${esc(state.meta.phaseTitle)} Studio</div>
          </div>
        </div>

        <div class="nav-section-label">Navigation</div>
        <nav class="nav-list" aria-label="Main navigation">
          ${NAV_ITEMS.map(
            (item) => `
            <button
              type="button"
              class="nav-item"
              data-action="nav"
              data-view="${item.id}"
            >
              ${icons[item.icon](17)}
              <span>${esc(item.label)}</span>
              ${item.badge ? `<span class="nav-badge">${esc(item.badge)}</span>` : ''}
            </button>
          `
          ).join('')}
        </nav>

        <div class="sidebar-footer">
          <div class="phase-progress-card">
            <div class="phase-progress-top">
              <span class="phase-progress-label" id="phaseLabel">${esc(state.meta.phaseTitle)} Journey</span>
              <span class="phase-progress-day" id="phaseDayText"></span>
            </div>
            <div class="phase-track">
              <div class="phase-track-fill" id="phaseTrackFill" style="width:0%"></div>
            </div>
            <div class="phase-progress-meta">
              <span id="phasePctText"></span>
              <span id="phaseReviewText"></span>
            </div>
          </div>

          <button type="button" class="btn btn-sm btn-gold" id="installAppBtn" data-action="install-pwa" style="width:100%; margin-top:10px; display:none;">
            ${icons.download(13)} Install App
          </button>

          <button type="button" class="autosave-pill" data-action="nav" data-view="settings" style="width:100%; text-align:left; cursor:pointer;" title="Configure Google Sheets sync">
            <span class="autosave-dot" id="syncDot"></span>
            <span id="syncText">Auto-saved locally</span>
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" class="menu-btn" data-action="toggle-sidebar" aria-label="Open menu">
              ${icons.menu(18)}
            </button>
            <div class="mobile-brand-chip" data-action="nav" data-view="dashboard" aria-label="myFitness Home">MF</div>

            <div class="date-stepper">
              <button type="button" class="date-step-btn" data-action="step-date" data-days="-1" title="Previous day" aria-label="Previous day">
                ${icons.chevronLeft(15)}
              </button>
              <span class="date-display mono" id="topbarDateDisplay"></span>
              <button type="button" class="date-step-btn" data-action="step-date" data-days="1" title="Next day" aria-label="Next day">
                ${icons.chevronRight(15)}
              </button>
            </div>

            <button type="button" class="date-today-btn" id="topbarTodayBtn" data-action="go-today" style="display:none;">Today</button>
          </div>

          <div class="topbar-right">
            <span class="pill pill-gold mono btn-label-hide-sm" id="topbarRoutinePill"></span>
            <button type="button" class="btn btn-sm btn-gold topbar-add-btn" data-action="new-meal" aria-label="Add Meal">
              ${icons.plus(15)} <span class="btn-label-hide-sm">Add Meal</span>
            </button>
          </div>
        </header>

        <main class="view-container" id="viewContainer"></main>
      </div>

      <!-- Native Mobile Bottom Tab Bar (visible <= 900px) -->
      <nav class="mobile-bottom-nav no-print" id="mobileBottomNav" aria-label="Mobile navigation">
        <button type="button" class="mob-tab" data-action="nav" data-view="dashboard">
          <span class="mob-tab-icon">${icons.dashboard(20)}</span>
          <span class="mob-tab-lbl">Home</span>
        </button>
        <button type="button" class="mob-tab" data-action="nav" data-view="diet">
          <span class="mob-tab-icon">${icons.book(20)}</span>
          <span class="mob-tab-lbl">Diet</span>
        </button>
        <button type="button" class="mob-tab mob-tab-accent" data-action="nav" data-view="workout">
          <span class="mob-tab-icon">${icons.dumbbell(20)}</span>
          <span class="mob-tab-lbl">Gym</span>
        </button>
        <button type="button" class="mob-tab" data-action="nav" data-view="protocol">
          <span class="mob-tab-icon">${icons.shield(20)}</span>
          <span class="mob-tab-lbl">Health</span>
        </button>
        <button type="button" class="mob-tab" data-action="toggle-sidebar" data-mob-more>
          <span class="mob-tab-icon">${icons.menu(20)}</span>
          <span class="mob-tab-lbl">More</span>
        </button>
      </nav>
    </div>
  `;
  shellMounted = true;
}

function updateShellUI() {
  const state = store.state;
  const todayISO = getTodayISO();
  const isToday = selectedDate === todayISO;
  const rawDay = diffDaysISO(state.meta.startDate, selectedDate) + 1;
  const isPreStart = rawDay <= 0;
  const daysUntilStart = 1 - rawDay;
  const displayDay = clamp(rawDay, 1, state.meta.durationDays);
  const progressPct = isPreStart ? 0 : clamp((displayDay / state.meta.durationDays) * 100, 0, 100);
  const nextReviewDay = Math.ceil(displayDay / state.meta.reviewCycleDays) * state.meta.reviewCycleDays;

  document.getElementById('sidebarBackdrop')?.classList.toggle('open', sidebarOpen);
  document.getElementById('appSidebar')?.classList.toggle('open', sidebarOpen);

  document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === activeView);
  });

  const moreViews = new Set(['rotation', 'recipes', 'settings']);
  document.querySelectorAll('.mob-tab[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === activeView);
  });
  const moreBtn = document.querySelector('.mob-tab[data-mob-more]');
  if (moreBtn) {
    moreBtn.classList.toggle('active', moreViews.has(activeView) || sidebarOpen);
  }

  const brandTitle = document.getElementById('brandTitle');
  if (brandTitle) brandTitle.textContent = state.meta.brandName;

  const setText = (el, val) => {
    if (el && el.textContent !== val) el.textContent = val;
  };

  const phaseDayText = document.getElementById('phaseDayText');
  setText(phaseDayText, isPreStart ? `T−${daysUntilStart}d` : `Day ${displayDay}/${state.meta.durationDays}`);

  const phaseTrackFill = document.getElementById('phaseTrackFill');
  const nextWidth = `${progressPct.toFixed(1)}%`;
  if (phaseTrackFill && phaseTrackFill.style.width !== nextWidth) {
    phaseTrackFill.style.width = nextWidth;
  }

  const phasePctText = document.getElementById('phasePctText');
  setText(phasePctText, isPreStart ? `Starts ${formatDateShort(state.meta.startDate)}` : `${Math.round(progressPct)}% elapsed`);

  const phaseReviewText = document.getElementById('phaseReviewText');
  setText(phaseReviewText, isPreStart ? 'Pre-launch' : `Review Day ${Math.min(nextReviewDay, state.meta.durationDays)}`);

  const dateDisplay = document.getElementById('topbarDateDisplay');
  setText(dateDisplay, `${formatDateShort(selectedDate)}${isToday ? ' · Today' : ''}`);

  const todayBtn = document.getElementById('topbarTodayBtn');
  const todayDisp = isToday ? 'none' : '';
  if (todayBtn && todayBtn.style.display !== todayDisp) todayBtn.style.display = todayDisp;

  const routinePill = document.getElementById('topbarRoutinePill');
  const routineKey = `${state.baseline.wakeUp} – ${state.baseline.bedtime}`;
  if (routinePill && routinePill.dataset.routine !== routineKey) {
    routinePill.dataset.routine = routineKey;
    routinePill.innerHTML = `${icons.moon(12)} ${esc(routineKey)}`;
  }

  const installBtn = document.getElementById('installAppBtn');
  const installDisp = deferredInstallPrompt && !isStandalonePWA ? 'inline-flex' : 'none';
  if (installBtn && installBtn.style.display !== installDisp) installBtn.style.display = installDisp;

  const syncDot = document.getElementById('syncDot');
  const syncText = document.getElementById('syncText');
  if (syncDot && syncText) {
    let dotBg = 'var(--sage)';
    let dotShadow = '0 0 8px rgba(127, 166, 143, 0.7)';
    let label = 'Auto-saved locally';
    if (sheetsStatus.state === 'syncing') {
      dotBg = 'var(--gold)';
      dotShadow = '0 0 8px rgba(212, 175, 114, 0.8)';
      label = 'Syncing to Sheets…';
    } else if (sheetsStatus.state === 'error') {
      dotBg = 'var(--danger)';
      dotShadow = '0 0 8px rgba(201, 111, 107, 0.8)';
      label = 'Sheets sync error';
    } else if (sheetsConfig.webAppUrl) {
      label = 'Synced with Google Sheets';
    }
    if (syncDot.style.background !== dotBg) syncDot.style.background = dotBg;
    if (syncDot.style.boxShadow !== dotShadow) syncDot.style.boxShadow = dotShadow;
    setText(syncText, label);
  }
}

let lastWorkoutSubTab = workoutSubTab;

function renderApp({ forceReplace = false } = {}) {
  const state = store.state;
  // Ensure day log exists for selected date so rotation seeds properly
  store.getDayLog(selectedDate);

  mountShell();
  updateShellUI();

  const viewEl = document.getElementById('viewContainer');
  if (!viewEl) return;

  let viewHTML = '';
  if (activeView === 'dashboard') viewHTML = renderDashboardView(state, selectedDate, heatmapMode);
  else if (activeView === 'diet') viewHTML = renderDietView(state, selectedDate, dietFilter);
  else if (activeView === 'rotation') viewHTML = renderRotationView(state, selectedDate);
  else if (activeView === 'recipes') viewHTML = renderRecipesView(state);
  else if (activeView === 'protocol') viewHTML = renderProtocolView(state, selectedDate, heatmapMode);
  else if (activeView === 'workout') viewHTML = renderWorkoutView(state, selectedDate, workoutSubTab, workoutDayIndex, prExerciseId, prMetric);
  else if (activeView === 'settings') viewHTML = renderSettingsView(state, sheetsConfig, sheetsStatus);

  const viewChanged = activeView !== lastRenderedView;
  const subTabChanged = activeView === 'workout' && workoutSubTab !== lastWorkoutSubTab;

  if (viewChanged || subTabChanged || forceReplace) {
    viewEl.innerHTML = viewHTML;
    lastRenderedView = activeView;
    lastWorkoutSubTab = workoutSubTab;
    if (viewChanged && window.scrollY > 0) {
      window.scrollTo(0, 0);
    }
  } else {
    morphChildren(viewEl, viewHTML);
  }

  renderModalRoot();
  renderGymOverlayRoot();
}

// Re-render on store updates & schedule debounced Google Sheets sync
store.subscribe(() => {
  renderApp();
  scheduleAutoSync();
});

// Global Click Delegation
document.addEventListener('click', (e) => {
  const backdrop = e.target.closest('[data-modal-backdrop]');
  if (backdrop && e.target === backdrop) {
    stopRestTimer();
    activeModal = null;
    renderModalRoot();
    return;
  }

  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  switch (action) {
    case 'nav': {
      const nextView = target.dataset.view;
      if (nextView === activeView && !sidebarOpen) break;
      activeView = nextView;
      sidebarOpen = false;
      renderApp();
      break;
    }

    case 'toggle-sidebar':
      sidebarOpen = !sidebarOpen;
      updateShellUI();
      break;

    case 'close-sidebar':
      sidebarOpen = false;
      updateShellUI();
      break;

    case 'step-date':
      selectedDate = addDaysISO(selectedDate, Number(target.dataset.days) || 0);
      renderApp();
      break;

    case 'go-today':
      selectedDate = getTodayISO();
      renderApp();
      break;

    case 'set-day-mode':
      store.setDayDietMode(selectedDate, target.dataset.mode);
      pushToast(`Switched day to ${target.dataset.mode === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}.`);
      break;

    case 'toggle-office':
      store.toggleOfficeDay(selectedDate);
      break;

    case 'set-diet-filter': {
      const nextFilter = target.dataset.filter || 'all';
      if (nextFilter === dietFilter) break;
      dietFilter = nextFilter;
      renderApp({ forceReplace: true });
      break;
    }

    case 'open-story-poster':
      storyMenuOpen = false;
      activeModal = { type: 'story', payload: null };
      renderModalRoot();
      break;

    case 'toggle-story-menu':
      storyMenuOpen = !storyMenuOpen;
      renderModalRoot();
      break;

    case 'set-story-theme':
      storyTheme = target.dataset.theme || 'obsidian';
      storyCustomPhoto = '';
      storyMenuOpen = false;
      renderModalRoot();
      break;

    case 'download-story-png':
      exportStoryPosterPNG(store.state, selectedDate, storyTheme, storyCustomPhoto)
        .then((mode) => {
          if (mode === 'shared') pushToast('Story poster ready to post on Instagram!');
          else if (mode === 'downloaded') pushToast('Saved 1080×1920 Story PNG — ready to post!');
        })
        .catch(() => pushToast('Could not export story image.'));
      break;

    case 'open-meal-detail':
      activeModal = { type: 'detail', payload: { mealId: target.dataset.mealId } };
      renderModalRoot();
      break;

    case 'set-meal-mode': {
      const mealId = target.dataset.mealId;
      const desired = target.dataset.mode;
      store.updateDayLog(selectedDate, (log) => {
        if (desired === log.dietMode) {
          delete log.mealOverrides[mealId];
        } else {
          log.mealOverrides[mealId] = desired;
        }
      });
      break;
    }

    case 'toggle-meal':
      store.toggleMealComplete(selectedDate, target.dataset.mealId);
      break;

    case 'swap-meal-mode':
      store.toggleMealModeOverride(selectedDate, target.dataset.mealId);
      pushToast('Swapped Veg / Non-Veg option for this meal today.');
      break;

    case 'move-meal':
      store.moveMeal(target.dataset.mealId, Number(target.dataset.dir));
      break;

    case 'new-meal':
      activeModal = { type: 'meal', payload: { meal: null, isNew: true } };
      renderModalRoot();
      break;

    case 'edit-meal': {
      const meal = store.state.meals.find((m) => m.id === target.dataset.mealId);
      if (meal) {
        activeModal = { type: 'meal', payload: { meal, isNew: false } };
        renderModalRoot();
      }
      break;
    }

    case 'delete-meal':
      if (activeModal?.type === 'detail' && activeModal.payload?.mealId === target.dataset.mealId) {
        activeModal = null;
      }
      store.deleteMeal(target.dataset.mealId);
      pushToast('Meal removed from plan.', { undoable: true });
      break;

    case 'add-water':
      store.adjustWater(selectedDate, Number(target.dataset.ml) || 0);
      break;

    case 'add-oil':
      store.adjustOil(selectedDate, Number(target.dataset.tsp) || 0);
      break;

    case 'toggle-nut':
      store.toggleNutChecked(selectedDate, target.dataset.nutId);
      break;

    case 'toggle-liver-rule':
      store.toggleLiverRule(selectedDate, target.dataset.ruleId);
      break;

    case 'rot-diet':
      store.updateRotationDay(Number(target.dataset.dayIndex), { diet: target.dataset.diet });
      pushToast('Updated weekly rotation.');
      break;

    case 'remove-recipe-ing':
      store.removeRecipeIngredient(target.dataset.recipeId, target.dataset.ingId);
      pushToast('Removed ingredient.');
      break;

    case 'open-measurement-modal':
      activeModal = { type: 'measurement', payload: null };
      renderModalRoot();
      break;

    case 'delete-measurement':
      store.deleteMeasurement(target.dataset.id);
      pushToast('Deleted measurement entry.', { undoable: true });
      break;

    case 'export-json': {
      const blob = new Blob([store.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `form90-phase1-backup-${getTodayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      pushToast('Exported JSON backup.');
      break;
    }

    case 'request-reset':
      activeModal = {
        type: 'confirm',
        payload: {
          title: 'Reset to Phase 1 Default?',
          message: 'This restores the original diet chart, weekly rotation, recipes, targets, and clears logged history. You can undo right after.',
          confirmLabel: 'Reset Plan',
          actionId: 'reset-default'
        }
      };
      renderModalRoot();
      break;

    case 'confirm-action':
      if (target.dataset.confirmId === 'reset-default') {
        store.resetToDefault();
        activeModal = null;
        renderModalRoot();
        pushToast('Restored original Phase 1 plan.', { undoable: true });
      }
      break;

    case 'undo': {
      const label = store.undo();
      if (label) {
        toasts = [];
        pushToast(`Undid: ${label}.`);
      }
      break;
    }

    case 'set-workout-tab': {
      const nextTab = target.dataset.tab || 'session';
      if (nextTab === workoutSubTab) break;
      workoutSubTab = nextTab;
      renderApp();
      break;
    }

    case 'select-workout-day': {
      const nextDay = Number(target.dataset.dayIndex);
      if (nextDay === workoutDayIndex) break;
      workoutDayIndex = nextDay;
      renderApp({ forceReplace: true });
      break;
    }

    case 'jump-workout-day':
      workoutDayIndex = Number(target.dataset.dayIndex);
      workoutSubTab = 'session';
      renderApp();
      break;

    case 'toggle-exercise':
      store.toggleWorkoutExercise(selectedDate, target.dataset.exId);
      break;

    case 'toggle-cardio':
      store.toggleWorkoutCardio(selectedDate);
      break;

    case 'toggle-warmup':
      store.toggleWarmupItem(selectedDate, target.dataset.id);
      break;

    case 'toggle-mobility':
      store.toggleMobilityItem(selectedDate, target.dataset.id);
      break;

    case 'add-steps':
      store.adjustSteps(selectedDate, Number(target.dataset.steps) || 0);
      break;

    case 'select-progression-phase':
      store.setProgressionWeek(Number(target.dataset.week));
      pushToast(`Switched active programme to Week ${target.dataset.week}.`);
      break;

    case 'open-exercise-detail': {
      const dayIndex = Number(target.dataset.dayIndex);
      const day = store.getWorkoutDay(dayIndex);
      const ex = day?.exercises?.find((x) => x.id === target.dataset.exId);
      if (ex) {
        stopRestTimer();
        restTimer.remaining = ex.kind === 'compound' ? 150 : 75;
        activeModal = { type: 'exDetail', payload: { dayIndex, exId: ex.id } };
        renderModalRoot();
      }
      break;
    }

    case 'new-exercise':
      activeModal = {
        type: 'exEditor',
        payload: { dayIndex: Number(target.dataset.dayIndex), ex: null, isNew: true }
      };
      renderModalRoot();
      break;

    case 'edit-exercise': {
      const dayIndex = Number(target.dataset.dayIndex);
      const day = store.getWorkoutDay(dayIndex);
      const ex = day?.exercises?.find((x) => x.id === target.dataset.exId);
      if (ex) {
        stopRestTimer();
        activeModal = { type: 'exEditor', payload: { dayIndex, ex, isNew: false } };
        renderModalRoot();
      }
      break;
    }

    case 'delete-exercise': {
      const dayIndex = Number(target.dataset.dayIndex);
      if (activeModal?.type === 'exDetail' && activeModal.payload?.exId === target.dataset.exId) {
        stopRestTimer();
        activeModal = null;
      }
      store.deleteExercise(dayIndex, target.dataset.exId);
      pushToast('Exercise removed.', { undoable: true });
      break;
    }

    case 'move-exercise':
      store.moveExercise(Number(target.dataset.dayIndex), target.dataset.exId, Number(target.dataset.dir));
      break;

    case 'set-heatmap-mode':
      heatmapMode = target.dataset.mode || 'all';
      renderApp();
      break;

    case 'heatmap-jump':
      selectedDate = target.dataset.date;
      pushToast(`Jumped to ${formatDateShort(selectedDate)}.`);
      renderApp();
      break;

    case 'set-pr-metric':
      prMetric = target.dataset.metric || 'est1RM';
      renderApp();
      break;

    case 'gym-start': {
      const dayIndex = Number(target.dataset.dayIndex);
      const day = store.getWorkoutDay(dayIndex);
      const log = store.getWorkoutLog(selectedDate);
      const firstPending = day.exercises.findIndex((e) => !log.completedExercises?.[e.id]);
      gymState.active = true;
      gymState.dayIndex = day.dayIndex;
      gymState.activeExIdx = firstPending !== -1 ? firstPending : 0;
      gymState.elapsedSec = 0;
      const ex = day.exercises[gymState.activeExIdx];
      stopRestTimer();
      restTimer.remaining = ex?.kind === 'compound' ? 150 : 75;
      restTimer.total = restTimer.remaining;
      startGymClock();
      renderGymOverlayRoot();
      break;
    }

    case 'gym-exit':
      stopGymClock();
      stopRestTimer();
      gymState.active = false;
      renderGymOverlayRoot();
      pushToast('Live Gym session saved.');
      break;

    case 'gym-toggle-sound':
      gymState.soundOn = !gymState.soundOn;
      if (gymState.soundOn) playRestChime();
      renderGymOverlayRoot();
      break;

    case 'gym-jump': {
      gymState.activeExIdx = Number(target.dataset.idx) || 0;
      const day = store.getWorkoutDay(gymState.dayIndex);
      const ex = day.exercises[gymState.activeExIdx];
      if (!restTimer.running) {
        restTimer.remaining = ex?.kind === 'compound' ? 150 : 75;
        restTimer.total = restTimer.remaining;
      }
      renderGymOverlayRoot();
      break;
    }

    case 'gym-prev':
      gymState.activeExIdx = Math.max(0, gymState.activeExIdx - 1);
      renderGymOverlayRoot();
      break;

    case 'gym-next': {
      const day = store.getWorkoutDay(gymState.dayIndex);
      gymState.activeExIdx = Math.min(Math.max(0, day.exercises.length - 1), gymState.activeExIdx + 1);
      renderGymOverlayRoot();
      break;
    }

    case 'gym-step': {
      const field = target.dataset.field;
      const delta = Number(target.dataset.delta) || 0;
      const inputEl = document.getElementById(field === 'weight' ? 'gymWeightInput' : 'gymRepsInput');
      if (inputEl) {
        const cur = parseFloat(inputEl.value) || 0;
        const next = Math.max(0, Math.round((cur + delta) * 10) / 10);
        inputEl.value = String(next);
      }
      break;
    }

    case 'gym-complete-set': {
      const exId = target.dataset.exId;
      const defaultRest = Number(target.dataset.rest) || 90;
      const wVal = document.getElementById('gymWeightInput')?.value || '';
      const rVal = document.getElementById('gymRepsInput')?.value || '';
      const res = store.logExercisePerformance(selectedDate, exId, wVal, rVal);
      if (res.isPR) {
        if (gymState.soundOn) playRestChime();
        pushToast(`NEW PR! Est. 1RM ${res.est1RM} kg!`);
      } else {
        pushToast(`Set saved (${wVal || 'BW'} × ${rVal || '—'}) — rest started.`);
      }
      stopRestTimer();
      restTimer.remaining = defaultRest;
      restTimer.total = defaultRest;
      startRestTimer(defaultRest);
      renderGymOverlayRoot();
      break;
    }

    case 'timer-preset':
      stopRestTimer();
      restTimer.remaining = Number(target.dataset.seconds) || 90;
      restTimer.total = restTimer.remaining;
      startRestTimer(restTimer.remaining);
      break;

    case 'timer-toggle':
      if (restTimer.running) {
        stopRestTimer();
        updateRestTimerDOM();
      } else {
        startRestTimer(Number(target.dataset.default) || 90);
      }
      break;

    case 'timer-reset':
      stopRestTimer();
      restTimer.remaining = Number(target.dataset.seconds) || 90;
      restTimer.total = restTimer.remaining;
      updateRestTimerDOM();
      break;

    case 'sheets-test':
      runSheetsTest();
      break;

    case 'sheets-push':
      runSheetsPush({ silent: false });
      break;

    case 'sheets-pull':
      runSheetsPull();
      break;

    case 'sheets-copy-script':
      navigator.clipboard
        .writeText(getAppsScriptCode())
        .then(() => pushToast('Copied Code.gs! Paste it inside Extensions → Apps Script.'))
        .catch(() => pushToast('Open google-sheets/Code.gs in your project to copy it.'));
      break;

    case 'install-pwa':
      if (!deferredInstallPrompt) {
        pushToast('On iPhone Safari, tap Share → Add to Home Screen.');
        break;
      }
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then((choice) => {
        if (choice.outcome === 'accepted') {
          pushToast('myFitness installed to your device!');
        }
        deferredInstallPrompt = null;
        updateShellUI();
      });
      break;

    case 'close-modal':
      stopRestTimer();
      activeModal = null;
      renderModalRoot();
      break;
  }
});

// Change events (selects, checkboxes, number inputs, file import)
document.addEventListener('change', (e) => {
  const target = e.target;
  const action = target.dataset.action;

  // Live dim/enable non-veg fields in Meal Editor modal
  if (target.id === 'meal-same-both') {
    const nv = document.getElementById('nonVegSection');
    if (nv) {
      nv.style.opacity = target.checked ? '0.45' : '1';
      nv.style.pointerEvents = target.checked ? 'none' : 'auto';
    }
    return;
  }

  if (action === 'rot-protein') {
    const dayIndex = Number(target.dataset.dayIndex);
    const field = target.dataset.field;
    store.updateRotationDay(dayIndex, { [field]: target.value });
    pushToast('Updated rotation protein.');
  } else if (action === 'rot-office') {
    const dayIndex = Number(target.dataset.dayIndex);
    store.updateRotationDay(dayIndex, { officeDay: target.checked });
  } else if (action === 'recipe-qty') {
    store.updateRecipeIngredient(target.dataset.recipeId, target.dataset.ingId, target.value);
  } else if (action === 'nut-qty') {
    store.updateNutQty(target.dataset.nutId, target.value);
  } else if (action === 'sup-status') {
    store.updateSupplement(target.dataset.supId, { status: target.value });
    pushToast('Updated supplement status.');
  } else if (action === 'set-workout-week') {
    store.setProgressionWeek(Number(target.value));
    pushToast(`Programme set to Week ${target.value}.`);
  } else if (action === 'set-pr-exercise') {
    prExerciseId = target.value;
    renderApp();
  } else if (action === 'story-bg-upload') {
    const file = target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      storyCustomPhoto = String(reader.result || '');
      storyMenuOpen = false;
      renderModalRoot();
      pushToast('Custom photo applied to your Story poster!');
    };
    reader.readAsDataURL(file);
  } else if (action === 'import-json') {
    const file = target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importJSON(String(reader.result));
        pushToast('Imported backup successfully.', { undoable: true });
      } catch (err) {
        pushToast(err.message || 'Could not import file.');
      }
    };
    reader.readAsText(file);
  }
});

// Debounced autosave for daily journal textarea
document.addEventListener('input', (e) => {
  if (e.target.dataset.action === 'day-note') {
    const val = e.target.value;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      const log = store.getDayLog(selectedDate);
      log.note = val;
      store.save();
    }, 350);
  }
});

// Form Submissions
document.addEventListener('submit', (e) => {
  const form = e.target;

  if (form.id === 'sheetsConfigForm') {
    e.preventDefault();
    const fd = new FormData(form);
    sheetsConfig = saveSheetsConfig({
      ...sheetsConfig,
      webAppUrl: String(fd.get('webAppUrl') || '').trim(),
      token: String(fd.get('token') || '').trim(),
      autoSync: Boolean(fd.get('autoSync'))
    });
    sheetsStatus = {
      state: sheetsConfig.webAppUrl ? 'connected' : 'idle',
      message: sheetsConfig.webAppUrl ? 'Connection saved. Click Push Now or Test.' : 'Disconnected.'
    };
    updateShellUI();
    renderApp();
    pushToast(sheetsConfig.webAppUrl ? 'Google Sheets connection saved.' : 'Google Sheets disconnected.');
    return;
  }

  if (form.id === 'logExerciseForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const res = store.logExercisePerformance(
      selectedDate,
      form.dataset.exId,
      String(fd.get('weight') || ''),
      String(fd.get('reps') || '')
    );
    if (res.isPR) {
      playRestChime();
      pushToast(`NEW PR! Est. 1RM ${res.est1RM} kg!`);
    } else {
      pushToast('Working set logged & marked complete.');
    }
    return;
  }

  if (form.id === 'exerciseEditorForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const isNew = form.dataset.isNew === '1';
    const dayIndex = Number(form.dataset.dayIndex);
    const exData = {
      id: isNew ? uid('ex') : form.dataset.exId,
      name: String(fd.get('name') || '').trim(),
      sets: Number(fd.get('sets')) || 3,
      reps: String(fd.get('reps') || '').trim(),
      kind: String(fd.get('kind') || 'compound'),
      muscle: String(fd.get('muscle') || '').trim(),
      notes: String(fd.get('notes') || '').trim()
    };
    store.saveExercise(dayIndex, exData, isNew);
    activeModal = null;
    renderModalRoot();
    pushToast(isNew ? `Added "${exData.name}".` : `Updated "${exData.name}".`, { undoable: true });
    return;
  }

  if (form.id === 'mealEditorForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const isNew = form.dataset.isNew === '1';
    const sameBoth = Boolean(fd.get('sameBoth'));

    const vegMacros = {
      kcal: Number(fd.get('veg_kcal')) || 0,
      protein: Number(fd.get('veg_protein')) || 0,
      carbs: Number(fd.get('veg_carbs')) || 0,
      fat: Number(fd.get('veg_fat')) || 0,
      fibre: Number(fd.get('veg_fibre')) || 0
    };

    const nonVegMacros = sameBoth
      ? { ...vegMacros }
      : {
          kcal: Number(fd.get('nonveg_kcal')) || 0,
          protein: Number(fd.get('nonveg_protein')) || 0,
          carbs: Number(fd.get('nonveg_carbs')) || 0,
          fat: Number(fd.get('nonveg_fat')) || 0,
          fibre: Number(fd.get('nonveg_fibre')) || 0
        };

    const vegText = String(fd.get('vegText') || '').trim();
    const nonVegText = sameBoth ? vegText : String(fd.get('nonVegText') || vegText).trim();
    const category = String(fd.get('category') || 'meal');

    const mealData = {
      id: isNew ? uid('meal') : form.dataset.mealId,
      time: String(fd.get('time') || '').trim(),
      title: String(fd.get('title') || '').trim(),
      category,
      isWorkout: category === 'training',
      officePack: Boolean(fd.get('officePack')),
      sameBoth,
      vegText,
      nonVegText,
      vegMacros,
      nonVegMacros,
      waterBonusMl: Number(fd.get('waterBonusMl')) || 0,
      notes: String(fd.get('notes') || '').trim()
    };

    store.saveMeal(mealData, isNew);
    activeModal = null;
    renderModalRoot();
    pushToast(isNew ? `Added "${mealData.title}".` : `Updated "${mealData.title}".`, { undoable: true });
    return;
  }

  if (form.id === 'measurementForm') {
    e.preventDefault();
    const fd = new FormData(form);
    const numOrNull = (key) => {
      const v = String(fd.get(key) || '').trim();
      return v === '' ? null : Number(v);
    };

    store.addMeasurement({
      id: uid('ms'),
      date: String(fd.get('date')),
      weight: numOrNull('weight'),
      waist: numOrNull('waist'),
      belly: numOrNull('belly'),
      biceps: numOrNull('biceps'),
      sleepHours: numOrNull('sleepHours'),
      sleepQuality: numOrNull('sleepQuality'),
      proteinHit: Boolean(fd.get('proteinHit')),
      notes: String(fd.get('notes') || '').trim()
    });
    activeModal = null;
    renderModalRoot();
    pushToast('Measurement logged.');
    return;
  }

  if (form.dataset.action === 'add-recipe-ing-form') {
    e.preventDefault();
    const fd = new FormData(form);
    store.addRecipeIngredient(form.dataset.recipeId, {
      id: uid('ing'),
      name: String(fd.get('name') || '').trim(),
      qty: Number(fd.get('qty')) || 0,
      unit: String(fd.get('unit') || 'g').trim()
    });
    pushToast('Ingredient added to recipe.');
    return;
  }

  if (form.id === 'targetsForm') {
    e.preventDefault();
    const fd = new FormData(form);
    store.updateTargets({
      calories: Number(fd.get('calories')) || 2350,
      protein: Number(fd.get('protein')) || 155,
      carbs: Number(fd.get('carbs')) || 265,
      fat: Number(fd.get('fat')) || 70,
      fibreMin: Number(fd.get('fibreMin')) || 30,
      fibreMax: Number(fd.get('fibreMax')) || 38,
      waterGoalL: Number(fd.get('waterGoalL')) || 3.0,
      waterMinL: Number(fd.get('waterMinL')) || 2.5,
      waterMaxL: Number(fd.get('waterMaxL')) || 3.5
    });
    pushToast('Daily nutrition targets updated.');
    return;
  }

  if (form.id === 'baselineForm') {
    e.preventDefault();
    const fd = new FormData(form);
    store.updateMeta({ startDate: String(fd.get('startDate')) });
    store.updateBaseline({
      height: String(fd.get('height') || '').trim(),
      weight: Number(fd.get('weight')) || 86,
      biceps: Number(fd.get('biceps')) || 13,
      waist: Number(fd.get('waist')) || 38,
      belly: Number(fd.get('belly')) || 41,
      wakeUp: String(fd.get('wakeUp') || '').trim(),
      bedtime: String(fd.get('bedtime') || '').trim(),
      gymTiming: String(fd.get('gymTiming') || '').trim()
    });
    pushToast('Baseline & routine updated.');
  }
});

// Keyboard shortcuts (Escape to close modal, Enter/Space on clickable cards)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeModal) {
    stopRestTimer();
    activeModal = null;
    renderModalRoot();
    return;
  }
  if (e.key === 'Escape' && gymState.active) {
    stopGymClock();
    stopRestTimer();
    gymState.active = false;
    renderGymOverlayRoot();
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target?.matches?.('[role="button"][data-action]')) {
    e.preventDefault();
    e.target.click();
  }
});

// PWA Install Prompt listener
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateShellUI();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  updateShellUI();
  pushToast('myFitness added to your home screen.');
});

// Register Service Worker in production builds for offline-first gym access
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('SW registration failed:', err);
    });
  });
}

// Initial render
renderApp();

