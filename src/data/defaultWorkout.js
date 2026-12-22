export function createDefaultWorkoutPlan() {
  return {
    meta: {
      title: '6-Month Physique Transformation',
      subtitle: 'Complete Workout, Cardio & Progression Plan',
      durationWeeks: 24,
      currentWeek: 1,
      daysPerWeek: 6,
      gymTiming: '5:00 PM – 7:00 PM',
      stepsMin: 8000,
      stepsMax: 12000,
      stepsGoal: 10000,
      primaryGoal: 'Lose body fat while building muscle.',
      objective:
        'Build a stronger, more muscular upper body, improve leg strength, reduce waist circumference and improve cardiovascular fitness. Review the plan every four weeks rather than chasing a fixed appearance or weight deadline.'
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
        title: 'Chest + Triceps + Abs',
        focus: 'Upper Body Push',
        isRecovery: false,
        cardio: {
          name: 'Incline treadmill walking',
          duration: '15 min',
          intensity: 'Moderate'
        },
        exercises: [
          { id: 'mon-1', name: 'Incline dumbbell press', sets: 3, reps: '8–12', kind: 'compound', muscle: 'Upper Chest', notes: 'Controlled descent, stop 1–3 reps shy of failure.' },
          { id: 'mon-2', name: 'Flat bench press', sets: 3, reps: '8–10', kind: 'compound', muscle: 'Mid Chest', notes: 'Keep shoulder blades retracted and feet grounded.' },
          { id: 'mon-3', name: 'Machine chest fly', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Chest', notes: 'Pause briefly in the peak squeeze.' },
          { id: 'mon-4', name: 'Cable chest fly', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Chest', notes: 'Soft elbow bend throughout the arc.' },
          { id: 'mon-5', name: 'Rope triceps pushdown', sets: 3, reps: '10–12', kind: 'isolation', muscle: 'Triceps', notes: 'Spread the rope at the bottom without swinging.' },
          { id: 'mon-6', name: 'Overhead cable triceps extension', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Triceps (Long Head)', notes: 'Keep elbows tucked and emphasize the stretch.' },
          { id: 'mon-7', name: 'Cable crunch', sets: 3, reps: '12–15', kind: 'core', muscle: 'Abs', notes: 'Curl spine down toward knees; avoid pulling with hips.' },
          { id: 'mon-8', name: 'Plank', sets: 2, reps: '30–45 sec', kind: 'core', muscle: 'Core', notes: 'Brace glutes and abs; neutral neck alignment.' }
        ]
      },
      {
        dayIndex: 2,
        day: 'Tuesday',
        short: 'Tue',
        title: 'Back + Biceps',
        focus: 'Upper Body Pull',
        isRecovery: false,
        cardio: {
          name: 'Stationary cycling',
          duration: '15 min',
          intensity: 'Easy–moderate'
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
        title: 'Legs + Abs',
        focus: 'Lower Body',
        isRecovery: false,
        cardio: {
          name: 'Flat treadmill walking',
          duration: '10 min',
          intensity: 'Easy'
        },
        exercises: [
          { id: 'wed-1', name: 'Squat or hack squat', sets: 3, reps: '8–10', kind: 'compound', muscle: 'Quads / Glutes', notes: 'Control depth and keep knees tracking over toes.' },
          { id: 'wed-2', name: 'Leg press', sets: 3, reps: '10–12', kind: 'compound', muscle: 'Quads', notes: 'Do not lock out knees sharply at the top.' },
          { id: 'wed-3', name: 'Romanian deadlift', sets: 3, reps: '8–10', kind: 'compound', muscle: 'Hamstrings / Glutes', notes: 'Hinge hips back with neutral spine; feel hamstring stretch.' },
          { id: 'wed-4', name: 'Leg extension', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Quads', notes: 'Hold squeeze briefly at top extension.' },
          { id: 'wed-5', name: 'Seated leg curl', sets: 3, reps: '10–12', kind: 'isolation', muscle: 'Hamstrings', notes: 'Slow 2–3 second eccentric return.' },
          { id: 'wed-6', name: 'Standing calf raises', sets: 3, reps: '12–15', kind: 'isolation', muscle: 'Calves', notes: 'Pause 1 second at bottom stretch and top peak.' },
          { id: 'wed-7', name: 'Hanging knee raises', sets: 3, reps: '10–12', kind: 'core', muscle: 'Lower Abs', notes: 'Roll pelvis upward gently; avoid swinging.' },
          { id: 'wed-8', name: 'Reverse crunch', sets: 2, reps: '12–15', kind: 'core', muscle: 'Abs', notes: 'Slow, controlled lowering phase.' }
        ]
      },
      {
        dayIndex: 4,
        day: 'Thursday',
        short: 'Thu',
        title: 'Shoulders + Arms',
        focus: 'Delts & Arm Pump',
        isRecovery: false,
        cardio: {
          name: 'Incline treadmill walking',
          duration: '15 min',
          intensity: 'Moderate'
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
        focus: 'Antagonist Hypertrophy',
        isRecovery: false,
        cardio: {
          name: 'Stationary cycling',
          duration: '20 min',
          intensity: 'Moderate'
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
        title: 'Arms + Rear delts + Abs',
        focus: 'Arm Detail & Core',
        isRecovery: false,
        cardio: {
          name: 'Flat treadmill walking',
          duration: '10–15 min',
          intensity: 'Easy'
        },
        exercises: [
          { id: 'sat-1', name: 'EZ-bar curl', sets: 3, reps: '8–12', kind: 'isolation', muscle: 'Biceps', notes: 'Keep shoulders relaxed and elbows still.' },
          { id: 'sat-2', name: 'Preacher curl', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Biceps (Peak)', notes: 'Avoid bouncing out of the bottom.' },
          { id: 'sat-3', name: 'Cross-body hammer curl', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Brachialis', notes: 'Curl smoothly across the chest line.' },
          { id: 'sat-4', name: 'Close-grip machine press', sets: 3, reps: '8–12', kind: 'compound', muscle: 'Triceps / Inner Chest', notes: 'Elbows tucked closer to torso.' },
          { id: 'sat-5', name: 'Rope triceps pushdown', sets: 2, reps: '10–12', kind: 'isolation', muscle: 'Triceps', notes: 'Crisp squeeze every rep.' },
          { id: 'sat-6', name: 'Single-arm cable extension', sets: 2, reps: '12', kind: 'isolation', muscle: 'Triceps', notes: 'Even out left-right arm symmetry.' },
          { id: 'sat-7', name: 'Reverse pec deck', sets: 2, reps: '12–15', kind: 'isolation', muscle: 'Rear Delts', notes: 'Controlled horizontal abduction.' },
          { id: 'sat-8', name: 'Cable crunch', sets: 3, reps: '12–15', kind: 'core', muscle: 'Abs', notes: 'Exhale hard as you crunch downward.' },
          { id: 'sat-9', name: 'Hanging knee raises', sets: 2, reps: '10–12', kind: 'core', muscle: 'Lower Abs', notes: 'Slow, strict control.' }
        ]
      },
      {
        dayIndex: 0,
        day: 'Sunday',
        short: 'Sun',
        title: 'Recovery',
        focus: 'Active Rest & Reset',
        isRecovery: true,
        cardio: {
          name: 'Outdoor walking',
          duration: '30 min',
          intensity: 'Comfortable'
        },
        exercises: []
      }
    ],
    treadmillSettings: [
      'Speed: approximately 4–5 km/h.',
      'Incline: approximately 3–6%.',
      'Adjust according to fitness and comfort.',
      'Talk test: able to speak in short sentences during moderate cardio.',
      'Increase duration gradually if recovery is good — no daily HIIT needed.'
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
      { id: 'pm-6', name: 'Thoracic extension', sets: 2, dose: '8–10 reps' },
      { id: 'pm-7', name: 'Doorway chest stretch', sets: 2, dose: '30 sec' }
    ],
    progressionPhases: [
      {
        id: 'p1',
        range: 'Weeks 1–2',
        startWeek: 1,
        endWeek: 2,
        name: 'Return Phase',
        bullets: [
          'Use approximately 2 working sets per exercise.',
          'Use light to moderate weights.',
          'Focus on movement technique.',
          'Avoid training to failure.',
          'Keep cardio easy.'
        ]
      },
      {
        id: 'p2',
        range: 'Weeks 3–4',
        startWeek: 3,
        endWeek: 4,
        name: 'Adaptation Phase',
        bullets: [
          'Move towards the listed sets if recovery is good.',
          'Start tracking weights and repetitions.',
          'Maintain consistent daily steps.'
        ]
      },
      {
        id: 'p3',
        range: 'Weeks 5–8',
        startWeek: 5,
        endWeek: 8,
        name: 'Strength Foundation',
        bullets: [
          'Gradually increase weights or repetitions.',
          'Maintain good technique.',
          'Build consistency across all six sessions.'
        ]
      },
      {
        id: 'p4',
        range: 'Weeks 9–16',
        startWeek: 9,
        endWeek: 16,
        name: 'Muscle-Building Phase',
        bullets: [
          'Progressively overload major lifts.',
          'Prioritize chest, back, shoulders and arms.',
          'Maintain cardio and recovery.'
        ]
      },
      {
        id: 'p5',
        range: 'Weeks 17–24',
        startWeek: 17,
        endWeek: 24,
        name: 'Definition Phase',
        bullets: [
          'Maintain resistance-training intensity.',
          'Continue gradual fat loss through nutrition and activity.',
          'Avoid excessive cardio or crash dieting.'
        ]
      }
    ],
    overloadRules: [
      'Use a weight that allows controlled repetitions.',
      'Finish most sets with approximately 1–3 good repetitions still possible.',
      'When you reach the top of the rep range on all sets with good form, increase the weight slightly.',
      'Rest 2–3 minutes for compound exercises.',
      'Rest 60–90 seconds for isolation exercises.',
      'Reduce training volume when recovery or performance consistently declines.'
    ],
    dailyRoutine: [
      { time: '6:30 AM', activity: 'Wake up and hydrate' },
      { time: 'Morning', activity: 'Breakfast and normal daily activities' },
      { time: 'Daytime', activity: 'Work and regular movement (8k–12k steps)' },
      { time: '4:00 PM', activity: 'Pre-workout meal' },
      { time: '5:00 PM', activity: 'Gym warm-up' },
      { time: '5:10–6:35 PM', activity: 'Strength training' },
      { time: '6:35–6:55 PM', activity: 'Cardio' },
      { time: '6:55–7:00 PM', activity: 'Cool-down' },
      { time: 'After gym', activity: 'Post-workout dinner' },
      { time: '10:30 PM', activity: 'Sleep (7–9 hours)' }
    ],
    monthlyTracking: [
      { metric: 'Body weight', start: '86 kg', cadence: 'Weekly average' },
      { metric: 'Waist', start: '38 inches', cadence: 'Monthly' },
      { metric: 'Belly', start: '41 inches', cadence: 'Monthly' },
      { metric: 'Biceps', start: '13 inches', cadence: 'Monthly' },
      { metric: 'Chest', start: 'To measure', cadence: 'Monthly' },
      { metric: 'Shoulders', start: 'To measure', cadence: 'Monthly' },
      { metric: 'Progress photos', start: 'Baseline', cadence: 'Monthly (front / side / back)' }
    ],
    safetyNotes: [
      'Keep at least one full rest day every week.',
      'Do not train through sharp or worsening pain.',
      'If returning after a long break, reduce the listed training volume initially.',
      'If you have persistent fatigue, poor sleep or declining performance, reduce volume and recover.',
      'Keep your clinician informed about your exercise and nutrition plan given liver history; avoid alcohol and crash diets.',
      'Consistency matters more than extreme training intensity.'
    ]
  };
}

