import { icons } from '../utils/icons.js';
import { esc, clamp } from '../utils/helpers.js';

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function renderLiveGymMode(state, selectedDate, gymState, restTimer) {
  const day = state.workout.days.find((d) => d.dayIndex === gymState.dayIndex) || state.workout.days[0];
  const log = state.workoutLogs?.[selectedDate] || {
    completedExercises: {},
    setsLogged: {},
    cardioDone: false
  };

  const total = day.exercises.length;
  const doneCount = day.exercises.filter((e) => log.completedExercises?.[e.id]).length;
  const pct = total ? Math.round((doneCount / total) * 100) : (log.cardioDone ? 100 : 0);

  const safeIdx = clamp(gymState.activeExIdx || 0, 0, Math.max(0, total - 1));
  const ex = total ? day.exercises[safeIdx] : null;
  const isDone = ex ? Boolean(log.completedExercises?.[ex.id]) : false;
  const logged = ex ? (log.setsLogged?.[ex.id] || { weight: '', reps: '' }) : { weight: '', reps: '' };
  const prev = ex ? state.exerciseHistory?.[ex.id] : null;
  const defaultRest = ex?.kind === 'compound' ? 150 : 75;
  const activeWeight = logged.weight || prev?.weight || '';
  const activeReps = logged.reps || prev?.reps || '';

  // Circular rest ring SVG math
  const r = 46;
  const circ = 2 * Math.PI * r;
  const baseRest = Math.max(1, restTimer.total || defaultRest);
  const restPct = clamp(restTimer.remaining / baseRest, 0, 1);
  const restOffset = circ * (1 - restPct);

  const dotsHTML = day.exercises
    .map((item, idx) => {
      const itemDone = Boolean(log.completedExercises?.[item.id]);
      return `
        <button
          type="button"
          class="gym-dot ${idx === safeIdx ? 'is-current' : ''} ${itemDone ? 'is-done' : ''}"
          data-action="gym-jump"
          data-idx="${idx}"
          title="${esc(item.name)}"
        >${idx + 1}</button>
      `;
    })
    .join('');

  return `
    <div class="gym-overlay" role="dialog" aria-modal="true" aria-label="Live Gym Mode">
      <!-- Top Bar -->
      <header class="gym-topbar">
        <button type="button" class="btn btn-sm" data-action="gym-exit">
          ${icons.close(15)} Exit Gym Mode
        </button>

        <div class="gym-clock-pill mono">
          <span class="gym-live-dot"></span>
          <span id="gymElapsedClock">${formatClock(gymState.elapsedSec)}</span>
        </div>

        <div style="display:flex; align-items:center; gap:8px;">
          <button
            type="button"
            class="btn btn-sm ${gymState.soundOn ? 'btn-gold' : ''}"
            data-action="gym-toggle-sound"
            title="Toggle rest chime sound"
          >
            ${gymState.soundOn ? 'Chime On' : 'Chime Off'}
          </button>
        </div>
      </header>

      <!-- Progress Strip -->
      <div class="gym-progress-wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--text-secondary); margin-bottom:6px;">
          <span>${esc(day.day)} · <strong style="color:var(--text-primary);">${esc(day.title)}</strong></span>
          <span class="mono" style="color:var(--gold-light);">${doneCount} / ${total} done (${pct}%)</span>
        </div>
        <div class="phase-track" style="height:6px;">
          <div class="phase-track-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <!-- Main Focused Stage -->
      <main class="gym-stage">
        ${ex ? `
          <div class="gym-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <span class="pill pill-gold mono">Lift ${safeIdx + 1} of ${total}</span>
                <span class="pill ${ex.kind === 'compound' ? 'pill-gold' : ex.kind === 'core' ? 'pill-blue' : 'pill-veg'}" style="text-transform:capitalize;">${esc(ex.kind)}</span>
                <span class="pill">${esc(ex.muscle || 'Strength')}</span>
              </div>
              ${isDone ? `<span class="pill pill-veg">${icons.check(12)} Completed</span>` : ''}
            </div>

            <h1 class="gym-ex-title">${esc(ex.name)}</h1>

            <div class="gym-target-banner">
              <div>
                <div class="card-label" style="margin-bottom:2px;">Target</div>
                <div class="serif" style="font-size:28px; color:var(--gold-light); line-height:1;">${ex.sets} sets × ${esc(ex.reps)}</div>
              </div>
              <div style="text-align:right;">
                <div class="card-label" style="margin-bottom:2px;">Last Best</div>
                <div class="mono" style="font-size:14px; color:var(--text-primary);">
                  ${prev ? `${esc(prev.weight || 'BW')} kg × ${esc(prev.reps || '—')}` : 'First log'}
                </div>
              </div>
            </div>

            ${ex.notes ? `<p class="gym-cue">${esc(ex.notes)}</p>` : ''}

            <!-- Weight & Reps Steppers -->
            <div class="gym-log-grid">
              <div class="gym-stepper-box">
                <span class="form-label">Weight (kg)</span>
                <div class="gym-stepper-row">
                  <button type="button" class="gym-step-btn" data-action="gym-step" data-field="weight" data-delta="-2.5">−2.5</button>
                  <input id="gymWeightInput" class="gym-big-input mono" inputmode="decimal" value="${esc(activeWeight)}" placeholder="0" aria-label="Weight in kg" />
                  <button type="button" class="gym-step-btn" data-action="gym-step" data-field="weight" data-delta="2.5">+2.5</button>
                </div>
              </div>

              <div class="gym-stepper-box">
                <span class="form-label">Reps Done</span>
                <div class="gym-stepper-row">
                  <button type="button" class="gym-step-btn" data-action="gym-step" data-field="reps" data-delta="-1">−1</button>
                  <input id="gymRepsInput" class="gym-big-input mono" inputmode="numeric" value="${esc(activeReps)}" placeholder="10" aria-label="Reps done" />
                  <button type="button" class="gym-step-btn" data-action="gym-step" data-field="reps" data-delta="1">+1</button>
                </div>
              </div>
            </div>

            <!-- Rest Timer Ring + Primary CTA -->
            <div class="gym-action-row">
              <div class="gym-rest-ring-wrap">
                <svg width="108" height="108" viewBox="0 0 108 108" style="transform:rotate(-90deg);">
                  <circle cx="54" cy="54" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="7" />
                  <circle
                    id="gymRestRing"
                    cx="54" cy="54" r="${r}"
                    fill="none"
                    stroke="#D4AF72"
                    stroke-width="7"
                    stroke-linecap="round"
                    stroke-dasharray="${circ.toFixed(1)}"
                    stroke-dashoffset="${restOffset.toFixed(1)}"
                    style="transition: stroke-dashoffset 0.35s linear;"
                  />
                </svg>
                <div class="gym-rest-ring-center">
                  <div class="mono" id="restTimerDisplay" style="font-size:20px; color:var(--gold-light); line-height:1;">
                    ${String(Math.floor(restTimer.remaining / 60)).padStart(2, '0')}:${String(restTimer.remaining % 60).padStart(2, '0')}
                  </div>
                  <div style="font-size:9.5px; letter-spacing:0.1em; text-transform:uppercase; color:var(--text-muted); margin-top:3px;">Rest</div>
                </div>
              </div>

              <div class="gym-cta-stack">
                <button
                  type="button"
                  class="btn btn-gold"
                  style="width:100%; padding:14px 20px; font-size:14px;"
                  data-action="gym-complete-set"
                  data-ex-id="${esc(ex.id)}"
                  data-rest="${defaultRest}"
                >
                  ${icons.check(16)} Save Set &amp; Start ${Math.round(defaultRest / 60 * 10) / 10}m Rest
                </button>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm" id="restTimerToggleBtn" data-action="timer-toggle" data-default="${defaultRest}">
                    ${restTimer.running ? 'Pause Rest' : 'Start Rest'}
                  </button>
                  <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="60">60s</button>
                  <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="90">90s</button>
                  <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="150">2.5m</button>
                  <button type="button" class="btn btn-sm" data-action="timer-preset" data-seconds="180">3m</button>
                </div>
              </div>
            </div>
          </div>
        ` : `
          <div class="gym-card" style="text-align:center;">
            <div class="card-label" style="color:var(--sage); margin-bottom:8px;">Active Recovery</div>
            <h1 class="gym-ex-title">Sunday Walk</h1>
            <p class="gym-cue" style="margin:0 auto 20px; max-width:46ch;">Enjoy a comfortable ${esc(day.cardio.duration)} outdoor walk and reset for next week.</p>
            <button type="button" class="btn btn-gold" data-action="toggle-cardio">
              ${icons.check(16)} ${log.cardioDone ? 'Recovery Walk Completed' : 'Complete Recovery Walk'}
            </button>
          </div>
        `}

        <!-- Cardio Quick Finish Pill -->
        <button
          type="button"
          class="gym-cardio-bar ${log.cardioDone ? 'done' : ''}"
          data-action="toggle-cardio"
        >
          <span>Cardio Finisher: <strong>${esc(day.cardio.name)}</strong> · ${esc(day.cardio.duration)} (${esc(day.cardio.intensity)})</span>
          <span class="check-circle ${log.cardioDone ? 'checked' : ''}" style="width:22px;height:22px;">${icons.check(12)}</span>
        </button>
      </main>

      <!-- Bottom Scrubber -->
      <footer class="gym-footer">
        <button type="button" class="btn btn-sm" data-action="gym-prev" ${safeIdx === 0 ? 'disabled style="opacity:0.35"' : ''}>
          ${icons.chevronLeft(14)} Prev
        </button>
        <div class="gym-dots-row">${dotsHTML}</div>
        <button type="button" class="btn btn-sm btn-gold" data-action="gym-next" ${safeIdx >= total - 1 ? 'disabled style="opacity:0.35"' : ''}>
          Next ${icons.chevronRight(14)}
        </button>
      </footer>
    </div>
  `;
}

