const express = require("express");
const User = require("../models/User");
const { signToken, requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, ward, department, phone } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "name, email, password, role are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    if (!["citizen", "authority", "official"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: "Email already registered" });

    const user = new User({
      name,
      email,
      password,
      role,
      ward: ward || (role === "citizen" ? "Ward 1" : ""),
      department: department || "",
      phone: phone || "",
    });
    await user.save();

    const token = signToken(user._id.toString());
    res.json({ token, user: user.toPublic() });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    if (role && user.role !== role) {
      return res.status(403).json({
        error: `This account is registered as ${user.role}, not ${role}`,
      });
    }

    const token = signToken(user._id.toString());
    res.json({ token, user: user.toPublic() });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

router.get("/demo-accounts", async (_req, res) => {
  try {
    const users = await User.find({}).select("name email role department ward").lean();
    const demos = users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      ward: u.ward,
      hint:
        u.role === "citizen"
          ? "pass123"
          : u.role === "authority"
          ? "admin123"
          : "off123",
    }));
    res.json({ demos });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
