/**
 * app.js — NutriMind AI+ Frontend Application
 * 
 * Handles all UI interactions, API communication, and state management.
 * SPA-like navigation between Dashboard, Compare, AI Chat, and Nearby views.
 */

// ─── API Base URL ────────────────────────────────────────────────────────────
const API = window.location.origin + "/api";

// ─── App State ───────────────────────────────────────────────────────────────
let currentView = "dashboard";
let currentMood = "energetic";
let currentRecommendation = null;
let allFoods = [];
let profile = null;

// ─── Initialization ─────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  // Load saved profile from localStorage
  const savedProfile = localStorage.getItem("nutrimind_profile");
  if (savedProfile) {
    profile = JSON.parse(savedProfile);
    populateProfileForm(profile);
    await syncProfile(profile);
  } else {
    // Show profile modal on first visit
    setTimeout(() => openProfileModal(), 800);
  }

  // Load all data
  await Promise.all([
    loadFoods(),
    loadDashboard(),
    loadNearbyPlaces(),
  ]);
});

// ─── View Navigation ─────────────────────────────────────────────────────────
function switchView(view) {
  currentView = view;

  // Hide all view sections
  document.querySelectorAll(".view-section").forEach(el => {
    el.classList.remove("active");
  });

  // Show target view
  const target = document.getElementById(`view-${view}`);
  if (target) target.classList.add("active");

  // Update side nav
  document.querySelectorAll(".nav-link").forEach(el => {
    el.classList.remove("active");
    if (el.dataset.view === view) el.classList.add("active");
  });

  // Update top nav
  document.querySelectorAll(".top-nav-link").forEach(el => {
    el.classList.remove("text-green-700", "font-semibold");
    el.classList.add("text-slate-500");
    if (el.dataset.view === view) {
      el.classList.add("text-green-700", "font-semibold");
      el.classList.remove("text-slate-500");
    }
  });

  // Update bottom nav
  document.querySelectorAll(".bottom-nav-link").forEach(el => {
    el.classList.remove("active", "bg-green-100", "text-green-800");
    el.classList.add("text-slate-400");
    if (el.dataset.view === view) {
      el.classList.add("active", "bg-green-100", "text-green-800");
      el.classList.remove("text-slate-400");
    }
  });

  // Scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Load view-specific data
  if (view === "nearby") loadNearbyPlacesFull();
  if (view === "chat") document.getElementById("chat-input")?.focus();
}

// ─── Dashboard Loading ───────────────────────────────────────────────────────
async function loadDashboard() {
  try {
    const res = await fetch(`${API}/dashboard`);
    const data = await res.json();

    // Update greeting
    const name = profile?.name || data.profile?.name || "there";
    document.getElementById("greeting-text").innerHTML = `${data.greeting}, ${name} 👋`;

    // Update goal display
    if (data.profile) {
      const goalLabels = { lose: "Lose Weight", gain: "Gain Muscle", maintain: "Maintain" };
      document.getElementById("goal-display").textContent =
        `Weight: ${data.profile.weight}kg · ${goalLabels[data.profile.goal] || "Maintain"}`;
      document.getElementById("sidebar-name").textContent = data.profile.name;
    }

    // Update recommendation
    if (data.recommendation?.food) {
      currentRecommendation = data.recommendation;
      renderRecommendation(data.recommendation);
    }

    // Update health score
    updateHealthScore(data.stats);

    // Update behavior/streak
    renderBehaviorStats(data.stats);

    // Update mood
    if (data.mood) {
      currentMood = data.mood;
      updateMoodButtons(data.mood);
    }

    // Render nudges
    renderNudges(data.nudges);

    // Render recovery
    if (data.recovery?.needed) {
      renderRecovery(data.recovery);
    }
  } catch (err) {
    console.error("Dashboard load error:", err);
  }
}

