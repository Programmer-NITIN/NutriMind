/**
 * ai.js — Google Gemini AI Integration
 * 
 * Handles all AI-powered features:
 *  - Chat assistant with user context injection
 *  - AI-powered meal recommendations
 *  - Food comparison analysis
 * 
 * Falls back to rule-based responses when API key is unavailable.
 */

const { GoogleGenAI } = require("@google/genai");
const { getProfile, getMood, getBehaviorStats, userStore } = require("./engine");
const { getMealCategory, getGreeting } = require("./data");

// Initialize Gemini client (may be null if no key)
let ai = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log("✅ Gemini AI initialized successfully");
  } else {
    console.log("⚠️  No GEMINI_API_KEY set — using intelligent fallback mode");
  }
} catch (err) {
  console.error("❌ Failed to initialize Gemini:", err.message);
}

/**
 * Builds a rich system prompt that includes user context.
 * This makes the AI truly context-aware.
 */
function buildSystemPrompt() {
  const profile = getProfile();
  const mood = getMood();
  const stats = getBehaviorStats();
  const hour = new Date().getHours();
  const mealTime = getMealCategory(hour);
  const greeting = getGreeting(hour);

  let context = `You are NutriMind AI+, an expert nutrition assistant with deep knowledge of dietetics, 
food science, and behavioral health. You provide personalized, actionable food advice.

CURRENT CONTEXT:
- Time: ${greeting} (${hour}:00, ${mealTime} time)
- User's mood: ${mood}
`;

  if (profile) {
    context += `
USER PROFILE:
- Age: ${profile.age || "not set"}
- Weight: ${profile.weight || "not set"} kg
- Goal: ${profile.goal || "maintain"} (${profile.goal === "lose" ? "weight loss" : profile.goal === "gain" ? "weight gain" : "maintenance"})
- Diet type: ${profile.dietType || "no restriction"}
- Budget: ${profile.budget || "medium"}
`;
  }

  if (stats.totalMeals > 0) {
    context += `
BEHAVIOR DATA:
- Total meals tracked: ${stats.totalMeals}
- Average health score: ${stats.avgHealthScore}/100
- Junk food percentage: ${stats.junkPercentage}%
- Current healthy streak: ${stats.streak} meals
- Trend: ${stats.trend}
`;
  }

  context += `
RULES:
- Keep responses concise (2-4 sentences max for quick questions)
- Always consider the user's budget, goal, and mood
- If recommending foods, mention approximate calories and protein
- Be encouraging but honest about unhealthy choices
- Use emoji sparingly for warmth
- If asked about specific foods, provide health scores (0-100 scale)
`;

  return context;
}

/**
 * Chat with the AI assistant.
 * Falls back to intelligent pre-built responses if no API key.
 */
async function chat(userMessage) {
  if (ai) {
    try {
      const systemPrompt = buildSystemPrompt();
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [
          { role: "user", parts: [{ text: systemPrompt + "\n\nUser: " + userMessage }] }
        ],
      });
      return response.text || "I'm having trouble thinking right now. Please try again!";
    } catch (err) {
      console.error("Gemini API error:", err.message);
      return getFallbackResponse(userMessage);
    }
  }
  return getFallbackResponse(userMessage);
}

/**
 * AI-powered recommendation explanation.
 * Enhances the rule-based recommendation with natural language.
 */
async function getAIInsight(food, context) {
  if (ai) {
    try {
      const prompt = `In 1-2 sentences, explain why "${food.name}" (${food.calories} kcal, ${food.protein}g protein) 
is a great ${getMealCategory(context.hour)} choice for someone who is feeling ${context.mood || "neutral"} 
and wants to ${context.goal === "lose" ? "lose weight" : context.goal === "gain" ? "gain muscle" : "stay healthy"}.
Be specific about the nutritional benefits.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });
      return response.text;
    } catch (err) {
      return null; // Fall back to rule-based reasoning
    }
  }
  return null;
}

/**
 * AI-powered food comparison.
 */
async function getAIComparison(food1, food2) {
  if (ai) {
    try {
      const profile = getProfile();
      const prompt = `Compare these two foods for someone who wants to ${profile?.goal || "stay healthy"}:

Food 1: ${food1.name} — ${food1.calories} kcal, ${food1.protein}g protein, ${food1.fat}g fat, processed level: ${food1.processed}/5
Food 2: ${food2.name} — ${food2.calories} kcal, ${food2.protein}g protein, ${food2.fat}g fat, processed level: ${food2.processed}/5

In 2-3 sentences, which is the better choice and why? Be specific.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
      });
      return response.text;
    } catch (err) {
      return null;
    }
  }
  return null;
}

// ─── Fallback Responses (when no API key) ────────────────────────────────────
/**
 * Smart fallback that analyzes user input and returns relevant responses.
 * Makes the app fully functional even without an API key.
 */
