export const SCHEMA_VERSION = 9;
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
      phaseSubtitle: '12-Week Fat Loss · Muscle Building · Skin-Support Nutrition',
      startDate: DEFAULT_START_DATE,
      durationDays: 90,
      reviewCycleDays: 21,
      objective:
        'The goal is not simply to weigh less. The goal is to build a stronger, more muscular physique while improving fitness and maintaining sustainable eating habits.'
    },
    baseline: {
      weight: 86,
      height: `5'8"`,
      biceps: 13,
      waist: 38,
      belly: 41,
      gymTiming: '6:00 AM – 8:00 AM',
      wakeUp: '5:15 AM',
      bedtime: '9:45–10:00 PM'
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
      carbs: 260,
      fat: 70,
      fibreMin: 30,
      fibreMax: 38,
      waterMinL: 2.5,
      waterMaxL: 3.5,
      waterGoalL: 3.0,
      note: 'Starting planning targets (~2,350 kcal, 150–160 g protein, ~250–270 g carbs, ~65–75 g fat, 30–38 g fibre). Actual intake depends on paneer fat content, chicken/fish selection, cooking oil, food brands and portion weights. Review weekly weight trend after 2–3 weeks.'
    },
    meals: [
      {
        id: 'wake-water',
        time: '5:15 AM',
        sortMinutes: 315,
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
        notes: 'Hydrate right after waking at 5:15 AM before leaving for the gym.'
      },
      {
        id: 'pre-workout',
        time: '5:20 AM',
        sortMinutes: 320,
        title: 'Pre-Workout',
        category: 'snack',
        isWorkout: false,
        officePack: false,
        vegText: '1 small banana + optional black coffee (no sugar)',
        nonVegText: '1 small banana + optional black coffee (no sugar)',
        sameBoth: true,
        vegMacros: { kcal: 95, protein: 1, carbs: 24, fat: 0.3, fibre: 2.5 },
        nonVegMacros: { kcal: 95, protein: 1, carbs: 24, fat: 0.3, fibre: 2.5 },
        waterBonusMl: 0,
        notes: 'Leave for gym at 5:40 AM. Keep this meal light so you can train comfortably at 6:00 AM.'
      },
      {
        id: 'workout',
        time: '6:00 AM – 8:00 AM',
        sortMinutes: 360,
        title: 'Morning Gym Session',
        category: 'training',
        isWorkout: true,
        officePack: false,
        vegText: 'Strength training + cardio / abs (travel back home 8:00–8:20 AM)',
        nonVegText: 'Strength training + cardio / abs (travel back home 8:00–8:20 AM)',
        sameBoth: true,
        vegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
        nonVegMacros: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 },
        waterBonusMl: 0,
        notes: 'Sip water steadily between sets. Travel back home from 8:00–8:20 AM.'
      },
      {
        id: 'breakfast-shake',
        time: '8:30 AM',
        sortMinutes: 510,
        title: 'Post-Workout Oats Shake',
        category: 'blend',
        isWorkout: false,
        officePack: false,
        recipeId: 'breakfast-shake',
        vegText: '250 ml toned milk + 40 g oats + 80–100 g banana + 5 g almonds + 5 g walnuts + 5 g chia seeds',
        nonVegText: '250 ml toned milk + 40 g oats + 80–100 g banana + 5 g almonds + 5 g walnuts + 5 g chia seeds',
        sameBoth: true,
        vegMacros: { kcal: 420, protein: 16, carbs: 57, fat: 15, fibre: 7.5 },
        nonVegMacros: { kcal: 420, protein: 16, carbs: 57, fat: 15, fibre: 7.5 },
        waterBonusMl: 0,
        notes: 'Blend everything together. No added sugar and no need for additional plain milk separately. Oats measured dry.'
      },
      {
        id: 'skin-protein-meal',
        time: '10:30 AM',
        sortMinutes: 630,
        title: 'ABC Juice + Protein Snack',
        category: 'meal',
        isWorkout: false,
        officePack: true,
        recipeId: 'abc-blend',
        vegText: 'ABC juice (50 g apple + 50 g beetroot + 50 g carrot + water) + 150 g low-fat paneer',
        nonVegText: 'ABC juice (50 g apple + 50 g beetroot + 50 g carrot + water) + 2 whole eggs + 3 egg whites',
        sameBoth: false,
        vegMacros: { kcal: 335, protein: 29.5, carbs: 25, fat: 13.3, fibre: 4.5 },
        nonVegMacros: { kcal: 295, protein: 25.5, carbs: 18, fat: 10.8, fibre: 3 },
        waterBonusMl: 125,
        notes: 'Blend ABC whole with optional lemon juice; drink unstrained with no sugar or honey. Carry protein in a container on office days.'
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
        vegText: '60–70 g dry soy chunks + 120 g cooked rice + 100 g cooked dal + 200 g mixed vegetables + 1 small bowl salad',
        nonVegText: '180 g raw chicken + 120 g cooked rice + 100 g cooked dal + 200 g mixed vegetables + 1 small bowl salad',
        sameBoth: false,
        vegMacros: { kcal: 600, protein: 44, carbs: 81, fat: 9, fibre: 12 },
        nonVegMacros: { kcal: 585, protein: 47, carbs: 63, fat: 14, fibre: 8 },
        waterBonusMl: 0,
        notes: 'Rice & dal measured after cooking; soy chunks measured dry (soak & cook properly); chicken measured raw (grilled/boiled/lightly cooked). Measure oil.'
      },
      {
        id: 'evening-snack',
        time: '4:30 PM',
        sortMinutes: 990,
        title: 'Evening Snack',
        category: 'snack',
        isWorkout: false,
        officePack: true,
        vegText: '25–30 g roasted chana + 1 seasonal fruit (guava, orange or apple)',
        nonVegText: '25–30 g roasted chana + 1 seasonal fruit (guava, orange or apple)',
        sameBoth: true,
        vegMacros: { kcal: 175, protein: 6, carbs: 33, fat: 2, fibre: 7 },
        nonVegMacros: { kcal: 175, protein: 6, carbs: 33, fat: 2, fibre: 7 },
        waterBonusMl: 0,
        notes: 'Prefer whole fruit over juice for better fibre intake. Pair with water.'
      },
      {
        id: 'dinner',
        time: '7:30 PM',
        sortMinutes: 1170,
        title: 'Dinner',
        category: 'meal',
        isWorkout: false,
        officePack: false,
        rotationSlot: 'dinner',
        vegText: '180 g low-fat paneer + 2 medium rotis (60 g atta) + 200 g mixed vegetables',
        nonVegText: '180 g raw chicken or fish + 2 medium rotis (60 g atta) + 200 g mixed vegetables',
        sameBoth: false,
        vegMacros: { kcal: 565, protein: 39, carbs: 50, fat: 22, fibre: 7 },
        nonVegMacros: { kcal: 530, protein: 43, carbs: 49, fat: 16, fibre: 6.5 },
        waterBonusMl: 0,
        notes: 'Atta measured dry (60 g total for 2 medium rotis). Chicken/fish measured raw. Use limited oil — prefer grilled, sautéed or home-cooked.'
      },
      {
        id: 'final-snack',
        time: '9:15 PM',
        sortMinutes: 1275,
        title: 'Before Bed',
        category: 'snack',
        isWorkout: false,
        officePack: false,
        vegText: '200 g plain curd + 5 g ground flaxseed',
        nonVegText: '200 g plain curd + 5 g ground flaxseed',
        sameBoth: true,
        vegMacros: { kcal: 165, protein: 11, carbs: 10, fat: 9, fibre: 1.5 },
        nonVegMacros: { kcal: 165, protein: 11, carbs: 10, fat: 9, fibre: 1.5 },
        waterBonusMl: 0,
        notes: 'Target bedtime 9:45–10:00 PM. Provides additional protein, fibre and healthy fats.'
      }
    ],
    weeklyRotation: [
      { dayIndex: 1, day: 'Monday', short: 'Mon', diet: 'veg', lunch: 'Soy chunks', dinner: 'Paneer', officeDay: false },
      { dayIndex: 2, day: 'Tuesday', short: 'Tue', diet: 'nonveg', lunch: 'Chicken', dinner: 'Fish', officeDay: true },
      { dayIndex: 3, day: 'Wednesday', short: 'Wed', diet: 'veg', lunch: 'Soy chunks', dinner: 'Paneer', officeDay: false },
      { dayIndex: 4, day: 'Thursday', short: 'Thu', diet: 'nonveg', lunch: 'Chicken', dinner: 'Chicken', officeDay: true },
      { dayIndex: 5, day: 'Friday', short: 'Fri', diet: 'nonveg', lunch: 'Fish', dinner: 'Chicken', officeDay: false },
      { dayIndex: 6, day: 'Saturday', short: 'Sat', diet: 'veg', lunch: 'Soy chunks', dinner: 'Paneer', officeDay: false },
      { dayIndex: 0, day: 'Sunday', short: 'Sun', diet: 'nonveg', lunch: 'Chicken', dinner: 'Fish', officeDay: false }
    ],
    recipes: [
      {
        id: 'breakfast-shake',
        name: 'Post-Workout Oats Shake',
        time: '8:30 AM',
        frequency: 'Daily',
        summary: 'Blend everything together. No added sugar and no extra plain milk separately.',
        estimateNote: '~420 kcal · ~16 g P · ~57 g C · ~15 g F · ~7.5 g fibre',
        ingredients: [
          { id: 'bs-milk', name: 'Toned milk', qty: 250, unit: 'ml' },
          { id: 'bs-oats', name: 'Oats (dry)', qty: 40, unit: 'g' },
          { id: 'bs-banana', name: 'Banana', qty: 90, unit: 'g' },
          { id: 'bs-almonds', name: 'Almonds', qty: 5, unit: 'g' },
          { id: 'bs-walnuts', name: 'Walnuts', qty: 5, unit: 'g' },
          { id: 'bs-chia', name: 'Chia seeds', qty: 5, unit: 'g' }
        ],
        highlights: [
          'Replenishes glycogen & protein right after the 6:00–8:00 AM gym session',
          'Includes 15 g of your daily nuts & seeds allowance',
          'Zero added sugar, honey or syrup'
        ]
      },
      {
        id: 'abc-blend',
        name: 'ABC Juice (Skin-Support)',
        time: '10:30 AM',
        frequency: 'Daily',
        summary: 'Blend together and drink without straining. Do not add sugar or honey.',
        estimateNote: 'Pair with 150 g low-fat paneer (Veg) or 2 whole eggs + 3 egg whites (Non-Veg)',
        ingredients: [
          { id: 'abc-apple', name: 'Apple', qty: 50, unit: 'g' },
          { id: 'abc-beet', name: 'Beetroot', qty: 50, unit: 'g' },
          { id: 'abc-carrot', name: 'Carrot', qty: 50, unit: 'g' },
          { id: 'abc-water', name: 'Water', qty: 125, unit: 'ml' },
          { id: 'abc-lemon', name: 'Lemon juice (optional)', qty: 5, unit: 'ml' }
        ],
        highlights: [
          'Provides nutrients and antioxidants — retain pulp for fibre',
          'Does not directly whiten skin or remove tanning',
          'Daily broad-spectrum SPF 30–50 sunscreen & balanced diet matter most'
        ]
      }
    ],
    nutsAndSeeds: [
      { id: 'almonds', name: 'Almonds', qty: 5, unit: 'g', nutrients: 'Vitamin E, healthy fats', where: '8:30 AM Shake', kcal: 29, protein: 1.1, carbs: 1.1, fat: 2.5, fibre: 0.6 },
      { id: 'walnuts', name: 'Walnuts', qty: 5, unit: 'g', nutrients: 'Plant omega-3 (ALA)', where: '8:30 AM Shake', kcal: 33, protein: 0.8, carbs: 0.7, fat: 3.3, fibre: 0.3 },
      { id: 'chia', name: 'Chia seeds', qty: 5, unit: 'g', nutrients: 'Fibre, ALA omega-3', where: '8:30 AM Shake', kcal: 24, protein: 0.8, carbs: 2.1, fat: 1.5, fibre: 1.7 },
      { id: 'flax', name: 'Flaxseed (ground)', qty: 5, unit: 'g', nutrients: 'Fibre, ALA omega-3', where: '9:15 PM Curd', kcal: 27, protein: 0.9, carbs: 1.4, fat: 2.1, fibre: 1.4 }
    ],
    skinSupport: {
      foods: [
        { food: 'ABC juice', qty: '1 small unstrained serving' },
        { food: 'Chia seeds', qty: '5 g daily' },
        { food: 'Flaxseed', qty: '5 g daily' },
        { food: 'Almonds', qty: '5 g daily' },
        { food: 'Walnuts', qty: '5 g daily' },
        { food: 'Guava / orange / amla', qty: '1 serving daily' },
        { food: 'Water', qty: '2.5–3.5 L/day' },
        { food: 'Black coffee', qty: 'Optional, no sugar' }
      ],
      reminders: [
        'Eat vitamin-C-rich fruits regularly.',
        'Include colourful vegetables in lunch and dinner.',
        'Avoid frequent sugary drinks and excessive sweets.',
        'Use broad-spectrum SPF 30–50 sunscreen daily.',
        'Do not rely on juice or supplements for skin brightening.'
      ]
    },
    budgetPlan: {
      targetMonthly: '₹5,000 – ₹7,000',
      prices: [
        { item: 'Chicken', price: '₹260 / kg' },
        { item: 'Paneer', price: '₹90 / 200 g' }
      ],
      tips: [
        'Use soy chunks, dal and eggs regularly.',
        'Buy seasonal fruits and vegetables.',
        'Purchase chicken in planned quantities.',
        'Use paneer strategically on vegetarian days.',
        'Prepare meals at home and measure cooking oil.'
      ]
    },
    measurementRules: [
      { item: 'Rice', rule: 'Measured after cooking (120 g)' },
      { item: 'Soy chunks', rule: 'Measured dry (60–70 g), soak & cook well' },
      { item: 'Oats', rule: 'Measured dry (40 g)' },
      { item: 'Atta', rule: 'Measured dry (60 g for 2 medium rotis)' },
      { item: 'Chicken & fish', rule: 'Measured raw (180 g)' },
      { item: 'Dal', rule: 'Measured after cooking (100 g)' },
      { item: 'Cooking oil', rule: 'Measured separately' },
      { item: 'ABC juice', rule: 'Blended whole, unstrained, no sugar' }
    ],
    micronutrients: [
      { id: 'calcium', name: 'Calcium', benchmark: '1,000 mg', sources: 'Milk, curd, paneer' },
      { id: 'magnesium', name: 'Magnesium', benchmark: '340 mg', sources: 'Oats, nuts, seeds' },
      { id: 'zinc', name: 'Zinc', benchmark: '11 mg', sources: 'Soy, eggs, dairy' },
      { id: 'iron', name: 'Iron', benchmark: '19 mg', sources: 'Soy, dal, greens' },
      { id: 'potassium', name: 'Potassium', benchmark: '3,500 mg', sources: 'Banana, vegetables, dal' },
      { id: 'vit-c', name: 'Vitamin C', benchmark: '80 mg', sources: 'Guava, orange, amla' },
      { id: 'vit-b12', name: 'Vitamin B12', benchmark: '2.2 mcg', sources: 'Eggs, fish, chicken, dairy' },
      { id: 'vit-d', name: 'Vitamin D', benchmark: '15 mcg', sources: 'Fortified foods, oily fish' },
      { id: 'folate', name: 'Folate', benchmark: '300 mcg', sources: 'Spinach, legumes' },
      { id: 'vit-e', name: 'Vitamin E', benchmark: '10 mg', sources: 'Almonds, seeds' },
      { id: 'fibre', name: 'Fibre', benchmark: '30–38 g', sources: 'Oats, fruits, vegetables' }
    ],
    liverRules: [
      { id: 'lr-1', text: 'Avoid alcohol.' },
      { id: 'lr-2', text: 'Minimise sugary drinks and added sugar.' },
      { id: 'lr-3', text: 'Limit deep-fried and highly processed foods.' },
      { id: 'lr-4', text: 'Prefer whole fruit over large quantities of fruit juice.' },
      { id: 'lr-5', text: 'Keep ABC juice unsweetened and unstrained.' },
      { id: 'lr-6', text: 'Avoid crash diets and unverified liver-detox supplements.' },
      { id: 'lr-7', text: 'Follow up with your clinician for liver & metabolic monitoring.' }
    ],
    supplements: [
      { id: 'sup-omega3', name: 'Omega-3', status: 'Food First', plan: 'Prefer oily fish; discuss supplements with your clinician.' },
      { id: 'sup-creatine', name: 'Creatine', status: 'Optional (Clearance)', plan: 'Discuss suitability with your clinician before starting, given previous fatty-liver history.' },
      { id: 'sup-multi', name: 'Multivitamin', status: 'Conditional', plan: 'Only if your diet or clinician indicates a need.' },
      { id: 'sup-whey', name: 'Whey protein', status: 'Not Required', plan: 'Not included in this plan — whole-food Indian protein sources cover targets.' }
    ],
    officeTips: [
      'Carry your 10:30 AM protein snack (paneer / eggs) in a container.',
      'Pack your 1:00 PM lunch measured to your exact target.',
      'Keep your 4:30 PM roasted chana + seasonal fruit ready.',
      'Maintain the same ~2,350 kcal daily target.',
      'Avoid skipping lunch and overeating at dinner.'
    ],
    reviewChecklist: [
      'Body weight: 3–4 mornings per week (compare weekly averages)',
      'Waist circumference: once per week',
      'Belly measurement: once per week',
      'Progress photos: every 4 weeks',
      'Gym performance: every workout',
      'Sleep and recovery: daily'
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
