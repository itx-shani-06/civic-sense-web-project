
// Constants, API client, socket client, helpers

const CATEGORIES = [
  { id: "road", label: "Road damage / potholes", icon: "⚠" },
  { id: "lights", label: "Street lights", icon: "💡" },
  { id: "garbage", label: "Garbage / sanitation", icon: "🗑" },
  { id: "water", label: "Water supply / drainage", icon: "💧" },
  { id: "encroach", label: "Encroachment", icon: "🚧" },
  { id: "property", label: "Public property damage", icon: "🏚" },
];

const STATUSES = ["Pending", "Under Review", "Assigned", "In Progress", "Resolved"];

const STATUS_META = {
  "Pending":      { color: "#f59e0b", bg: "#fef3c7", label: "Pending" },
  "Under Review": { color: "#3b82f6", bg: "#dbeafe", label: "Under Review" },
  "Assigned":     { color: "#8b5cf6", bg: "#ede9fe", label: "Assigned" },
  "In Progress":  { color: "#f97316", bg: "#ffedd5", label: "In Progress" },
  "Resolved":     { color: "#10b981", bg: "#d1fae5", label: "Resolved" },
};

const PRIORITY_META = {
  "High":   { color: "#ef4444", bg: "#fee2e2" },
  "Medium": { color: "#f59e0b", bg: "#fef3c7" },
  "Low":    { color: "#6b7280", bg: "#f3f4f6" },
};

const DEMO_ACCOUNTS = [
  { role: "citizen",   id: "demo_c0", name: "Usman",              email: "usman@email.com",        password: "pass123" },
  { role: "citizen",   id: "demo_c1", name: "Aryan Mehta",        email: "aryan@email.com",        password: "pass123" },
  { role: "citizen",   id: "demo_c2", name: "Priya Sharma",       email: "priya@email.com",        password: "pass123" },
  { role: "authority", id: "demo_a1", name: "Commissioner Verma", email: "commissioner@civis.gov", password: "admin123" },
  { role: "official",  id: "demo_o0", name: "Faiq",               email: "faiq@civis.gov",         password: "off123" },
  { role: "official",  id: "demo_o1", name: "Suresh Yadav",       email: "suresh@civis.gov",       password: "off123" },
  { role: "official",  id: "demo_o2", name: "Deepak Singh",       email: "deepak@civis.gov",       password: "off123" },
];

// Officials list — populated from API after login. Mutated in place so
// captured references stay valid.
const mockOfficials = [];

const TOKEN_KEY = "civic_token";

const api = {
  token() { return localStorage.getItem(TOKEN_KEY); },
  setToken(t) { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); },

  async _fetch(path, opts = {}) {
    const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    const t = this.token();
    if (t) headers.Authorization = `Bearer ${t}`;
    const res = await fetch(path, { ...opts, headers });
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return data;
  },

  async login(email, password, role) {
    const data = await this._fetch("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password, role }) });
    this.setToken(data.token);
    return data.user;
  },
  async register(payload) {
    const data = await this._fetch("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });
    this.setToken(data.token);
    return data.user;
  },
  async me() {
    const data = await this._fetch("/api/auth/me");
    return data.user;
  },
  logout() {
    this.setToken(null);
    sock.disconnect();
  },

  async listIssues(query = "") {
    const data = await this._fetch(`/api/issues${query ? "?" + query : ""}`);
    return data.issues;
  },
  async createIssue(payload) {
    const data = await this._fetch("/api/issues", { method: "POST", body: JSON.stringify(payload) });
    return data.issue;
  },
  async updateIssue(id, payload) {
    const data = await this._fetch(`/api/issues/${id}`, { method: "PUT", body: JSON.stringify(payload) });
    return data.issue;
  },
  async upvoteIssue(id) {
    const data = await this._fetch(`/api/issues/${id}/upvote`, { method: "POST" });
    return data.issue;
  },
  async deleteIssue(id) {
    return this._fetch(`/api/issues/${id}`, { method: "DELETE" });
  },

  async listOfficials() {
    const data = await this._fetch("/api/officials");
    return data.officials;
  },
  async refreshOfficials() {
    const list = await this.listOfficials();
    mockOfficials.length = 0;
    list.forEach((o) => mockOfficials.push(o));
    return mockOfficials;
  },
};

// ─── Socket.IO client wrapper ───────────────────────────────────
const sock = {
  s: null,
  status: "offline", // "offline" | "connecting" | "connected"
  listeners: new Set(),

  connect() {
    if (!window.io) {
      console.warn("socket.io client not loaded");
      return;
    }
    if (this.s && this.s.connected) return this.s;
    if (this.s) this.s.disconnect();

    this._set("connecting");
    const s = window.io({
      auth: { token: api.token() },
      transports: ["websocket", "polling"],
      reconnectionAttempts: 10,
      reconnectionDelay: 800,
    });
    this.s = s;

    s.on("connect", () => this._set("connected"));
    s.on("disconnect", () => this._set("offline"));
    s.on("connect_error", () => this._set("offline"));
    s.on("reconnect_attempt", () => this._set("connecting"));

    return s;
  },

  on(event, handler) {
    if (!this.s) return () => {};
    this.s.on(event, handler);
    return () => this.s && this.s.off(event, handler);
  },

  off(event, handler) {
    if (this.s) this.s.off(event, handler);
  },

  disconnect() {
    if (this.s) {
      try { this.s.disconnect(); } catch (_) {}
      this.s = null;
    }
    this._set("offline");
  },

  subscribeStatus(fn) {
    this.listeners.add(fn);
    fn(this.status);
    return () => this.listeners.delete(fn);
  },

  _set(s) {
    this.status = s;
    this.listeners.forEach((fn) => fn(s));
  },
};

// ─── Helpers ────────────────────────────────────────────────────
function getCategoryMeta(id) {
  return CATEGORIES.find(c => c.id === id) || { label: id, icon: "📋" };
}

function getOfficial(id) {
  if (!id) return null;
  return mockOfficials.find(o => o.id === id || o.id === String(id)) || null;
}

function timeAgo(dateOrStr) {
  if (!dateOrStr) return "";
  const d = typeof dateOrStr === "string" && dateOrStr.length === 10
    ? new Date(dateOrStr + "T00:00:00")
    : new Date(dateOrStr);
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 5)   return "just now";
  if (seconds < 60)  return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60)     return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)      return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1)    return "Yesterday";
  if (days < 30)     return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12)   return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

// Hook that re-renders every interval seconds — used for "X seconds ago" text
function useTicker(intervalMs = 15000) {
  const [, setT] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setT((t) => t + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}

// Hook for animated counters that smoothly tween from old value to new
function useAnimatedNumber(value, durationMs = 600) {
  const [display, setDisplay] = React.useState(value);
  const fromRef = React.useRef(value);
  const startRef = React.useRef(0);
  const rafRef = React.useRef(0);

  React.useEffect(() => {
    if (display === value) return;
    fromRef.current = display;
    startRef.current = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startRef.current) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(fromRef.current + (value - fromRef.current) * eased);
      setDisplay(current);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, durationMs]);

  return display;
}

Object.assign(window, {
  CATEGORIES, STATUSES, STATUS_META, PRIORITY_META,
  DEMO_ACCOUNTS, mockOfficials, api, sock,
  getCategoryMeta, getOfficial, timeAgo, useTicker, useAnimatedNumber,
});