function getFallbackResponse(message) {
  const msg = message.toLowerCase();
  const profile = getProfile();
  const mood = getMood();
  const hour = new Date().getHours();
  const mealTime = getMealCategory(hour);

  // Greeting responses
  if (msg.match(/^(hi|hello|hey|hola)/)) {
    return `Hey there! 👋 I'm your NutriMind AI assistant. I can help you with meal suggestions, food comparisons, and nutrition advice. What would you like to know?`;
  }

  // What to eat
  if (msg.includes("what should i eat") || msg.includes("suggest") || msg.includes("recommend")) {
    const suggestions = {
      breakfast: "For breakfast, try Greek Yogurt Parfait (320 kcal, 20g protein) — great for sustained energy! Or if you want something lighter, Overnight Oats (300 kcal) with some berries.",
      lunch: "For lunch, I'd suggest a Quinoa & Avocado Power Bowl (420 kcal, 18g protein). It's packed with fiber and healthy fats. A Grilled Chicken Salad is also excellent if you want more protein.",
      dinner: "For dinner, Grilled Salmon with Veggies (360 kcal, 34g protein) is hard to beat — omega-3s help with recovery. Or try Vegetable Curry with Chickpeas for a plant-based option.",
      snack: "For a snack, try Apple with Almond Butter (200 kcal) or Mixed Nuts & Seeds (180 kcal). Both provide sustained energy without the crash.",
    };
    return suggestions[mealTime] || suggestions.snack;
  }

  // Post-workout
  if (msg.includes("workout") || msg.includes("exercise") || msg.includes("gym")) {
    return "After a workout, your body needs protein for recovery. Try Greek Yogurt with a handful of walnuts and berries — it provides high-quality protein and antioxidants for muscle recovery! Aim for 20-30g protein within 30 minutes. 💪";
  }

  // Weight loss
  if (msg.includes("lose weight") || msg.includes("weight loss") || msg.includes("diet")) {
    return "For weight loss, focus on high-protein, high-fiber meals under 400 kcal. Grilled Chicken Salad (350 kcal, 32g protein) or Lentil Soup (280 kcal, 16g protein) are excellent choices. Avoid processed foods and sugary drinks — they spike insulin and increase cravings.";
  }

  // Muscle gain
  if (msg.includes("muscle") || msg.includes("bulk") || msg.includes("gain")) {
    return "For muscle gain, aim for 1.6-2.2g protein per kg of body weight daily. Great options: Chicken Breast with Brown Rice (420 kcal, 36g protein), Salmon Poke Bowl (450 kcal, 30g protein), or a Protein Shake (220 kcal, 25g protein) as a snack.";
  }

  // Stress/mood
  if (msg.includes("stress") || msg.includes("anxious") || msg.includes("calm")) {
    return "Stress can increase cortisol, leading to cravings. Foods rich in omega-3 (salmon, walnuts), magnesium (dark chocolate, spinach), and probiotics (yogurt, miso) help regulate mood. Try Miso Soup with Tofu or a small piece of Dark Chocolate! 🧘";
  }

  // Tired
  if (msg.includes("tired") || msg.includes("fatigue") || msg.includes("energy")) {
    return "Feeling tired often means low iron or blood sugar. Try Lentil Soup (rich in iron), Oatmeal with Berries (complex carbs for sustained energy), or Chia Pudding (omega-3s boost brain function). Avoid sugar — it gives a spike followed by a worse crash! ⚡";
  }

  // Calories
  if (msg.includes("calorie") || msg.includes("kcal") || msg.includes("how many")) {
    return `For ${profile?.goal === "lose" ? "weight loss, aim for a 300-500 kcal deficit" : profile?.goal === "gain" ? "muscle gain, aim for a 300-500 kcal surplus" : "maintenance, match your daily energy expenditure"}. A typical day: breakfast (300-400 kcal), lunch (400-500 kcal), dinner (400-500 kcal), snacks (200-300 kcal).`;
  }

  // Protein
  if (msg.includes("protein")) {
    return "Top protein sources: Grilled Salmon (34g), Chicken Breast (36g), Greek Yogurt (20g), Lentils (16g), Tofu (22g). Aim for 0.8-1g per kg body weight for maintenance, or 1.6-2.2g for muscle building. Spread protein across meals for better absorption! 🥩";
  }

  // Healthy snack
  if (msg.includes("snack") || msg.includes("munch") || msg.includes("hungry")) {
    return "Healthy snack ideas: Mixed Nuts & Seeds (180 kcal, good fats), Hummus with Veggie Sticks (160 kcal, high fiber), Edamame (140 kcal, 12g protein), or Dark Chocolate — just 2 squares! (120 kcal, antioxidants). 🥜";
  }

  // Default
  return `Great question! Based on your ${mood} mood and ${mealTime} timing, I'd recommend focusing on balanced meals with lean protein, complex carbs, and plenty of vegetables. Want me to suggest something specific? Try asking "What should I eat right now?" or "Compare two foods for me."`;
}

module.exports = { chat, getAIInsight, getAIComparison };
