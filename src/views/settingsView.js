import { icons } from '../utils/icons.js';
import { esc, macroCalories, formatNumber } from '../utils/helpers.js';

export function renderSettingsView(state, sheetsConfig = {}, sheetsStatus = {}) {
  const t = state.targets;
  const b = state.baseline;
  const m = state.meta;
  const macroSum = macroCalories(t.protein, t.carbs, t.fat);

  const isConnected = Boolean(sheetsConfig.webAppUrl);
  const statusKind = sheetsStatus.state === 'syncing'
    ? 'pill-gold'
    : sheetsStatus.state === 'error'
      ? 'pill-nonveg'
      : isConnected
        ? 'pill-veg'
        : '';
  const statusLabel = sheetsStatus.state === 'syncing'
    ? 'Syncing…'
    : sheetsStatus.state === 'error'
      ? 'Sync Error'
      : isConnected
        ? (sheetsConfig.sheetName ? `Connected · ${sheetsConfig.sheetName}` : 'Connected')
        : 'Not Connected';
  const lastSyncText = sheetsConfig.lastSyncedAt
    ? new Date(sheetsConfig.lastSyncedAt).toLocaleString()
    : 'Never synced yet';

  return `
    <div class="page-header">
      <div>
        <div class="page-kicker">Dynamic Configuration &amp; Cloud Backup</div>
        <h1 class="page-title">Plan Settings</h1>
        <p class="page-subtitle">
          Sync all nutrition logs, workouts, measurements, and plan edits directly to your own private Google Sheet.
        </p>
      </div>
    </div>

    <!-- Google Sheets Cloud Sync -->
    <section class="card card-gold" style="margin-bottom:24px;">
      <div class="card-header">
        <div>
          <div class="card-label">Live Two-Way Sync · Zero Backend Needed</div>
          <h2 class="card-title">Google Sheets Integration</h2>
        </div>
        <span class="pill ${statusKind}">${esc(statusLabel)}</span>
      </div>

      <form id="sheetsConfigForm">
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="sheets-url">Google Apps Script Web App URL</label>
            <input
              id="sheets-url"
              name="webAppUrl"
              class="input-luxury mono"
              placeholder="https://script.google.com/macros/s/.../exec"
              value="${esc(sheetsConfig.webAppUrl || '')}"
            />
          </div>
          <div class="form-field">
            <label class="form-label" for="sheets-token">Optional Secret Token</label>
            <input
              id="sheets-token"
              name="token"
              type="password"
              class="input-luxury mono"
              placeholder="Leave blank if unset in Code.gs"
              value="${esc(sheetsConfig.token || '')}"
            />
          </div>
          <div class="form-field" style="justify-content:flex-end;">
            <label style="display:inline-flex; align-items:center; gap:9px; font-size:13px; color:var(--text-secondary); cursor:pointer; padding-bottom:9px;">
              <input type="checkbox" name="autoSync" ${sheetsConfig.autoSync !== false ? 'checked' : ''} style="accent-color:var(--gold);" />
              Auto-sync changes to Google Sheet (2.5s debounce)
            </label>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:16px;">
          <button type="submit" class="btn btn-gold">${icons.check(14)} Save Connection</button>
          <button type="button" class="btn" data-action="sheets-test">Test Connection</button>
          <button type="button" class="btn" data-action="sheets-push">${icons.upload(14)} Push Now</button>
          <button type="button" class="btn" data-action="sheets-pull">${icons.download(14)} Pull from Sheet</button>
          <button type="button" class="btn btn-ghost" data-action="sheets-copy-script">Copy Apps Script (Code.gs)</button>
          ${sheetsConfig.sheetUrl ? `<a class="btn btn-ghost" href="${esc(sheetsConfig.sheetUrl)}" target="_blank" rel="noopener">Open Sheet ↗</a>` : ''}
        </div>
      </form>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; margin-top:14px; padding-top:12px; border-top:1px solid var(--border); font-size:12px; color:var(--text-muted);">
        <span>Last synced: <strong class="mono" style="color:var(--text-secondary);">${esc(lastSyncText)}</strong></span>
        ${sheetsStatus.message ? `<span style="color:${sheetsStatus.state === 'error' ? '#e4a3a0' : 'var(--sage)'};">${esc(sheetsStatus.message)}</span>` : ''}
      </div>

      <details style="margin-top:14px;">
        <summary style="cursor:pointer; font-size:12.5px; color:var(--gold-light); font-weight:500;">
          2-Minute Setup Guide (7 tabs auto-created)
        </summary>
        <div style="margin-top:10px; font-size:12.5px; color:var(--text-secondary); line-height:1.7;">
          <ol style="margin:0; padding-left:20px;">
            <li>Create a new blank Google Sheet (e.g., <strong>FORM 90 Transformation</strong>).</li>
            <li>Inside the Sheet, open <strong>Extensions → Apps Script</strong>.</li>
            <li>Click <strong>Copy Apps Script (Code.gs)</strong> above (also saved at <code>google-sheets/Code.gs</code>), replace the sample code, and Save.</li>
            <li>Click <strong>Deploy → New deployment → Web app</strong> (Execute as: <em>Me</em> · Who has access: <em>Anyone</em>).</li>
            <li>Authorize permissions, copy the <strong>Web app URL</strong>, paste it above, and click <strong>Save Connection → Push Now</strong>.</li>
          </ol>
          <p style="margin-top:8px; color:var(--text-muted);">
            Tabs created automatically: <code>Daily_Nutrition</code>, <code>Workout_Logs</code>, <code>Measurements</code>, <code>Exercise_PRs</code>, <code>Diet_Plan</code>, <code>Workout_Plan</code>, and <code>App_State_Backup</code>.
          </p>
        </div>
      </details>
    </section>

    <section class="tables-two-col">
      <!-- Daily Nutrition Targets -->
      <div class="card card-gold">
        <div class="card-header">
          <div>
            <div class="card-label">Live Recalibration</div>
            <h2 class="card-title">Daily Nutrition Targets</h2>
          </div>
          <span class="pill pill-gold mono">Macro-sum: ${formatNumber(macroSum)} kcal</span>
        </div>

        <form id="targetsForm">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Calorie Target (kcal)</label>
              <input name="calories" type="number" min="1000" step="10" class="input-luxury mono" value="${t.calories}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Protein Target (g)</label>
              <input name="protein" type="number" min="40" step="1" class="input-luxury mono" value="${t.protein}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Carbs Target (g)</label>
              <input name="carbs" type="number" min="0" step="1" class="input-luxury mono" value="${t.carbs}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Fat Target (g)</label>
              <input name="fat" type="number" min="20" step="1" class="input-luxury mono" value="${t.fat}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Fibre Min (g)</label>
              <input name="fibreMin" type="number" min="10" step="1" class="input-luxury mono" value="${t.fibreMin}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Fibre Max (g)</label>
              <input name="fibreMax" type="number" min="15" step="1" class="input-luxury mono" value="${t.fibreMax}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Water Goal (Litres)</label>
              <input name="waterGoalL" type="number" min="1" max="8" step="0.1" class="input-luxury mono" value="${t.waterGoalL}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Water Range (L)</label>
              <div style="display:flex; gap:8px;">
                <input name="waterMinL" type="number" step="0.1" class="input-luxury mono" style="width:100%;" value="${t.waterMinL}" />
                <input name="waterMaxL" type="number" step="0.1" class="input-luxury mono" style="width:100%;" value="${t.waterMaxL}" />
              </div>
            </div>
          </div>

          <p style="margin-top:14px; font-size:12px; color:var(--text-muted); line-height:1.55;">
            ${esc(t.note)}
          </p>

          <div style="margin-top:18px; display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-gold">${icons.check(15)} Save Targets</button>
          </div>
        </form>
      </div>

      <!-- Baseline & Schedule -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-label">Profile &amp; Timeline</div>
            <h2 class="card-title">Body Baseline &amp; Routine</h2>
          </div>
        </div>

        <form id="baselineForm">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Phase 1 Start Date</label>
              <input name="startDate" type="date" class="input-luxury mono" value="${esc(m.startDate)}" required />
            </div>
            <div class="form-field">
              <label class="form-label">Height</label>
              <input name="height" class="input-luxury mono" value="${esc(b.height)}" />
            </div>
            <div class="form-field">
              <label class="form-label">Start Weight (kg)</label>
              <input name="weight" type="number" step="0.1" class="input-luxury mono" value="${b.weight}" />
            </div>
            <div class="form-field">
              <label class="form-label">Start Biceps (in)</label>
              <input name="biceps" type="number" step="0.1" class="input-luxury mono" value="${b.biceps}" />
            </div>
            <div class="form-field">
              <label class="form-label">Start Waist (in)</label>
              <input name="waist" type="number" step="0.1" class="input-luxury mono" value="${b.waist}" />
            </div>
            <div class="form-field">
              <label class="form-label">Start Belly (in)</label>
              <input name="belly" type="number" step="0.1" class="input-luxury mono" value="${b.belly}" />
            </div>
            <div class="form-field">
              <label class="form-label">Wake-up Time</label>
              <input name="wakeUp" class="input-luxury mono" value="${esc(b.wakeUp)}" />
            </div>
            <div class="form-field">
              <label class="form-label">Bedtime</label>
              <input name="bedtime" class="input-luxury mono" value="${esc(b.bedtime)}" />
            </div>
            <div class="form-field full">
              <label class="form-label">Gym Timing Window</label>
              <input name="gymTiming" class="input-luxury mono" value="${esc(b.gymTiming)}" />
            </div>
          </div>

          <div style="margin-top:18px; display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-gold">${icons.check(15)} Update Baseline</button>
          </div>
        </form>
      </div>
    </section>

    <!-- Data Management -->
    <section class="card">
      <div class="card-header">
        <div>
          <div class="card-label">Local-First Privacy</div>
          <h2 class="card-title">Backup, Restore &amp; Reset</h2>
        </div>
        <span class="pill pill-veg">Saved in Browser</span>
      </div>
      <p style="font-size:13px; color:var(--text-secondary); margin-bottom:18px; max-width:68ch;">
        All meals, customizations, hydration logs, rotation overrides, and body measurements stay privately in your browser's local storage. Export a JSON snapshot anytime before major updates.
      </p>
      <div style="display:flex; flex-wrap:wrap; gap:12px;">
        <button class="btn" data-action="export-json">${icons.download(15)} Export Plan Backup (.json)</button>
        <label class="btn" style="cursor:pointer;">
          ${icons.upload(15)} Import Backup
          <input type="file" accept="application/json,.json" data-action="import-json" style="display:none;" />
        </label>
        <button class="btn btn-danger" data-action="request-reset">${icons.refresh(15)} Reset to Phase 1 Default</button>
      </div>
    </section>
  `;
}