// ─── Recommendation Rendering ────────────────────────────────────────────────
function renderRecommendation(rec) {
  const food = rec.food;

  // Food name
  document.getElementById("rec-food-name").textContent = food.name;

  // Score badge
  document.getElementById("rec-score").textContent = rec.healthScore;

  // Tags
  const tagsContainer = document.getElementById("rec-tags");
  const tagColors = {
    "high-protein": "bg-primary/10 text-primary",
    "low-gi": "bg-secondary/10 text-secondary",
    "heart-healthy": "bg-amber-100 text-amber-700",
    "omega-3": "bg-blue-100 text-blue-700",
    "vegan": "bg-green-100 text-green-700",
    "high-fiber": "bg-purple-100 text-purple-700",
    "antioxidant": "bg-pink-100 text-pink-700",
    "low-cal": "bg-cyan-100 text-cyan-700",
    "iron": "bg-red-100 text-red-700",
    "probiotic": "bg-yellow-100 text-yellow-700",
    "lean": "bg-teal-100 text-teal-700",
    "low-carb": "bg-orange-100 text-orange-700",
  };
  tagsContainer.innerHTML = (food.tags || []).slice(0, 4).map(tag =>
    `<div class="${tagColors[tag] || "bg-slate-100 text-slate-600"} px-3 py-1 rounded-lg text-xs font-bold">${tag.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase())}</div>`
  ).join("");

  // Macros info row
  tagsContainer.innerHTML += `
    <div class="bg-surface-container-low px-3 py-1 rounded-lg text-xs font-bold text-slate-600">${food.calories} kcal</div>
    <div class="bg-surface-container-low px-3 py-1 rounded-lg text-xs font-bold text-slate-600">${food.protein}g protein</div>
  `;

  // AI reasoning
  document.getElementById("rec-reasoning").textContent = rec.reasoning;

  // Store the food ID for selection
  document.getElementById("select-meal-btn").dataset.foodId = food.id;
}

// ─── Health Score Ring ───────────────────────────────────────────────────────
function updateHealthScore(stats) {
  const score = stats?.avgHealthScore || 84;
  const ring = document.getElementById("health-ring");
  const circumference = 552.92;
  const offset = circumference - (score / 100) * circumference;

  ring.style.strokeDashoffset = offset;
  document.getElementById("health-score-number").textContent = score;

  // Label
  let label = "Optimal";
  let desc = `You're doing great! Keep making smart food choices.`;
  if (score >= 90) { label = "Excellent"; desc = "Outstanding! Your nutrition is top-tier."; }
  else if (score >= 75) { label = "Optimal"; desc = "You're doing better than 78% of users with similar goals."; }
  else if (score >= 60) { label = "Good"; desc = "Room for improvement. Try swapping one snack for a healthier option."; }
  else if (score >= 40) { label = "Fair"; desc = "Consider more whole foods and less processed items."; }
  else { label = "Needs Work"; desc = "Let's focus on healthier choices. Check your recovery suggestions."; }

  document.getElementById("health-score-label").textContent = label;
  document.getElementById("health-score-desc").textContent = desc;
}

// ─── Behavior Stats ─────────────────────────────────────────────────────────
function renderBehaviorStats(stats) {
  if (!stats) return;

  document.getElementById("streak-count").textContent = stats.streak || 0;

  const trendText = document.getElementById("trend-text");
  if (stats.totalMeals === 0) {
    trendText.textContent = "Start logging meals to build your streak!";
  } else if (stats.trend === "improving") {
    trendText.textContent = "📈 Trending up! Your choices are getting healthier.";
  } else if (stats.trend === "declining") {
    trendText.textContent = "📉 Let's get back on track with better choices.";
  } else {
    trendText.textContent = `${stats.totalMeals} meals tracked · ${stats.avgHealthScore} avg score`;
  }
}

// ─── Nudges ──────────────────────────────────────────────────────────────────
function renderNudges(nudges) {
  const container = document.getElementById("nudges-container");
  if (!nudges || nudges.length === 0) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = nudges.map(nudge => `
    <div class="nudge-card ${nudge.type} rounded-xl p-4 flex items-start gap-3 animate-fade-in">
      <span class="material-symbols-outlined text-lg mt-0.5">${nudge.icon}</span>
      <div>
        <p class="font-bold text-sm text-on-surface">${nudge.title}</p>
        <p class="text-xs text-slate-500 mt-1">${nudge.message}</p>
      </div>
    </div>
  `).join("");
}

