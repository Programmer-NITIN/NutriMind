/**
 * data.js — Food database and nutritional data
 * Contains 50+ foods with full macros, health scores, and categorization.
 * Budget tiers: low ($), medium ($$), high ($$$)
 */

const FOODS = [
  // === BREAKFAST ===
  { id: 1,  name: "Oatmeal with Berries",        category: "breakfast", calories: 280, protein: 8,  carbs: 48, fat: 6,  fiber: 7,  processed: 0, budget: "low",    tags: ["vegan","high-fiber"],         mood: ["tired","stressed"] },
  { id: 2,  name: "Greek Yogurt Parfait",         category: "breakfast", calories: 320, protein: 20, carbs: 38, fat: 10, fiber: 3,  processed: 1, budget: "low",    tags: ["high-protein","probiotic"],   mood: ["energetic"] },
  { id: 3,  name: "Avocado Toast with Eggs",      category: "breakfast", calories: 380, protein: 16, carbs: 30, fat: 22, fiber: 8,  processed: 0, budget: "medium", tags: ["high-protein","heart-healthy"],mood: ["energetic","tired"] },
  { id: 4,  name: "Smoothie Bowl",                category: "breakfast", calories: 310, protein: 12, carbs: 52, fat: 8,  fiber: 6,  processed: 0, budget: "medium", tags: ["vegan","antioxidant"],        mood: ["stressed","tired"] },
  { id: 5,  name: "Whole Grain Pancakes",         category: "breakfast", calories: 400, protein: 10, carbs: 60, fat: 12, fiber: 5,  processed: 2, budget: "low",    tags: ["high-fiber"],                 mood: ["energetic"] },
  { id: 6,  name: "Egg White Omelette",           category: "breakfast", calories: 220, protein: 24, carbs: 8,  fat: 10, fiber: 2,  processed: 0, budget: "low",    tags: ["high-protein","low-cal"],     mood: ["energetic"] },
  { id: 7,  name: "Chia Pudding",                 category: "breakfast", calories: 260, protein: 8,  carbs: 30, fat: 14, fiber: 10, processed: 0, budget: "medium", tags: ["vegan","omega-3","high-fiber"],mood: ["stressed"] },
  { id: 8,  name: "Breakfast Burrito",            category: "breakfast", calories: 520, protein: 22, carbs: 48, fat: 26, fiber: 4,  processed: 3, budget: "medium", tags: ["high-protein"],               mood: ["energetic"] },

  // === LUNCH ===
  { id: 10, name: "Quinoa & Avocado Power Bowl",  category: "lunch",     calories: 420, protein: 18, carbs: 52, fat: 16, fiber: 9,  processed: 0, budget: "medium", tags: ["vegan","high-fiber","heart-healthy"], mood: ["energetic","tired"] },
  { id: 11, name: "Grilled Chicken Salad",        category: "lunch",     calories: 350, protein: 32, carbs: 18, fat: 16, fiber: 5,  processed: 0, budget: "medium", tags: ["high-protein","low-gi"],      mood: ["energetic"] },
  { id: 12, name: "Lentil Soup",                  category: "lunch",     calories: 280, protein: 16, carbs: 40, fat: 4,  fiber: 12, processed: 0, budget: "low",    tags: ["vegan","high-fiber","iron"],  mood: ["tired","stressed"] },
  { id: 13, name: "Turkey Wrap",                  category: "lunch",     calories: 380, protein: 28, carbs: 34, fat: 14, fiber: 4,  processed: 1, budget: "low",    tags: ["high-protein","lean"],        mood: ["energetic"] },
  { id: 14, name: "Salmon Poke Bowl",             category: "lunch",     calories: 450, protein: 30, carbs: 48, fat: 14, fiber: 4,  processed: 0, budget: "high",   tags: ["omega-3","high-protein"],     mood: ["energetic","stressed"] },
  { id: 15, name: "Vegetable Stir-Fry with Tofu", category: "lunch",     calories: 320, protein: 18, carbs: 30, fat: 14, fiber: 7,  processed: 0, budget: "low",    tags: ["vegan","low-cal"],            mood: ["tired"] },
  { id: 16, name: "Mediterranean Bowl",           category: "lunch",     calories: 440, protein: 16, carbs: 50, fat: 20, fiber: 8,  processed: 0, budget: "medium", tags: ["heart-healthy","antioxidant"],mood: ["stressed"] },
  { id: 17, name: "Chicken Caesar Wrap",          category: "lunch",     calories: 480, protein: 30, carbs: 36, fat: 22, fiber: 3,  processed: 2, budget: "medium", tags: ["high-protein"],               mood: ["energetic"] },

  // === DINNER ===
  { id: 20, name: "Grilled Salmon with Veggies",  category: "dinner",    calories: 360, protein: 34, carbs: 12, fat: 20, fiber: 4,  processed: 0, budget: "high",   tags: ["omega-3","high-protein","heart-healthy"], mood: ["stressed","tired"] },
  { id: 21, name: "Chicken Breast with Brown Rice",category: "dinner",    calories: 420, protein: 36, carbs: 42, fat: 10, fiber: 4,  processed: 0, budget: "medium", tags: ["high-protein","lean"],        mood: ["energetic"] },
  { id: 22, name: "Vegetable Curry with Chickpeas",category: "dinner",    calories: 380, protein: 14, carbs: 50, fat: 14, fiber: 10, processed: 0, budget: "low",    tags: ["vegan","high-fiber","iron"],  mood: ["tired","stressed"] },
  { id: 23, name: "Lean Turkey Meatballs",        category: "dinner",    calories: 340, protein: 30, carbs: 22, fat: 14, fiber: 3,  processed: 1, budget: "medium", tags: ["high-protein","lean"],        mood: ["energetic"] },
  { id: 24, name: "Shrimp & Zucchini Noodles",   category: "dinner",    calories: 290, protein: 28, carbs: 14, fat: 14, fiber: 4,  processed: 0, budget: "high",   tags: ["low-carb","high-protein"],    mood: ["energetic"] },
  { id: 25, name: "Black Bean Tacos",             category: "dinner",    calories: 400, protein: 16, carbs: 52, fat: 14, fiber: 12, processed: 1, budget: "low",    tags: ["vegan","high-fiber"],         mood: ["tired"] },
  { id: 26, name: "Baked Cod with Sweet Potato",  category: "dinner",    calories: 350, protein: 30, carbs: 36, fat: 8,  fiber: 5,  processed: 0, budget: "medium", tags: ["lean","omega-3"],             mood: ["stressed"] },
  { id: 27, name: "Stuffed Bell Peppers",         category: "dinner",    calories: 360, protein: 20, carbs: 38, fat: 14, fiber: 6,  processed: 0, budget: "low",    tags: ["high-fiber","low-gi"],        mood: ["tired"] },

  // === SNACKS ===
  { id: 30, name: "Mixed Nuts & Seeds",           category: "snack",     calories: 180, protein: 6,  carbs: 8,  fat: 16, fiber: 3,  processed: 0, budget: "medium", tags: ["omega-3","heart-healthy"],    mood: ["tired","stressed"] },
  { id: 31, name: "Apple with Almond Butter",     category: "snack",     calories: 200, protein: 5,  carbs: 26, fat: 10, fiber: 4,  processed: 0, budget: "low",    tags: ["high-fiber"],                 mood: ["tired"] },
  { id: 32, name: "Protein Shake",                category: "snack",     calories: 220, protein: 25, carbs: 12, fat: 4,  fiber: 1,  processed: 2, budget: "medium", tags: ["high-protein"],               mood: ["energetic"] },
  { id: 33, name: "Hummus with Veggies",          category: "snack",     calories: 160, protein: 6,  carbs: 18, fat: 8,  fiber: 5,  processed: 0, budget: "low",    tags: ["vegan","high-fiber"],         mood: ["stressed"] },
  { id: 34, name: "Dark Chocolate (2 squares)",   category: "snack",     calories: 120, protein: 2,  carbs: 14, fat: 8,  fiber: 2,  processed: 1, budget: "low",    tags: ["antioxidant"],                mood: ["stressed"] },
  { id: 35, name: "Cottage Cheese & Pineapple",   category: "snack",     calories: 180, protein: 14, carbs: 18, fat: 4,  fiber: 1,  processed: 1, budget: "low",    tags: ["high-protein","probiotic"],   mood: ["energetic"] },
  { id: 36, name: "Trail Mix",                    category: "snack",     calories: 240, protein: 7,  carbs: 28, fat: 14, fiber: 3,  processed: 1, budget: "low",    tags: ["high-fiber"],                 mood: ["tired","energetic"] },
  { id: 37, name: "Edamame",                      category: "snack",     calories: 140, protein: 12, carbs: 10, fat: 6,  fiber: 5,  processed: 0, budget: "low",    tags: ["vegan","high-protein"],       mood: ["energetic"] },

  // === JUNK / UNHEALTHY (for comparison & recovery system) ===
  { id: 40, name: "Beef Burger",                  category: "lunch",     calories: 650, protein: 22, carbs: 40, fat: 38, fiber: 2,  processed: 4, budget: "medium", tags: [],                             mood: [] },
  { id: 41, name: "Pizza Slice (Pepperoni)",      category: "lunch",     calories: 300, protein: 12, carbs: 36, fat: 14, fiber: 2,  processed: 4, budget: "low",    tags: [],                             mood: [] },
  { id: 42, name: "Fried Chicken Bucket",         category: "dinner",    calories: 800, protein: 40, carbs: 44, fat: 48, fiber: 1,  processed: 5, budget: "medium", tags: [],                             mood: [] },
  { id: 43, name: "Loaded Nachos",                category: "snack",     calories: 580, protein: 14, carbs: 52, fat: 36, fiber: 4,  processed: 4, budget: "low",    tags: [],                             mood: [] },
  { id: 44, name: "Ice Cream Sundae",             category: "snack",     calories: 480, protein: 6,  carbs: 64, fat: 22, fiber: 1,  processed: 5, budget: "medium", tags: [],                             mood: [] },
  { id: 45, name: "Hot Dog",                      category: "lunch",     calories: 350, protein: 12, carbs: 28, fat: 22, fiber: 1,  processed: 5, budget: "low",    tags: [],                             mood: [] },
  { id: 46, name: "French Fries (Large)",         category: "snack",     calories: 480, protein: 6,  carbs: 56, fat: 26, fiber: 5,  processed: 4, budget: "low",    tags: [],                             mood: [] },
  { id: 47, name: "Soda (Regular, 500ml)",        category: "snack",     calories: 210, protein: 0,  carbs: 54, fat: 0,  fiber: 0,  processed: 5, budget: "low",    tags: [],                             mood: [] },
  { id: 48, name: "Donut (Glazed)",               category: "snack",     calories: 300, protein: 4,  carbs: 38, fat: 16, fiber: 1,  processed: 5, budget: "low",    tags: [],                             mood: [] },
  { id: 49, name: "Instant Ramen",                category: "lunch",     calories: 380, protein: 8,  carbs: 52, fat: 16, fiber: 2,  processed: 5, budget: "low",    tags: [],                             mood: [] },

  // === MORE HEALTHY OPTIONS ===
  { id: 50, name: "Acai Bowl",                    category: "breakfast", calories: 340, protein: 6,  carbs: 56, fat: 12, fiber: 7,  processed: 0, budget: "high",   tags: ["vegan","antioxidant"],        mood: ["energetic"] },
  { id: 51, name: "Spinach & Feta Wrap",          category: "lunch",     calories: 340, protein: 14, carbs: 36, fat: 16, fiber: 5,  processed: 1, budget: "low",    tags: ["iron","high-fiber"],          mood: ["tired"] },
  { id: 52, name: "Grilled Tofu Steak",           category: "dinner",    calories: 280, protein: 22, carbs: 14, fat: 16, fiber: 3,  processed: 0, budget: "low",    tags: ["vegan","high-protein"],       mood: ["energetic"] },
  { id: 53, name: "Banana & Peanut Butter Wrap",  category: "snack",     calories: 320, protein: 10, carbs: 42, fat: 14, fiber: 4,  processed: 1, budget: "low",    tags: ["high-fiber"],                 mood: ["tired","energetic"] },
  { id: 54, name: "Miso Soup with Tofu",          category: "lunch",     calories: 120, protein: 8,  carbs: 10, fat: 5,  fiber: 2,  processed: 1, budget: "low",    tags: ["probiotic","low-cal"],        mood: ["stressed"] },
  { id: 55, name: "Overnight Oats",               category: "breakfast", calories: 300, protein: 10, carbs: 46, fat: 8,  fiber: 6,  processed: 0, budget: "low",    tags: ["high-fiber","vegan"],         mood: ["tired"] },
];

/**
 * Budget price mapping for display
 */
const BUDGET_MAP = {
  low:    { label: "Budget-Friendly", range: "$5–$10",  max: 10 },
  medium: { label: "Moderate",        range: "$10–$18", max: 18 },
  high:   { label: "Premium",         range: "$18–$30", max: 30 },
};

/**
 * Meal time mapping — determines which category to suggest based on hour
 */
function getMealCategory(hour) {
  if (hour >= 5 && hour < 11)  return "breakfast";
  if (hour >= 11 && hour < 15) return "lunch";
  if (hour >= 15 && hour < 18) return "snack";
  if (hour >= 18 && hour < 22) return "dinner";
  return "snack"; // late night
}

/**
 * Time-of-day greeting
 */
function getGreeting(hour) {
  if (hour >= 5 && hour < 12)  return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  if (hour >= 17 && hour < 21) return "Good Evening";
  return "Good Night";
}

module.exports = { FOODS, BUDGET_MAP, getMealCategory, getGreeting };
