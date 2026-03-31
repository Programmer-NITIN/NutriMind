/**
 * routes.js — API Route Handlers
 * 
 * All REST endpoints for the NutriMind AI+ application.
 * Handles profile, recommendations, AI chat, food comparison,
 * behavior tracking, recovery, and nearby places.
 */

const express = require("express");
const router = express.Router();
const engine = require("./engine");
const ai = require("./ai");
const { FOODS, getMealCategory, getGreeting } = require("./data");

// ─── Profile Routes ──────────────────────────────────────────────────────────

/**
 * POST /api/profile — Save/update user profile
 * Body: { name, age, weight, goal, dietType, budget }
 */
router.post("/profile", (req, res) => {
  try {
    const { name, age, weight, goal, dietType, budget } = req.body;

    // Input validation
    if (age && (age < 10 || age > 120)) {
      return res.status(400).json({ error: "Age must be between 10 and 120" });
    }
    if (weight && (weight < 20 || weight > 300)) {
      return res.status(400).json({ error: "Weight must be between 20 and 300 kg" });
    }

    const profile = engine.setProfile({
      name: name || "User",
      age: parseInt(age) || 25,
      weight: parseFloat(weight) || 70,
      goal: goal || "maintain",       // lose, gain, maintain
      dietType: dietType || "none",   // none, vegan, keto, high-protein
      budget: budget || "medium",     // low, medium, high
    });

    res.json({ success: true, profile });
  } catch (err) {
    res.status(500).json({ error: "Failed to save profile" });
  }
});

/**
 * GET /api/profile — Get current profile
 */
router.get("/profile", (req, res) => {
  const profile = engine.getProfile();
  res.json({ profile: profile || null });
});

// ─── Context-Aware Recommendation ───────────────────────────────────────────

/**
 * GET /api/recommend — Get smart meal recommendation
 * Query: ?mood=tired&hour=14
 */
router.get("/recommend", async (req, res) => {
  try {
    const profile = engine.getProfile() || {};
    const hour = parseInt(req.query.hour) || new Date().getHours();
    const mood = req.query.mood || engine.getMood() || "energetic";

    const context = {
      hour,
      mood,
      budget: profile.budget || "medium",
      goal: profile.goal || "maintain",
      lastMeal: engine.userStore.lastMealTime,
      dietType: profile.dietType || "none",
    };

    const recommendation = engine.getRecommendation(context);

    // Try to enhance with AI insight
    const aiInsight = await ai.getAIInsight(recommendation.food, context);
    if (aiInsight) {
      recommendation.reasoning = aiInsight;
    }

    res.json({
      greeting: getGreeting(hour),
      mealType: getMealCategory(hour),
      ...recommendation,
    });
  } catch (err) {
    console.error("Recommendation error:", err);
    res.status(500).json({ error: "Failed to generate recommendation" });
  }
});

// ─── AI Chat ─────────────────────────────────────────────────────────────────

/**
 * POST /api/chat — Chat with AI nutrition assistant
 * Body: { message }
 */
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: "Message is required" });
    }
    if (message.length > 1000) {
      return res.status(400).json({ error: "Message too long (max 1000 chars)" });
    }

    const response = await ai.chat(message);
    res.json({ response });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "AI assistant is temporarily unavailable" });
  }
});

// ─── Health Score ────────────────────────────────────────────────────────────

/**
 * GET /api/health-score/:foodId — Get health score for a specific food
 */
router.get("/health-score/:foodId", (req, res) => {
  const foodId = parseInt(req.params.foodId);
  const food = engine.getFoodById(foodId);

  if (!food) {
    return res.status(404).json({ error: "Food not found" });
  }

  res.json({
    food: food.name,
    healthScore: food.healthScore,
    breakdown: {
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      fiber: food.fiber,
      processedLevel: food.processed,
    },
  });
});

// ─── Food Comparison ─────────────────────────────────────────────────────────

/**
 * POST /api/compare — Compare two foods
 * Body: { food1Id, food2Id }
 */
router.post("/compare", async (req, res) => {
  try {
    const { food1Id, food2Id } = req.body;

    if (!food1Id || !food2Id) {
      return res.status(400).json({ error: "Two food IDs required" });
    }

    const comparison = engine.compareFoods(parseInt(food1Id), parseInt(food2Id));
    if (!comparison) {
      return res.status(404).json({ error: "One or both foods not found" });
    }

    // Try AI-enhanced comparison
    const aiComparison = await ai.getAIComparison(comparison.food1, comparison.food2);
    if (aiComparison) {
      comparison.aiAnalysis = aiComparison;
    }

    res.json(comparison);
  } catch (err) {
    console.error("Comparison error:", err);
    res.status(500).json({ error: "Failed to compare foods" });
  }
});

// ─── Meal Logging & Behavior ─────────────────────────────────────────────────

/**
 * POST /api/log-meal — Log a meal selection
 * Body: { foodId }
 */