// ─── Recovery ────────────────────────────────────────────────────────────────
function renderRecovery(recovery) {
  const container = document.getElementById("recovery-container");
  if (!recovery.needed) {
    container.innerHTML = "";
    return;
  }

  const suggestions = (recovery.suggestions || []).map(s => `
    <div class="flex items-center gap-3 bg-white/60 p-3 rounded-xl">
      <div class="w-10 h-10 bg-primary-container/20 rounded-full flex items-center justify-center text-primary shrink-0">
        <span class="material-symbols-outlined text-[20px]">restaurant</span>
      </div>
      <div class="flex-1">
        <p class="font-bold text-sm">${s.name}</p>
        <p class="text-xs text-slate-500">${s.calories} kcal · ${s.protein}g protein · Score: ${s.healthScore}</p>
      </div>
      <button onclick="logMeal(${s.id})" class="text-xs bg-primary text-white px-3 py-1 rounded-full font-bold hover:scale-105 transition-transform">Select</button>
    </div>
  `).join("");

  container.innerHTML = `
    <div class="recovery-alert rounded-xl p-6 animate-fade-in">
      <div class="flex items-center gap-2 mb-4">
        <span class="material-symbols-outlined text-red-500">healing</span>
        <h3 class="font-headline font-bold text-on-surface">Recovery Mode</h3>
      </div>
      <p class="text-sm text-slate-600 mb-4">${recovery.message}</p>
      <div class="space-y-3">${suggestions}</div>
    </div>
  `;
}

// ─── Mood Selector ───────────────────────────────────────────────────────────
async function setMood(mood) {
  currentMood = mood;
  updateMoodButtons(mood);

  try {
    await fetch(`${API}/mood`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood }),
    });

    // Refresh recommendation with new mood
    await loadDashboard();
  } catch (err) {
    console.error("Mood update error:", err);
  }
}

function updateMoodButtons(mood) {
  document.querySelectorAll(".mood-btn").forEach(btn => {
    btn.classList.remove("active");
    if (btn.dataset.mood === mood) {
      btn.classList.add("active");
    }
  });
}

// ─── Select / Log Meal ───────────────────────────────────────────────────────
async function selectRecommendedMeal() {
  if (!currentRecommendation?.food?.id) return;
  await logMeal(currentRecommendation.food.id);
}

