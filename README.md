# myFitness — Physique Transformation Studio

Personal dynamic fitness, nutrition, and liver-health tracker built with **Vite + vanilla JavaScript** in a dark obsidian and champagne-gold editorial aesthetic.

## Features

- **Dashboard** — Calorie ring & macro bars (logged vs planned vs target), animated hydration vessel, cooking oil stepper, liver-rules adherence, twin-pillar Diet & Workout summaries, **90-day streak heatmap**, and daily journal.
- **Diet Plan** — Dedicated meal card grid with Veg/Non-Veg toggle, Office Day pack-and-carry mode, filters, and a rich **Meal Detail popup** (itemized portions, live macro split, swap Veg/Non-Veg, reorder, edit, delete, add meals).
- **Weekly Rotation** — Customizable Mon–Sun diet mode, lunch/dinner protein picks, and office-day flags.
- **Recipes & Pantry** — Editable Breakfast Shake & ABC Blend formulas, daily nuts & seeds weights, measurement rules, and micronutrient benchmarks.
- **Workout Plan (Phase 1 · 3-Month / 12-Week Programme)** — Complete 6-day split + Sunday recovery, **Daily Steps tracker**, HIIT & steady cardio, expanded Abs split, warm-up & mobility checklists, **12-week periodization roadmap**, progressive overload rules, **PRs & Volume Charts** (Est. 1RM curve + weekly volume bars), and distraction-free **Live Gym Mode** with circular rest timer & harmonic Web Audio chime.
- **Protocol & Health** — 90-day body targets, weight/waist/belly SVG trend charts with 7-day rolling average, 10 fatty liver nutrition rules, supplement plan, and 21-day review checklist.
- **Google Sheets Cloud Sync** — Offline-first `localStorage` persistence with optional two-way sync via Google Apps Script (`google-sheets/Code.gs`) creating 7 structured tabs (`Daily_Nutrition`, `Workout_Logs`, `Measurements`, `Exercise_PRs`, `Diet_Plan`, `Workout_Plan`, `App_State_Backup`).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`.

## Production Build

```bash
npm run build
npm run preview
```

## Google Sheets Setup

1. Create a blank Google Sheet and open **Extensions → Apps Script**.
2. Paste the contents of `google-sheets/Code.gs` and save.
3. Click **Deploy → New deployment → Web app** (*Execute as:* **Me**, *Who has access:* **Anyone**).
4. Paste the `/exec` URL into **Plan Settings → Google Sheets Integration**, save, test, and push.

