const express = require("express");
const User = require("../models/User");
const Issue = require("../models/Issue");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const officials = await User.find({ role: "official" }).select("-password").lean();

    const issues = await Issue.find({
      assignedTo: { $in: officials.map((o) => o._id) },
    }).lean();

    const enriched = officials.map((o) => {
      const id = o._id.toString();
      const assigned = issues.filter(
        (i) => i.assignedTo && i.assignedTo.toString() === id
      );
      const active = assigned.filter((i) => i.status !== "Resolved").length;
      const resolved = assigned.filter((i) => i.status === "Resolved").length;
      return {
        id,
        name: o.name,
        email: o.email,
        department: o.department || "Municipal Department",
        phone: o.phone || "",
        active,
        resolved,
      };
    });
    res.json({ officials: enriched });
  } catch (err) {
    console.error("list officials error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
