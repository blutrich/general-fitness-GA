#!/usr/bin/env node
// GeneticFit - Self-contained Genetic Algorithm Training Plan Generator
// Usage: node ga-runner.mjs '<JSON user profile>'
//
// Example:
// node ga-runner.mjs '{"level":"intermediate","goal":"hypertrophy","frequency":4,"equipment":["barbell","dumbbell","cable","machine","bodyweight"],"injuries":[],"specialization":null,"duration":8}'

// ============================================================
// EXERCISE DATABASE (70+ exercises)
// ============================================================

const MUSCLE_GROUPS = [
  'chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes',
  'biceps', 'triceps', 'calves', 'core', 'traps', 'rear_delts'
];

const EXERCISES = [
  // === CHEST ===
  { id: 'bb_bench_press', name: 'Barbell Bench Press', primary: ['chest'], secondary: ['triceps', 'shoulders'], type: 'compound', equipment: ['barbell'], leverPosition: 'mid', difficulty: 1, contraindications: ['shoulder_impingement', 'rotator_cuff'], repRange: [5, 12] },
  { id: 'db_bench_press', name: 'Dumbbell Bench Press', primary: ['chest'], secondary: ['triceps', 'shoulders'], type: 'compound', equipment: ['dumbbell'], leverPosition: 'mid', difficulty: 1, contraindications: ['shoulder_impingement'], repRange: [6, 12] },
  { id: 'incline_bb_bench', name: 'Incline Barbell Bench', primary: ['chest'], secondary: ['shoulders', 'triceps'], type: 'compound', equipment: ['barbell'], leverPosition: 'mid', difficulty: 2, contraindications: ['shoulder_impingement'], repRange: [6, 10] },
  { id: 'incline_db_bench', name: 'Incline Dumbbell Press', primary: ['chest'], secondary: ['shoulders', 'triceps'], type: 'compound', equipment: ['dumbbell'], leverPosition: 'mid', difficulty: 2, contraindications: [], repRange: [8, 12] },
  { id: 'cable_fly', name: 'Cable Fly', primary: ['chest'], secondary: [], type: 'isolation', equipment: ['cable'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [10, 15] },
  { id: 'pec_deck', name: 'Pec Deck Machine', primary: ['chest'], secondary: [], type: 'isolation', equipment: ['machine'], leverPosition: 'shortened', difficulty: 1, contraindications: ['shoulder_impingement'], repRange: [10, 15] },
  { id: 'dips_chest', name: 'Chest Dips', primary: ['chest'], secondary: ['triceps', 'shoulders'], type: 'compound', equipment: ['bodyweight'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['shoulder_impingement', 'elbow'], repRange: [6, 12] },
  { id: 'db_fly', name: 'Dumbbell Fly', primary: ['chest'], secondary: [], type: 'isolation', equipment: ['dumbbell'], leverPosition: 'lengthened', difficulty: 1, contraindications: ['shoulder_impingement'], repRange: [10, 15] },
  { id: 'machine_chest_press', name: 'Machine Chest Press', primary: ['chest'], secondary: ['triceps'], type: 'compound', equipment: ['machine'], leverPosition: 'mid', difficulty: 1, contraindications: [], repRange: [8, 12] },

  // === BACK ===
  { id: 'bb_row', name: 'Barbell Row', primary: ['back'], secondary: ['biceps', 'rear_delts'], type: 'compound', equipment: ['barbell'], leverPosition: 'shortened', difficulty: 2, contraindications: ['lower_back'], repRange: [6, 10] },
  { id: 'cable_row', name: 'Seated Cable Row', primary: ['back'], secondary: ['biceps', 'rear_delts'], type: 'compound', equipment: ['cable'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'lat_pulldown', name: 'Lat Pulldown', primary: ['back'], secondary: ['biceps'], type: 'compound', equipment: ['cable'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'pullup', name: 'Pull-Up', primary: ['back'], secondary: ['biceps'], type: 'compound', equipment: ['bodyweight'], leverPosition: 'lengthened', difficulty: 3, contraindications: ['shoulder_impingement'], repRange: [5, 12] },
  { id: 'weighted_pullup', name: 'Weighted Pull-Up', primary: ['back'], secondary: ['biceps'], type: 'compound', equipment: ['bodyweight'], leverPosition: 'lengthened', difficulty: 3, contraindications: ['shoulder_impingement'], repRange: [5, 8] },
  { id: 'db_row', name: 'Dumbbell Row', primary: ['back'], secondary: ['biceps', 'rear_delts'], type: 'compound', equipment: ['dumbbell'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'chest_supported_row', name: 'Chest-Supported Row', primary: ['back'], secondary: ['biceps', 'rear_delts'], type: 'compound', equipment: ['dumbbell', 'machine'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'straight_arm_pulldown', name: 'Straight-Arm Pulldown', primary: ['back'], secondary: [], type: 'isolation', equipment: ['cable'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [12, 15] },
  { id: 'machine_row', name: 'Machine Row', primary: ['back'], secondary: ['biceps'], type: 'compound', equipment: ['machine'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 't_bar_row', name: 'T-Bar Row', primary: ['back'], secondary: ['biceps', 'rear_delts'], type: 'compound', equipment: ['barbell'], leverPosition: 'shortened', difficulty: 2, contraindications: ['lower_back'], repRange: [6, 10] },

  // === SHOULDERS ===
  { id: 'ohp', name: 'Overhead Press', primary: ['shoulders'], secondary: ['triceps'], type: 'compound', equipment: ['barbell'], leverPosition: 'mid', difficulty: 2, contraindications: ['shoulder_impingement', 'lower_back'], repRange: [5, 10] },
  { id: 'db_ohp', name: 'Dumbbell Overhead Press', primary: ['shoulders'], secondary: ['triceps'], type: 'compound', equipment: ['dumbbell'], leverPosition: 'mid', difficulty: 2, contraindications: ['shoulder_impingement'], repRange: [6, 10] },
  { id: 'lateral_raise', name: 'Dumbbell Lateral Raise', primary: ['shoulders'], secondary: [], type: 'isolation', equipment: ['dumbbell'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [12, 20] },
  { id: 'cable_lateral_raise', name: 'Cable Lateral Raise', primary: ['shoulders'], secondary: [], type: 'isolation', equipment: ['cable'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [12, 15] },
  { id: 'face_pull', name: 'Face Pull', primary: ['rear_delts'], secondary: ['traps'], type: 'isolation', equipment: ['cable'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [15, 20] },
  { id: 'reverse_fly', name: 'Reverse Fly', primary: ['rear_delts'], secondary: ['traps'], type: 'isolation', equipment: ['dumbbell', 'machine'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [12, 15] },
  { id: 'machine_shoulder_press', name: 'Machine Shoulder Press', primary: ['shoulders'], secondary: ['triceps'], type: 'compound', equipment: ['machine'], leverPosition: 'mid', difficulty: 1, contraindications: [], repRange: [8, 12] },

  // === QUADS ===
  { id: 'bb_squat', name: 'Barbell Back Squat', primary: ['quads'], secondary: ['glutes', 'hamstrings', 'core'], type: 'compound', equipment: ['barbell'], leverPosition: 'lengthened', difficulty: 3, contraindications: ['knee', 'lower_back'], repRange: [5, 10] },
  { id: 'front_squat', name: 'Front Squat', primary: ['quads'], secondary: ['glutes', 'core'], type: 'compound', equipment: ['barbell'], leverPosition: 'lengthened', difficulty: 3, contraindications: ['knee', 'wrist'], repRange: [5, 8] },
  { id: 'leg_press', name: 'Leg Press', primary: ['quads'], secondary: ['glutes'], type: 'compound', equipment: ['machine'], leverPosition: 'lengthened', difficulty: 1, contraindications: ['lower_back'], repRange: [8, 15] },
  { id: 'hack_squat', name: 'Hack Squat', primary: ['quads'], secondary: ['glutes'], type: 'compound', equipment: ['machine'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['knee'], repRange: [8, 12] },
  { id: 'leg_extension', name: 'Leg Extension', primary: ['quads'], secondary: [], type: 'isolation', equipment: ['machine'], leverPosition: 'shortened', difficulty: 1, contraindications: ['knee'], repRange: [10, 15] },
  { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', primary: ['quads'], secondary: ['glutes'], type: 'compound', equipment: ['dumbbell'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['knee'], repRange: [8, 12] },
  { id: 'goblet_squat', name: 'Goblet Squat', primary: ['quads'], secondary: ['glutes', 'core'], type: 'compound', equipment: ['dumbbell', 'kettlebell'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'smith_squat', name: 'Smith Machine Squat', primary: ['quads'], secondary: ['glutes'], type: 'compound', equipment: ['smith_machine'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [8, 12] },

  // === HAMSTRINGS ===
  { id: 'rdl', name: 'Romanian Deadlift', primary: ['hamstrings'], secondary: ['glutes', 'back'], type: 'compound', equipment: ['barbell', 'dumbbell'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['lower_back'], repRange: [6, 10] },
  { id: 'lying_leg_curl', name: 'Lying Leg Curl', primary: ['hamstrings'], secondary: [], type: 'isolation', equipment: ['machine'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'seated_leg_curl', name: 'Seated Leg Curl', primary: ['hamstrings'], secondary: [], type: 'isolation', equipment: ['machine'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'stiff_leg_dl', name: 'Stiff-Leg Deadlift', primary: ['hamstrings'], secondary: ['glutes', 'back'], type: 'compound', equipment: ['barbell'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['lower_back'], repRange: [6, 10] },
  { id: 'nordic_curl', name: 'Nordic Hamstring Curl', primary: ['hamstrings'], secondary: [], type: 'isolation', equipment: ['bodyweight'], leverPosition: 'lengthened', difficulty: 3, contraindications: ['knee'], repRange: [3, 8] },
  { id: 'db_rdl', name: 'Dumbbell RDL', primary: ['hamstrings'], secondary: ['glutes'], type: 'compound', equipment: ['dumbbell'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [8, 12] },

  // === GLUTES ===
  { id: 'hip_thrust', name: 'Barbell Hip Thrust', primary: ['glutes'], secondary: ['hamstrings'], type: 'compound', equipment: ['barbell'], leverPosition: 'shortened', difficulty: 2, contraindications: [], repRange: [6, 12] },
  { id: 'cable_kickback', name: 'Cable Kickback', primary: ['glutes'], secondary: [], type: 'isolation', equipment: ['cable'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [12, 15] },
  { id: 'glute_bridge', name: 'Glute Bridge', primary: ['glutes'], secondary: ['hamstrings'], type: 'compound', equipment: ['bodyweight', 'barbell'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [10, 15] },
  { id: 'sumo_deadlift', name: 'Sumo Deadlift', primary: ['glutes'], secondary: ['quads', 'hamstrings', 'back'], type: 'compound', equipment: ['barbell'], leverPosition: 'lengthened', difficulty: 3, contraindications: ['hip', 'lower_back'], repRange: [3, 6] },

  // === BICEPS ===
  { id: 'bb_curl', name: 'Barbell Curl', primary: ['biceps'], secondary: [], type: 'isolation', equipment: ['barbell', 'ez_bar'], leverPosition: 'shortened', difficulty: 1, contraindications: ['wrist'], repRange: [8, 12] },
  { id: 'db_curl', name: 'Dumbbell Curl', primary: ['biceps'], secondary: [], type: 'isolation', equipment: ['dumbbell'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'incline_db_curl', name: 'Incline Dumbbell Curl', primary: ['biceps'], secondary: [], type: 'isolation', equipment: ['dumbbell'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'cable_curl', name: 'Cable Curl', primary: ['biceps'], secondary: [], type: 'isolation', equipment: ['cable'], leverPosition: 'mid', difficulty: 1, contraindications: [], repRange: [10, 15] },
  { id: 'hammer_curl', name: 'Hammer Curl', primary: ['biceps'], secondary: [], type: 'isolation', equipment: ['dumbbell'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [8, 12] },
  { id: 'preacher_curl', name: 'Preacher Curl', primary: ['biceps'], secondary: [], type: 'isolation', equipment: ['dumbbell', 'ez_bar', 'machine'], leverPosition: 'lengthened', difficulty: 1, contraindications: ['elbow'], repRange: [8, 12] },

  // === TRICEPS ===
  { id: 'cable_pushdown', name: 'Cable Tricep Pushdown', primary: ['triceps'], secondary: [], type: 'isolation', equipment: ['cable'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [10, 15] },
  { id: 'overhead_extension', name: 'Overhead Tricep Extension', primary: ['triceps'], secondary: [], type: 'isolation', equipment: ['cable', 'dumbbell'], leverPosition: 'lengthened', difficulty: 1, contraindications: ['elbow'], repRange: [10, 15] },
  { id: 'skullcrusher', name: 'Skull Crusher', primary: ['triceps'], secondary: [], type: 'isolation', equipment: ['ez_bar', 'barbell'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['elbow'], repRange: [8, 12] },
  { id: 'dips_tricep', name: 'Tricep Dips', primary: ['triceps'], secondary: ['chest', 'shoulders'], type: 'compound', equipment: ['bodyweight'], leverPosition: 'mid', difficulty: 2, contraindications: ['shoulder_impingement', 'elbow'], repRange: [6, 12] },
  { id: 'close_grip_bench', name: 'Close-Grip Bench Press', primary: ['triceps'], secondary: ['chest'], type: 'compound', equipment: ['barbell'], leverPosition: 'mid', difficulty: 2, contraindications: ['wrist'], repRange: [6, 10] },

  // === CALVES ===
  { id: 'standing_calf_raise', name: 'Standing Calf Raise', primary: ['calves'], secondary: [], type: 'isolation', equipment: ['machine', 'smith_machine'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [10, 20] },
  { id: 'seated_calf_raise', name: 'Seated Calf Raise', primary: ['calves'], secondary: [], type: 'isolation', equipment: ['machine'], leverPosition: 'lengthened', difficulty: 1, contraindications: [], repRange: [10, 20] },

  // === CORE ===
  { id: 'cable_crunch', name: 'Cable Crunch', primary: ['core'], secondary: [], type: 'isolation', equipment: ['cable'], leverPosition: 'shortened', difficulty: 1, contraindications: ['lower_back'], repRange: [10, 15] },
  { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', primary: ['core'], secondary: [], type: 'isolation', equipment: ['bodyweight'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['lower_back'], repRange: [8, 15] },
  { id: 'plank', name: 'Plank', primary: ['core'], secondary: [], type: 'isolation', equipment: ['bodyweight'], leverPosition: 'mid', difficulty: 1, contraindications: [], repRange: [30, 60] },
  { id: 'ab_wheel', name: 'Ab Wheel Rollout', primary: ['core'], secondary: [], type: 'isolation', equipment: ['bodyweight'], leverPosition: 'lengthened', difficulty: 2, contraindications: ['lower_back'], repRange: [8, 12] },

  // === TRAPS ===
  { id: 'bb_shrug', name: 'Barbell Shrug', primary: ['traps'], secondary: [], type: 'isolation', equipment: ['barbell'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [10, 15] },
  { id: 'db_shrug', name: 'Dumbbell Shrug', primary: ['traps'], secondary: [], type: 'isolation', equipment: ['dumbbell'], leverPosition: 'shortened', difficulty: 1, contraindications: [], repRange: [10, 15] },

  // === DEADLIFT ===
  { id: 'conventional_dl', name: 'Conventional Deadlift', primary: ['back', 'hamstrings', 'glutes'], secondary: ['quads', 'traps', 'core'], type: 'compound', equipment: ['barbell'], leverPosition: 'lengthened', difficulty: 3, contraindications: ['lower_back'], repRange: [3, 6] },
];

function getAvailableExercises(muscleGroup, availableEquipment, injuries = []) {
  return EXERCISES.filter(ex => {
    const targetsMuscle = ex.primary.includes(muscleGroup);
    const hasEquipment = ex.equipment.some(eq => availableEquipment.includes(eq));
    const noContraindication = !ex.contraindications.some(c => injuries.includes(c));
    return targetsMuscle && hasEquipment && noContraindication;
  });
}

// ============================================================
// FITNESS FUNCTION (v2 - with secondary volume, adaptive weights, frequency scaling)
// ============================================================

// IMPROVEMENT 1: Dynamic weights based on frequency
// Low frequency plans can't have perfect session balance, so we reduce that weight
function getWeights(frequency) {
  if (frequency <= 3) {
    return {
      volumeAdherence: 0.28,      // More important - harder to hit
      exerciseBalance: 0.12,
      effortDistribution: 0.10,
      recoveryCompliance: 0.12,
      goalAlignment: 0.15,
      sessionBalance: 0.05,        // Reduced - sessions will be long, that's OK
      exerciseVariety: 0.08,
      muscleCoverage: 0.10,        // NEW: penalize missing muscle groups
    };
  }
  if (frequency >= 5) {
    return {
      volumeAdherence: 0.22,
      exerciseBalance: 0.15,
      effortDistribution: 0.10,
      recoveryCompliance: 0.18,    // More important - easy to overtrain at 5x
      goalAlignment: 0.15,
      sessionBalance: 0.08,
      exerciseVariety: 0.07,
      muscleCoverage: 0.05,
    };
  }
  // 4x default
  return {
    volumeAdherence: 0.25,
    exerciseBalance: 0.14,
    effortDistribution: 0.10,
    recoveryCompliance: 0.15,
    goalAlignment: 0.14,
    sessionBalance: 0.08,
    exerciseVariety: 0.07,
    muscleCoverage: 0.07,
  };
}

// IMPROVEMENT 2: Frequency-scaled volume ranges
// Advanced 3x/week shouldn't need 15-20 sets - scale down proportionally
function getVolumeRanges(level, goal, specialization, frequency) {
  const base = { beginner: { min: 6, max: 10 }, intermediate: { min: 10, max: 15 }, advanced: { min: 15, max: 20 } }[level] || { min: 8, max: 12 };

  // Scale volume targets based on frequency (fewer days = lower ceiling is realistic)
  const freqScale = frequency <= 3 ? 0.8 : frequency === 4 ? 1.0 : 1.1;
  const scaledMin = Math.round(base.min * freqScale);
  const scaledMax = Math.round(base.max * freqScale);

  const ranges = {};
  for (const mg of MUSCLE_GROUPS) {
    if (specialization && mg === specialization) {
      ranges[mg] = { min: scaledMax, max: scaledMax + 4 };
    } else if (goal === 'fat_loss') {
      ranges[mg] = { min: Math.max(4, scaledMin - 2), max: scaledMax - 2 };
    } else {
      ranges[mg] = { min: scaledMin, max: scaledMax };
    }
  }
  for (const sm of ['biceps', 'triceps', 'calves', 'core', 'rear_delts', 'traps']) {
    if (ranges[sm] && !(specialization === sm)) {
      ranges[sm].min = Math.max(4, ranges[sm].min - 2);
      ranges[sm].max = Math.max(6, ranges[sm].max - 4);
    }
  }
  return ranges;
}

// IMPROVEMENT 3: Secondary muscle volume counting
// Bench press should count ~0.5 sets toward triceps/shoulders
const SECONDARY_CREDIT = 0.5;

function calculateWeeklyVolume(plan) {
  const volume = {};
  for (const mg of MUSCLE_GROUPS) volume[mg] = 0;
  for (const session of plan.sessions) {
    for (const slot of session.exercises) {
      // Primary: full credit
      if (volume[slot.muscle] !== undefined) volume[slot.muscle] += slot.sets;
      // Secondary: partial credit
      const ex = EXERCISES.find(e => e.id === slot.exerciseId);
      if (ex) {
        for (const sec of ex.secondary) {
          if (volume[sec] !== undefined) {
            volume[sec] += slot.sets * SECONDARY_CREDIT;
          }
        }
      }
    }
  }
  // Round to 1 decimal for clean output
  for (const mg of MUSCLE_GROUPS) volume[mg] = Math.round(volume[mg] * 10) / 10;
  return volume;
}

// Also keep a "direct only" volume for per-session cap checks
function calculateDirectVolume(session) {
  const sv = {};
  for (const slot of session.exercises) {
    sv[slot.muscle] = (sv[slot.muscle] || 0) + slot.sets;
  }
  return sv;
}

function scoreVolumeAdherence(plan, userProfile) {
  const { level, goal, specialization, frequency } = userProfile;
  const volumeRanges = getVolumeRanges(level, goal, specialization, frequency);
  const weeklyVolume = calculateWeeklyVolume(plan);
  let score = 0, muscleCount = 0;
  for (const mg of MUSCLE_GROUPS) {
    const range = volumeRanges[mg]; if (!range) continue;
    const actual = weeklyVolume[mg] || 0; muscleCount++;
    if (actual >= range.min && actual <= range.max) score += 100;
    else if (actual === 0 && range.min > 0) score += 0;
    else if (actual < range.min) score += Math.max(0, 100 - ((range.min - actual) / range.min) * 100);
    else score += Math.max(30, 100 - (actual - range.max) * 8); // Softer over-penalty
  }
  return muscleCount > 0 ? score / muscleCount : 0;
}

function scoreExerciseBalance(plan) {
  let score = 0, checks = 0;
  for (const session of plan.sessions) {
    const exercises = session.exercises.map(slot => EXERCISES.find(e => e.id === slot.exerciseId)).filter(Boolean);
    const compounds = exercises.filter(e => e.type === 'compound');
    const isolations = exercises.filter(e => e.type === 'isolation');
    checks++;
    if (compounds.length > 0 && isolations.length > 0) score += 100;
    else if (compounds.length > 0) score += 60;
    else score += 20;
    checks++;
    let firstIso = session.exercises.findIndex(s => { const e = EXERCISES.find(x => x.id === s.exerciseId); return e && e.type === 'isolation'; });
    let lastComp = -1;
    session.exercises.forEach((s, i) => { const e = EXERCISES.find(x => x.id === s.exerciseId); if (e && e.type === 'compound') lastComp = i; });
    score += (firstIso === -1 || lastComp <= firstIso) ? 100 : 50;
    const musclePositions = {};
    for (const ex of exercises) { for (const m of ex.primary) { if (!musclePositions[m]) musclePositions[m] = new Set(); musclePositions[m].add(ex.leverPosition); } }
    checks++;
    const variety = Object.values(musclePositions).filter(s => s.size >= 2).length;
    score += Math.min(100, (variety / Math.max(1, Object.keys(musclePositions).length)) * 100);
  }
  return checks > 0 ? score / checks : 50;
}

function scoreEffortDistribution(plan, userProfile) {
  const { level } = userProfile;
  let total = 0, good = 0;
  const range = level === 'beginner' ? [6, 8] : level === 'intermediate' ? [7, 9] : [8, 10];
  for (const session of plan.sessions) {
    for (const slot of session.exercises) { total++; if (slot.rpe >= range[0] && slot.rpe <= range[1]) good++; }
  }
  return total > 0 ? (good / total) * 100 : 0;
}

function scoreRecoveryCompliance(plan, userProfile) {
  const { level, frequency } = userProfile;
  const cap = level === 'beginner' ? 6 : level === 'intermediate' ? 8 : 10;
  // For full body (3x), allow slightly higher per-session cap since we train everything each day
  const adjustedCap = frequency <= 3 ? cap + 2 : cap;
  let score = 0, checks = 0;
  for (const session of plan.sessions) {
    const sv = calculateDirectVolume(session);
    for (const [, sets] of Object.entries(sv)) {
      checks++;
      score += sets <= adjustedCap ? 100 : Math.max(0, 100 - (sets - adjustedCap) * 15);
    }
  }
  const muscleDays = {};
  for (const session of plan.sessions) {
    for (const slot of session.exercises) {
      if (!muscleDays[slot.muscle]) muscleDays[slot.muscle] = [];
      if (!muscleDays[slot.muscle].includes(session.day)) muscleDays[slot.muscle].push(session.day);
    }
  }
  for (const [, days] of Object.entries(muscleDays)) {
    const sorted = [...days].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++) { checks++; const gap = sorted[i] - sorted[i - 1]; score += gap >= 2 ? 100 : gap === 1 ? 30 : 0; }
  }
  return checks > 0 ? score / checks : 50;
}

function scoreGoalAlignment(plan, userProfile) {
  const { goal, specialization } = userProfile;
  const weeklyVolume = calculateWeeklyVolume(plan);
  let score = 0, checks = 0;
  if (goal === 'hypertrophy') {
    checks++; let good = 0, tot = 0;
    for (const s of plan.sessions) for (const sl of s.exercises) { tot++; if (sl.reps >= 6 && sl.reps <= 15) good++; }
    score += tot > 0 ? (good / tot) * 100 : 0;
  }
  if (goal === 'strength') {
    checks++; let heavy = 0, comp = 0;
    for (const s of plan.sessions) for (const sl of s.exercises) { const e = EXERCISES.find(x => x.id === sl.exerciseId); if (e?.type === 'compound') { comp++; if (sl.reps <= 8) heavy++; } }
    score += comp > 0 ? (heavy / comp) * 100 : 0;
  }
  if (goal === 'fat_loss') {
    checks++; let met = 0, tot = 0;
    for (const s of plan.sessions) for (const sl of s.exercises) { tot++; if (sl.reps >= 10) met++; }
    score += tot > 0 ? (met / tot) * 80 + 20 : 0;
  }
  if (specialization) {
    checks++;
    const sv = weeklyVolume[specialization] || 0;
    const others = Object.entries(weeklyVolume).filter(([mg]) => mg !== specialization && mg !== 'core' && mg !== 'calves').map(([, v]) => v);
    const maxO = Math.max(0, ...others);
    score += sv >= maxO ? 100 : sv > 0 ? (sv / Math.max(1, maxO)) * 80 : 0;
  }
  checks++;
  score += (MUSCLE_GROUPS.filter(mg => (weeklyVolume[mg] || 0) > 0).length / MUSCLE_GROUPS.length) * 100;
  return checks > 0 ? score / checks : 50;
}

// IMPROVEMENT 4: Frequency-aware session balance
function scoreSessionBalance(plan, userProfile) {
  const { frequency } = userProfile || {};
  let score = 0;
  // Full body sessions are naturally longer - widen acceptable ranges
  const maxEx = frequency <= 3 ? 16 : 9;
  const maxSets = frequency <= 3 ? 40 : 28;
  const minEx = frequency <= 3 ? 8 : 4;
  const minSets = frequency <= 3 ? 18 : 12;
  for (const session of plan.sessions) {
    const ec = session.exercises.length;
    const ts = session.exercises.reduce((s, e) => s + e.sets, 0);
    let ss = 0;
    ss += (ec >= minEx && ec <= maxEx) ? 50 : (ec >= minEx - 2 && ec <= maxEx + 2) ? 30 : 10;
    ss += (ts >= minSets && ts <= maxSets) ? 50 : (ts >= minSets - 4 && ts <= maxSets + 5) ? 30 : 10;
    score += ss;
  }
  return plan.sessions.length > 0 ? score / plan.sessions.length : 0;
}

// IMPROVEMENT 5: Muscle coverage score (penalize missing groups)
function scoreMuscleCoverage(plan, userProfile) {
  const weeklyVolume = calculateWeeklyVolume(plan);
  const { equipment, injuries } = userProfile;
  let trainable = 0, trained = 0;
  for (const mg of MUSCLE_GROUPS) {
    // Only count muscles that have available exercises
    const available = getAvailableExercises(mg, equipment, injuries);
    if (available.length === 0) continue; // Can't train it, don't penalize
    trainable++;
    if ((weeklyVolume[mg] || 0) >= 2) trained++; // At least 2 sets = "trained"
  }
  return trainable > 0 ? (trained / trainable) * 100 : 100;
}

function scoreExerciseVariety(plan) {
  const usage = {}; let total = 0;
  for (const s of plan.sessions) for (const sl of s.exercises) { usage[sl.exerciseId] = (usage[sl.exerciseId] || 0) + 1; total++; }
  const unique = Object.keys(usage).length;
  const maxR = Math.max(0, ...Object.values(usage));
  let score = Math.min(100, (unique / Math.max(1, total)) * 150);
  if (maxR > 3) score *= 0.7; else if (maxR === 3) score *= 0.9;
  return Math.min(100, score);
}

function calculateFitness(plan, userProfile) {
  const scores = {
    volumeAdherence: scoreVolumeAdherence(plan, userProfile),
    exerciseBalance: scoreExerciseBalance(plan),
    effortDistribution: scoreEffortDistribution(plan, userProfile),
    recoveryCompliance: scoreRecoveryCompliance(plan, userProfile),
    goalAlignment: scoreGoalAlignment(plan, userProfile),
    sessionBalance: scoreSessionBalance(plan, userProfile),
    exerciseVariety: scoreExerciseVariety(plan),
    muscleCoverage: scoreMuscleCoverage(plan, userProfile),
  };
  const weights = getWeights(userProfile.frequency);
  let total = 0;
  for (const [key, weight] of Object.entries(weights)) total += (scores[key] || 0) * weight;
  return { total, scores };
}

// ============================================================
// GENETIC ALGORITHM ENGINE
// ============================================================

// IMPROVEMENT 6: Dynamic GA parameters based on problem difficulty
function getGAConfig(profile) {
  const { level, frequency } = profile;
  // Harder problems (advanced + low frequency) get more resources
  const difficulty = (level === 'advanced' ? 2 : level === 'intermediate' ? 1 : 0) + (frequency <= 3 ? 2 : frequency >= 5 ? 1 : 0);
  return {
    popSize: difficulty >= 3 ? 180 : difficulty >= 2 ? 150 : 120,
    generations: difficulty >= 3 ? 350 : difficulty >= 2 ? 280 : 200,
    crossoverRate: 0.8,
    mutationRate: 0.15, // Base rate - adaptive mutation will modify this
    elitism: difficulty >= 3 ? 6 : 4,
    tournamentSize: 5,
  };
}

const GA = { popSize: 120, generations: 200, crossoverRate: 0.8, mutationRate: 0.15, elitism: 4, tournamentSize: 5 };

function randomInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function getSplitTemplate(frequency, goal, specialization) {
  if (frequency <= 3) {
    return { type: 'Full Body', sessions: Array.from({ length: frequency }, (_, i) => ({ day: i * 2, label: `Full Body ${String.fromCharCode(65 + i)}`, muscleTargets: ['quads', 'hamstrings', 'glutes', 'chest', 'back', 'shoulders', 'biceps', 'triceps', 'calves', 'core'] })) };
  }
  if (frequency === 4) {
    return { type: 'Upper/Lower', sessions: [
      { day: 0, label: 'Lower A (Quad Focus)', muscleTargets: ['quads', 'hamstrings', 'glutes', 'calves', 'core'] },
      { day: 1, label: 'Upper A (Push Focus)', muscleTargets: ['chest', 'shoulders', 'back', 'biceps', 'triceps', 'rear_delts'] },
      { day: 3, label: 'Lower B (Posterior Focus)', muscleTargets: ['hamstrings', 'glutes', 'quads', 'calves', 'core'] },
      { day: 4, label: 'Upper B (Pull Focus)', muscleTargets: ['back', 'shoulders', 'chest', 'biceps', 'triceps', 'rear_delts'] },
    ] };
  }
  const spec = specialization || 'chest';
  const specName = spec.charAt(0).toUpperCase() + spec.slice(1);
  return { type: `Specialized (${specName} focus)`, sessions: [
    { day: 0, label: `${specName} + Arms`, muscleTargets: [spec, 'biceps', 'triceps'] },
    { day: 1, label: 'Lower A', muscleTargets: ['quads', 'hamstrings', 'glutes', 'calves'] },
    { day: 2, label: 'Upper (Push)', muscleTargets: ['chest', 'shoulders', 'triceps', 'core'] },
    { day: 4, label: 'Lower B', muscleTargets: ['hamstrings', 'glutes', 'quads', 'calves'] },
    { day: 5, label: 'Upper (Pull) + Spec', muscleTargets: ['back', 'biceps', 'rear_delts', spec] },
  ] };
}

function getVolumeTargets(level, goal, specialization) {
  const base = { beginner: { min: 6, max: 10, perSession: 6 }, intermediate: { min: 10, max: 15, perSession: 8 }, advanced: { min: 15, max: 20, perSession: 10 } }[level];
  const targets = {};
  for (const mg of MUSCLE_GROUPS) {
    if (specialization && mg === specialization) targets[mg] = { min: base.max, max: base.max + 5, perSession: base.perSession };
    else if (goal === 'fat_loss') targets[mg] = { min: Math.max(4, base.min - 2), max: base.max - 2, perSession: base.perSession };
    else targets[mg] = { ...base };
  }
  return targets;
}

function selectAdvancedMethods() {
  const methods = [
    { name: 'Drop Sets', description: 'Reduce weight after failure, continue for 1-2 drops', for: 'isolation' },
    { name: 'Rest-Pause', description: '10-15 sec rest after failure, squeeze out 2-3 more reps', for: 'compound' },
    { name: '3/7 Method', description: '3,4,5,6,7 reps with 15s rest between', for: 'isolation' },
    { name: 'Intra-Set Stretching', description: '20-30s stretch at lengthened position between sets', for: 'any' },
    { name: 'Eccentric Overload', description: '3-5 sec eccentric phase', for: 'compound' },
  ];
  return shuffle(methods).slice(0, randomInt(2, 3));
}

function generateIndividual(profile) {
  const { level, frequency, goal, equipment, injuries, specialization } = profile;
  const split = getSplitTemplate(frequency, goal, specialization);
  const volTargets = getVolumeTargets(level, goal, specialization);

  const sessions = split.sessions.map(tmpl => {
    const exercises = [];
    for (const muscle of tmpl.muscleTargets) {
      const available = getAvailableExercises(muscle, equipment, injuries);
      if (available.length === 0) continue;
      const targetSets = volTargets[muscle] ? Math.ceil(volTargets[muscle].min / (frequency <= 3 ? frequency : 2)) : 2;
      const numEx = Math.min(available.length, targetSets <= 3 ? 1 : 2);
      const shuffled = shuffle(available);
      for (let i = 0; i < numEx; i++) {
        const ex = shuffled[i];
        exercises.push({
          exerciseId: ex.id, sets: randomInt(2, Math.min(4, volTargets[muscle]?.perSession || 4)),
          reps: randomInt(ex.repRange[0], ex.repRange[1]),
          rpe: level === 'beginner' ? randomInt(6, 8) : randomInt(7, 9),
          restSeconds: ex.type === 'compound' ? randomInt(120, 180) : randomInt(60, 120),
          muscle,
        });
      }
    }
    return { label: tmpl.label, day: tmpl.day, exercises };
  });

  return {
    sessions, splitType: split.type, level, goal, frequency, specialization,
    progression: { beginner: { type: 'linear', desc: 'Add weight when hitting top of rep range' }, intermediate: { type: 'double', desc: 'Increase reps first, then weight (Double Progression)' }, advanced: { type: 'dynamic', desc: 'Volume cycling with wave loading' } }[level],
    mesocycleWeeks: level === 'beginner' ? 6 : level === 'intermediate' ? 5 : 4,
    advancedMethods: level === 'advanced' ? selectAdvancedMethods() : [],
  };
}

function crossover(p1, p2) {
  if (Math.random() > GA.crossoverRate) return [structuredClone(p1), structuredClone(p2)];
  const c1 = structuredClone(p1), c2 = structuredClone(p2);
  for (let i = 0; i < Math.min(c1.sessions.length, c2.sessions.length); i++) {
    if (Math.random() < 0.5) { const t = c1.sessions[i].exercises; c1.sessions[i].exercises = c2.sessions[i].exercises; c2.sessions[i].exercises = t; }
  }
  if (Math.random() < 0.3) { const t = c1.advancedMethods; c1.advancedMethods = c2.advancedMethods; c2.advancedMethods = t; }
  return [c1, c2];
}

function mutate(ind, profile) {
  const m = structuredClone(ind);
  const { equipment, injuries } = profile;
  for (const session of m.sessions) {
    for (let i = 0; i < session.exercises.length; i++) {
      if (Math.random() < GA.mutationRate) {
        const slot = session.exercises[i];
        const r = Math.random();
        if (r < 0.35) {
          const avail = getAvailableExercises(slot.muscle, equipment, injuries).filter(e => e.id !== slot.exerciseId);
          if (avail.length > 0) { const ne = randomChoice(avail); slot.exerciseId = ne.id; slot.reps = randomInt(ne.repRange[0], ne.repRange[1]); slot.restSeconds = ne.type === 'compound' ? randomInt(120, 180) : randomInt(60, 120); }
        } else if (r < 0.55) { slot.sets = Math.max(2, Math.min(5, slot.sets + (Math.random() < 0.5 ? 1 : -1))); }
        else if (r < 0.75) { const ex = EXERCISES.find(e => e.id === slot.exerciseId); if (ex) slot.reps = randomInt(ex.repRange[0], ex.repRange[1]); }
        else if (r < 0.9) { slot.rpe = Math.max(6, Math.min(10, slot.rpe + (Math.random() < 0.5 ? 1 : -1))); }
        else { slot.restSeconds = Math.max(60, Math.min(240, slot.restSeconds + (Math.random() < 0.5 ? 30 : -30))); }
      }
    }
    if (Math.random() < 0.08 && session.exercises.length > 3) session.exercises.splice(randomInt(0, session.exercises.length - 1), 1);
    if (Math.random() < 0.08) {
      const muscles = [...new Set(session.exercises.map(e => e.muscle))];
      if (muscles.length > 0) {
        const mu = randomChoice(muscles);
        const avail = getAvailableExercises(mu, equipment, injuries).filter(e => !session.exercises.some(s => s.exerciseId === e.id));
        if (avail.length > 0) { const ex = randomChoice(avail); session.exercises.push({ exerciseId: ex.id, sets: randomInt(2, 3), reps: randomInt(ex.repRange[0], ex.repRange[1]), rpe: 8, restSeconds: ex.type === 'compound' ? 150 : 90, muscle: mu }); }
      }
    }
  }
  return m;
}

function tournamentSelect(pop, fits, tournamentSize) {
  let best = -1, bestF = -Infinity;
  for (let i = 0; i < tournamentSize; i++) { const idx = randomInt(0, pop.length - 1); if (fits[idx] > bestF) { bestF = fits[idx]; best = idx; } }
  return pop[best];
}

// IMPROVEMENT 7: Repair operator - fix obvious violations after mutation
function repair(ind, profile) {
  const { equipment, injuries, frequency } = profile;
  const weeklyVolume = calculateWeeklyVolume(ind);
  const volumeRanges = getVolumeRanges(profile.level, profile.goal, profile.specialization, frequency);

  // Find muscles with zero volume that should have some
  const missing = MUSCLE_GROUPS.filter(mg => {
    const available = getAvailableExercises(mg, equipment, injuries);
    return available.length > 0 && (weeklyVolume[mg] || 0) < 1 && volumeRanges[mg] && volumeRanges[mg].min > 0;
  });

  // Add missing muscles to sessions with the fewest exercises
  for (const mg of missing) {
    const available = getAvailableExercises(mg, equipment, injuries);
    if (available.length === 0) continue;
    // Pick the session with fewest exercises
    const session = ind.sessions.reduce((best, s) => s.exercises.length < best.exercises.length ? s : best, ind.sessions[0]);
    const ex = randomChoice(available);
    session.exercises.push({
      exerciseId: ex.id, sets: 2,
      reps: randomInt(ex.repRange[0], ex.repRange[1]),
      rpe: profile.level === 'beginner' ? 7 : 8,
      restSeconds: ex.type === 'compound' ? 150 : 90,
      muscle: mg,
    });
  }

  // Cap overly bloated sessions (more than maxEx + 4 exercises)
  const maxEx = frequency <= 3 ? 16 : 9;
  for (const session of ind.sessions) {
    while (session.exercises.length > maxEx + 4) {
      // Remove a random isolation exercise
      const isoIdx = session.exercises.findIndex(s => {
        const e = EXERCISES.find(x => x.id === s.exerciseId);
        return e && e.type === 'isolation';
      });
      if (isoIdx >= 0) session.exercises.splice(isoIdx, 1);
      else session.exercises.pop(); // fallback
    }
  }

  return ind;
}

// ============================================================
// MAIN GA LOOP (with adaptive mutation & dynamic config)
// ============================================================

function runGA(profile) {
  const config = getGAConfig(profile);
  let pop = Array.from({ length: config.popSize }, () => generateIndividual(profile));
  let bestEver = null, bestFitEver = -Infinity;
  let stagnationCount = 0;
  let currentMutationRate = config.mutationRate;

  for (let gen = 0; gen < config.generations; gen++) {
    const fits = pop.map(ind => calculateFitness(ind, profile).total);
    const maxF = Math.max(...fits);
    const maxI = fits.indexOf(maxF);

    if (maxF > bestFitEver) {
      bestFitEver = maxF;
      bestEver = structuredClone(pop[maxI]);
      stagnationCount = 0;
    } else {
      stagnationCount++;
    }

    // IMPROVEMENT 8: Adaptive mutation rate
    // If fitness plateaus, increase mutation to escape local optima
    if (stagnationCount > 15) {
      currentMutationRate = Math.min(0.4, config.mutationRate * 2);
    } else if (stagnationCount > 30) {
      currentMutationRate = Math.min(0.5, config.mutationRate * 3);
    } else {
      currentMutationRate = config.mutationRate;
    }

    if (gen % 50 === 0) process.stderr.write(`Gen ${gen}: best=${maxF.toFixed(1)}, avg=${(fits.reduce((a, b) => a + b, 0) / fits.length).toFixed(1)}, mut=${(currentMutationRate * 100).toFixed(0)}%\n`);
    if (bestFitEver > 95) break;

    // Inject fresh individuals if stagnated too long
    const freshCount = stagnationCount > 40 ? Math.floor(config.popSize * 0.1) : 0;

    const sorted = pop.map((ind, i) => ({ ind, fit: fits[i] })).sort((a, b) => b.fit - a.fit);
    const newPop = sorted.slice(0, config.elitism).map(s => structuredClone(s.ind));

    // Add fresh random individuals to maintain diversity
    for (let f = 0; f < freshCount; f++) newPop.push(generateIndividual(profile));

    while (newPop.length < config.popSize) {
      const p1 = tournamentSelect(pop, fits, config.tournamentSize);
      const p2 = tournamentSelect(pop, fits, config.tournamentSize);
      let [c1, c2] = crossover(p1, p2);
      // Use adaptive mutation rate
      const savedRate = GA.mutationRate;
      GA.mutationRate = currentMutationRate;
      c1 = repair(mutate(c1, profile), profile);
      c2 = repair(mutate(c2, profile), profile);
      GA.mutationRate = savedRate;
      newPop.push(c1);
      if (newPop.length < config.popSize) newPop.push(c2);
    }
    pop = newPop;
  }

  // Final eval
  const finalFits = pop.map(ind => calculateFitness(ind, profile).total);
  const fm = Math.max(...finalFits);
  if (fm > bestFitEver) { bestEver = structuredClone(pop[finalFits.indexOf(fm)]); bestFitEver = fm; }

  const { scores } = calculateFitness(bestEver, profile);
  const weeklyVolume = calculateWeeklyVolume(bestEver);
  const volumeRanges = getVolumeRanges(profile.level, profile.goal, profile.specialization, profile.frequency);

  return {
    plan: bestEver,
    fitnessScore: bestFitEver,
    fitnessBreakdown: scores,
    weeklyVolume,
    volumeRanges,
    exerciseLookup: Object.fromEntries(EXERCISES.map(e => [e.id, e])),
  };
}

// ============================================================
// CLI ENTRY POINT
// ============================================================

const input = process.argv[2];
if (!input) {
  console.error('Usage: node ga-runner.mjs \'{"level":"intermediate","goal":"hypertrophy","frequency":4,"equipment":["barbell","dumbbell","cable","machine","bodyweight"],"injuries":[],"specialization":null,"duration":8}\'');
  process.exit(1);
}

const profile = JSON.parse(input);

// Defaults
profile.level = profile.level || 'beginner';
profile.goal = profile.goal || 'hypertrophy';
profile.frequency = profile.frequency || 4;
profile.equipment = profile.equipment || ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'];
profile.injuries = profile.injuries || [];
profile.specialization = profile.specialization || null;
profile.duration = profile.duration || 8;

process.stderr.write(`\nGeneticFit - Evolving training plan...\n`);
process.stderr.write(`Profile: ${profile.level} | ${profile.goal} | ${profile.frequency}x/week\n`);
if (profile.injuries.length > 0) process.stderr.write(`Injuries: ${profile.injuries.join(', ')}\n`);
if (profile.specialization) process.stderr.write(`Specialization: ${profile.specialization}\n`);
process.stderr.write(`\n`);

const result = runGA(profile);

process.stderr.write(`\nEvolution complete! Fitness score: ${result.fitnessScore.toFixed(1)}/100\n`);

// Output JSON to stdout
console.log(JSON.stringify(result, null, 2));
