
// Shared constants, API client, and utilities — exported to window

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

// Officials list — populated from API after login. Mutated in place so all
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
    const data = await this._fetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    });
    this.setToken(data.token);
    return data.user;
  },

  async register(payload) {
    const data = await this._fetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    this.setToken(data.token);
    return data.user;
  },

  async me() {
    const data = await this._fetch("/api/auth/me");
    return data.user;
  },

  logout() { this.setToken(null); },

  async listIssues() {
    const data = await this._fetch("/api/issues");
    return data.issues;
  },

  async createIssue(payload) {
    const data = await this._fetch("/api/issues", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return data.issue;
  },

  async updateIssue(id, payload) {
    const data = await this._fetch(`/api/issues/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return data.issue;
  },

  async upvoteIssue(id) {
    const data = await this._fetch(`/api/issues/${id}/upvote`, { method: "POST" });
    return data.issue;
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

function getCategoryMeta(id) {
  return CATEGORIES.find(c => c.id === id) || { label: id, icon: "📋" };
}

function getOfficial(id) {
  if (!id) return null;
  return mockOfficials.find(o => o.id === id || o.id === String(id)) || null;
}

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const d = typeof dateStr === "string" && dateStr.length === 10
    ? new Date(dateStr + "T00:00:00")
    : new Date(dateStr);
  const days = Math.floor((new Date() - d) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

Object.assign(window, {
  CATEGORIES, STATUSES, STATUS_META, PRIORITY_META,
  DEMO_ACCOUNTS, mockOfficials, api,
  getCategoryMeta, getOfficial, timeAgo,
});