async function logMeal(foodId) {
  try {
    const res = await fetch(`${API}/log-meal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ foodId }),
    });
    const data = await res.json();

    if (data.success) {
      // Show success feedback
      showToast(`✅ Logged: ${data.entry.name} (Score: ${data.entry.healthScore})`);

      // Reload dashboard to reflect changes
      await loadDashboard();
    }
  } catch (err) {
    console.error("Log meal error:", err);
    showToast("❌ Failed to log meal");
  }
}

// ─── AI Chat ─────────────────────────────────────────────────────────────────
async function sendChat() {
  const input = document.getElementById("chat-input");
  const message = input.value.trim();
  if (!message) return;

  input.value = "";
  const container = document.getElementById("chat-messages");

  // Add user message
  container.innerHTML += `
    <div class="flex justify-end animate-slide-right">
      <div class="bg-surface-container-high px-4 py-3 rounded-2xl rounded-tr-none max-w-[80%] text-sm text-on-surface">
        ${escapeHtml(message)}
      </div>
    </div>
  `;

  // Add typing indicator
  const typingId = "typing-" + Date.now();
  container.innerHTML += `
    <div id="${typingId}" class="flex justify-start animate-slide-left">
      <div class="typing-indicator bg-primary/10 rounded-2xl rounded-tl-none border border-primary/20">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  container.scrollTop = container.scrollHeight;

  try {
    const res = await fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const data = await res.json();

    // Remove typing indicator
    document.getElementById(typingId)?.remove();

    // Add AI response
    container.innerHTML += `
      <div class="flex justify-start animate-slide-left">
        <div class="bg-primary/10 px-4 py-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-on-surface-variant border border-primary/20">
          ${formatAIResponse(data.response || data.error || "Sorry, something went wrong.")}
        </div>
      </div>
    `;
  } catch (err) {
    document.getElementById(typingId)?.remove();
    container.innerHTML += `
      <div class="flex justify-start animate-slide-left">
        <div class="bg-red-50 px-4 py-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-red-600 border border-red-200">
          Sorry, I'm having trouble connecting. Please try again!
        </div>
      </div>
    `;
  }

  container.scrollTop = container.scrollHeight;
}

// Dashboard mini chat
async function sendDashboardChat() {
  const input = document.getElementById("dashboard-chat-input");
  const message = input.value.trim();
  if (!message) return;

  input.value = "";
  const container = document.getElementById("dashboard-chat-messages");

  container.innerHTML += `
    <div class="flex justify-end animate-slide-right">
      <div class="bg-surface-container-high px-4 py-3 rounded-2xl rounded-tr-none max-w-[80%] text-sm text-on-surface">
        ${escapeHtml(message)}
      </div>
    </div>
  `;

  const typingId = "dtyping-" + Date.now();
  container.innerHTML += `
    <div id="${typingId}" class="flex justify-start">
      <div class="typing-indicator bg-primary/10 rounded-2xl rounded-tl-none border border-primary/20">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  container.scrollTop = container.scrollHeight;

  try {
    const res = await fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const data = await res.json();

    document.getElementById(typingId)?.remove();

    container.innerHTML += `
      <div class="flex justify-start animate-slide-left">
        <div class="bg-primary/10 px-4 py-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-on-surface-variant border border-primary/20">
          ${formatAIResponse(data.response || "Sorry, something went wrong.")}
        </div>
      </div>
    `;
  } catch (err) {
    document.getElementById(typingId)?.remove();
    container.innerHTML += `
      <div class="flex justify-start">
        <div class="bg-red-50 px-4 py-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-red-600">
          Connection error. Please try again!
        </div>
      </div>
    `;
  }

  container.scrollTop = container.scrollHeight;
}

// ─── Food Comparison ─────────────────────────────────────────────────────────
async function loadFoods() {
  try {
    const res = await fetch(`${API}/foods`);
    const data = await res.json();
    allFoods = data.foods || [];

    // Populate comparison selects
    populateFoodSelect("compare-food1", allFoods, 20); // Grilled Salmon default
    populateFoodSelect("compare-food2", allFoods, 40); // Beef Burger default
  } catch (err) {
    console.error("Failed to load foods:", err);
  }
}

function populateFoodSelect(selectId, foods, defaultId) {
  const select = document.getElementById(selectId);
  if (!select) return;

  const categories = { breakfast: "🌅 Breakfast", lunch: "☀️ Lunch", dinner: "🌙 Dinner", snack: "🍎 Snacks" };

  // Group by category
  const grouped = {};
  foods.forEach(f => {
    if (!grouped[f.category]) grouped[f.category] = [];
    grouped[f.category].push(f);
  });

  let html = "";
  for (const [cat, items] of Object.entries(grouped)) {
    html += `<optgroup label="${categories[cat] || cat}">`;
    items.forEach(f => {
      const selected = f.id === defaultId ? "selected" : "";
      html += `<option value="${f.id}" ${selected}>${f.name} (${f.calories} kcal, Score: ${f.healthScore})</option>`;
    });
    html += `</optgroup>`;
  }

  select.innerHTML = html;
}

async function runComparison() {
  const food1Id = parseInt(document.getElementById("compare-food1").value);
  const food2Id = parseInt(document.getElementById("compare-food2").value);

  if (food1Id === food2Id) {
    showToast("⚠️ Please select two different foods!");
    return;
  }

  const resultDiv = document.getElementById("comparison-result");
  resultDiv.classList.remove("hidden");
  resultDiv.innerHTML = `
    <div class="glass-card p-12 rounded-xl text-center">
      <div class="shimmer w-48 h-6 mx-auto mb-4"></div>
      <div class="shimmer w-64 h-4 mx-auto"></div>
    </div>
  `;

  try {
    const res = await fetch(`${API}/compare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ food1Id, food2Id }),
    });
    const data = await res.json();

    renderComparisonResult(data);
  } catch (err) {
    resultDiv.innerHTML = `
      <div class="glass-card p-8 rounded-xl text-center text-red-500">
        Failed to compare foods. Please try again.
      </div>
    `;
  }
}

