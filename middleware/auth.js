const jwt = require("jsonwebtoken");

const Citizen = require("../models/Citizen");
const Authority = require("../models/Authority");
const Official = require("../models/Official");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

const ROLE_TO_MODEL = {
  citizen: Citizen,
  authority: Authority,
  official: Official,
};

function modelForRole(role) {
  return ROLE_TO_MODEL[role] || null;
}

function signToken(uid, role) {
  return jwt.sign({ uid, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "No token provided" });

    const decoded = verifyToken(token);
    const Model = modelForRole(decoded.role);
    if (!Model) return res.status(401).json({ error: "Invalid token role" });

    const user = await Model.findById(decoded.uid);
    if (!user) return res.status(401).json({ error: "User not found" });

    req.user = user;
    req.userRole = decoded.role;
    req.userId = decoded.uid;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({ error: "Forbidden: insufficient role" });
    }
    next();
  };
}

module.exports = {
  signToken,
  verifyToken,
  requireAuth,
  requireRole,
  modelForRole,
  ROLE_TO_MODEL,
  JWT_SECRET,
};
