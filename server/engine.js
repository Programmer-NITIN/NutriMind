/**
 * engine.js — Context-Aware Decision Engine
 * 
 * Core intelligence module that combines rule-based logic with contextual
 * reasoning to produce smart meal recommendations.
 * 
 * Components:
 *  - Health Score Calculator
 *  - Context-Aware Recommender
 *  - Behavior Tracker (in-memory)
 *  - Recovery Intelligence
 *  - Smart Nudge Generator
 */

const { FOODS, BUDGET_MAP, getMealCategory, getGreeting } = require("./data");

// ─── In-Memory Behavior Store ────────────────────────────────────────────────
// Stores per-session user data: meal log, junk count, timestamps
const userStore = {
  profile: null,
  mealLog: [],      // { foodId, timestamp, healthScore }
  mood: "energetic",
  lastMealTime: null,
};

// ─── Health Score Calculator ─────────────────────────────────────────────────
/**
 * Calculates a 0–100 health score for a food item.
 * Factors: protein density, calorie efficiency, fiber content, processed level
 */
function calculateHealthScore(food) {
  let score = 50; // baseline

  // Protein bonus: 1 point per 2g protein (max +20)
  score += Math.min(food.protein / 2, 20);

  // Fiber bonus: 2 points per gram (max +16)
  score += Math.min(food.fiber * 2, 16);

  // Low calorie bonus: foods under 400cal get bonus
  if (food.calories < 300) score += 10;
  else if (food.calories < 400) score += 5;
  else if (food.calories > 600) score -= 10;

  // Processed penalty: -5 per level (0-5 scale)
  score -= food.processed * 5;

  // Tag bonuses
  if (food.tags.includes("omega-3"))       score += 4;
  if (food.tags.includes("antioxidant"))   score += 3;
  if (food.tags.includes("heart-healthy")) score += 4;
  if (food.tags.includes("probiotic"))     score += 3;
  if (food.tags.includes("iron"))          score += 2;

  // Clamp between 0 and 100
  return Math.max(0, Math.min(100, Math.round(score)));
}

// ─── Context-Aware Recommendation Engine ─────────────────────────────────────
/**
 * Core decision logic. Thinks like:
 * "User skipped breakfast + low budget + afternoon → suggest affordable high-protein meal"
 */
function getRecommendation(context) {
  const { hour, mood, budget, goal, lastMeal, dietType } = context;
  const category = getMealCategory(hour);

  // Step 1: Filter by meal time category
  let candidates = FOODS.filter(f => f.category === category);

  // Step 2: Filter by budget
  if (budget) {
    const budgetOrder = ["low", "medium", "high"];
    const maxIdx = budgetOrder.indexOf(budget);
    candidates = candidates.filter(f => budgetOrder.indexOf(f.budget) <= maxIdx);
  }

  // Step 3: Filter by diet type
  if (dietType === "vegan") {
    candidates = candidates.filter(f => f.tags.includes("vegan"));
  } else if (dietType === "keto") {
    candidates = candidates.filter(f => f.carbs < 30);
  } else if (dietType === "high-protein") {
    candidates = candidates.filter(f => f.protein >= 20);
  }

  // Step 4: Score each candidate based on context
  const scored = candidates.map(food => {
    let contextScore = calculateHealthScore(food);

    // Mood boost: prefer foods tagged for current mood
    if (mood && food.mood.includes(mood)) {
      contextScore += 10;
    }

    // Goal adjustment
    if (goal === "lose") {
      contextScore += food.calories < 350 ? 8 : -3;
      contextScore += food.protein > 20 ? 5 : 0;
    } else if (goal === "gain") {
      contextScore += food.calories > 400 ? 8 : -3;
      contextScore += food.protein > 25 ? 5 : 0;
    }

    // Skip-meal recovery: if user skipped previous meal, boost high-protein
    if (!lastMeal && category !== "breakfast") {
      contextScore += food.protein > 15 ? 10 : 0;
    }

    // Late-night penalty for heavy foods
    if (hour >= 22 && food.calories > 300) {
      contextScore -= 10;
    }

    // Avoid recently eaten foods
    const recentIds = userStore.mealLog.slice(-5).map(m => m.foodId);
    if (recentIds.includes(food.id)) {
      contextScore -= 15;
    }

    return { ...food, contextScore, healthScore: calculateHealthScore(food) };
  });

  // Step 5: Sort by context score and pick top
  scored.sort((a, b) => b.contextScore - a.contextScore);

  const winner = scored[0];
  if (!winner) {
    // Fallback: return any healthy food from the full list
    const fallback = FOODS.filter(f => f.processed <= 1).sort((a, b) =>
      calculateHealthScore(b) - calculateHealthScore(a)
    )[0];
    return {
      food: fallback,
      healthScore: calculateHealthScore(fallback),
      reasoning: "Based on general health optimization for this time of day.",
      alternatives: [],
    };
  }

  // Build reasoning explanation
  const reasoning = buildReasoning(winner, context);

  return {
    food: winner,
    healthScore: winner.healthScore,
    reasoning,
    alternatives: scored.slice(1, 4).map(f => ({
      id: f.id,
      name: f.name,
      healthScore: f.healthScore,
      calories: f.calories,
      protein: f.protein,
    })),
  };
}

