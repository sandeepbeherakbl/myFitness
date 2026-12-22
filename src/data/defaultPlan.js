export const SCHEMA_VERSION = 6;
export const DEFAULT_START_DATE = '2027-01-04';

import { createDefaultWorkoutPlan } from './defaultWorkout.js';

export const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export function createDefaultPlan() {
  return {
    schemaVersion: SCHEMA_VERSION,
    meta: {
      brandName: 'myFitness',
      phaseTitle: 'Phase 1',
      phaseSubtitle: 'Fat Loss · Muscle Retention · Liver Health',
      startDate: DEFAULT_START_DATE,
      durationDays: 90,
      reviewCycleDays: 21,
      objective:
        'The objective is not simply to become lighter. It is to become stronger, healthier and more muscular.'
    },
    baseline: {
      weight: 86,
      height: `5'8"`,
      biceps: 13,
      waist: 38,
      belly: 41,
      gymTiming: '5:00 PM – 7:00 PM',
      wakeUp: '6:30 AM',
      bedtime: '10:30 PM'
    },
    progressTargets: [
      {
        id: 'weight',
        label: 'Body Weight',
        unit: 'kg',
        start: 86,
        targetLow: 80,
        targetHigh: 82,
        targetLabel: '80–82 kg',
        direction: 'down'
      },
      {
        id: 'waist',
        label: 'Waist',
        unit: 'in',
        start: 38,
        targetLow: 35.5,
        targetHigh: 37,
        targetLabel: '35.5–37 in',
        direction: 'down'
      },
      {
        id: 'belly',
        label: 'Belly',
        unit: 'in',
        start: 41,
        targetLow: 38.5,
        targetHigh: 40,
        targetLabel: '38.5–40 in',
        direction: 'down'
      },
      {
        id: 'biceps',
        label: 'Biceps',
        unit: 'in',
        start: 13,
        targetLow: 13,
        targetHigh: 13.75,
        targetLabel: 'Maintain or increase',
        direction: 'up'
      }
    ],
    targets: {
      calories: 2350,
      protein: 155,
      carbs: 265,
      fat: 70,
      fibreMin: 30,
      fibreMax: 38,
      waterMinL: 2.5,
      waterMaxL: 3.5,
      waterGoalL: 3.0,
      note: 'Macro-derived calories are approximately 2,310 kcal (P×4 + C×4 + F×9). The small difference from the practical calorie target is due to rounding and food-label variation. Start at ~2,350 kcal and review 7-day average body weight after 21 days.'
    },
    meals: [
      {
        id: 'wake-water',
        time: '6:30 AM',
        sortMinutes: 390,
        title: 'Wake Up Hydration',
        category: 'hydration',
        isWorkout: false,
        officePack: false,
        vegText: '300–400 ml water',
        nonVegText: '300–400 ml water',
        sameBoth: true,
        vegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
        nonVegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
        waterBonusMl: 350,
        notes: 'Room-temperature or lukewarm water immediately after waking.'
      },
      {
        id: 'black-coffee',
        time: '6:45 AM',
        sortMinutes: 405,
        title: 'Black Coffee',
        category: 'beverage',
        isWorkout: false,
        officePack: false,
        vegText: '150–200 ml, no sugar',
        nonVegText: '150–200 ml, no sugar',
        sameBoth: true,
        vegMacros: { kcal: 5, protein: 0, carbs: 1, fat: 0, fibre: 0 },
        nonVegMacros: { kcal: 5, protein: 0, carbs: 1, fat: 0, fibre: 0 },
        waterBonusMl: 0,
        notes: 'Zero sugar, honey, creamer or syrups.'
      },
      {
        id: 'breakfast-shake',
        time: '7:00 AM',
        sortMinutes: 420,
        title: 'Breakfast Shake',
        category: 'meal',
        isWorkout: false,
        officePack: false,
        recipeId: 'breakfast-shake',
        vegText: '250 ml toned milk + 40 g oats + 100 g banana + 10 g almonds + 5 g walnuts + 5 g chia',
        nonVegText: '250 ml toned milk + 40 g oats + 100 g banana + 10 g almonds + 5 g walnuts + 5 g chia',
        sameBoth: true,
        vegMacros: { kcal: 455, protein: 17, carbs: 60, fat: 18, fibre: 8.5 },
        nonVegMacros: { kcal: 455, protein: 17, carbs: 60, fat: 18, fibre: 8.5 },
        waterBonusMl: 0,
        notes: 'Blend everything together. No added sugar, honey or syrup. Oats measured dry.'
      },
      {
        id: 'abc-blend',
        time: '9:30 AM',
        sortMinutes: 570,
        title: 'ABC Blend',
        category: 'blend',
        isWorkout: false,
        officePack: false,
        recipeId: 'abc-blend',
        vegText: '50 g apple + 50 g beetroot + 50 g carrot + water (whole, unstrained)',
        nonVegText: '50 g apple + 50 g beetroot + 50 g carrot + water (whole, unstrained)',
        sameBoth: true,
        vegMacros: { kcal: 70, protein: 1.5, carbs: 17, fat: 0.3, fibre: 3 },
        nonVegMacros: { kcal: 70, protein: 1.5, carbs: 17, fat: 0.3, fibre: 3 },
        waterBonusMl: 150,
        notes: 'Blend whole without straining to retain pulp and fibre. Nutritious addition, not a liver detox.'
      },
      {
        id: 'protein-snack',
        time: '10:30 AM',
        sortMinutes: 630,
        title: 'Protein Snack',
        category: 'snack',
        isWorkout: false,
        officePack: true,
        vegText: '150 g low-fat paneer + cucumber',
        nonVegText: '2 whole eggs + 3 egg whites + 150 g guava',
        sameBoth: false,
        vegMacros: { kcal: 265, protein: 28, carbs: 8, fat: 13, fibre: 1.5 },
        nonVegMacros: { kcal: 295, protein: 24, carbs: 23, fat: 10.5, fibre: 8 },
        waterBonusMl: 0,
        notes: 'Carry in container on office days (10 AM–2 PM). Reconcile paneer/egg label macros.'
      },
      {
        id: 'lunch',
        time: '1:00 PM',
        sortMinutes: 780,
        title: 'Lunch',
        category: 'meal',
        isWorkout: false,
        officePack: true,
        rotationSlot: 'lunch',
        vegText: '70 g dry soy chunks + 100 g cooked dal + 100 g cooked rice + 200 g vegetables',
        nonVegText: '180 g raw chicken + 100 g cooked dal + 100 g cooked rice + 200 g vegetables',
        sameBoth: false,
        vegMacros: { kcal: 580, protein: 44, carbs: 76, fat: 9, fibre: 10 },
        nonVegMacros: { kcal: 555, protein: 46, carbs: 58, fat: 14, fibre: 7 },
        waterBonusMl: 0,
        notes: 'Rice & dal measured after cooking. Soy chunks measured dry. Chicken/fish measured raw. Measure oil separately.'
      },
      {
        id: 'pre-workout',
        time: '4:15 PM',
        sortMinutes: 975,
        title: 'Pre-Workout',
        category: 'snack',
        isWorkout: false,
        officePack: true,
        vegText: '1 banana + 20 g roasted chana',
        nonVegText: '1 banana + 20 g roasted chana',
        sameBoth: true,
        vegMacros: { kcal: 175, protein: 5, carbs: 36, fat: 1.5, fibre: 4.5 },
        nonVegMacros: { kcal: 175, protein: 5, carbs: 36, fat: 1.5, fibre: 4.5 },
        waterBonusMl: 0,
        notes: 'Keep ready ahead of time so you never enter the 5 PM session under-fueled.'
      },
      {
        id: 'workout',
        time: '5:00 PM – 7:00 PM',
        sortMinutes: 1020,
        title: 'Strength Training',
        category: 'training',
        isWorkout: true,
        officePack: false,
        vegText: 'Progressive resistance training (Workout plan coming next)',
        nonVegText: 'Progressive resistance training (Workout plan coming next)',
        sameBoth: true,
        vegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
        nonVegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
        waterBonusMl: 0,
        notes: 'Sip water steadily between sets. Focus on gradual strength progression.'
      },
      {
        id: 'dinner',
        time: '7:30 PM',
        sortMinutes: 1170,
        title: 'Post-Workout Dinner',
        category: 'meal',
        isWorkout: false,
        officePack: false,
        rotationSlot: 'dinner',
        vegText: '150–180 g paneer + 60 g atta + 200 g vegetables',
        nonVegText: '180 g raw chicken or fish + 60 g atta + 200 g vegetables',
        sameBoth: false,
        vegMacros: { kcal: 555, protein: 37, carbs: 49, fat: 21, fibre: 6 },
        nonVegMacros: { kcal: 525, protein: 42, carbs: 49, fat: 16, fibre: 6 },
        waterBonusMl: 0,
        notes: 'Atta measured dry. Chicken/fish measured raw. Measure cooking oil separately. Reconcile paneer label macros.'
      },
      {
        id: 'final-snack',
        time: '9:15 PM',
        sortMinutes: 1275,
        title: 'Final Snack',
        category: 'snack',
        isWorkout: false,
        officePack: false,
        vegText: '200 g high-protein strained curd + 5 g ground flaxseed',
        nonVegText: '200 g high-protein curd + 5 g ground flaxseed',
        sameBoth: false,
        vegMacros: { kcal: 195, protein: 20, carbs: 9, fat: 8, fibre: 1.5 },
        nonVegMacros: { kcal: 195, protein: 20, carbs: 9, fat: 8, fibre: 1.5 },
        waterBonusMl: 0,
        notes: 'Slow-digesting casein protein + ALA omega-3 before sleep.'
      }
    ],
    weeklyRotation: [
      { dayIndex: 1, day: 'Monday', short: 'Mon', diet: 'veg', lunch: 'Soy chunks', dinner: 'Paneer', officeDay: false },
      { dayIndex: 2, day: 'Tuesday', short: 'Tue', diet: 'nonveg', lunch: 'Chicken', dinner: 'Fish', officeDay: true },
      { dayIndex: 3, day: 'Wednesday', short: 'Wed', diet: 'nonveg', lunch: 'Fish', dinner: 'Chicken', officeDay: false },
      { dayIndex: 4, day: 'Thursday', short: 'Thu', diet: 'nonveg', lunch: 'Chicken', dinner: 'Chicken', officeDay: true },
      { dayIndex: 5, day: 'Friday', short: 'Fri', diet: 'nonveg', lunch: 'Fish', dinner: 'Chicken', officeDay: false },
      { dayIndex: 6, day: 'Saturday', short: 'Sat', diet: 'veg', lunch: 'Soy chunks', dinner: 'Paneer', officeDay: false },
      { dayIndex: 0, day: 'Sunday', short: 'Sun', diet: 'nonveg', lunch: 'Chicken', dinner: 'Fish', officeDay: false }
    ],
    recipes: [
      {
        id: 'breakfast-shake',
        name: 'Breakfast Shake',
        time: '7:00 AM',
        frequency: 'Daily',
        summary: 'Blend everything together. No added sugar, honey or syrup.',
        estimateNote: '440–470 kcal · 16–18 g P · 58–63 g C · 17–19 g F · 8–9 g fibre',
        ingredients: [
          { id: 'bs-milk', name: 'Toned milk', qty: 250, unit: 'ml' },
          { id: 'bs-oats', name: 'Oats (dry)', qty: 40, unit: 'g' },
          { id: 'bs-banana', name: 'Banana', qty: 100, unit: 'g' },
          { id: 'bs-almonds', name: 'Almonds', qty: 10, unit: 'g' },
          { id: 'bs-walnuts', name: 'Walnuts', qty: 5, unit: 'g' },
          { id: 'bs-chia', name: 'Chia seeds', qty: 5, unit: 'g' }
        ],
        highlights: [
          'Sustained morning energy from whole oats',
          'Includes 20 g of your daily nuts & seeds allowance',
          'Zero refined sugar, honey or syrup'
        ]
      },
      {
        id: 'abc-blend',
        name: 'ABC Blend',
        time: '9:30 AM',
        frequency: 'Daily',
        summary: 'Blend all ingredients whole with water — do not strain the pulp.',
        estimateNote: '65–75 kcal · 16–18 g C · ~3 g fibre',
        ingredients: [
          { id: 'abc-apple', name: 'Apple', qty: 50, unit: 'g' },
          { id: 'abc-beet', name: 'Beetroot', qty: 50, unit: 'g' },
          { id: 'abc-carrot', name: 'Carrot', qty: 50, unit: 'g' },
          { id: 'abc-water', name: 'Water', qty: 150, unit: 'ml' }
        ],
        highlights: [
          'Carrot supplies beta-carotene',
          'Beetroot provides dietary nitrates',
          'Apple supplies polyphenols; retaining pulp preserves fibre',
          'Nutritious addition — not a liver detox or tanning treatment'
        ]
      }
    ],
    nutsAndSeeds: [
      { id: 'almonds', name: 'Almonds', qty: 10, unit: 'g', nutrients: 'Vitamin E, magnesium', where: '7:00 AM Shake', kcal: 58, protein: 2.1, carbs: 2.2, fat: 5.0, fibre: 1.2 },
      { id: 'walnuts', name: 'Walnuts', qty: 5, unit: 'g', nutrients: 'Plant omega-3 (ALA)', where: '7:00 AM Shake', kcal: 33, protein: 0.8, carbs: 0.7, fat: 3.3, fibre: 0.3 },
      { id: 'chia', name: 'Chia seeds', qty: 5, unit: 'g', nutrients: 'Fibre, ALA omega-3', where: '7:00 AM Shake', kcal: 24, protein: 0.8, carbs: 2.1, fat: 1.5, fibre: 1.7 },
      { id: 'flax', name: 'Flaxseed (ground)', qty: 5, unit: 'g', nutrients: 'Fibre, ALA omega-3', where: '9:15 PM Curd', kcal: 27, protein: 0.9, carbs: 1.4, fat: 2.1, fibre: 1.4 },
      { id: 'pumpkin', name: 'Pumpkin seeds', qty: 5, unit: 'g', nutrients: 'Zinc, magnesium', where: 'Any meal / snack', kcal: 29, protein: 1.5, carbs: 0.7, fat: 2.5, fibre: 0.3, standalone: true }
    ],
    measurementRules: [
      { item: 'Rice', rule: 'Measured after cooking' },
      { item: 'Soy chunks', rule: 'Measured dry' },
      { item: 'Oats', rule: 'Measured dry' },
      { item: 'Atta', rule: 'Measured dry' },
      { item: 'Chicken & fish', rule: 'Measured raw' },
      { item: 'Dal', rule: 'Measured after cooking' },
      { item: 'Cooking oil', rule: 'Measured separately (teaspoon/scale)' },
      { item: 'ABC ingredients', rule: 'Blended whole, never strained' }
    ],
    micronutrients: [
      { id: 'calcium', name: 'Calcium', benchmark: '1,000 mg', sources: 'Milk, curd, calcium-set tofu' },
      { id: 'magnesium', name: 'Magnesium', benchmark: '340 mg', sources: 'Oats, nuts, seeds' },
      { id: 'zinc', name: 'Zinc', benchmark: '11 mg', sources: 'Soy, pumpkin seeds, eggs' },
      { id: 'iron', name: 'Iron', benchmark: '19 mg', sources: 'Soy, dal, greens' },
      { id: 'potassium', name: 'Potassium', benchmark: '3,500 mg', sources: 'Banana, vegetables, dal' },
      { id: 'vit-c', name: 'Vitamin C', benchmark: '80 mg', sources: 'Guava, amla, citrus' },
      { id: 'vit-b12', name: 'Vitamin B12', benchmark: '2.2 mcg', sources: 'Eggs, fish, chicken, dairy' },
      { id: 'vit-d', name: 'Vitamin D', benchmark: '15 mcg', sources: 'Fortified foods, oily fish' },
      { id: 'folate', name: 'Folate', benchmark: '300 mcg', sources: 'Spinach, legumes' },
      { id: 'vit-e', name: 'Vitamin E', benchmark: '10 mg', sources: 'Almonds, seeds' },
      { id: 'fibre', name: 'Fibre', benchmark: '30–38 g', sources: 'Oats, fruits, vegetables' }
    ],
    liverRules: [
      { id: 'lr-1', text: 'Avoid alcohol completely.' },
      { id: 'lr-2', text: 'Avoid sugary drinks and packaged juices.' },
      { id: 'lr-3', text: 'Minimise sweets, biscuits and bakery products.' },
      { id: 'lr-4', text: 'Avoid frequent deep-fried foods.' },
      { id: 'lr-5', text: 'Prefer whole fruits rather than strained juice.' },
      { id: 'lr-6', text: 'Keep cooking oil strictly measured.' },
      { id: 'lr-7', text: 'Eat vegetables and legumes daily.' },
      { id: 'lr-8', text: 'Avoid aggressive crash diets.' },
      { id: 'lr-9', text: 'Maintain regular exercise and gradual fat loss.' },
      { id: 'lr-10', text: 'Follow up with your doctor for liver & metabolic health assessments.' }
    ],
    supplements: [
      { id: 'sup-whey', name: 'Whey protein', status: 'Not Required', plan: 'Whole-food protein sources cover the 155 g target.' },
      { id: 'sup-creatine', name: 'Creatine monohydrate', status: 'Optional (Clearance)', plan: 'Optional 3 g daily after clinician clearance (check liver history & kidney function).' },
      { id: 'sup-omega3', name: 'Omega-3', status: 'Food First', plan: 'Prefer dietary sources: oily fish, walnuts, chia and flaxseed.' },
      { id: 'sup-multi', name: 'Multivitamin', status: 'Conditional', plan: 'Only if a dietary gap or deficiency is identified.' },
      { id: 'sup-vitd', name: 'Vitamin D', status: 'Conditional', plan: 'Supplement if indicated by clinical blood assessment.' }
    ],
    officeTips: [
      'Carry your 10:30 AM protein snack ready to eat.',
      'Pack your 1:00 PM lunch in a measured meal container.',
      'Keep your 4:15 PM pre-workout banana & chana accessible.',
      'Maintain the exact same 2,350 kcal target.',
      'Avoid skipping lunch and overeating at dinner.'
    ],
    reviewChecklist: [
      'Seven-day average body weight trend',
      'Waist circumference (navel benchmark)',
      'Belly circumference (fullest point)',
      'Biceps measurement (flexed)',
      'Strength progression in key lifts',
      'Daily protein consistency (155 g)',
      'Sleep quality (10:30 PM – 6:30 AM)'
    ],
    dailyLogs: {},
    workout: createDefaultWorkoutPlan(),
    workoutLogs: {},
    exerciseHistory: {},
    exerciseLogHistory: {},
    measurements: [
      {
        id: 'baseline-entry',
        date: DEFAULT_START_DATE,
        weight: 86,
        waist: 38,
        belly: 41,
        biceps: 13,
        sleepHours: 8,
        sleepQuality: 4,
        proteinHit: true,
        notes: 'Phase 1 · Day 1 starting baseline.'
      }
    ],
    lastSavedAt: new Date().toISOString()
  };
}

