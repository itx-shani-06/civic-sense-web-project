require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cors = require("cors");
const http = require("http");

const authRoutes = require("./routes/auth");
const issuesRoutes = require("./routes/issues");
const officialsRoutes = require("./routes/officials");
const sock = require("./socket");

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/issues", issuesRoutes);
app.use("/api/officials", officialsRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, ts: Date.now(), version: "2.0.0" });
});

app.use(express.static(path.join(__dirname, "public")));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/civicsense";

const httpServer = http.createServer(app);
sock.init(httpServer);

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("✓ MongoDB connected:", MONGODB_URI);
    httpServer.listen(PORT, () => {
      console.log(`\n  CivicSense v2.0 — running with live updates`);
      console.log(`  ┌────────────────────────────────────────────`);
      console.log(`  │  HTTP   : http://localhost:${PORT}`);
      console.log(`  │  API    : http://localhost:${PORT}/api`);
      console.log(`  │  Socket : ws://localhost:${PORT}`);
      console.log(`  └────────────────────────────────────────────`);
      console.log(`\n  Tip: open in two browser windows to see live updates in action.`);
    });
  })
  .catch((err) => {
    console.error("✗ MongoDB connection failed:", err.message);
    console.error("  Make sure MongoDB is running locally, or update MONGODB_URI in .env");
    process.exit(1);
  });
