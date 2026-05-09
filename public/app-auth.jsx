
// Auth Screen — Login & Register

function AuthScreen({ onLogin }) {
  const [mode, setMode] = React.useState("login");
  const [role, setRole] = React.useState("citizen");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [showPw, setShowPw] = React.useState(false);

  const roleOptions = [
    { id: "citizen",   label: "Citizen",        desc: "Report local issues",  icon: "👤", color: "#3b82f6" },
    { id: "authority", label: "Authority",      desc: "Review & assign",      icon: "🏛", color: "#8b5cf6" },
    { id: "official",  label: "Field Official", desc: "Resolve on ground",    icon: "🔧", color: "#f97316" },
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      let user;
      if (mode === "login") {
        user = await api.login(email, password, role);
      } else {
        if (!name || !email || !password) { setError("Please fill all fields."); setLoading(false); return; }
        if (password.length < 6) { setError("Password must be at least 6 characters."); setLoading(false); return; }
        user = await api.register({ name, email, password, role });
        toast.success("Welcome to CivicSense", `Account created for ${user.name}`);
      }
      onLogin(user);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const demos = DEMO_ACCOUNTS.filter(a => a.role === role);

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--c-canvas)" }}>
      {/* Left brand panel */}
      <div style={{
        width: 460, background: "linear-gradient(155deg, oklch(22% 0.07 250) 0%, oklch(18% 0.08 260) 100%)",
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "52px 48px", flexShrink: 0, position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -120, right: -80, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle, oklch(68% 0.18 52 / 0.18), transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: -160, left: -100, width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle, oklch(50% 0.15 280 / 0.18), transparent 70%)" }} />

        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 64 }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: "var(--c-accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: "0 8px 22px oklch(68% 0.18 52 / 0.45)" }}>⚡</div>
            <div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 18, letterSpacing: "-0.3px" }}>CivicSense</div>
              <div style={{ color: "oklch(70% 0.04 250)", fontSize: 11, letterSpacing: "0.5px", textTransform: "uppercase" }}>Civic Issue Portal</div>
            </div>
          </div>
          <div style={{ color: "white", fontSize: 34, fontWeight: 700, lineHeight: 1.15, marginBottom: 18, letterSpacing: "-0.7px" }}>
            Your voice.<br />Your city.<br /><span style={{ color: "var(--c-accent)" }}>Real action.</span>
          </div>
          <div style={{ color: "oklch(72% 0.04 250)", fontSize: 15, lineHeight: 1.65, maxWidth: 340 }}>
            Report local problems, track resolutions live, and hold authorities accountable — all in one place.
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <div style={{ color: "oklch(55% 0.04 250)", fontSize: 12, marginBottom: 14, letterSpacing: "0.5px", textTransform: "uppercase", fontWeight: 600 }}>How it works</div>
          {[
            "Citizens report issues with location & photos",
            "Authorities review and assign field officials in real-time",
            "Officials resolve and close the complaint",
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--c-accent)", color: "white", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
              <div style={{ color: "oklch(78% 0.04 250)", fontSize: 13, lineHeight: 1.5 }}>{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40, overflowY: "auto" }}>
        <div style={{ width: "100%", maxWidth: 460 }} className="page-enter">
          <div style={{ display: "flex", background: "oklch(93% 0.006 250)", borderRadius: 11, padding: 4, marginBottom: 26, width: "fit-content" }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
                padding: "8px 22px", borderRadius: 8, border: "none", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 14,
                background: mode === m ? "white" : "transparent",
                color: mode === m ? "var(--c-ink)" : "var(--c-muted)",
                boxShadow: mode === m ? "var(--shadow-sm)" : "none",
                transition: "all 0.14s var(--ease)",
              }}>
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <div style={{ fontSize: 24, fontWeight: 700, color: "var(--c-ink)", marginBottom: 6, letterSpacing: "-0.4px" }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </div>
          <div style={{ color: "var(--c-muted)", fontSize: 14, marginBottom: 24 }}>
            {mode === "login" ? "Sign in to your CivicSense account" : "Join your community — start reporting issues"}
          </div>

          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "oklch(45% 0.04 250)", marginBottom: 8, letterSpacing: "0.4px", textTransform: "uppercase" }}>I am a</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {roleOptions.map(r => {
                const selected = role === r.id;
                return (
                  <button key={r.id} onClick={() => { setRole(r.id); setError(""); }} className="hover-lift" style={{
                    padding: "12px 8px", borderRadius: 11,
                    border: `2px solid ${selected ? r.color : "oklch(90% 0.006 250)"}`,
                    background: selected ? `${r.color}10` : "white",
                    cursor: "pointer", textAlign: "center",
                    fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.16s var(--ease)",
                  }}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{r.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: selected ? r.color : "oklch(30% 0.06 250)" }}>{r.label}</div>
                    <div style={{ fontSize: 10, color: "var(--c-muted-soft)", marginTop: 2 }}>{r.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <div style={{ marginBottom: 14 }}>
                <label style={authLabel}>Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" style={authInput} />
              </div>
            )}
            <div style={{ marginBottom: 14 }}>
              <label style={authLabel}>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={authInput} autoComplete="email" />
            </div>
            <div style={{ marginBottom: 22 }}>
              <label style={authLabel}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ ...authInput, paddingRight: 50 }}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", color: "var(--c-muted)",
                  cursor: "pointer", fontSize: 11, fontWeight: 600,
                  padding: "4px 8px", borderRadius: 6,
                }}>{showPw ? "Hide" : "Show"}</button>
              </div>
            </div>
            {error && (
              <div className="fade-in" style={{ background: "#fee2e2", color: "#dc2626", fontSize: 13, padding: "11px 14px", borderRadius: 9, marginBottom: 14, display: "flex", gap: 8, alignItems: "flex-start" }}>
                <span style={{ flexShrink: 0 }}>⚠</span>
                <span>{error}</span>
              </div>
            )}
            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "13px", borderRadius: 11, border: "none",
              background: "var(--c-ink)", color: "white", fontSize: 15, fontWeight: 700,
              cursor: loading ? "wait" : "pointer", letterSpacing: "-0.2px",
              opacity: loading ? 0.7 : 1, transition: "all 0.15s var(--ease)",
              fontFamily: "'DM Sans', sans-serif", boxShadow: "0 4px 14px oklch(22% 0.07 250 / 0.22)",
            }}>
              {loading ? "Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
            </button>
          </form>

          <div style={{ marginTop: 22, padding: 16, background: "oklch(95% 0.01 250)", borderRadius: 11, border: "1px solid oklch(90% 0.008 250)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "oklch(45% 0.04 250)", letterSpacing: "0.5px", textTransform: "uppercase" }}>Demo accounts ({role})</div>
              <div style={{ fontSize: 10, color: "var(--c-muted-soft)" }}>tap to autofill</div>
            </div>
            {demos.map(d => (
              <button key={d.id} onClick={() => { setEmail(d.email); setPassword(d.password); setMode("login"); setError(""); }} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                width: "100%", textAlign: "left", padding: "8px 11px", marginBottom: 5,
                borderRadius: 8, border: "1px solid oklch(88% 0.008 250)",
                background: "white", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                transition: "all 0.12s var(--ease)",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--c-accent)"; e.currentTarget.style.transform = "translateX(2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "oklch(88% 0.008 250)"; e.currentTarget.style.transform = "none"; }}
              >
                <div>
                  <span style={{ fontWeight: 600, fontSize: 13, color: "oklch(25% 0.07 250)" }}>{d.name}</span>
                  <span style={{ fontSize: 12, color: "var(--c-muted)", marginLeft: 8 }}>{d.email}</span>
                </div>
                <span style={{ color: "var(--c-muted-soft)" }}>›</span>
              </button>
            ))}
            <div style={{ fontSize: 10, color: "var(--c-muted-soft)", marginTop: 8, fontStyle: "italic" }}>
              Run <code style={{ background: "white", padding: "1px 5px", borderRadius: 3, fontSize: 10 }}>npm run seed</code> first to create them in MongoDB.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const authLabel = {
  fontSize: 11, fontWeight: 600, color: "oklch(45% 0.04 250)",
  display: "block", marginBottom: 6,
  textTransform: "uppercase", letterSpacing: "0.4px",
};

const authInput = {
  width: "100%", padding: "12px 14px", borderRadius: 10,
  border: "1.5px solid oklch(88% 0.008 250)",
  fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: "var(--c-ink)",
  background: "white", outline: "none", boxSizing: "border-box",
  transition: "border-color 0.15s var(--ease), box-shadow 0.15s var(--ease)",
};

Object.assign(window, { AuthScreen });
