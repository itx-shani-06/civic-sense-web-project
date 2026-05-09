const Issue = require("../models/Issue");
const Official = require("../models/Official");
const sock = require("../socket");

async function list(req, res) {
  try {
    const { mine, assigned, status, category } = req.query;
    const query = {};
    if (mine === "true") query.reportedBy = req.userId;
    if (assigned === "true") query.assignedTo = req.userId;
    if (status) query.status = status;
    if (category) query.category = category;

    const issues = await Issue.find(query).sort({ createdAt: -1 }).lean();
    res.json({ issues: issues.map((i) => clientShape(i)) });
  } catch (err) {
    console.error("list issues error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

async function getOne(req, res) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    res.json({ issue: issue.toClient() });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}

async function create(req, res) {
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
      reportedBy: req.userId,
      reportedByName: req.user.name,
      x: 30 + Math.random() * 45,
      y: 25 + Math.random() * 45,
    });
    const payload = issue.toClient();
    sock.emitIssueCreated(payload);
    res.json({ issue: payload });
  } catch (err) {
    console.error("create issue error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

async function update(req, res) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const previousAssignedTo = issue.assignedTo ? issue.assignedTo.toString() : null;
    const { status, assignedTo, priority, note } = req.body;

    if (req.userRole === "authority") {
      if (status !== undefined) issue.status = status;
      if (assignedTo !== undefined) {
        if (assignedTo === null || assignedTo === "") {
          issue.assignedTo = null;
        } else {
          const official = await Official.findById(assignedTo);
          if (!official) return res.status(400).json({ error: "Invalid official id" });
          issue.assignedTo = official._id;
          if (issue.status === "Pending" || issue.status === "Under Review") {
            issue.status = "Assigned";
          }
        }
      }
      if (priority !== undefined) issue.priority = priority;
      if (note) {
        issue.remarks.push({ text: note, by: req.userId, byName: req.user.name, byRole: "authority" });
      }
    } else if (req.userRole === "official") {
      if (!issue.assignedTo || issue.assignedTo.toString() !== req.userId) {
        return res.status(403).json({ error: "Not your assigned task" });
      }
      if (status !== undefined) {
        if (!["In Progress", "Resolved"].includes(status)) {
          return res.status(400).json({ error: "Officials can only set In Progress or Resolved" });
        }
        issue.status = status;
      }
      if (note) {
        issue.remarks.push({ text: note, by: req.userId, byName: req.user.name, byRole: "official" });
      }
    } else {
      return res.status(403).json({ error: "Citizens cannot edit issues" });
    }

    await issue.save();
    const payload = issue.toClient();
    sock.emitIssueUpdated(payload, { previousAssignedTo });
    if (assignedTo !== undefined) sock.emitOfficialsChanged();
    res.json({ issue: payload });
  } catch (err) {
    console.error("update issue error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

async function upvote(req, res) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });

    const already = issue.upvotedBy.some((u) => u.toString() === req.userId);
    if (already) return res.status(400).json({ error: "Already upvoted" });

    issue.upvotedBy.push(req.userId);
    issue.upvotes = issue.upvotedBy.length;
    await issue.save();
    const payload = issue.toClient();
    sock.emitIssueUpdated(payload);
    res.json({ issue: payload });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}

async function remove(req, res) {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    const isOwner = issue.reportedBy.toString() === req.userId;
    if (!isOwner && req.userRole !== "authority") {
      return res.status(403).json({ error: "Forbidden" });
    }
    const refs = {
      reportedBy: issue.reportedBy ? issue.reportedBy.toString() : null,
      assignedTo: issue.assignedTo ? issue.assignedTo.toString() : null,
    };
    const id = issue._id.toString();
    await issue.deleteOne();
    sock.emitIssueDeleted(id, refs);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}

function clientShape(o) {
  return {
    id: o._id.toString(),
    title: o.title,
    category: o.category,
    description: o.description,
    location: o.location,
    x: o.x,
    y: o.y,
    status: o.status,
    priority: o.priority,
    reportedBy: o.reportedBy ? o.reportedBy.toString() : null,
    reportedByName: o.reportedByName,
    assignedTo: o.assignedTo ? o.assignedTo.toString() : null,
    upvotes: o.upvotes,
    upvotedBy: (o.upvotedBy || []).map((u) => u.toString()),
    comments: o.comments,
    remarks: (o.remarks || []).map((r) => ({
      text: r.text,
      by: r.by ? r.by.toString() : null,
      byName: r.byName,
      byRole: r.byRole,
      at: r.at,
    })),
    date: o.date,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

module.exports = { list, getOne, create, update, upvote, remove };
