
// Auth Screen — Login & Register (talks to /api/auth)

function AuthScreen({ onLogin }) {
  const [mode, setMode] = React.useState("login");
  const [role, setRole] = React.useState("citizen");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const roleOptions = [
    { id: "citizen",   label: "Citizen",        desc: "Report local issues", icon: "👤" },
    { id: "authority", label: "Authority",      desc: "Review & assign",     icon: "🏛" },
    { id: "official",  label: "Field Official", desc: "Resolve on ground",   icon: "🔧" },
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
        if (!name || !email || !password) {
          setError("Please fill all fields.");
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          setLoading(false);
          return;
        }
        user = await api.register({ name, email, password, role });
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
    <div style={{ minHeight: "100vh", display: "flex", background: "oklch(96% 0.008 250)", fontFamily: "'DM Sans', sans-serif" }}>
      {/* Left panel */}
      <div style={{ width: 420, background: "oklch(22% 0.07 250)", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "48px 44px", flexShrink: 0 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 56 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "oklch(68% 0.18 52)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚡</div>
            <div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 17, letterSpacing: "-0.3px" }}>CivicSense</div>
              <div style={{ color: "oklch(70% 0.04 250)", fontSize: 11, letterSpacing: "0.5px", textTransform: "uppercase" }}>Civic Issue Portal</div>
            </div>
          </div>
          <div style={{ color: "white", fontSize: 30, fontWeight: 700, lineHeight: 1.2, marginBottom: 16, letterSpacing: "-0.5px" }}>
            Your voice.<br />Your city.<br />Real action.
          </div>
          <div style={{ color: "oklch(72% 0.04 250)", fontSize: 15, lineHeight: 1.6 }}>
            Report local problems, track resolutions, and hold authorities accountable — all in one place.
          </div>
        </div>
        <div>
          <div style={{ color: "oklch(55% 0.04 250)", fontSize: 12, marginBottom: 12, letterSpacing: "0.5px", textTransform: "uppercase", fontWeight: 600 }}>How it works</div>
          {["Citizens report issues with location & photos", "Authorities review and assign field officials", "Officials resolve and close the complaint"].map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "oklch(68% 0.18 52)", color: "white", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
              <div style={{ color: "oklch(75% 0.04 250)", fontSize: 13, lineHeight: 1.5 }}>{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40, overflowY: "auto" }}>
        <div style={{ width: "100%", maxWidth: 440 }}>
          <div style={{ display: "flex", background: "oklch(93% 0.006 250)", borderRadius: 10, padding: 4, marginBottom: 28, width: "fit-content" }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{ padding: "7px 22px", borderRadius: 7, border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 14, background: mode === m ? "white" : "transparent", color: mode === m ? "oklch(22% 0.07 250)" : "oklch(55% 0.04 250)", boxShadow: mode === m ? "0 1px 4px rgba(0,0,0,0.1)" : "none", transition: "all 0.15s" }}>
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 6, letterSpacing: "-0.3px" }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </div>
          <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginBottom: 24 }}>
            {mode === "login" ? "Sign in to your CivicSense account" : "Join your community — start reporting issues"}
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "oklch(45% 0.04 250)", marginBottom: 8, letterSpacing: "0.4px", textTransform: "uppercase" }}>I am a</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {roleOptions.map(r => (
                <button key={r.id} onClick={() => { setRole(r.id); setError(""); }} style={{ padding: "10px 8px", borderRadius: 10, border: `2px solid ${role === r.id ? "oklch(68% 0.18 52)" : "oklch(90% 0.006 250)"}`, background: role === r.id ? "oklch(97% 0.015 52)" : "white", cursor: "pointer", textAlign: "center", transition: "all 0.15s", fontFamily: "'DM Sans', sans-serif" }}>
                  <div style={{ fontSize: 18, marginBottom: 3 }}>{r.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: role === r.id ? "oklch(45% 0.15 52)" : "oklch(30% 0.06 250)" }}>{r.label}</div>
                  <div style={{ fontSize: 10, color: "oklch(60% 0.04 250)", marginTop: 1 }}>{r.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(45% 0.04 250)", display: "block", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" style={inputStyle} />
              </div>
            )}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(45% 0.04 250)", display: "block", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(45% 0.04 250)", display: "block", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.4px" }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={inputStyle} />
            </div>
            {error && <div style={{ background: "#fee2e2", color: "#dc2626", fontSize: 13, padding: "10px 14px", borderRadius: 8, marginBottom: 14 }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ width: "100%", padding: "13px", borderRadius: 10, border: "none", background: "oklch(22% 0.07 250)", color: "white", fontSize: 15, fontWeight: 700, cursor: "pointer", letterSpacing: "-0.2px", opacity: loading ? 0.7 : 1, transition: "opacity 0.15s", fontFamily: "'DM Sans', sans-serif" }}>
              {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div style={{ marginTop: 24, padding: 16, background: "oklch(95% 0.01 250)", borderRadius: 10, border: "1px solid oklch(90% 0.008 250)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "oklch(45% 0.04 250)", marginBottom: 10, letterSpacing: "0.5px", textTransform: "uppercase" }}>Demo accounts ({role})</div>
            {demos.map(d => (
              <button key={d.id} onClick={() => { setEmail(d.email); setPassword(d.password); setMode("login"); setError(""); }} style={{ display: "block", width: "100%", textAlign: "left", padding: "7px 10px", marginBottom: 4, borderRadius: 7, border: "1px solid oklch(88% 0.008 250)", background: "white", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: "oklch(25% 0.07 250)" }}>{d.name}</span>
                <span style={{ fontSize: 12, color: "oklch(55% 0.04 250)", marginLeft: 8 }}>{d.email}</span>
              </button>
            ))}
            <div style={{ fontSize: 10, color: "oklch(55% 0.04 250)", marginTop: 6, fontStyle: "italic" }}>
              Click any demo to autofill. Run <code>npm run seed</code> first to create them in MongoDB.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "11px 14px", borderRadius: 9, border: "1.5px solid oklch(88% 0.008 250)",
  fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: "oklch(22% 0.07 250)",
  background: "white", outline: "none", boxSizing: "border-box",
  transition: "border-color 0.15s"
};

Object.assign(window, { AuthScreen });
