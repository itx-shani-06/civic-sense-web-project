const Official = require("../models/Official");
const Issue = require("../models/Issue");

async function list(_req, res) {
  try {
    const officials = await Official.find({}).select("-password").lean();

    const issues = await Issue.find({
      assignedTo: { $in: officials.map((o) => o._id) },
    })
      .select("status assignedTo")
      .lean();

    const enriched = officials.map((o) => {
      const id = o._id.toString();
      const mine = issues.filter(
        (i) => i.assignedTo && i.assignedTo.toString() === id
      );
      const active = mine.filter((i) => i.status !== "Resolved").length;
      const resolved = mine.filter((i) => i.status === "Resolved").length;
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
}

module.exports = { list };
