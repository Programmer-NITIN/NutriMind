/**
 * server.js — NutriMind AI+ Express Server
 * 
 * Main entry point. Serves the frontend and API routes.
 * Configured for Google Cloud Run deployment (PORT env variable).
 */

const express = require("express");
const cors = require("cors");
const path = require("path");
const routes = require("./routes");

const app = express();
const PORT = process.env.PORT || 8080;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  next();
});

// Request logging (lightweight)
app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    console.log(`${req.method} ${req.path}`);
  }
  next();
});

// ─── Static Files ────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, "..", "public")));

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use("/api", routes);

// ─── Health Check (for Cloud Run) ────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// ─── Fallback: serve index.html for SPA ──────────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// ─── Error Handler ───────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});

// ─── Start Server ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║   🥗 NutriMind AI+ Server Running       ║
║   → http://localhost:${PORT}               ║
║   → Gemini AI: ${process.env.GEMINI_API_KEY ? "✅ Connected" : "⚠️  Fallback Mode"}       ║
║   → Maps API: ${process.env.GOOGLE_MAPS_API_KEY ? "✅ Connected" : "⚠️  Demo Mode  "}       ║
╚══════════════════════════════════════════╝
  `);
});
