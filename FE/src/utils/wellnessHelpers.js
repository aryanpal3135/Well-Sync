// Pure wellness calculation helpers ported from CE1/frontend/js/recommendationEngine.js and menstrual.js

export function calculateBMI(weightKg, heightCm) {
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm);
  if (!w || !h || h <= 0) return null;
  const heightM = h / 100;
  return Math.round((w / (heightM * heightM)) * 10) / 10;
}

export function classifyBMI(bmi) {
  if (bmi === null || bmi === undefined) {
    return { category: "unknown", label: "Unknown", color: "muted" };
  }
  if (bmi < 18.5) return { category: "underweight", label: "Underweight", color: "warning" };
  if (bmi < 25) return { category: "normal", label: "Healthy Weight", color: "success" };
  if (bmi < 30) return { category: "overweight", label: "Overweight", color: "warning" };
  return { category: "obese", label: "High BMI", color: "danger" };
}

export function formatGoal(goal) {
  const labels = {
    weight_management: "Weight Management",
    general_wellness: "General Wellness",
    fitness: "Fitness",
    strength: "Strength",
    flexibility: "Flexibility",
    muscle_gain: "Muscle Gain",
    weight_loss: "Weight Loss",
  };
  return labels[goal] || (goal ? goal.replace(/_/g, " ") : "General Wellness");
}

export function formatActivity(level) {
  const map = {
    sedentary: "Sedentary",
    lightly_active: "Lightly Active",
    moderately_active: "Moderately Active",
    very_active: "Very Active",
  };
  return map[level] || level || "Sedentary";
}

export function calculateCalorieNeeds(profile) {
  const w = parseFloat(profile.weight);
  const h = parseFloat(profile.height);
  const a = parseInt(profile.age, 10);

  if (!w || !h || !a) return { bmr: 2000, tdee: 2500, adjustedTdee: 2200 };

  let bmr;
  if (profile.gender === "women") {
    bmr = 10 * w + 6.25 * h - 5 * a - 161;
  } else {
    bmr = 10 * w + 6.25 * h - 5 * a + 5;
  }

  const multipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
  };
  const multiplier = multipliers[profile.activityLevel] || 1.2;
  const tdee = Math.round(bmr * multiplier);

  const goalAdj = {
    weight_management: -300,
    weight_loss: -450,
    general_wellness: 0,
    fitness: 100,
    strength: 200,
    muscle_gain: 350,
    flexibility: 0,
  };
  const adjustedTdee = tdee + (goalAdj[profile.goal] || 0);

  return {
    bmr: Math.round(bmr),
    tdee,
    adjustedTdee: Math.round(adjustedTdee),
  };
}

export function calculateHydration(profile) {
  const w = parseFloat(profile.weight) || 60;
  const genderBase = { men: 35, women: 31, child: 40 };
  const activityBonus = {
    sedentary: 0,
    lightly_active: 200,
    moderately_active: 400,
    very_active: 600,
  };

  const base = genderBase[profile.gender] || 33;
  const bonus = activityBonus[profile.activityLevel] || 0;
  const ml = Math.round(base * w + bonus);
  const liters = parseFloat((ml / 1000).toFixed(1));
  const glasses = Math.round(ml / 250);

  return { ml, liters, glasses };
}

export function getSleepRecommendation(age) {
  const a = parseInt(age, 10) || 25;
  if (a <= 5) return { min: 10, max: 14, label: "10–14 hours" };
  if (a <= 12) return { min: 9, max: 12, label: "9–12 hours" };
  if (a <= 18) return { min: 8, max: 10, label: "8–10 hours" };
  if (a <= 64) return { min: 7, max: 9, label: "7–9 hours" };
  return { min: 7, max: 8, label: "7–8 hours" };
}

function getAgeGroup(age, gender) {
  if (gender === "child") return "child";
  return parseInt(age, 10) < 18 ? "child" : "adult";
}

function classifyActivityLevel(level) {
  const map = {
    sedentary: 1,
    lightly_active: 2,
    moderately_active: 3,
    very_active: 4,
  };
  return map[level] || 1;
}