/**
 * Generates a human-readable explanation for WHY a food was recommended.
 */
function buildReasoning(food, context) {
  const parts = [];
  const category = getMealCategory(context.hour);

  parts.push(`Perfect ${category} choice for ${getGreeting(context.hour).toLowerCase()}.`);

  if (context.mood === "tired") {
    parts.push("Rich in complex carbs and iron to combat fatigue.");
  } else if (context.mood === "stressed") {
    parts.push("Contains nutrients like omega-3 and magnesium that help reduce stress.");
  } else if (context.mood === "energetic") {
    parts.push("High protein content to fuel your active state.");
  }

  if (context.goal === "lose" && food.calories < 400) {
    parts.push(`At only ${food.calories} kcal, it supports your weight loss goal.`);
  } else if (context.goal === "gain" && food.protein > 20) {
    parts.push(`Packed with ${food.protein}g protein to support muscle gain.`);
  }

  if (food.tags.length > 0) {
    parts.push(`Benefits: ${food.tags.join(", ")}.`);
  }

  if (!context.lastMeal) {
    parts.push("Since you haven't eaten recently, this provides sustained energy.");
  }

  return parts.join(" ");
}

// ─── Behavior Tracking ──────────────────────────────────────────────────────
/**
 * Logs a meal selection and tracks junk food frequency.
 */
function logMeal(foodId) {
  const food = FOODS.find(f => f.id === foodId);
  if (!food) return null;

  const healthScore = calculateHealthScore(food);
  const entry = {
    foodId,
    name: food.name,
    healthScore,
    timestamp: Date.now(),
    isJunk: food.processed >= 4,
  };

  userStore.mealLog.push(entry);
  userStore.lastMealTime = Date.now();

  return entry;
}

/**
 * Returns behavior analytics.
 */
function getBehaviorStats() {
  const log = userStore.mealLog;
  if (log.length === 0) {
    return {
      totalMeals: 0,
      avgHealthScore: 0,
      junkCount: 0,
      junkPercentage: 0,
      streak: 0,
      trend: "neutral",
    };
  }

  const avgScore = Math.round(log.reduce((s, m) => s + m.healthScore, 0) / log.length);
  const junkCount = log.filter(m => m.isJunk).length;
  const junkPct = Math.round((junkCount / log.length) * 100);

  // Calculate healthy streak (consecutive healthy meals from end)
  let streak = 0;
  for (let i = log.length - 1; i >= 0; i--) {
    if (!log[i].isJunk) streak++;
    else break;
  }

  // Trend: compare last 3 vs previous 3
  let trend = "neutral";
  if (log.length >= 6) {
    const recent = log.slice(-3).reduce((s, m) => s + m.healthScore, 0) / 3;
    const prev = log.slice(-6, -3).reduce((s, m) => s + m.healthScore, 0) / 3;
    trend = recent > prev ? "improving" : recent < prev ? "declining" : "neutral";
  }

  return {
    totalMeals: log.length,
    avgHealthScore: avgScore,
    junkCount,
    junkPercentage: junkPct,
    streak,
    trend,
    recentMeals: log.slice(-10).reverse(),
  };
}

// ─── Recovery Intelligence ───────────────────────────────────────────────────
/**
 * After an unhealthy meal, suggests a corrective next meal.
 * Logic: high-protein, low-processed, high-fiber to compensate.
 */
function getRecoveryMeal() {
  const lastMeals = userStore.mealLog.slice(-3);
  const lastJunk = lastMeals.filter(m => m.isJunk);

  if (lastJunk.length === 0) {
    return { needed: false, message: "You're on track! No recovery needed." };
  }

  const hour = new Date().getHours();
  const nextCategory = getMealCategory(hour);

  // Find the healthiest foods for the next meal
  const recovery = FOODS
    .filter(f => f.category === nextCategory && f.processed <= 1 && f.protein >= 15)
    .sort((a, b) => calculateHealthScore(b) - calculateHealthScore(a))
    .slice(0, 3);

  const junkNames = lastJunk.map(j => j.name).join(", ");

  return {
    needed: true,
    message: `After having ${junkNames}, here's what will help your body recover:`,
    suggestions: recovery.map(f => ({
      id: f.id,
      name: f.name,
      healthScore: calculateHealthScore(f),
      calories: f.calories,
      protein: f.protein,
      reasoning: `High in protein (${f.protein}g) and minimally processed to offset the previous meal.`,
    })),
  };
}