function renderComparisonResult(data) {
  const resultDiv = document.getElementById("comparison-result");
  const f1 = data.food1;
  const f2 = data.food2;
  const isF1Winner = f1.healthScore >= f2.healthScore;

  resultDiv.innerHTML = `
    <div class="glass-card p-8 rounded-xl shadow-sm animate-fade-in-up">
      <!-- Winner Banner -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center gap-2 bg-primary-container/20 px-6 py-3 rounded-full mb-4">
          <span class="material-symbols-outlined text-primary" style="font-variation-settings: 'FILL' 1;">emoji_events</span>
          <span class="font-bold text-primary text-lg">${data.winner} wins!</span>
        </div>
      </div>

      <!-- Side by Side -->
      <div class="grid grid-cols-2 gap-8 relative mb-8">
        <div class="absolute left-1/2 top-0 bottom-0 w-px bg-slate-200 -translate-x-1/2"></div>

        <!-- Food 1 -->
        <div class="space-y-4 text-center ${isF1Winner ? "" : "opacity-60"}">
          <div class="mx-auto w-20 h-20 rounded-full ${isF1Winner ? "border-4 border-primary-container shadow-[0_0_20px_rgba(34,197,94,0.2)]" : "border-4 border-transparent"} bg-surface-container-low flex items-center justify-center">
            <span class="material-symbols-outlined text-[36px] ${isF1Winner ? "text-primary" : "text-slate-400"}">restaurant</span>
          </div>
          <h4 class="font-bold text-lg">${f1.name}</h4>
          <div class="space-y-2">
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Calories</span>
              <span class="font-bold">${f1.calories} kcal</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Protein</span>
              <span class="font-bold">${f1.protein}g</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Carbs</span>
              <span class="font-bold">${f1.carbs}g</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Fat</span>
              <span class="font-bold">${f1.fat}g</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Fiber</span>
              <span class="font-bold">${f1.fiber}g</span>
            </div>
          </div>
          <div class="pt-2">
            <div class="text-4xl font-extrabold ${isF1Winner ? "text-primary" : "text-slate-400"}">${f1.healthScore}</div>
            <span class="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Health Score</span>
          </div>
        </div>

        <!-- Food 2 -->
        <div class="space-y-4 text-center ${!isF1Winner ? "" : "opacity-60"}">
          <div class="mx-auto w-20 h-20 rounded-full ${!isF1Winner ? "border-4 border-primary-container shadow-[0_0_20px_rgba(34,197,94,0.2)]" : "border-4 border-transparent"} bg-surface-container-low flex items-center justify-center">
            <span class="material-symbols-outlined text-[36px] ${!isF1Winner ? "text-primary" : "text-slate-400"}">restaurant</span>
          </div>
          <h4 class="font-bold text-lg">${f2.name}</h4>
          <div class="space-y-2">
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Calories</span>
              <span class="font-bold">${f2.calories} kcal</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Protein</span>
              <span class="font-bold">${f2.protein}g</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Carbs</span>
              <span class="font-bold">${f2.carbs}g</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Fat</span>
              <span class="font-bold">${f2.fat}g</span>
            </div>
            <div class="flex justify-between bg-surface-container px-4 py-2 rounded-lg text-sm">
              <span class="text-slate-500">Fiber</span>
              <span class="font-bold">${f2.fiber}g</span>
            </div>
          </div>
          <div class="pt-2">
            <div class="text-4xl font-extrabold ${!isF1Winner ? "text-primary" : "text-slate-400"}">${f2.healthScore}</div>
            <span class="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Health Score</span>
          </div>
        </div>
      </div>

      <!-- Analysis -->
      <div class="bg-surface-container-low p-6 rounded-2xl space-y-3">
        <div class="flex items-center gap-2 mb-2">
          <span class="material-symbols-outlined text-primary" style="font-variation-settings: 'FILL' 1;">auto_awesome</span>
          <span class="font-bold text-on-surface">Analysis</span>
        </div>
        ${data.aiAnalysis ? `<p class="text-sm text-slate-600 leading-relaxed">${data.aiAnalysis}</p>` : ""}
        ${(data.reasoning || []).map(r => `<p class="text-sm text-slate-600">• ${r}</p>`).join("")}
      </div>

      <!-- Log buttons -->
      <div class="flex gap-4 mt-6 justify-center">
        <button onclick="logMeal(${f1.id})" class="bg-primary text-on-primary px-6 py-3 rounded-full font-bold hover:scale-105 transition-transform text-sm">
          Select ${f1.name}
        </button>
        <button onclick="logMeal(${f2.id})" class="bg-surface-container-high text-on-surface px-6 py-3 rounded-full font-bold hover:scale-105 transition-transform text-sm">
          Select ${f2.name}
        </button>
      </div>
    </div>
  `;
}