function scoreFood(food, profile) {
  const dietPreference = profile.dietaryPreference || profile.dietPreference || "vegetarian";
  const allergies = profile.allergies || [];
  const goal = profile.goal || "general_wellness";
  const ageGroup = getAgeGroup(profile.age, profile.gender);

  if (dietPreference === "vegetarian" && !food.dietType.includes("vegetarian")) {
    return -Infinity;
  }
  if (dietPreference === "vegan" && !food.dietType.includes("vegan")) {
    return -Infinity;
  }

  const userAllergens = allergies.map((a) => a.toLowerCase().trim());
  const hasAllergen = (food.allergens || []).some((a) =>
    userAllergens.includes(a.toLowerCase())
  );
  if (hasAllergen) return -Infinity;

  let score = 0;
  if ((food.suitableGoals || []).includes(goal)) score += 40;
  else if ((food.suitableGoals || []).includes("general_wellness")) score += 15;
  if ((food.ageGroup || []).includes(ageGroup)) score += 20;
  if ((food.dietType || []).includes(dietPreference)) score += 10;
  if (goal === "weight_management" && food.calories < 250) score += 10;
  if (goal === "strength" && food.protein >= 20) score += 10;
  return score;
}

function scoreExercise(exercise, profile) {
  const goal = profile.goal || "general_wellness";
  const ageGroup = getAgeGroup(profile.age, profile.gender);
  const gender = profile.gender || "men";

  if (
    exercise.gender &&
    exercise.gender.length === 1 &&
    !exercise.gender.includes(gender)
  ) {
    return -Infinity;
  }
  if (exercise.ageGroup && !exercise.ageGroup.includes(ageGroup)) {
    return -Infinity;
  }

  let score = 0;
  if ((exercise.suitableGoals || []).includes(goal)) score += 40;
  else if ((exercise.suitableGoals || []).includes("general_wellness")) score += 10;
  if ((exercise.ageGroup || []).includes(ageGroup)) score += 20;

  const activityScore = classifyActivityLevel(profile.activityLevel);
  const intensityMap = { low: 1, moderate: 2, high: 3 };
  const exIntensity = intensityMap[exercise.intensity] || 2;
  if (Math.abs(exIntensity - activityScore) <= 1) score += 10;

  if (goal === "strength" && exercise.type === "strength") score += 10;
  if (goal === "flexibility" && exercise.type === "flexibility") score += 10;
  if ((goal === "fitness" || goal === "weight_management") && exercise.type === "cardio") {
    score += 8;
  }
  return score;
}

function scoreYoga(pose, profile) {
  const goal = profile.goal || "general_wellness";
  const ageGroup = getAgeGroup(profile.age, profile.gender);
  if (pose.ageGroup && !pose.ageGroup.includes(ageGroup)) return -Infinity;

  let score = 0;
  if ((pose.suitableGoals || []).includes(goal)) score += 40;
  else if ((pose.suitableGoals || []).includes("general_wellness")) score += 15;
  if ((pose.ageGroup || []).includes(ageGroup)) score += 20;
  if (profile.gender === "women" && (pose.purpose || []).includes("recovery")) score += 5;
  return score;
}

export function buildPersonalizedPlan(profile, foods, exercises, yoga, rules) {
  const bmi = calculateBMI(profile.weight, profile.height);
  const bmiClass = classifyBMI(bmi);
  const hydration = calculateHydration(profile);
  const sleep = getSleepRecommendation(profile.age);
  const calorie = calculateCalorieNeeds(profile);

  const mealTypes = ["breakfast", "lunch", "snack", "dinner"];
  const diet = {};
  mealTypes.forEach((meal) => {
    diet[meal] = (foods || [])
      .filter((f) => f.mealType === meal)
      .map((f) => ({
        ...f,
        _score: scoreFood(f, profile),
        _reason: `Suitable for your ${formatGoal(profile.goal)} goal.`,
      }))
      .filter((f) => f._score > -Infinity)
      .sort((a, b) => b._score - a._score)
      .slice(0, meal === "snack" ? 1 : 2);
  });

  const exerciseCount = rules?.exerciseCountByGoal?.[profile.goal] || 4;
  const yogaCount = rules?.yogaCountByGoal?.[profile.goal] || 3;

  const exercisePlan = (exercises || [])
    .map((e) => ({
      ...e,
      _score: scoreExercise(e, profile),
      _reason: `Matched to ${formatActivity(profile.activityLevel)} activity level.`,
    }))
    .filter((e) => e._score > -Infinity)
    .sort((a, b) => b._score - a._score)
    .slice(0, exerciseCount);

  const yogaPlan = (yoga || [])
    .map((p) => ({
      ...p,
      _score: scoreYoga(p, profile),
      _reason: `Selected for ${p.difficulty} level.`,
    }))
    .filter((p) => p._score > -Infinity)
    .sort((a, b) => b._score - a._score)
    .slice(0, yogaCount);

  const lifestyle =
    profile.gender === "child"
      ? (rules?.childWellnessFocus || []).slice(0, 5)
      : rules?.lifestyleTips?.[profile.goal] ||
        rules?.lifestyleTips?.general_wellness ||
        [];

  return {
    profile,
    metrics: { bmi, bmiClass, ageGroup: getAgeGroup(profile.age, profile.gender) },
    diet,
    exercise: exercisePlan,
    yoga: yogaPlan,
    hydration,
    sleep,
    lifestyle,
    calorie,
  };
}

