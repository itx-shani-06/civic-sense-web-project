require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const issuesRoutes = require("./routes/issues");
const officialsRoutes = require("./routes/officials");

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/issues", issuesRoutes);
app.use("/api/officials", officialsRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

app.use(express.static(path.join(__dirname, "public")));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/civicsense";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("✓ MongoDB connected:", MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`✓ CivicSense server running on http://localhost:${PORT}`);
      console.log(`  - Open the URL above in your browser`);
      console.log(`  - API root: http://localhost:${PORT}/api`);
    });
  })
  .catch((err) => {
    console.error("✗ MongoDB connection failed:", err.message);
    console.error("  Make sure MongoDB is running locally, or update MONGODB_URI in .env");
    process.exit(1);
  });
