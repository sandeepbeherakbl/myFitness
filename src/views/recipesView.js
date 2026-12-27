import { icons } from '../utils/icons.js';
import { esc } from '../utils/helpers.js';

export function renderRecipesView(state) {
  return `
    <div class="page-header">
      <div>
        <div class="page-kicker">Formulations &amp; Precision</div>
        <h1 class="page-title">Recipes &amp; Pantry</h1>
        <p class="page-subtitle">
          Tune ingredient quantities dynamically as you refine your plan. Every weight, seed and micronutrient benchmark lives here.
        </p>
      </div>
    </div>

    <!-- Signature Daily Recipes -->
    <section class="recipes-grid">
      ${state.recipes
        .map(
          (recipe) => `
        <article class="card card-gold">
          <div class="card-header">
            <div>
              <div class="card-label">${esc(recipe.frequency)} · ${esc(recipe.time)}</div>
              <h2 class="card-title" style="font-size:26px;">${esc(recipe.name)}</h2>
            </div>
            <span class="pill pill-gold">${icons.cup(12)} Formula</span>
          </div>

          <p style="font-size:13px; color:var(--text-secondary); margin-bottom:14px;">${esc(recipe.summary)}</p>
          <div class="pill mono" style="margin-bottom:14px; font-size:11px;">${esc(recipe.estimateNote)}</div>

          <div>
            ${recipe.ingredients
              .map(
                (ing) => `
              <div class="ingredient-row">
                <span class="ingredient-name">${esc(ing.name)}</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  class="input-luxury mono"
                  style="padding:6px 10px; text-align:right;"
                  value="${ing.qty}"
                  data-action="recipe-qty"
                  data-recipe-id="${esc(recipe.id)}"
                  data-ing-id="${esc(ing.id)}"
                  aria-label="${esc(ing.name)} quantity"
                />
                <span class="ingredient-unit">${esc(ing.unit)}</span>
                <button
                  class="btn-icon danger"
                  style="width:28px;height:28px;"
                  data-action="remove-recipe-ing"
                  data-recipe-id="${esc(recipe.id)}"
                  data-ing-id="${esc(ing.id)}"
                  title="Remove ingredient"
                >
                  ${icons.close(13)}
                </button>
              </div>
            `
              )
              .join('')}
          </div>

          <form
            data-action="add-recipe-ing-form"
            data-recipe-id="${esc(recipe.id)}"
            class="recipe-add-form"
          >
            <input name="name" class="input-luxury" style="padding:7px 10px; font-size:12.5px;" placeholder="Add ingredient..." required />
            <input name="qty" type="number" min="0" step="1" class="input-luxury mono" style="padding:7px 8px; font-size:12.5px;" placeholder="Qty" required />
            <input name="unit" class="input-luxury mono" style="padding:7px 8px; font-size:12.5px;" value="g" required />
            <button type="submit" class="btn btn-sm btn-gold" title="Add ingredient">${icons.plus(14)}</button>
          </form>

          <ul class="highlight-list">
            ${recipe.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
          </ul>
        </article>
      `
        )
        .join('')}
    </section>

    <!-- Nuts & Seeds + Measurement Rules -->
    <section class="tables-two-col">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-label">Calorie-Included Micronutrient Base</div>
            <h2 class="card-title">Daily Nuts &amp; Seeds</h2>
          </div>
          <span class="pill pill-veg">Editable g</span>
        </div>
        <div style="overflow-x:auto;">
          <table class="lux-table">
            <thead>
              <tr>
                <th>Item</th>
                <th style="width:94px;">Quantity</th>
                <th>Key Nutrients</th>
                <th>Timing</th>
              </tr>
            </thead>
            <tbody>
              ${state.nutsAndSeeds
                .map(
                  (n) => `
                <tr>
                  <td>${esc(n.name)}</td>
                  <td>
                    <div style="display:flex; align-items:center; gap:5px;">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        class="input-luxury mono"
                        style="width:58px; padding:4px 7px; font-size:12px; text-align:right;"
                        value="${n.qty}"
                        data-action="nut-qty"
                        data-nut-id="${esc(n.id)}"
                      />
                      <span class="mono" style="font-size:11px; color:var(--text-muted);">${esc(n.unit)}</span>
                    </div>
                  </td>
                  <td>${esc(n.nutrients)}</td>
                  <td style="font-size:12px; color:var(--text-muted);">${esc(n.where)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-label">Weighing Standards</div>
            <h2 class="card-title">Measurement Instructions</h2>
          </div>
          <span class="pill pill-gold">${icons.scale(12)} Raw vs Cooked</span>
        </div>
        <table class="lux-table">
          <thead>
            <tr>
              <th>Food Item</th>
              <th>Measurement Rule</th>
            </tr>
          </thead>
          <tbody>
            ${state.measurementRules
              .map(
                (r) => `
              <tr>
                <td>${esc(r.item)}</td>
                <td>${esc(r.rule)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Micronutrient Benchmarks -->
    <section class="card" style="margin-bottom:24px;">
      <div class="card-header">
        <div>
          <div class="card-label">Planning Benchmarks</div>
          <h2 class="card-title">Daily Micronutrient Targets</h2>
        </div>
        <span class="pill">Food-First</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="lux-table">
          <thead>
            <tr>
              <th>Micronutrient</th>
              <th>Daily Benchmark</th>
              <th>Primary Food Sources</th>
            </tr>
          </thead>
          <tbody>
            ${state.micronutrients
              .map(
                (m) => `
              <tr>
                <td>${esc(m.name)}</td>
                <td class="mono" style="color:var(--gold-light);">${esc(m.benchmark)}</td>
                <td>${esc(m.sources)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <p style="margin-top:14px; font-size:12px; color:var(--text-muted);">
        These are planning benchmarks. The menu is not guaranteed to meet every micronutrient target without detailed food-composition calculations.
      </p>
    </section>

    <!-- Skin-Support Nutrition + Budget Planning -->
    <section class="tables-two-col">
      ${state.skinSupport ? `
        <div class="card card-gold">
          <div class="card-header">
            <div>
              <div class="card-label">Daily Habits &amp; Antioxidants</div>
              <h2 class="card-title">Skin-Support Nutrition</h2>
            </div>
            <span class="pill pill-veg">SPF 30–50 Daily</span>
          </div>
          <table class="lux-table" style="margin-bottom:14px;">
            <thead>
              <tr>
                <th>Food / Habit</th>
                <th>Daily Approach</th>
              </tr>
            </thead>
            <tbody>
              ${state.skinSupport.foods
                .map(
                  (f) => `
                <tr>
                  <td>${esc(f.food)}</td>
                  <td style="color:var(--text-secondary);">${esc(f.qty)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <ul class="highlight-list" style="margin-top:0;">
            ${state.skinSupport.reminders.map((r) => `<li>${esc(r)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      ${state.budgetPlan ? `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-label">Indian Diet Cost Control</div>
              <h2 class="card-title">Budget Planning</h2>
            </div>
            <span class="pill pill-gold mono">${esc(state.budgetPlan.targetMonthly)} / mo</span>
          </div>
          <table class="lux-table" style="margin-bottom:14px;">
            <thead>
              <tr>
                <th>Item</th>
                <th>Reference Price</th>
              </tr>
            </thead>
            <tbody>
              ${state.budgetPlan.prices
                .map(
                  (p) => `
                <tr>
                  <td>${esc(p.item)}</td>
                  <td class="mono" style="color:var(--gold-light);">${esc(p.price)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <ul class="highlight-list" style="margin-top:0;">
            ${state.budgetPlan.tips.map((t) => `<li>${esc(t)}</li>`).join('')}
          </ul>
          <p style="margin-top:12px; font-size:12px; color:var(--text-muted);">
            Check against actual local prices and your final weekly quantities.
          </p>
        </div>
      ` : ''}
    </section>
  `;
}

