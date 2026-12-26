import { icons } from '../utils/icons.js';
import { esc, clamp, formatNumber, formatDateShort, buildLineChartSVG } from '../utils/helpers.js';
import {
  computeWeeklyVolumeSeries,
  buildBarChartSVG,
  computeExercisePRList,
  estimate1RM
} from '../utils/analytics.js';

function getActivePhase(workout) {
  const wk = Number(workout.meta.currentWeek) || 1;
  return (
    workout.progressionPhases.find((p) => wk >= p.startWeek && wk <= p.endWeek) ||
    workout.progressionPhases[0]
  );
}

export function renderWorkoutView(state, selectedDate, activeSubTab = 'session', selectedDayIndex = null, prExerciseId = null, prMetric = 'est1RM') {
  const workout = state.workout;
  const dateDayIndex = new Date(`${selectedDate}T00:00:00`).getDay();
  const dayIdx = selectedDayIndex !== null ? selectedDayIndex : dateDayIndex;
  const day = workout.days.find((d) => d.dayIndex === dayIdx) || workout.days[0];
  const log = state.workoutLogs?.[selectedDate] || {
    completedExercises: {},
    setsLogged: {},
    cardioDone: false,
    warmupDone: {},
    mobilityDone: {},
    steps: 0,
    note: ''
  };
  const phase = getActivePhase(workout);

  const completedCount = day.exercises.filter((ex) => log.completedExercises?.[ex.id]).length;
  const totalExercises = day.exercises.length;
  const sessionPct = totalExercises ? Math.round((completedCount / totalExercises) * 100) : (log.cardioDone ? 100 : 0);
  const steps = Number(log.steps) || 0;
  const stepsPct = clamp((steps / Math.max(1, workout.meta.stepsGoal)) * 100, 0, 100);
  const warmupDoneCount = workout.warmup.filter((w) => log.warmupDone?.[w.id]).length;
  const mobilityDoneCount = workout.postureMobility.filter((m) => log.mobilityDone?.[m.id]).length;

  let bodyHTML = '';

  if (activeSubTab === 'session') {
    const dayPillsHTML = workout.days
      .map(
        (d) => `
      <button
        type="button"
        class="day-pill ${d.dayIndex === day.dayIndex ? 'active' : ''} ${d.isRecovery ? 'is-rest' : ''}"
        data-action="select-workout-day"
        data-day-index="${d.dayIndex}"
      >
        <span class="day-pill-short">${esc(d.short)}</span>
        <span class="day-pill-label">${d.dayIndex === dateDayIndex ? 'Today' : d.isRecovery ? 'Rest' : `${d.exercises.length} ex`}</span>
      </button>
    `
      )
      .join('');

    const exercisesHTML = day.isRecovery
      ? `
        <div class="card card-gold" style="grid-column:1 / -1; text-align:center; padding:42px 24px;">
          <div class="workout-lounge-icon" style="margin-bottom:16px;">${icons.moon(26)}</div>
          <div class="card-label" style="color:var(--sage); margin-bottom:6px;">Active Recovery Day</div>
          <h3 class="serif" style="font-size:32px; color:var(--text-primary); margin-bottom:10px;">Full Rest &amp; Reset</h3>
          <p style="max-width:52ch; margin:0 auto; font-size:13.5px; color:var(--text-secondary); line-height:1.6;">
            No heavy resistance training today. Take a comfortable 30-minute outdoor walk, hit 8,000–12,000 gentle steps, hydrate well, and let your muscles rebuild for Monday.
          </p>
        </div>
      `
      : day.exercises
          .map((ex) => {
            const isDone = Boolean(log.completedExercises?.[ex.id]);
            const logged = log.setsLogged?.[ex.id];
            const prev = state.exerciseHistory?.[ex.id];
            const restHint = ex.kind === 'compound' ? '2–3 min rest' : '60–90 sec rest';
            const kindClass = ex.kind === 'compound' ? 'pill-gold' : ex.kind === 'core' ? 'pill-blue' : 'pill-veg';

            return `
              <article
                class="diet-card ${isDone ? 'completed' : ''}"
                data-action="open-exercise-detail"
                data-day-index="${day.dayIndex}"
                data-ex-id="${esc(ex.id)}"
                role="button"
                tabindex="0"
                aria-label="Open details for ${esc(ex.name)}"
              >
                <div class="diet-card-top">
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <span class="pill ${kindClass}" style="text-transform:capitalize;">${esc(ex.kind)}</span>
                    <span class="pill">${esc(ex.muscle || 'Strength')}</span>
                  </div>
                  <button
                    type="button"
                    class="check-circle ${isDone ? 'checked' : ''}"
                    data-action="toggle-exercise"
                    data-ex-id="${esc(ex.id)}"
                    title="${isDone ? 'Mark pending' : 'Mark completed'}"
                    aria-label="Toggle ${esc(ex.name)}"
                  >
                    ${icons.check(13)}
                  </button>
                </div>

                <h3 class="diet-card-title" style="font-size:23px;">${esc(ex.name)}</h3>

                <div class="diet-card-chips">
                  <span class="food-chip mono" style="color:var(--gold-light); border-color:var(--gold-line); background:var(--gold-dim);">${ex.sets} sets × ${esc(ex.reps)}</span>
                  <span class="food-chip mono">${restHint}</span>
                  ${logged && (logged.weight || logged.reps)
                    ? `<span class="food-chip mono" style="color:#b8dfc3; border-color:var(--sage-line); background:var(--sage-dim);">Today: ${esc(logged.weight || 'BW')} × ${esc(logged.reps || '—')}</span>`
                    : prev
                      ? `<span class="food-chip mono">Last: ${esc(prev.weight || 'BW')} × ${esc(prev.reps || '—')}</span>`
                      : ''}
                </div>

                <div class="diet-card-foot">
                  <span style="font-size:12px; color:var(--text-muted);">${esc(ex.notes ? ex.notes.slice(0, 48) + (ex.notes.length > 48 ? '…' : '') : 'Tap to log weight & start rest timer')}</span>
                  <span class="diet-card-cta">Log &amp; timer ${icons.chevronRight(13)}</span>
                </div>
              </article>
            `;
          })
          .join('');

    bodyHTML = `
      <!-- Day Selector Pills -->
      <div class="day-pill-strip no-print">${dayPillsHTML}</div>

      <!-- Session Hero Grid -->
      <section class="workout-hero-grid">
        <div class="card card-gold">
          <div class="card-header" style="margin-bottom:14px;">
            <div>
              <div class="card-label" style="color:var(--gold);">${esc(day.day)} · ${esc(day.focus)}</div>
              <h2 class="card-title" style="font-size:30px;">${esc(day.title)}</h2>
            </div>
            <span class="pill pill-gold mono">Wk ${workout.meta.currentWeek} · ${esc(phase.name)}</span>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; margin-bottom:10px;">
            <span style="font-size:13px; color:var(--text-secondary);">
              ${day.isRecovery
                ? `Active recovery walk: <strong style="color:var(--text-primary);">${esc(day.cardio.duration)}</strong> (${esc(day.cardio.intensity)})`
                : `<strong class="mono" style="color:var(--text-primary);">${completedCount} / ${totalExercises}</strong> exercises completed · Target: <strong style="color:var(--gold-light);">${phase.startWeek <= 2 ? '~2 working sets (Return Phase)' : 'Listed sets'}</strong>`
              }
            </span>
            <span class="mono" style="font-size:12px; color:var(--gold-light);">${sessionPct}%</span>
          </div>
          <div class="phase-track" style="height:6px; margin-bottom:14px;">
            <div class="phase-track-fill" style="width:${sessionPct}%"></div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; font-size:12px; color:var(--text-muted);">
            <span>${icons.clock(12)} ${esc(workout.meta.gymTiming)}${day.absFocus ? ` · <strong style="color:var(--slate-blue);">Abs: ${esc(day.absFocus)}</strong>` : ''}</span>
            <span>Warm-up: <strong class="mono" style="color:var(--text-secondary);">${warmupDoneCount}/${workout.warmup.length}</strong> · Mobility: <strong class="mono" style="color:var(--text-secondary);">${mobilityDoneCount}/${workout.postureMobility.length}</strong></span>
          </div>
        </div>

        <!-- Daily Steps + Cardio Finisher -->
        <div class="telemetry-stack">
          <div class="card">
            <div class="card-header" style="margin-bottom:8px;">
              <div>
                <div class="card-label">Daily Activity · ${formatNumber(workout.meta.stepsMin)}–${formatNumber(workout.meta.stepsMax)}</div>
                <h3 class="card-title" style="font-size:20px;">Steps Tracker</h3>
              </div>
              <span class="pill pill-veg mono">${Math.round(stepsPct)}%</span>
            </div>
            <div style="display:flex; align-items:baseline; gap:8px; margin-bottom:8px;">
              <span class="serif tabular" style="font-size:34px; color:var(--text-primary); line-height:1;">${formatNumber(steps)}</span>
              <span class="mono" style="font-size:12px; color:var(--text-muted);">/ ${formatNumber(workout.meta.stepsGoal)}</span>
            </div>
            <div class="phase-track" style="margin-bottom:12px;">
              <div class="phase-track-fill" style="width:${stepsPct.toFixed(1)}%; background:linear-gradient(90deg, var(--sage), #a3cba9);"></div>
            </div>
            <div class="quick-actions-row no-print">
              <button type="button" class="btn btn-sm" data-action="add-steps" data-steps="1000">+1k</button>
              <button type="button" class="btn btn-sm" data-action="add-steps" data-steps="2000">+2k</button>
              <button type="button" class="btn btn-sm" data-action="add-steps" data-steps="500">+500</button>
              <button type="button" class="btn btn-sm btn-ghost" data-action="add-steps" data-steps="-500">−500</button>
            </div>
          </div>

          <button
            type="button"
            class="card cardio-finisher-card ${log.cardioDone ? 'completed' : ''}"
            data-action="toggle-cardio"
          >
            <div style="text-align:left;">
              <div class="card-label" style="color:${log.cardioDone ? 'var(--sage)' : day.cardio.isHIIT ? 'var(--bronze)' : 'var(--gold)'};">
                ${day.cardio.isHIIT ? 'HIIT Cardio' : 'Cardio Finisher'} · ${esc(day.cardio.intensity)}
              </div>
              <div style="font-size:15px; font-weight:600; color:var(--text-primary); margin-top:2px;">${esc(day.cardio.name)}</div>
              <div class="mono" style="font-size:12px; color:var(--text-secondary); margin-top:2px;">${esc(day.cardio.duration)}</div>
            </div>
            <span class="check-circle ${log.cardioDone ? 'checked' : ''}">${icons.check(14)}</span>
          </button>
        </div>
      </section>

      ${day.cardio.stages?.length ? `
        <section class="card ${day.cardio.isHIIT ? 'card-gold' : ''}" style="margin-bottom:22px;">
          <div class="card-header" style="margin-bottom:10px; flex-wrap:wrap; gap:8px;">
            <div>
              <div class="card-label">${day.cardio.isHIIT ? 'Interval Breakdown · ~8/10 Effort' : 'Session Breakdown'}</div>
              <h3 class="card-title" style="font-size:21px;">${esc(day.cardio.name)} (${esc(day.cardio.duration)})</h3>
            </div>
            ${day.cardio.isHIIT ? `<span class="pill pill-nonveg">HIIT</span>` : `<span class="pill pill-blue">${esc(day.cardio.intensity)}</span>`}
          </div>
          <div style="overflow-x:auto;">
            <table class="lux-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Duration</th>
                  <th>Rounds</th>
                </tr>
              </thead>
              <tbody>
                ${day.cardio.stages
                  .map(
                    (st) => `
                  <tr>
                    <td>${esc(st.stage)}</td>
                    <td class="mono" style="color:var(--gold-light);">${esc(st.duration)}</td>
                    <td class="mono">${esc(st.rounds)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          ${day.cardio.note ? `<p style="margin-top:10px; font-size:12.5px; color:var(--text-muted);">${esc(day.cardio.note)}</p>` : ''}
        </section>
      ` : ''}

      <!-- Exercises Toolbar -->
      <div class="timeline-toolbar no-print">
        <div>
          <div class="card-label" style="margin-bottom:2px;">Click any card to log weight, reps &amp; run rest timer</div>
          <h3 class="card-title" style="font-size:24px;">Strength Exercises</h3>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" style="border-color:var(--sage-line); color:#b8dfc3; background:var(--sage-dim);" data-action="open-story-poster">
            ${icons.sparkles(14)} Day-End Story
          </button>
          <button type="button" class="btn btn-sm" style="border-color:var(--gold-line); color:var(--gold-light);" data-action="gym-start" data-day-index="${day.dayIndex}">
            ${icons.flame(14)} Start Live Gym Mode
          </button>
          <button type="button" class="btn btn-sm btn-gold" data-action="new-exercise" data-day-index="${day.dayIndex}">
            ${icons.plus(14)} Add Exercise
          </button>
        </div>
      </div>

      <section class="diet-cards-grid">
        ${exercisesHTML}
      </section>
    `;
  } else if (activeSubTab === 'prs') {
    const prList = computeExercisePRList(state);
    const volumeSeries = computeWeeklyVolumeSeries(state);
    const allExercises = workout.days.flatMap((d) =>
      d.exercises.map((e) => ({ ...e, dayShort: d.short, dayIndex: d.dayIndex }))
    );

    const chosenExId = prExerciseId && allExercises.some((e) => e.id === prExerciseId)
      ? prExerciseId
      : (prList[0]?.exId || allExercises[0]?.id || '');
    const chosenEx = allExercises.find((e) => e.id === chosenExId) || allExercises[0];
    const hist = (chosenEx && state.exerciseLogHistory?.[chosenEx.id]) || [];

    const chartPoints = hist.map((h) => ({
      label: formatDateShort(h.date),
      value: prMetric === 'weight' ? (parseFloat(h.weight) || 0) : (Number(h.est1RM) || estimate1RM(h.weight, h.reps))
    }));

    const heaviest = prList.reduce((mx, r) => (r.bestWeight > mx ? r.bestWeight : mx), 0);
    const latestWeekVol = volumeSeries.length ? volumeSeries[volumeSeries.length - 1].volume : 0;

    bodyHTML = `
      <section class="diet-summary-strip" style="margin-bottom:22px;">
        <div class="summary-strip-item">
          <span class="summary-strip-label">Tracked Lifts</span>
          <span class="summary-strip-val mono">${prList.length} <small>/ ${allExercises.length}</small></span>
        </div>
        <div class="summary-strip-item">
          <span class="summary-strip-label">Heaviest Top Set</span>
          <span class="summary-strip-val mono" style="color:var(--gold-light);">${heaviest ? `${heaviest} kg` : '—'}</span>
        </div>
        <div class="summary-strip-item">
          <span class="summary-strip-label">Latest Weekly Volume</span>
          <span class="summary-strip-val mono" style="color:#9ec9aa;">${latestWeekVol ? `${formatNumber(latestWeekVol)} kg` : '—'}</span>
        </div>
        <div class="summary-strip-item">
          <span class="summary-strip-label">Active Programme</span>
          <span class="summary-strip-val mono">Week ${workout.meta.currentWeek} / ${workout.meta.durationWeeks || 12}</span>
        </div>
      </section>

      <section class="tables-two-col">
        <div class="card card-gold">
          <div class="card-header" style="flex-wrap:wrap; gap:10px;">
            <div>
              <div class="card-label">Strength Progression Curve</div>
              <h2 class="card-title">${chosenEx ? esc(chosenEx.name) : 'Select Lift'}</h2>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <select class="inline-select inline-select-sm" data-action="set-pr-exercise" aria-label="Choose exercise">
                ${allExercises
                  .map((e) => `<option value="${esc(e.id)}" ${e.id === chosenExId ? 'selected' : ''}>${esc(e.dayShort)}: ${esc(e.name)}</option>`)
                  .join('')}
              </select>
              <div class="mode-switch">
                <button type="button" class="${prMetric === 'est1RM' ? 'active-gold' : ''}" style="padding:4px 10px; font-size:11px;" data-action="set-pr-metric" data-metric="est1RM">Est 1RM</button>
                <button type="button" class="${prMetric === 'weight' ? 'active-gold' : ''}" style="padding:4px 10px; font-size:11px;" data-action="set-pr-metric" data-metric="weight">Weight</button>
              </div>
            </div>
          </div>

          ${buildLineChartSVG(chartPoints, {
            unit: 'kg',
            color: '#D4AF72',
            emptyText: 'Log sets on this lift (in Today’s Session or Live Gym Mode) to plot your strength curve.'
          })}
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Sets × Reps × Weight</div>
              <h2 class="card-title">Weekly Training Volume</h2>
            </div>
            <span class="pill pill-veg mono">kg lifted</span>
          </div>
          ${buildBarChartSVG(volumeSeries, {
            color: '#7FA68F',
            emptyText: 'Log weighted sets across sessions to see your weekly volume climb.'
          })}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-label">Best Recorded Performance</div>
            <h2 class="card-title">Personal Records Leaderboard</h2>
          </div>
          <span class="pill pill-gold mono">${prList.length} records</span>
        </div>
        ${prList.length ? `
          <div style="overflow-x:auto;">
            <table class="lux-table">
              <thead>
                <tr>
                  <th>Exercise</th>
                  <th>Split</th>
                  <th>Best Weight</th>
                  <th>Best Set</th>
                  <th>Est. 1RM</th>
                  <th>Sessions</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${prList
                  .map(
                    (r) => `
                  <tr>
                    <td>${esc(r.name)}</td>
                    <td class="mono">${esc(r.dayShort)}</td>
                    <td class="mono" style="color:var(--gold-light);">${r.bestWeight} kg</td>
                    <td class="mono">${r.bestWeight} × ${esc(r.bestReps)}</td>
                    <td class="mono" style="color:#9ec9aa;">${r.best1RM} kg</td>
                    <td class="mono">${r.sessions}</td>
                    <td class="mono">${esc(formatDateShort(r.date))}</td>
                    <td>
                      <button type="button" class="btn btn-sm btn-ghost" data-action="open-exercise-detail" data-day-index="${r.dayIndex}" data-ex-id="${esc(r.exId)}">Log</button>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        ` : `<div class="chart-empty">No PRs logged yet — click any exercise in Today’s Session or launch <strong>Live Gym Mode</strong> to record your first working set!</div>`}
      </section>
    `;
  } else if (activeSubTab === 'split') {
    bodyHTML = `
      <div class="rotation-grid">
        ${workout.days
          .map((d) => {
            const isToday = d.dayIndex === dateDayIndex;
            return `
              <article
                class="rotation-card ${isToday ? 'is-today' : ''}"
                style="cursor:pointer;"
                data-action="jump-workout-day"
                data-day-index="${d.dayIndex}"
                role="button"
                tabindex="0"
              >
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                  <div>
                    <div class="card-label" style="margin-bottom:2px;">${isToday ? 'Today' : esc(d.focus)}</div>
                    <div class="rotation-day-name">${esc(d.day)}</div>
                  </div>
                  <span class="pill ${d.isRecovery ? 'pill-veg' : 'pill-gold'}">
                    ${d.isRecovery ? 'Rest' : `${d.exercises.length} lifts`}
                  </span>
                </div>

                <div style="font-size:15px; font-weight:600; color:var(--text-primary);">${esc(d.title)}</div>

                <div class="rotation-slot-row">
                  <span class="rotation-slot-label">Abs</span>
                  <span class="mono" style="font-size:12px; color:${d.absFocus ? 'var(--slate-blue)' : 'var(--text-muted)'};">${esc(d.absFocus || '—')}</span>
                </div>

                <div class="rotation-slot-row">
                  <span class="rotation-slot-label">Cardio</span>
                  <span style="font-size:12.5px; color:${d.cardio.isHIIT ? 'var(--gold-light)' : 'var(--text-secondary)'}; text-align:right;">${esc(d.cardio.name)}</span>
                </div>

                <div class="rotation-slot-row">
                  <span class="rotation-slot-label">Duration</span>
                  <span class="mono" style="font-size:12px; color:var(--gold-light);">${esc(d.cardio.duration)} · ${esc(d.cardio.intensity)}</span>
                </div>

                <div class="diet-card-cta" style="margin-top:auto;">
                  Open session ${icons.chevronRight(13)}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>

      <section class="tables-two-col" style="margin-top:24px;">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Effort Scale &amp; Weekly Rule</div>
              <h2 class="card-title">Cardio Intensity Guide</h2>
            </div>
            <span class="pill pill-nonveg">HIIT + Steady</span>
          </div>
          ${workout.cardioIntensityGuide?.length ? `
            <table class="lux-table" style="margin-bottom:12px;">
              <thead>
                <tr>
                  <th>Level</th>
                  <th>Effort</th>
                  <th>Scheduled On</th>
                </tr>
              </thead>
              <tbody>
                ${workout.cardioIntensityGuide
                  .map(
                    (g) => `
                  <tr>
                    <td>${esc(g.level)}</td>
                    <td class="mono" style="color:var(--gold-light);">${esc(g.effort)}</td>
                    <td>${esc(g.use)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          ` : ''}
          <ul class="highlight-list" style="margin-top:0;">
            ${workout.treadmillSettings.map((t) => `<li>${esc(t)}</li>`).join('')}
          </ul>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Dedicated Core Split</div>
              <h2 class="card-title">Abs Programme &amp; Rules</h2>
            </div>
            <span class="pill pill-blue">3× Weekly</span>
          </div>
          ${workout.absProgramme?.length ? `
            <table class="lux-table" style="margin-bottom:12px;">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Focus</th>
                  <th>Exercises</th>
                </tr>
              </thead>
              <tbody>
                ${workout.absProgramme
                  .map(
                    (a) => `
                  <tr>
                    <td>${esc(a.day)}</td>
                    <td style="color:var(--slate-blue);">${esc(a.focus)}</td>
                    <td style="font-size:12px;">${esc(a.exercises)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          ` : ''}
          ${workout.absRules?.length ? `
            <ul class="highlight-list" style="margin-top:0;">
              ${workout.absRules.map((r) => `<li>${esc(r)}</li>`).join('')}
            </ul>
          ` : ''}
        </div>
      </section>
    `;
  } else if (activeSubTab === 'mobility') {
    bodyHTML = `
      <section class="tables-two-col">
        <div class="card card-gold">
          <div class="card-header">
            <div>
              <div class="card-label">Before Every Strength Workout</div>
              <h2 class="card-title">Warm-Up Routine</h2>
            </div>
            <span class="pill pill-gold mono">${warmupDoneCount}/${workout.warmup.length}</span>
          </div>
          <div class="check-list">
            ${workout.warmup
              .map((w) => {
                const checked = Boolean(log.warmupDone?.[w.id]);
                return `
                  <button type="button" class="check-item ${checked ? 'checked' : ''}" data-action="toggle-warmup" data-id="${esc(w.id)}">
                    <span class="check-circle ${checked ? 'checked' : ''}" style="width:20px;height:20px;">${icons.check(11)}</span>
                    <span class="check-item-title">${esc(w.name)}</span>
                    <span class="check-item-right">${esc(w.dose)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          <p style="margin-top:12px; font-size:12px; color:var(--text-muted); font-style:italic;">
            Do not count warm-up sets as working sets.
          </p>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">3–4 Times Weekly</div>
              <h2 class="card-title">Posture &amp; Mobility</h2>
            </div>
            <span class="pill pill-veg mono">${mobilityDoneCount}/${workout.postureMobility.length}</span>
          </div>
          <div class="check-list">
            ${workout.postureMobility
              .map((m) => {
                const checked = Boolean(log.mobilityDone?.[m.id]);
                return `
                  <button type="button" class="check-item ${checked ? 'checked' : ''}" data-action="toggle-mobility" data-id="${esc(m.id)}">
                    <span class="check-circle ${checked ? 'checked' : ''}" style="width:20px;height:20px;">${icons.check(11)}</span>
                    <span class="check-item-title">${esc(m.name)}</span>
                    <span class="check-item-right">${m.sets} × ${esc(m.dose)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          <p style="margin-top:12px; font-size:12px; color:var(--text-muted); font-style:italic;">
            Focus on controlled movement and comfortable ranges.
          </p>
        </div>
      </section>

      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-label">Structure &amp; Recovery</div>
            <h2 class="card-title">Daily Routine (6:30 AM – 10:30 PM)</h2>
          </div>
          <span class="pill pill-gold mono">7–9 hrs sleep</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:10px;">
          ${workout.dailyRoutine
            .map(
              (r) => `
            <div style="padding:12px 14px; border-radius:11px; background:rgba(255,255,255,0.025); border:1px solid var(--border);">
              <div class="mono" style="font-size:11px; color:var(--gold-light); margin-bottom:4px;">${esc(r.time)}</div>
              <div style="font-size:13px; color:var(--text-primary);">${esc(r.activity)}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  } else if (activeSubTab === 'progression') {
    bodyHTML = `
      <!-- Interactive 12-Week Selector -->
      <div class="card card-gold" style="margin-bottom:20px;">
        <div class="card-header" style="margin-bottom:14px;">
          <div>
            <div class="card-label">Phase 1 · 3-Month Periodization (90 Days / 12 Weeks)</div>
            <h2 class="card-title">Training Progression Roadmap</h2>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="mono" style="font-size:12px; color:var(--text-muted);">Week</span>
            <select class="inline-select inline-select-sm mono" data-action="set-workout-week">
              ${Array.from({ length: workout.meta.durationWeeks || 12 }, (_, i) => i + 1)
                .map((w) => `<option value="${w}" ${w === workout.meta.currentWeek ? 'selected' : ''}>Wk ${w}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="progression-grid">
          ${workout.progressionPhases
            .map((p) => {
              const isActive = p.id === phase.id;
              return `
                <article
                  class="phase-card ${isActive ? 'active' : ''}"
                  data-action="select-progression-phase"
                  data-week="${p.startWeek}"
                  role="button"
                  tabindex="0"
                >
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                    <span class="mono" style="font-size:11px; color:var(--gold-light);">${esc(p.range)}</span>
                    ${isActive ? `<span class="pill pill-gold" style="padding:1px 7px; font-size:9.5px;">Active</span>` : ''}
                  </div>
                  <div class="serif" style="font-size:21px; color:var(--text-primary); margin-bottom:8px;">${esc(p.name)}</div>
                  <ul class="highlight-list" style="margin-top:0;">
                    ${p.bullets.map((b) => `<li style="font-size:12px;">${esc(b)}</li>`).join('')}
                  </ul>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>

      <section class="tables-two-col">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Execution Standard</div>
              <h2 class="card-title">Progressive Overload Rules</h2>
            </div>
          </div>
          <ul class="highlight-list" style="margin-top:0;">
            ${workout.overloadRules.map((r) => `<li>${esc(r)}</li>`).join('')}
          </ul>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Focus Areas</div>
              <h2 class="card-title">7 Transformation Priorities</h2>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:7px;">
            ${workout.priorities
              .map(
                (p, i) => `
              <div style="display:flex; gap:10px; align-items:flex-start; font-size:13px; color:var(--text-secondary);">
                <span class="mono" style="color:var(--gold); font-size:11px; padding-top:2px;">0${i + 1}</span>
                <span>${esc(p)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="tables-two-col">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Every 4 Weeks · Morning Conditions</div>
              <h2 class="card-title">Monthly Progress Tracking</h2>
            </div>
          </div>
          <table class="lux-table">
            <thead>
              <tr>
                <th>Measurement</th>
                <th>Starting</th>
                <th>Cadence</th>
              </tr>
            </thead>
            <tbody>
              ${workout.monthlyTracking
                .map(
                  (m) => `
                <tr>
                  <td>${esc(m.metric)}</td>
                  <td class="mono" style="color:var(--gold-light);">${esc(m.start)}</td>
                  <td>${esc(m.cadence)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <p style="margin-top:12px; font-size:12px; color:var(--text-muted);">
            Take front, side and back progress photos every 4 weeks using similar lighting, distance and posture.
          </p>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Longevity &amp; Liver Health</div>
              <h2 class="card-title">Recovery &amp; Safety Notes</h2>
            </div>
          </div>
          <ul class="highlight-list" style="margin-top:0;">
            ${workout.safetyNotes.map((s) => `<li>${esc(s)}</li>`).join('')}
          </ul>
        </div>
      </section>

      <section class="quote-callout">
        <div class="card-label" style="color:var(--gold); margin-bottom:10px;">Phase 1 · 3-Month Objective</div>
        <blockquote>“${esc(workout.meta.objective)}”</blockquote>
      </section>
    `;
  }

  return `
    <div class="page-header">
      <div>
        <div class="page-kicker">${esc(workout.meta.title)} · 6 Days / Week</div>
        <h1 class="page-title">Workout Plan</h1>
        <p class="page-subtitle">
          ${esc(workout.meta.primaryGoal)} · Daily steps target: <strong class="mono" style="color:var(--text-primary);">${formatNumber(workout.meta.stepsMin)}–${formatNumber(workout.meta.stepsMax)}</strong>.
        </p>
      </div>
      <div class="filter-pills no-print">
        <button type="button" class="filter-pill ${activeSubTab === 'session' ? 'active' : ''}" data-action="set-workout-tab" data-tab="session">Today's Session</button>
        <button type="button" class="filter-pill ${activeSubTab === 'split' ? 'active' : ''}" data-action="set-workout-tab" data-tab="split">Weekly Split</button>
        <button type="button" class="filter-pill ${activeSubTab === 'prs' ? 'active' : ''}" data-action="set-workout-tab" data-tab="prs">PRs &amp; Charts</button>
        <button type="button" class="filter-pill ${activeSubTab === 'mobility' ? 'active' : ''}" data-action="set-workout-tab" data-tab="mobility">Warm-up &amp; Mobility</button>
        <button type="button" class="filter-pill ${activeSubTab === 'progression' ? 'active' : ''}" data-action="set-workout-tab" data-tab="progression">Progression &amp; Guide</button>
      </div>
    </div>

    ${bodyHTML}
  `;
}