// ─── Food Comparison ─────────────────────────────────────────────────────────
/**
 * Compare two foods and determine the better choice with reasoning.
 */
function compareFoods(foodId1, foodId2) {
  const food1 = FOODS.find(f => f.id === foodId1);
  const food2 = FOODS.find(f => f.id === foodId2);

  if (!food1 || !food2) return null;

  const score1 = calculateHealthScore(food1);
  const score2 = calculateHealthScore(food2);

  const comparison = {
    food1: { ...food1, healthScore: score1 },
    food2: { ...food2, healthScore: score2 },
    winner: score1 >= score2 ? food1.name : food2.name,
    winnerScore: Math.max(score1, score2),
    reasoning: [],
  };

  // Build comparison reasoning
  if (score1 !== score2) {
    comparison.reasoning.push(
      `${comparison.winner} scores ${Math.abs(score1 - score2)} points higher in overall health.`
    );
  }

  if (food1.protein !== food2.protein) {
    const higherProtein = food1.protein > food2.protein ? food1.name : food2.name;
    comparison.reasoning.push(
      `${higherProtein} has more protein (${Math.max(food1.protein, food2.protein)}g vs ${Math.min(food1.protein, food2.protein)}g).`
    );
  }

  if (food1.calories !== food2.calories) {
    const lowerCal = food1.calories < food2.calories ? food1.name : food2.name;
    comparison.reasoning.push(
      `${lowerCal} is lighter at ${Math.min(food1.calories, food2.calories)} kcal vs ${Math.max(food1.calories, food2.calories)} kcal.`
    );
  }

  if (food1.processed !== food2.processed) {
    const lessProcLevel = food1.processed < food2.processed ? food1.name : food2.name;
    comparison.reasoning.push(
      `${lessProcLevel} is less processed and closer to whole food.`
    );
  }

  return comparison;
}

// ─── Smart Nudges ────────────────────────────────────────────────────────────
/**
 * Generates time-based alerts: skipped meals, late-night warnings, hydration reminders.
 */
function getNudges() {
  const nudges = [];
  const now = new Date();
  const hour = now.getHours();

  // Skipped meal detection
  const timeSinceLastMeal = userStore.lastMealTime
    ? (Date.now() - userStore.lastMealTime) / (1000 * 60 * 60) // hours
    : null;

  if (timeSinceLastMeal === null && hour > 9) {
    nudges.push({
      type: "warning",
      icon: "restaurant",
      title: "No meals logged today",
      message: "Start tracking your meals to get personalized recommendations!",
    });
  } else if (timeSinceLastMeal && timeSinceLastMeal > 5) {
    nudges.push({
      type: "alert",
      icon: "schedule",
      title: "It's been a while!",
      message: `You haven't eaten in ${Math.round(timeSinceLastMeal)} hours. Time for a healthy ${getMealCategory(hour)}!`,
    });
  }

  // Late-night eating warning
  if (hour >= 22 || hour < 5) {
    nudges.push({
      type: "caution",
      icon: "nightlight",
      title: "Late-night alert",
      message: "Eating late can affect your sleep quality. If you must snack, choose something light like herbal tea or a small handful of nuts.",
    });
  }

  // Hydration reminder
  if (hour >= 10 && hour <= 20 && hour % 3 === 0) {
    nudges.push({
      type: "info",
      icon: "water_drop",
      title: "Stay hydrated",
      message: "Don't forget to drink water! Aim for 8 glasses today.",
    });
  }

  // Junk food streak warning
  const stats = getBehaviorStats();
  if (stats.junkPercentage > 40 && stats.totalMeals >= 3) {
    nudges.push({
      type: "alert",
      icon: "warning",
      title: "Junk food alert",
      message: `${stats.junkPercentage}% of your recent meals were processed foods. Let's get back on track!`,
    });
  }

  return nudges;
}

// ─── Profile Management ─────────────────────────────────────────────────────
function setProfile(profile) {
  userStore.profile = profile;
  return userStore.profile;
}

function getProfile() {
  return userStore.profile;
}

function setMood(mood) {
  userStore.mood = mood;
}

function getMood() {
  return userStore.mood;
}

function getAllFoods() {
  return FOODS.map(f => ({
    ...f,
    healthScore: calculateHealthScore(f),
  }));
}

function getFoodById(id) {
  const food = FOODS.find(f => f.id === id);
  if (!food) return null;
  return { ...food, healthScore: calculateHealthScore(food) };
}

module.exports = {
  calculateHealthScore,
  getRecommendation,
  logMeal,
  getBehaviorStats,
  getRecoveryMeal,
  compareFoods,
  getNudges,
  setProfile,
  getProfile,
  setMood,
  getMood,
  getAllFoods,
  getFoodById,
  userStore,
};