export function calculateWellnessScoreFromBackendLogs(profile, backendLogs) {
  const today = new Date().toISOString().split("T")[0];
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const todayLogs = (backendLogs || []).filter((l) => l.date === today);
  const weekLogs = (backendLogs || []).filter((l) => new Date(l.date) >= weekAgo);

  const mealEntriesToday = todayLogs.filter(
    (l) => l.activityType === "meal" || (l.caloriesBurned || 0) > 0
  );
  const mealCountToday = mealEntriesToday.reduce(
    (s, l) => s + (l.activityType === "meal" ? Number(l.activityValue || 1) : 3),
    0
  );
  const nutritionScore = Math.min(100, (mealCountToday / 4) * 100);

  const exerciseLogs = weekLogs.filter(
    (l) =>
      l.activityType === "exercise" ||
      (!l.activityType && (l.workoutMinutes || 0) > 0) ||
      (l.activityType === "daily" && (l.workoutMinutes || 0) > 0)
  );
  const exerciseScore = Math.min(100, (exerciseLogs.length / 4) * 100);

  const hydrationTarget = calculateHydration(profile).ml;
  const todayWater = todayLogs.reduce((s, l) => s + (l.waterIntake || 0), 0);
  const hydrationScore = Math.min(100, (todayWater / hydrationTarget) * 100);

  const sleepTarget = getSleepRecommendation(profile.age).min;
  const sleepByDay = {};
  (backendLogs || []).forEach((l) => {
    if ((l.sleepHours || 0) > 0) {
      sleepByDay[l.date] = (sleepByDay[l.date] || 0) + l.sleepHours;
    }
  });
  const recentSleepDays = Object.keys(sleepByDay)
    .sort()
    .slice(-3)
    .map((d) => sleepByDay[d]);
  const avgSleep =
    recentSleepDays.length > 0
      ? recentSleepDays.reduce((s, v) => s + v, 0) / recentSleepDays.length
      : 0;
  const sleepScore = Math.min(100, (avgSleep / sleepTarget) * 100);

  const yogaLogs = weekLogs.filter(
    (l) => l.activityType === "yoga" || l.mood === "great" || l.mood === "good"
  );
  const mindfulnessScore = Math.min(100, (yogaLogs.length / 3) * 100);

  const total = Math.round(
    nutritionScore * 0.25 +
      exerciseScore * 0.25 +
      hydrationScore * 0.2 +
      sleepScore * 0.2 +
      mindfulnessScore * 0.1
  );

  let grade = "Getting Started";
  if (total >= 85) grade = "Excellent";
  else if (total >= 70) grade = "Good";
  else if (total >= 50) grade = "Fair";

  return {
    total,
    grade,
    breakdown: {
      nutrition: Math.round(nutritionScore),
      exercise: Math.round(exerciseScore),
      hydration: Math.round(hydrationScore),
      sleep: Math.round(sleepScore),
      mindfulness: Math.round(mindfulnessScore),
    },
  };
}