router.post("/log-meal", (req, res) => {
  const { foodId } = req.body;
  if (!foodId) {
    return res.status(400).json({ error: "foodId is required" });
  }

  const entry = engine.logMeal(parseInt(foodId));
  if (!entry) {
    return res.status(404).json({ error: "Food not found" });
  }

  res.json({ success: true, entry, stats: engine.getBehaviorStats() });
});

/**
 * GET /api/behavior — Get behavior analytics
 */
router.get("/behavior", (req, res) => {
  res.json(engine.getBehaviorStats());
});

// ─── Recovery Intelligence ───────────────────────────────────────────────────

/**
 * GET /api/recovery — Get recovery meal suggestion
 */
router.get("/recovery", (req, res) => {
  res.json(engine.getRecoveryMeal());
});

// ─── Smart Nudges ────────────────────────────────────────────────────────────

/**
 * GET /api/nudges — Get smart nudge alerts
 */
router.get("/nudges", (req, res) => {
  res.json({ nudges: engine.getNudges() });
});

// ─── Mood ────────────────────────────────────────────────────────────────────

/**
 * POST /api/mood — Set current mood
 * Body: { mood: "tired" | "stressed" | "energetic" }
 */
router.post("/mood", (req, res) => {
  const { mood } = req.body;
  const valid = ["tired", "stressed", "energetic"];
  if (!valid.includes(mood)) {
    return res.status(400).json({ error: `Mood must be one of: ${valid.join(", ")}` });
  }
  engine.setMood(mood);
  res.json({ success: true, mood });
});

// ─── Food List ───────────────────────────────────────────────────────────────

/**
 * GET /api/foods — Get all foods with health scores
 */
router.get("/foods", (req, res) => {
  const { category, budget } = req.query;
  let foods = engine.getAllFoods();

  if (category) foods = foods.filter(f => f.category === category);
  if (budget) foods = foods.filter(f => f.budget === budget);

  res.json({ foods, total: foods.length });
});

// ─── Nearby Places (Google Maps Proxy) ───────────────────────────────────────

/**
 * GET /api/nearby — Find nearby healthy food places
 * Query: ?lat=...&lng=...&radius=2000
 */
router.get("/nearby", async (req, res) => {
  const { lat, lng, radius } = req.query;
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  // If no Maps API key, return curated demo data
  if (!apiKey) {
    return res.json({
      demo: true,
      places: [
        {
          name: "The Salad Project",
          rating: 4.8,
          distance: "0.4 miles",
          hours: "Open until 10 PM",
          tags: ["KETO", "VEGAN"],
          image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&h=300&fit=crop",
        },
        {
          name: "Organic Fuel Kitchen",
          rating: 4.9,
          distance: "1.2 miles",
          hours: "Free Delivery",
          tags: ["ORGANIC", "GLUTEN-FREE"],
          image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&h=300&fit=crop",
        },
        {
          name: "Green Bowl Co.",
          rating: 4.7,
          distance: "0.8 miles",
          hours: "Open until 9 PM",
          tags: ["BOWLS", "SMOOTHIES"],
          image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=300&fit=crop",
        },
        {
          name: "Pure Eats Café",
          rating: 4.6,
          distance: "1.5 miles",
          hours: "Open until 8 PM",
          tags: ["PLANT-BASED", "RAW"],
          image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=300&h=300&fit=crop",
        },
      ],
    });
  }

  // Real Google Maps Places API call
  try {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius || 2000}&type=restaurant&keyword=healthy+food&key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    const places = (data.results || []).slice(0, 6).map(place => ({
      name: place.name,
      rating: place.rating || 0,
      distance: "Nearby",
      hours: place.opening_hours?.open_now ? "Open Now" : "Closed",
      tags: (place.types || []).slice(0, 2).map(t => t.toUpperCase()),
      address: place.vicinity,
      image: place.photos?.[0]
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=300&photo_reference=${place.photos[0].photo_reference}&key=${apiKey}`
        : null,
    }));

    res.json({ demo: false, places });
  } catch (err) {
    console.error("Maps API error:", err);
    res.status(500).json({ error: "Failed to fetch nearby places" });
  }
});

// ─── Dashboard Data (aggregate endpoint) ────────────────────────────────────

/**
 * GET /api/dashboard — Get all dashboard data in one call
 */
router.get("/dashboard", async (req, res) => {
  try {
    const profile = engine.getProfile();
    const hour = new Date().getHours();
    const mood = engine.getMood();

    const context = {
      hour,
      mood,
      budget: profile?.budget || "medium",
      goal: profile?.goal || "maintain",
      lastMeal: engine.userStore.lastMealTime,
      dietType: profile?.dietType || "none",
    };

    const recommendation = engine.getRecommendation(context);
    const aiInsight = await ai.getAIInsight(recommendation.food, context);
    if (aiInsight) recommendation.reasoning = aiInsight;

    const stats = engine.getBehaviorStats();
    const recovery = engine.getRecoveryMeal();
    const nudges = engine.getNudges();

    res.json({
      greeting: getGreeting(hour),
      profile,
      recommendation,
      stats,
      recovery,
      nudges,
      mood,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ error: "Failed to load dashboard" });
  }
});

module.exports = router;
