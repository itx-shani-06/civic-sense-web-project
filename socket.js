const { Server } = require("socket.io");
const { verifyToken } = require("./middleware/auth");

let _io = null;

/**
 * Room scheme:
 *   "authority"          -- every authority joins this room
 *   "official:<id>"      -- one room per official (only that official)
 *   "citizen:<id>"       -- one room per citizen (only that citizen)
 *   "all"                -- broadcast to anyone connected
 */

function init(httpServer) {
  _io = new Server(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
    transports: ["websocket", "polling"],
  });

  _io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("auth"));
      const decoded = verifyToken(token);
      socket.data.uid = decoded.uid;
      socket.data.role = decoded.role;
      next();
    } catch (e) {
      next(new Error("auth"));
    }
  });

  _io.on("connection", (socket) => {
    const { uid, role } = socket.data;
    socket.join("all");
    if (role === "authority") socket.join("authority");
    else if (role === "official") socket.join(`official:${uid}`);
    else if (role === "citizen") socket.join(`citizen:${uid}`);

    socket.emit("hello", { uid, role, ts: Date.now() });
  });

  return _io;
}

function io() {
  return _io;
}

function emitIssueCreated(issue) {
  if (!_io) return;
  // Authorities see ALL incoming complaints
  _io.to("authority").emit("issue:created", issue);
  // Reporter also gets it confirmed (so the same user logged into two tabs syncs)
  if (issue.reportedBy) {
    _io.to(`citizen:${issue.reportedBy}`).emit("issue:created", issue);
  }
}

function emitIssueUpdated(issue, opts = {}) {
  if (!_io) return;
  const targets = new Set(["authority"]);
  if (issue.reportedBy) targets.add(`citizen:${issue.reportedBy}`);
  if (issue.assignedTo) targets.add(`official:${issue.assignedTo}`);
  if (opts.previousAssignedTo && opts.previousAssignedTo !== issue.assignedTo) {
    targets.add(`official:${opts.previousAssignedTo}`);
  }
  _io.to([...targets]).emit("issue:updated", issue);
}

function emitIssueDeleted(id, refs = {}) {
  if (!_io) return;
  const targets = new Set(["authority"]);
  if (refs.reportedBy) targets.add(`citizen:${refs.reportedBy}`);
  if (refs.assignedTo) targets.add(`official:${refs.assignedTo}`);
  _io.to([...targets]).emit("issue:deleted", { id });
}

function emitOfficialsChanged() {
  if (!_io) return;
  _io.to("authority").emit("officials:changed", { ts: Date.now() });
}

module.exports = {
  init,
  io,
  emitIssueCreated,
  emitIssueUpdated,
  emitIssueDeleted,
  emitOfficialsChanged,
};