export const PHASES = {
  menstruation: {
    label: "Menstruation Phase",
    emoji: "🌷",
    days: "Days 1–5 (approx.)",
    color: "hsl(0, 60%, 55%)",
    bgColor: "hsla(0, 60%, 55%, 0.08)",
    suggestions: [
      "💧 Stay well-hydrated — aim for 2.5–3 liters of water throughout the day.",
      "🌿 Warm herbal teas such as ginger or chamomile may be soothing.",
      "🧘 Gentle yoga (Child's Pose, Legs Up the Wall) may provide comfort.",
      "🍃 Iron-rich foods (spinach, dal, lentils, ragi) support healthy iron levels.",
      "🚶 Light walking is generally well-tolerated if you feel up to it.",
      "🛌 Rest is important — honor your body's energy signals.",
    ],
    activities: ["Gentle walking", "Yin yoga", "Stretching", "Rest"],
    foods: ["Spinach", "Lentils", "Bananas", "Ginger tea", "Dark chocolate"],
    note: "Energy may be lower — focus on gentle self-care and nourishment.",
  },
  follicular: {
    label: "Follicular Phase",
    emoji: "🌱",
    days: "Days 6–13 (approx.)",
    color: "hsl(152, 55%, 42%)",
    bgColor: "hsla(152, 55%, 42%, 0.08)",
    suggestions: [
      "⚡ Energy typically increases during this phase.",
      "🏃 A good time to try more challenging workouts like HIIT or strength training.",
      "🥗 Focus on antioxidant-rich, colorful foods: berries, greens, bell peppers.",
      "💧 Maintain good hydration to support energy levels.",
      "🌿 Include omega-3 rich foods (flaxseeds, walnuts) for hormonal balance.",
    ],
    activities: ["Cardio", "Strength training", "HIIT", "Dancing"],
    foods: ["Berries", "Avocado", "Eggs", "Broccoli", "Quinoa", "Almonds"],
    note: "Rising energy — a great time to try harder workouts and new activities.",
  },
  ovulation: {
    label: "Ovulation Phase",
    emoji: "✨",
    days: "Days 14–17 (approx.)",
    color: "hsl(38, 85%, 52%)",
    bgColor: "hsla(38, 85%, 52%, 0.08)",
    suggestions: [
      "🌟 This is often the peak energy phase of the cycle.",
      "💪 High-intensity workouts, sports, and strength training may feel easier.",
      "🥗 Complex carbohydrates support sustained energy: whole grains, sweet potato.",
      "💧 Stay well-hydrated, especially before and after exercise.",
    ],
    activities: ["HIIT", "Strength training", "Sports", "Long runs or rides"],
    foods: ["Quinoa", "Chickpeas", "Pumpkin seeds", "Leafy greens", "Flaxseeds"],
    note: "Peak energy phase — leverage it for your most challenging goals.",
  },
  luteal: {
    label: "Luteal Phase",
    emoji: "🌙",
    days: "Days 18–28 (approx.)",
    color: "hsl(265, 45%, 58%)",
    bgColor: "hsla(265, 45%, 58%, 0.08)",
    suggestions: [
      "🌙 Energy may gradually decrease toward the end of this phase.",
      "🧘 Gentle yoga, Pilates, and stretching support mood and flexibility.",
      "🥜 Magnesium-rich foods (pumpkin seeds, dark chocolate, spinach) may support mood.",
      "🧂 Reduce salt and processed foods to minimize bloating.",
      "😴 Prioritize sleep — aim for the upper end of your sleep recommendation.",
    ],
    activities: ["Yoga", "Pilates", "Gentle walking", "Stretching"],
    foods: ["Dark chocolate", "Sweet potato", "Nuts", "Whole grains", "Chamomile tea"],
    note: "Honor energy fluctuations. Gentle self-care and rest are most supportive.",
  },
};

export function getCurrentPhase(lastPeriodDate, cycleLength = 28) {
  const last = new Date(lastPeriodDate + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  const len = Number(cycleLength) || 28;
  const dayOfCycle =
    diffDays >= 0
      ? (diffDays % len) + 1
      : (((diffDays % len) + len) % len) + 1;

  let next = new Date(last);
  if (today >= last) {
    while (next <= today) {
      next.setDate(next.getDate() + len);
    }
  }
  const daysToNext = Math.max(0, Math.ceil((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  let phaseKey = "luteal";
  if (dayOfCycle <= 5) phaseKey = "menstruation";
  else if (dayOfCycle <= 13) phaseKey = "follicular";
  else if (dayOfCycle <= 17) phaseKey = "ovulation";

  return { phase: PHASES[phaseKey], phaseKey, dayOfCycle, daysToNext };
}
