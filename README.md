# 🥗 NutriMind AI+ — Context-Aware Nutrition Intelligence System

> A real-time decision intelligence system that helps users make the best possible food choices based on context, behavior, goals, and mood.

![NutriMind AI+ Dashboard](screen.png)

---

## 📌 Problem Statement

Making healthy food choices is challenging because:
- People are overwhelmed by nutrition information
- Context matters — what's right for breakfast isn't right for a late-night snack
- Static diet plans don't adapt to mood, budget, or changing goals
- There's no real-time feedback loop on eating behavior

Traditional diet apps provide rigid meal plans that ignore the user's **real-time context** — their current mood, time of day, budget, energy levels, and past eating behavior.

---

## 💡 Solution Approach

NutriMind AI+ is **not** a traditional diet app. It's a **decision intelligence system** that simulates reasoning like:

> *"User skipped breakfast + low budget + afternoon → suggest affordable high-protein meal"*

The system combines:
1. **Rule-based decision engine** — Fast, deterministic logic for context matching
2. **Google Gemini AI** — Natural language chat and nuanced dietary advice
3. **Behavioral tracking** — Adapts suggestions based on past choices
4. **Recovery intelligence** — Auto-corrects after unhealthy meals

---

## 🚀 Key Innovations

### 1. Context-Aware Decision Engine
Unlike static recommendation systems, our engine considers **6 contextual factors simultaneously**:
- Time of day → meal category
- Current mood → nutrient prioritization
- Budget → affordability filter
- Goal (lose/gain/maintain) → calorie/protein targeting
- Last meal time → skip-meal detection
- Diet type → dietary compliance

### 2. Behavioral Adaptation
The system tracks every food selection and dynamically adjusts:
- Health score trending (improving/declining)
- Junk food frequency alerts
- Healthy streak tracking
- Personalized recommendations that avoid recently eaten foods

### 3. Recovery Intelligence
When a user makes an unhealthy choice, the system doesn't judge — it **offers a corrective path**:
- Detects junk food consumption
- Suggests high-protein, minimally-processed recovery meals
- Provides reasoning for why the recovery meal helps

### 4. Mood-Based Nutrition
Scientific mapping of nutrients to mood states:
- **Tired** → Iron-rich foods, complex carbs for sustained energy
- **Stressed** → Omega-3, magnesium-rich foods for cortisol regulation
- **Energetic** → High-protein foods to maintain momentum

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎯 Smart Recommendations | Context-aware meal suggestions with AI reasoning |
| 📊 Health Score System | 0-100 score for every food based on nutritional analysis |
| 🤖 AI Chat Assistant | Gemini-powered conversational nutrition advisor |
| ⚖️ Food Comparison | Side-by-side analysis with winner determination |
| 😊 Mood-Based Adjustment | Tired/Stressed/Energetic mood selector |
| 📈 Behavior Tracking | Meal logging, streak tracking, trend analysis |
| 🩹 Recovery Intelligence | Corrective meal suggestions after unhealthy choices |
| 🔔 Smart Nudges | Skipped meal alerts, late-night warnings, hydration reminders |
| 📍 Nearby Healthy Places | Location-based restaurant suggestions |
| 👤 User Profile | Personalized goals, diet type, budget preferences |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, Tailwind CSS (CDN), Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **AI** | Google Gemini API (gemini-2.0-flash) |
| **Location** | Google Maps Places API |
| **Fonts** | Google Fonts (Manrope + Inter) |
| **Icons** | Material Symbols |
| **Deployment** | Google Cloud Run (Docker) |

---

## 🏗️ Architecture

```
NutriMind AI+
├── public/                  # Frontend (served as static files)
│   ├── index.html           # Main SPA with all views
│   ├── app.js               # Frontend logic & API communication
│   └── style.css            # Custom animations & glass effects
├── server/                  # Backend
│   ├── server.js            # Express server entry point
│   ├── routes.js            # REST API endpoints
│   ├── ai.js                # Gemini AI integration
│   ├── engine.js            # Decision engine & behavior tracker
│   └── data.js              # Food database (50+ items)
├── package.json             # Dependencies
├── Dockerfile               # Cloud Run deployment
├── .dockerignore            # Docker build optimization
└── README.md                # This file
```

