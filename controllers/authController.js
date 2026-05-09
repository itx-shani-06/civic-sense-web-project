const Citizen = require("../models/Citizen");
const Authority = require("../models/Authority");
const Official = require("../models/Official");
const { signToken, modelForRole } = require("../middleware/auth");

async function register(req, res) {
  try {
    const { name, email, password, role, ward, department, phone } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "name, email, password, role are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const Model = modelForRole(role);
    if (!Model) return res.status(400).json({ error: "Invalid role" });

    // Check the email isn't taken in ANY of the three collections
    const [c, a, o] = await Promise.all([
      Citizen.findOne({ email: email.toLowerCase() }).select("_id"),
      Authority.findOne({ email: email.toLowerCase() }).select("_id"),
      Official.findOne({ email: email.toLowerCase() }).select("_id"),
    ]);
    if (c || a || o) return res.status(409).json({ error: "Email already registered" });

    const doc = new Model({ name, email, password });
    if (role === "citizen") doc.ward = ward || "Ward 1";
    if (role === "authority") doc.department = department || "Municipal Corporation";
    if (role === "official") {
      doc.department = department || "General";
      doc.phone = phone || "";
    }
    await doc.save();

    const token = signToken(doc._id.toString(), role);
    return res.json({ token, user: doc.toPublic() });
  } catch (err) {
    console.error("register error:", err);
    return res.status(500).json({ error: "Server error" });
  }
}

async function login(req, res) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }
    if (!role) {
      return res.status(400).json({ error: "Please pick a role to sign in as" });
    }
    const Model = modelForRole(role);
    if (!Model) return res.status(400).json({ error: "Invalid role" });

    const user = await Model.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Look in other collections — give a friendlier hint if the email exists with a different role
      const [c, a, o] = await Promise.all([
        role !== "citizen" ? Citizen.findOne({ email: email.toLowerCase() }).select("_id") : null,
        role !== "authority" ? Authority.findOne({ email: email.toLowerCase() }).select("_id") : null,
        role !== "official" ? Official.findOne({ email: email.toLowerCase() }).select("_id") : null,
      ]);
      const otherRole = c ? "citizen" : a ? "authority" : o ? "official" : null;
      if (otherRole) {
        return res.status(403).json({
          error: `That email is registered as ${otherRole}, not ${role}. Switch the role tab and try again.`,
        });
      }
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signToken(user._id.toString(), role);
    return res.json({ token, user: user.toPublic() });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ error: "Server error" });
  }
}

async function me(req, res) {
  return res.json({ user: req.user.toPublic() });
}

module.exports = { register, login, me };
