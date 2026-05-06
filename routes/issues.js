const express = require("express");
const Issue = require("../models/Issue");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const { mine, assigned } = req.query;
    let query = {};
    if (mine === "true") query.reportedBy = req.user._id;
    if (assigned === "true") query.assignedTo = req.user._id;

    const issues = await Issue.find(query).sort({ createdAt: -1 });
    res.json({ issues: issues.map((i) => i.toClient()) });
  } catch (err) {
    console.error("list issues error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    res.json({ issue: issue.toClient() });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", requireAuth, requireRole("citizen"), async (req, res) => {
  try {
    const { title, category, description, location, priority } = req.body;
    if (!title || !category || !location) {
      return res.status(400).json({ error: "title, category, location are required" });
    }
    const issue = await Issue.create({
      title,
      category,
      description: description || "",
      location,
      priority: priority || "Medium",
      reportedBy: req.user._id,
      x: 30 + Math.random() * 45,
      y: 25 + Math.random() * 45,
    });
    res.json({ issue: issue.toClient() });
  } catch (err) {
    console.error("create issue error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const { status, assignedTo, priority, note } = req.body;

    if (req.user.role === "authority") {
      if (status !== undefined) issue.status = status;
      if (assignedTo !== undefined) {
        if (assignedTo === null || assignedTo === "") {
          issue.assignedTo = null;
        } else {
          const official = await User.findById(assignedTo);
          if (!official || official.role !== "official") {
            return res.status(400).json({ error: "Invalid official id" });
          }
          issue.assignedTo = official._id;
          if (issue.status === "Pending" || issue.status === "Under Review") {
            issue.status = "Assigned";
          }
        }
      }
      if (priority !== undefined) issue.priority = priority;
      if (note) {
        issue.remarks.push({ text: note, by: req.user._id });
      }
    } else if (req.user.role === "official") {
      if (issue.assignedTo?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: "Not your assigned task" });
      }
      if (status !== undefined) {
        if (!["In Progress", "Resolved"].includes(status)) {
          return res.status(400).json({ error: "Officials can only set In Progress or Resolved" });
        }
        issue.status = status;
      }
      if (note) {
        issue.remarks.push({ text: note, by: req.user._id });
      }
    } else {
      return res.status(403).json({ error: "Citizens cannot edit issues" });
    }

    await issue.save();
    res.json({ issue: issue.toClient() });
  } catch (err) {
    console.error("update issue error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/upvote", requireAuth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const already = issue.upvotedBy.some((u) => u.toString() === req.user._id.toString());
    if (already) {
      return res.status(400).json({ error: "Already upvoted" });
    }
    issue.upvotedBy.push(req.user._id);
    issue.upvotes = issue.upvotedBy.length;
    await issue.save();
    res.json({ issue: issue.toClient() });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    const isOwner = issue.reportedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "authority") {
      return res.status(403).json({ error: "Forbidden" });
    }
    await issue.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