---

## 🔄 How It Works

### Decision Flow
```
User Context (time, mood, budget, goal)
        ↓
  Filter Foods by Category & Budget
        ↓
  Apply Diet Type Constraints
        ↓
  Score Each Food (health + context)
        ↓
  Boost/Penalize by Mood & Goal
        ↓
  Avoid Recently Eaten Foods
        ↓
  Select Highest-Scoring Food
        ↓
  Enhance with Gemini AI Insight
        ↓
  Present to User with Reasoning
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Aggregated dashboard data |
| GET | `/api/recommend` | Context-aware recommendation |
| POST | `/api/chat` | AI chat message |
| POST | `/api/compare` | Compare two foods |
| POST | `/api/profile` | Save user profile |
| POST | `/api/mood` | Update mood |
| POST | `/api/log-meal` | Log a meal |
| GET | `/api/recovery` | Get recovery suggestion |
| GET | `/api/nudges` | Get smart nudges |
| GET | `/api/nearby` | Nearby healthy places |
| GET | `/api/foods` | All foods with scores |
| GET | `/api/behavior` | Behavior analytics |
| GET | `/health` | Cloud Run health check |

---

## ⚙️ Setup & Running

### Prerequisites
- Node.js 18+ installed
- (Optional) Google Gemini API key
- (Optional) Google Maps API key

### Local Development
```bash
# Install dependencies
npm install

# Run with API keys (recommended)
GEMINI_API_KEY=your_key GOOGLE_MAPS_API_KEY=your_key npm start

# Run without API keys (uses intelligent fallbacks)
npm start

# Server runs at http://localhost:8080
```

### Environment Variables
| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 8080) |
| `GEMINI_API_KEY` | No | Google Gemini API key for AI features |
| `GOOGLE_MAPS_API_KEY` | No | Google Maps API key for nearby places |

---

## 🚀 Deployment (Google Cloud Run)

### Option 1: Deploy with gcloud CLI
```bash
# Authenticate
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Deploy directly from source
gcloud run deploy nutrimind-ai \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_key,GOOGLE_MAPS_API_KEY=your_key
```

### Option 2: Build and deploy Docker image
```bash
# Build the image
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/nutrimind-ai

# Deploy
gcloud run deploy nutrimind-ai \
  --image gcr.io/YOUR_PROJECT_ID/nutrimind-ai \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_key
```

---

## 📝 Assumptions

1. **In-memory storage**: User data and meal logs are stored in-memory per session. In production, this would use a database (e.g., Firestore).
2. **Food database**: A curated set of 50+ common foods. In production, this would connect to a full nutrition API (e.g., USDA FoodData Central).
3. **Single user**: The current implementation assumes a single user per server instance. Multi-user support would require session management.
4. **Budget estimation**: Food costs are estimated in broad tiers (low/medium/high) rather than exact prices.
5. **AI Fallback**: The app works fully without API keys using intelligent rule-based responses.

---

## 🔮 Future Scope

- **Multi-user support** with Google OAuth and Firestore persistence
- **Barcode scanner** for instant food identification
- **Meal planning** — weekly plan generation based on behavioral data
- **Wearable integration** — sync with Google Fit for activity-based calorie adjustment
- **Photo-based food recognition** using Gemini Vision
- **Social features** — share meals, challenge friends
- **Grocery list generation** based on planned meals
- **Allergy/intolerance tracking** for safety alerts
- **Multi-language support** for global accessibility

---

## 📄 License

MIT License — Built for AMD Hackathon 2026

---

*Built with ❤️ using Google Cloud, Gemini AI, and modern web technologies.*
