export function createDefaultWorkoutPlan() {
  return {
    meta: {
      title: '6-Month Physique Transformation',
      subtitle: 'Complete Workout & Cardio Programme',
      durationWeeks: 24,
      currentWeek: 1,
      daysPerWeek: 6,
      gymTiming: '5:00 PM – 7:00 PM',
      stepsMin: 8000,
      stepsMax: 12000,
      stepsGoal: 10000,
      primaryGoal: 'Fat loss + muscle building.',
      objective:
        'Build a broader upper body, stronger arms, chest and back, stronger legs, improved fitness and a smaller waist. The aim is to lose fat gradually while retaining and building muscle.'
    },
    priorities: [
      'Reduce waist and belly measurements.',
      'Build broader shoulders and a stronger V-shaped back.',
      'Increase chest thickness.',
      'Develop bigger biceps and triceps.',
      'Build strong legs and improve overall proportions.',
      'Develop abdominal strength and definition.',
      'Improve posture, mobility and cardiovascular fitness.'
    ],
    days: [
      {
        dayIndex: 1,
        day: 'Monday',
        short: 'Mon',
        title: 'Chest + Triceps + Upper Abs',
        focus: 'Upper Body Push & Upper Abs',
        absFocus: 'Upper abs',
        isRecovery: false,
        cardio: {
          name: 'Incline treadmill walking',
          duration: '15 min',
          intensity: 'Moderate',
          isHIIT: false,
          stages: [
            { stage: 'Easy warm-up', duration: '3 min', rounds: '1' },
            { stage: 'Moderate incline walking', duration: '10 min', rounds: '1' },
            { stage: 'Easy cool-down', duration: '2 min', rounds: '1' }
          ],
          note: 'Steady moderate effort (5–6/10).'
        },
        exercises: [
          { id: 'mon-1', name: 'Incline dumbbell press', sets: 3, reps: '8–12', kind: 'compound', muscle: 'Upper Chest', notes: 'Controlled descent, stop 1–3 reps shy of failure.' },
          { id: 'mon-2', name: 'Flat barbell bench press', sets: 3, reps: '8–10', kind: 'compound', muscle: 'Mid Chest', notes: 'Keep shoulder blades retracted and feet grounded.' },
          { id: 'mon-3', name: 'Machine chest fly', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Chest', notes: 'Pause briefly in the peak squeeze.' },
          { id: 'mon-4', name: 'Cable chest fly', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Chest', notes: 'Soft elbow bend throughout the arc.' },
          { id: 'mon-5', name: 'Rope triceps pushdown', sets: 3, reps: '10–12', kind: 'isolation', muscle: 'Triceps', notes: 'Spread the rope at the bottom without swinging.' },
          { id: 'mon-6', name: 'Overhead cable triceps extension', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Triceps (Long Head)', notes: 'Keep elbows tucked and emphasize the stretch.' },
          { id: 'mon-7', name: 'Kneeling cable crunch', sets: 3, reps: '12–15', kind: 'core', muscle: 'Upper Abs', notes: 'Slow and controlled; increase resistance gradually. Rest 45–75 sec.' },
          { id: 'mon-9', name: 'Machine crunch', sets: 2, reps: '12–15', kind: 'core', muscle: 'Upper Abs', notes: 'Curl torso smoothly with full exhale. Rest 45–75 sec.' },
          { id: 'mon-8', name: 'Plank', sets: 2, reps: '30–45 sec', kind: 'core', muscle: 'Core', notes: 'Brace glutes and abs; neutral neck alignment.' },
          { id: 'mon-10', name: 'Dead bug', sets: 2, reps: '10 each side', kind: 'core', muscle: 'Core Stability', notes: 'Keep lower back pressed softly against the floor.' }
        ]
      },
      {
        dayIndex: 2,
        day: 'Tuesday',
        short: 'Tue',
        title: 'Back + Biceps',
        focus: 'Upper Body Pull · Cycling HIIT',
        absFocus: null,
        isRecovery: false,
        cardio: {
          name: 'Sprint Interval Cycling – HIIT',
          duration: '~15 min',
          intensity: 'HIIT · ~8/10',
          isHIIT: true,
          stages: [
            { stage: 'Easy cycling warm-up', duration: '3 min', rounds: '1' },
            { stage: 'Fast cycling sprint', duration: '20 sec', rounds: '5' },
            { stage: 'Slow recovery cycling', duration: '100 sec', rounds: '5' },
            { stage: 'Easy cycling cool-down', duration: '2 min', rounds: '1' }
          ],
          note: 'Fast intervals should feel challenging (~8/10 effort), not uncontrolled all-out sprints.'
        },
        exercises: [
          { id: 'tue-1', name: 'Lat pulldown', sets: 3, reps: '10–12', kind: 'compound', muscle: 'Lats', notes: 'Drive elbows down toward hips; chest tall.' },
          { id: 'tue-2', name: 'Chest-supported row', sets: 3, reps: '8–12', kind: 'compound', muscle: 'Mid Back', notes: 'Eliminates lower-back fatigue; squeeze shoulder blades.' },
          { id: 'tue-3', name: 'Seated cable row', sets: 2, reps: '10–12', kind: 'compound', muscle: 'Back Thickness', notes: 'Full controlled stretch before pulling back.' },
          { id: 'tue-4', name: 'Straight-arm pulldown', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Lats', notes: 'Keep arms nearly straight; focus on lat tension.' },
          { id: 'tue-5', name: 'Dumbbell biceps curl', sets: 3, reps: '10–12', kind: 'isolation', muscle: 'Biceps', notes: 'Zero momentum; full extension at bottom.' },
          { id: 'tue-6', name: 'Incline dumbbell curl', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Biceps (Long Head)', notes: 'Keep elbows pinned behind torso for deep stretch.' },
          { id: 'tue-7', name: 'Hammer curl', sets: 2, reps: '12', kind: 'isolation', muscle: 'Brachialis / Forearms', notes: 'Neutral grip; builds arm thickness.' }
        ]
      },
      {
        dayIndex: 3,
        day: 'Wednesday',
        short: 'Wed',
        title: 'Legs + Lower Abs',
        focus: 'Lower Body & Core Stability',
        absFocus: 'Lower abs',
        isRecovery: false,
        cardio: {
          name: 'Easy treadmill walking',
          duration: '10 min',
          intensity: 'Easy (3–4/10)',
          isHIIT: false,
          stages: [],
          note: 'Gentle flush walk after legs.'
        },
        exercises: [
          { id: 'wed-1', name: 'Squat or hack squat', sets: 3, reps: '8–10', kind: 'compound', muscle: 'Quads / Glutes', notes: 'Control depth and keep knees tracking over toes.' },
          { id: 'wed-2', name: 'Leg press', sets: 3, reps: '10–12', kind: 'compound', muscle: 'Quads', notes: 'Do not lock out knees sharply at the top.' },
          { id: 'wed-3', name: 'Romanian deadlift', sets: 3, reps: '8–10', kind: 'compound', muscle: 'Hamstrings / Glutes', notes: 'Hinge hips back with neutral spine; feel hamstring stretch.' },
          { id: 'wed-4', name: 'Leg extension', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Quads', notes: 'Hold squeeze briefly at top extension.' },
          { id: 'wed-5', name: 'Seated leg curl', sets: 3, reps: '10–12', kind: 'isolation', muscle: 'Hamstrings', notes: 'Slow 2–3 second eccentric return.' },
          { id: 'wed-6', name: 'Standing calf raises', sets: 3, reps: '12–15', kind: 'isolation', muscle: 'Calves', notes: 'Pause 1 second at bottom stretch and top peak.' },
          { id: 'wed-7', name: 'Hanging knee raises', sets: 3, reps: '10–12', kind: 'core', muscle: 'Lower Abs', notes: 'Avoid swinging; roll pelvis upward gently. Rest 45–75 sec.' },
          { id: 'wed-8', name: 'Reverse crunch', sets: 3, reps: '12–15', kind: 'core', muscle: 'Lower Abs', notes: 'Slow, controlled lowering phase. Rest 45–75 sec.' },
          { id: 'wed-9', name: 'Lying leg raises', sets: 2, reps: '10–12', kind: 'core', muscle: 'Lower Abs', notes: 'Keep lower back controlled against the mat.' },
          { id: 'wed-10', name: 'Side plank', sets: 2, reps: '30 sec each side', kind: 'core', muscle: 'Obliques / Stability', notes: 'Straight line from head to heel; steady breathing.' }
        ]
      },
      {
        dayIndex: 4,
        day: 'Thursday',
        short: 'Thu',
        title: 'Shoulders + Arms',
        focus: 'Delts & Arm Pump',
        absFocus: null,
        isRecovery: false,
        cardio: {
          name: 'Incline treadmill walking',
          duration: '15 min',
          intensity: 'Moderate (5–6/10)',
          isHIIT: false,
          stages: [],
          note: 'Controlled steady incline walk.'
        },
        exercises: [
          { id: 'thu-1', name: 'Seated dumbbell shoulder press', sets: 3, reps: '8–10', kind: 'compound', muscle: 'Front / Side Delts', notes: 'Keep core braced and avoid excessive lower-back arch.' },
          { id: 'thu-2', name: 'Dumbbell lateral raises', sets: 3, reps: '12–15', kind: 'isolation', muscle: 'Side Delts', notes: 'Lead softly with elbows; builds shoulder width.' },
          { id: 'thu-3', name: 'Cable lateral raises', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Side Delts', notes: 'Constant tension from bottom through top.' },
          { id: 'thu-4', name: 'Reverse pec deck', sets: 3, reps: '12–15', kind: 'isolation', muscle: 'Rear Delts', notes: 'Supports posture and 3D shoulder cap.' },
          { id: 'thu-5', name: 'EZ-bar biceps curl', sets: 3, reps: '10–12', kind: 'isolation', muscle: 'Biceps', notes: 'Wrist-friendly grip; strict torso posture.' },
          { id: 'thu-6', name: 'Rope hammer curl', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Brachialis', notes: 'Keep elbows fixed by sides.' },
          { id: 'thu-7', name: 'Cable triceps pushdown', sets: 3, reps: '10–12', kind: 'isolation', muscle: 'Triceps', notes: 'Full lockout with controlled return.' },
          { id: 'thu-8', name: 'Overhead rope extension', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Triceps (Long Head)', notes: 'Smooth stretch behind head.' }
        ]
      },
      {
        dayIndex: 5,
        day: 'Friday',
        short: 'Fri',
        title: 'Chest + Back',
        focus: 'Antagonist Hypertrophy · Elliptical HIIT',
        absFocus: null,
        isRecovery: false,
        cardio: {
          name: 'Elliptical Interval Training – HIIT',
          duration: '13–15 min',
          intensity: 'HIIT · ~8/10',
          isHIIT: true,
          stages: [
            { stage: 'Easy elliptical warm-up', duration: '3 min', rounds: '1' },
            { stage: 'High-speed elliptical', duration: '30 sec', rounds: '4–5' },
            { stage: 'Slow recovery elliptical', duration: '90 sec', rounds: '4–5' },
            { stage: 'Easy elliptical cool-down', duration: '2 min', rounds: '1' }
          ],
          note: 'Keep resistance controlled and maintain good movement throughout. In Weeks 1–2, swap to easy cardio if still fatigued.'
        },
        exercises: [
          { id: 'fri-1', name: 'Incline machine chest press', sets: 3, reps: '8–12', kind: 'compound', muscle: 'Upper Chest', notes: 'Stable path lets you push hard safely.' },
          { id: 'fri-2', name: 'Flat dumbbell press', sets: 2, reps: '10–12', kind: 'compound', muscle: 'Mid Chest', notes: 'Controlled tempo with full range.' },
          { id: 'fri-3', name: 'Pec deck', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Chest', notes: 'Focus on bringing biceps together.' },
          { id: 'fri-4', name: 'Wide-grip lat pulldown', sets: 3, reps: '10–12', kind: 'compound', muscle: 'Lats (Width)', notes: 'Builds the V-taper silhouette.' },
          { id: 'fri-5', name: 'Seated cable row', sets: 3, reps: '10–12', kind: 'compound', muscle: 'Mid Back', notes: 'Pause briefly at torso.' },
          { id: 'fri-6', name: 'Single-arm dumbbell row', sets: 2, reps: '10 each side', kind: 'compound', muscle: 'Lats / Upper Back', notes: 'Pull elbow toward hip; brace torso steadily.' },
          { id: 'fri-7', name: 'Face pulls', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Rear Delts / Posture', notes: 'Pull rope toward forehead with external rotation.' }
        ]
      },
      {
        dayIndex: 6,
        day: 'Saturday',
        short: 'Sat',
        title: 'Arms + Rear Delts + Complete Core',
        focus: 'Biceps, Triceps, Rear Delts & Core',
        absFocus: 'Complete core',
        isRecovery: false,
        cardio: {
          name: 'Easy stationary cycling',
          duration: '10–15 min',
          intensity: 'Easy (3–4/10)',
          isHIIT: false,
          stages: [],
          note: 'Low-impact recovery spin.'
        },
        exercises: [
          { id: 'sat-1', name: 'EZ-bar curl', sets: 3, reps: '8–12', kind: 'isolation', muscle: 'Biceps', notes: 'Keep shoulders relaxed and elbows still.' },
          { id: 'sat-2', name: 'Preacher curl', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Biceps (Peak)', notes: 'Avoid bouncing out of the bottom.' },
          { id: 'sat-3', name: 'Cross-body hammer curl', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Brachialis', notes: 'Curl smoothly across the chest line.' },
          { id: 'sat-4', name: 'Close-grip machine press', sets: 3, reps: '8–12', kind: 'compound', muscle: 'Triceps / Inner Chest', notes: 'Elbows tucked closer to torso.' },
          { id: 'sat-5', name: 'Rope triceps pushdown', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Triceps', notes: 'Crisp squeeze every rep.' },
          { id: 'sat-6', name: 'Single-arm cable extension', sets: 2, reps: '12', kind: 'isolation', muscle: 'Triceps', notes: 'Even out left-right arm symmetry.' },
          { id: 'sat-7', name: 'Reverse pec deck', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Rear Delts', notes: 'Controlled horizontal abduction.' },
          { id: 'sat-8', name: 'Kneeling cable crunch', sets: 3, reps: '12–15', kind: 'core', muscle: 'Complete Core', notes: 'Increase resistance gradually. Rest 45–75 sec.' },
          { id: 'sat-9', name: "Captain's chair knee raises", sets: 3, reps: '10–12', kind: 'core', muscle: 'Lower Abs', notes: 'Zero swinging; slow eccentric drop. Rest 45–75 sec.' },
          { id: 'sat-10', name: 'Ab wheel rollout', sets: 2, reps: '8–10', kind: 'core', muscle: 'Deep Core', notes: 'Keep ribs tucked and avoid sagging lower back.' },
          { id: 'sat-11', name: 'Russian twists', sets: 2, reps: '16 total', kind: 'core', muscle: 'Obliques', notes: 'Slow controlled rotation from torso, not arms.' },
          { id: 'sat-12', name: 'Plank', sets: 2, reps: '45 sec', kind: 'core', muscle: 'Core Stability', notes: 'Brace core and glutes steadily throughout.' }
        ]
      },
      {
        dayIndex: 0,
        day: 'Sunday',
        short: 'Sun',
        title: 'Recovery',
        focus: 'Active Rest & Stretching',
        absFocus: null,
        isRecovery: true,
        cardio: {
          name: 'Outdoor walking + gentle stretching',
          duration: '30 min + 10 min stretch',
          intensity: 'Comfortable',
          isHIIT: false,
          stages: [
            { stage: 'Outdoor walking', duration: '30 min', rounds: '1' },
            { stage: 'Gentle stretching', duration: '10 min', rounds: '1' }
          ],
          note: 'No heavy resistance training. Focus on hydration, sleep and recovery.'
        },
        exercises: []
      }
    ],
    cardioIntensityGuide: [
      { level: 'Easy', effort: '3–4 / 10', use: 'Wednesday walk, Saturday spin, Sunday recovery' },
      { level: 'Moderate', effort: '5–6 / 10', use: 'Monday & Thursday incline treadmill' },
      { level: 'Hard HIIT intervals', effort: '~8 / 10', use: 'Tuesday cycling & Friday elliptical sprints' },
      { level: 'Recovery intervals', effort: '2–3 / 10', use: 'Between HIIT rounds' }
    ],
    treadmillSettings: [
      'Start with only 1 HIIT session per week during Weeks 1–2.',
      'Add the 2nd HIIT session only if your recovery is good.',
      'If still sore or fatigued, replace HIIT with easy cardio.',
      'Easy effort: 3–4/10 · Moderate: 5–6/10 · HIIT sprint: ~8/10 · Recovery: 2–3/10.'
    ],
    absProgramme: [
      { day: 'Monday', focus: 'Upper abs', exercises: 'Cable crunch, machine crunch, plank, dead bug' },
      { day: 'Wednesday', focus: 'Lower abs', exercises: 'Hanging knee raises, reverse crunch, leg raises, side plank' },
      { day: 'Saturday', focus: 'Complete core', exercises: "Cable crunch, captain's chair, ab wheel, Russian twists, plank" }
    ],
    absRules: [
      'Perform slow and controlled repetitions.',
      'Avoid swinging during knee raises.',
      'Keep your lower back controlled during leg raises.',
      'Increase resistance gradually on cable crunches.',
      'Rest approximately 45–75 seconds between sets.',
      'Do not train abs hard every day.',
      'Visible abs depend primarily on reducing overall body fat while developing the abdominal muscles.'
    ],
    warmup: [
      { id: 'wu-1', name: 'Treadmill or cycling', dose: '5 min' },
      { id: 'wu-2', name: 'Arm circles', dose: '15 each direction' },
      { id: 'wu-3', name: 'Band pull-aparts', dose: '15 reps' },
      { id: 'wu-4', name: 'Bodyweight squats', dose: '15 reps' },
      { id: 'wu-5', name: 'Hip circles', dose: '10 each side' },
      { id: 'wu-6', name: 'Light warm-up sets', dose: '1–2 sets before main lifts' }
    ],
    postureMobility: [
      { id: 'pm-1', name: 'Wall slides', sets: 2, dose: '12 reps' },
      { id: 'pm-2', name: 'Face pulls', sets: 2, dose: '15 reps' },
      { id: 'pm-3', name: 'Band pull-aparts', sets: 2, dose: '15 reps' },
      { id: 'pm-4', name: 'Bird dogs', sets: 2, dose: '10 each side' },
      { id: 'pm-5', name: 'Hip flexor stretch', sets: 2, dose: '30 sec each side' },
      { id: 'pm-6', name: 'Thoracic extensions', sets: 2, dose: '8–10 reps' },
      { id: 'pm-7', name: 'Doorway chest stretch', sets: 2, dose: '30 sec' }
    ],
    progressionPhases: [
      {
        id: 'm1',
        range: 'Month 1 (Wk 1–4)',
        startWeek: 1,
        endWeek: 4,
        name: 'Month 1 · Foundation',
        strength: 'Learn technique, reduced volume',
        cardio: '1 HIIT + easy cardio',
        abs: '2 sessions initially, then 3',
        bullets: [
          'Strength: Learn technique, reduced volume',
          'Cardio: 1 HIIT + easy cardio',
          'Abs: 2 sessions initially, then 3'
        ]
      },
      {
        id: 'm2',
        range: 'Month 2 (Wk 5–8)',
        startWeek: 5,
        endWeek: 8,
        name: 'Month 2 · Consistency',
        strength: 'Build consistency and strength',
        cardio: 'Up to 2 HIIT sessions',
        abs: '3 sessions',
        bullets: [
          'Strength: Build consistency and strength',
          'Cardio: Up to 2 HIIT sessions',
          'Abs: 3 sessions'
        ]
      },
      {
        id: 'm3',
        range: 'Month 3 (Wk 9–12)',
        startWeek: 9,
        endWeek: 12,
        name: 'Month 3 · Overload',
        strength: 'Progressive overload',
        cardio: '2 HIIT sessions if recovered',
        abs: '3 sessions',
        bullets: [
          'Strength: Progressive overload',
          'Cardio: 2 HIIT sessions if recovered',
          'Abs: 3 sessions'
        ]
      },
      {
        id: 'm4',
        range: 'Month 4 (Wk 13–16)',
        startWeek: 13,
        endWeek: 16,
        name: 'Month 4 · Hypertrophy',
        strength: 'Build muscle and strength',
        cardio: 'Maintain cardio',
        abs: '3 sessions',
        bullets: [
          'Strength: Build muscle and strength',
          'Cardio: Maintain cardio',
          'Abs: 3 sessions'
        ]
      },
      {
        id: 'm5',
        range: 'Month 5 (Wk 17–20)',
        startWeek: 17,
        endWeek: 20,
        name: 'Month 5 · Retention',
        strength: 'Maintain strength during fat loss',
        cardio: '1–2 HIIT sessions',
        abs: '3 sessions',
        bullets: [
          'Strength: Maintain strength during fat loss',
          'Cardio: 1–2 HIIT sessions',
          'Abs: 3 sessions'
        ]
      },
      {
        id: 'm6',
        range: 'Month 6 (Wk 21–24)',
        startWeek: 21,
        endWeek: 24,
        name: 'Month 6 · Consolidate',
        strength: 'Consolidate strength and conditioning',
        cardio: 'Adjust to recovery',
        abs: '3 sessions',
        bullets: [
          'Strength: Consolidate strength and conditioning',
          'Cardio: Adjust to recovery',
          'Abs: 3 sessions'
        ]
      }
    ],
    overloadRules: [
      'Start with a manageable weight.',
      'Complete the prescribed repetitions with proper technique.',
      'Keep approximately 1–3 reps in reserve on most sets.',
      'When all sets reach the top of the rep range, increase weight slightly.',
      'Rest 2–3 minutes for compound exercises.',
      'Rest 60–90 seconds for isolation exercises.',
      'Reduce volume if fatigue or performance deterioration persists.'
    ],
    dailyRoutine: [
      { time: '6:30 AM', activity: 'Wake up' },
      { time: 'Morning', activity: 'Breakfast and daily routine' },
      { time: '4:00 PM', activity: 'Pre-workout meal' },
      { time: '5:00 PM', activity: 'Gym warm-up' },
      { time: '5:10 PM', activity: 'Strength training' },
      { time: '6:35 PM', activity: 'Cardio or HIIT' },
      { time: '6:50 PM', activity: 'Abs (when scheduled) or cool-down' },
      { time: '7:00 PM', activity: 'Finish gym' },
      { time: 'After gym', activity: 'Dinner' },
      { time: '10:30 PM', activity: 'Sleep (7–9 hours)' }
    ],
    monthlyTracking: [
      { metric: 'Weight', start: '86 kg', cadence: 'Weekly average' },
      { metric: 'Waist', start: '38 inches', cadence: 'Monthly' },
      { metric: 'Belly', start: '41 inches', cadence: 'Monthly' },
      { metric: 'Biceps', start: '13 inches', cadence: 'Monthly' },
      { metric: 'Chest', start: 'Measure at start', cadence: 'Monthly' },
      { metric: 'Shoulders', start: 'Measure at start', cadence: 'Monthly' },
      { metric: 'Front photo', start: 'Baseline', cadence: 'Every 4 weeks' },
      { metric: 'Side photo', start: 'Baseline', cadence: 'Every 4 weeks' },
      { metric: 'Back photo', start: 'Baseline', cadence: 'Every 4 weeks' }
    ],
    safetyNotes: [
      'Sleep 7–9 hours every night.',
      'Keep Sunday as a recovery day.',
      'Maintain daily hydration.',
      'Avoid training through sharp pain.',
      'Do not force HIIT when fatigued.',
      'Keep resistance training as the priority.',
      'Avoid crash dieting or excessive cardio.',
      'Because fatty liver has been mentioned, discuss exercise progression and any supplements with your clinician and follow up on appropriate liver tests.'
    ]
  };
}