// ─── Nearby Places ───────────────────────────────────────────────────────────
async function loadNearbyPlaces() {
  try {
    const res = await fetch(`${API}/nearby`);
    const data = await res.json();
    renderNearbyPlaces(data.places, "dashboard-nearby-places", 2);
  } catch (err) {
    console.error("Nearby load error:", err);
  }
}

async function loadNearbyPlacesFull() {
  try {
    const res = await fetch(`${API}/nearby`);
    const data = await res.json();
    renderNearbyPlaces(data.places, "nearby-places-full", data.places.length);
  } catch (err) {
    console.error("Nearby load error:", err);
  }
}

function renderNearbyPlaces(places, containerId, limit) {
  const container = document.getElementById(containerId);
  if (!container || !places) return;

  container.innerHTML = places.slice(0, limit).map((place, i) => `
    <div class="glass-card overflow-hidden rounded-xl flex shadow-sm group food-card animate-fade-in-up" style="animation-delay: ${i * 100}ms">
      <div class="w-40 h-40 shrink-0 bg-gradient-to-br from-green-100 to-emerald-50 flex items-center justify-center">
        <span class="material-symbols-outlined text-primary text-[48px] group-hover:scale-110 transition-transform duration-500">restaurant</span>
      </div>
      <div class="p-6 flex flex-col justify-between flex-1">
        <div>
          <div class="flex justify-between items-start">
            <h4 class="font-bold text-lg text-on-surface">${place.name}</h4>
            <div class="flex items-center text-amber-500">
              <span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">star</span>
              <span class="text-sm font-bold ml-1">${place.rating}</span>
            </div>
          </div>
          <p class="text-xs text-slate-500 mt-1">${place.distance} • ${place.hours}</p>
        </div>
        <div class="flex gap-2 mt-3">
          ${(place.tags || []).map(tag => `<span class="text-[10px] font-bold px-2 py-1 bg-surface-container-high rounded text-slate-600">${tag}</span>`).join("")}
        </div>
      </div>
    </div>
  `).join("");
}

// ─── Profile Management ─────────────────────────────────────────────────────
function openProfileModal() {
  const modal = document.getElementById("profile-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeProfileModal() {
  const modal = document.getElementById("profile-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function populateProfileForm(p) {
  if (!p) return;
  document.getElementById("profile-name").value = p.name || "Alex";
  document.getElementById("profile-age").value = p.age || 25;
  document.getElementById("profile-weight").value = p.weight || 72;
  document.getElementById("profile-goal").value = p.goal || "maintain";
  document.getElementById("profile-dietType").value = p.dietType || "none";
  document.getElementById("profile-budget").value = p.budget || "medium";
}

async function saveProfile(e) {
  e.preventDefault();

  const newProfile = {
    name: document.getElementById("profile-name").value || "Alex",
    age: parseInt(document.getElementById("profile-age").value) || 25,
    weight: parseFloat(document.getElementById("profile-weight").value) || 72,
    goal: document.getElementById("profile-goal").value || "maintain",
    dietType: document.getElementById("profile-dietType").value || "none",
    budget: document.getElementById("profile-budget").value || "medium",
  };

  // Save locally
  localStorage.setItem("nutrimind_profile", JSON.stringify(newProfile));
  profile = newProfile;

  // Sync with server
  await syncProfile(newProfile);

  closeProfileModal();
  showToast("✅ Profile saved! Recommendations updated.");
  await loadDashboard();
}

async function syncProfile(p) {
  try {
    await fetch(`${API}/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
  } catch (err) {
    console.error("Profile sync error:", err);
  }
}

// ─── Toast Notification ──────────────────────────────────────────────────────
function showToast(message) {
  // Remove existing toast
  document.getElementById("toast")?.remove();

  const toast = document.createElement("div");
  toast.id = "toast";
  toast.className = "fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface px-6 py-3 rounded-full text-sm font-medium shadow-xl z-[200] animate-fade-in-up";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ─── Utility Functions ───────────────────────────────────────────────────────
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatAIResponse(text) {
  // Convert line breaks to <br> and basic markdown bold
  return escapeHtml(text)
    .replace(/\n/g, "<br>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/•/g, "•&nbsp;");
}

// Close modal on outside click
document.getElementById("profile-modal")?.addEventListener("click", (e) => {
  if (e.target === e.currentTarget) closeProfileModal();
});
