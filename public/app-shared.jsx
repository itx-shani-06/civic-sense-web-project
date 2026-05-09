
// Shared UI primitives used across all three apps.

function Sidebar({ user, navItems, page, setPage, onLogout, roleLabel }) {
  const [status, setStatus] = React.useState("offline");
  React.useEffect(() => sock.subscribeStatus(setStatus), []);

  return (
    <div style={{
      width: 224, background: "oklch(22% 0.07 250)",
      display: "flex", flexDirection: "column", padding: "20px 0", flexShrink: 0,
      borderRight: "1px solid oklch(28% 0.05 250)",
    }}>
      <div style={{ padding: "0 20px 18px", borderBottom: "1px solid oklch(30% 0.05 250)", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "var(--c-accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, boxShadow: "0 4px 10px oklch(68% 0.18 52 / 0.4)" }}>⚡</div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: 14, letterSpacing: "-0.2px" }}>CivicSense</div>
            <div style={{ color: "oklch(60% 0.04 250)", fontSize: 9, letterSpacing: "0.5px", textTransform: "uppercase", marginTop: 1 }}>Civic Issue Portal</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "oklch(40% 0.06 250)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{user.name[0]}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ color: "white", fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
            <div style={{ color: "var(--c-accent)", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{roleLabel}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px 8px" }}>
        <LiveIndicator status={status} />
      </div>

      <div style={{ flex: 1, padding: "8px 12px", overflowY: "auto" }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%",
            padding: "10px 12px", borderRadius: 9, border: "none", cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif", marginBottom: 2,
            background: page === item.id ? "oklch(30% 0.06 250)" : "transparent",
            color: page === item.id ? "white" : "oklch(68% 0.04 250)",
            textAlign: "left", fontSize: 13, fontWeight: page === item.id ? 600 : 400,
            transition: "all 0.14s var(--ease)", position: "relative",
          }}
          onMouseEnter={e => { if (page !== item.id) e.currentTarget.style.background = "oklch(26% 0.05 250)"; }}
          onMouseLeave={e => { if (page !== item.id) e.currentTarget.style.background = "transparent"; }}
          >
            {page === item.id && (
              <span style={{ position: "absolute", left: -16, top: "50%", transform: "translateY(-50%)", width: 3, height: 18, borderRadius: 2, background: "var(--c-accent)" }} />
            )}
            <span style={{ fontSize: 14, width: 16, textAlign: "center" }}>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge && item.badge > 0 && (
              <span style={{ background: "var(--c-accent)", color: "white", fontSize: 10, fontWeight: 700, borderRadius: 9, padding: "1px 6px", minWidth: 16, textAlign: "center" }}>
                {item.badge > 99 ? "99+" : item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <div style={{ padding: "12px 16px 0", borderTop: "1px solid oklch(30% 0.05 250)" }}>
        <button onClick={onLogout} style={{
          display: "flex", alignItems: "center", gap: 10, width: "100%",
          padding: "9px 12px", borderRadius: 8, border: "none", cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif", background: "transparent",
          color: "oklch(60% 0.04 250)", textAlign: "left", fontSize: 13,
          transition: "all 0.14s var(--ease)",
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "oklch(26% 0.05 250)"; e.currentTarget.style.color = "white"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "oklch(60% 0.04 250)"; }}
        >
          <span>↩</span> Sign out
        </button>
      </div>
    </div>
  );
}

function LiveIndicator({ status }) {
  const isLive = status === "connected";
  const isConnecting = status === "connecting";
  const label = isLive ? "Live" : isConnecting ? "Connecting" : "Offline";
  return (
    <div className={`live-pill ${isLive ? "live" : "offline"}`} title={`Real-time updates: ${status}`}>
      <span className="live-dot" />
      <span>{label}</span>
    </div>
  );
}

function PageHeader({ title, subtitle, right, accent }) {
  return (
    <div style={{ marginBottom: 26, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
      <div>
        {accent && <div style={{ color: "var(--c-accent)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 4 }}>{accent}</div>}
        <div style={{ fontSize: 24, fontWeight: 700, color: "var(--c-ink)", letterSpacing: "-0.4px" }}>{title}</div>
        {subtitle && <div style={{ color: "var(--c-muted)", fontSize: 14, marginTop: 4 }}>{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

function StatCard({ label, value, color, bg, hint, accent }) {
  const display = useAnimatedNumber(typeof value === "number" ? value : 0);
  const out = typeof value === "number" ? display : value;
  return (
    <div className="hover-lift" style={{
      background: bg || "white", borderRadius: 14, padding: "18px 20px",
      border: "1.5px solid var(--c-border)",
      boxShadow: "var(--shadow-sm)",
      position: "relative", overflow: "hidden",
    }}>
      {accent && (
        <div style={{ position: "absolute", top: 0, right: 0, width: 60, height: 60, background: `radial-gradient(circle at top right, ${accent}22, transparent 70%)` }} />
      )}
      <div style={{ fontSize: 28, fontWeight: 700, color: color || "var(--c-ink)", letterSpacing: "-0.5px", lineHeight: 1.1 }}>{out}</div>
      <div style={{ fontSize: 12, color: "var(--c-muted)", marginTop: 4, fontWeight: 500 }}>{label}</div>
      {hint && <div style={{ fontSize: 10, color: "var(--c-muted-soft)", marginTop: 2 }}>{hint}</div>}
    </div>
  );
}

function Card({ title, sub, action, children, padded = true }) {
  return (
    <div style={{ background: "white", borderRadius: 14, padding: padded ? 20 : 0, border: "1.5px solid var(--c-border)", boxShadow: "var(--shadow-sm)" }}>
      {(title || action) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: padded ? 14 : 0, padding: padded ? 0 : "16px 20px 0" }}>
          <div>
            {title && <div style={{ fontWeight: 700, fontSize: 14, color: "var(--c-ink)" }}>{title}</div>}
            {sub && <div style={{ fontSize: 12, color: "var(--c-muted-soft)", marginTop: 2 }}>{sub}</div>}
          </div>
          {action && <button onClick={action.onClick} style={{ border: "none", background: "none", color: "oklch(55% 0.15 52)", fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, padding: 0 }}>{action.label}</button>}
        </div>
      )}
      <div style={{ padding: padded ? 0 : "0 20px 16px" }}>{children}</div>
    </div>
  );
}

function IssueRow({ issue, onClick, compact, fresh }) {
  const sm = STATUS_META[issue.status] || {};
  const catMeta = getCategoryMeta(issue.category);
  return (
    <div onClick={onClick} className={fresh ? "pulse-once" : ""} style={{
      padding: "11px 12px", borderRadius: 9,
      border: "1px solid transparent",
      cursor: "pointer", display: "flex", alignItems: "flex-start", gap: 10,
      transition: "background 0.14s var(--ease), border-color 0.14s var(--ease)",
    }}
    onMouseEnter={e => { e.currentTarget.style.background = "var(--c-canvas)"; }}
    onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
    >
      <div style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{catMeta.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--c-ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{issue.title}</div>
        {!compact && <div style={{ fontSize: 11, color: "var(--c-muted-soft)", marginTop: 2 }}>📍 {issue.location}</div>}
        <div style={{ fontSize: 11, color: "var(--c-muted-soft)", marginTop: 1 }}>{timeAgo(issue.createdAt || issue.date)}</div>
      </div>
      <Badge text={issue.status} color={sm.color} bg={sm.bg} small />
    </div>
  );
}

function IssueCard({ issue, onClick, fresh }) {
  const sm = STATUS_META[issue.status] || {};
  const pm = PRIORITY_META[issue.priority] || {};
  const catMeta = getCategoryMeta(issue.category);
  return (
    <div onClick={onClick} className={`hover-lift ${fresh ? "pulse-once" : ""}`} style={{
      background: "white", borderRadius: 12, padding: "16px 18px",
      border: "1.5px solid var(--c-border)", cursor: "pointer",
      display: "flex", alignItems: "center", gap: 14, boxShadow: "var(--shadow-sm)",
    }}>
      <div style={{ width: 42, height: 42, borderRadius: 11, background: "var(--c-canvas)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{catMeta.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--c-ink)", marginBottom: 3 }}>{issue.title}</div>
        <div style={{ fontSize: 12, color: "var(--c-muted-soft)" }}>📍 {issue.location} · {timeAgo(issue.createdAt || issue.date)}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5, flexShrink: 0 }}>
        <Badge text={issue.status} color={sm.color} bg={sm.bg} small />
        <Badge text={issue.priority} color={pm.color} bg={pm.bg} small />
      </div>
    </div>
  );
}

function Badge({ text, color, bg, small }) {
  return (
    <span className="status-pill" style={{
      padding: small ? "2px 9px" : "4px 11px",
      background: bg || "#f3f4f6",
      color: color || "#6b7280",
      fontSize: small ? 10 : 12,
    }}>{text}</span>
  );
}

function FormField({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(45% 0.04 250)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</label>
      {children}
      {hint && <div style={{ fontSize: 11, color: "var(--c-muted-soft)", marginTop: 5 }}>{hint}</div>}
    </div>
  );
}

function EmptyState({ icon = "📋", text, sub, action }) {
  return (
    <div style={{ padding: "36px 16px", textAlign: "center" }}>
      <div style={{ fontSize: 38, marginBottom: 10, animation: "float 3s ease-in-out infinite" }}>{icon}</div>
      <div style={{ fontWeight: 700, color: "var(--c-ink-soft)", marginBottom: 4, fontSize: 14 }}>{text}</div>
      {sub && <div style={{ fontSize: 13, color: "var(--c-muted-soft)" }}>{sub}</div>}
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  );
}

function SkeletonRow() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0" }}>
      <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 10 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ width: "60%", height: 12, marginBottom: 6 }} />
        <div className="skeleton" style={{ width: "40%", height: 10 }} />
      </div>
      <div className="skeleton" style={{ width: 60, height: 18, borderRadius: 9 }} />
    </div>
  );
}

function SkeletonCard() {
  return (
    <div style={{ background: "white", borderRadius: 12, padding: "16px 18px", border: "1.5px solid var(--c-border)", display: "flex", gap: 14 }}>
      <div className="skeleton" style={{ width: 42, height: 42, borderRadius: 11 }} />
      <div style={{ flex: 1 }}>
        <div className="skeleton" style={{ width: "65%", height: 14, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: "45%", height: 11 }} />
      </div>
    </div>
  );
}

function btnStyle(bg, color, outline, disabled) {
  return {
    padding: "10px 20px", borderRadius: 9, border: outline ? `1.5px solid ${color || bg}` : "none",
    background: outline ? "transparent" : bg, color: outline ? color : "white",
    fontSize: 13, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: "'DM Sans', sans-serif", opacity: disabled ? 0.5 : 1,
    transition: "transform 0.12s var(--ease), opacity 0.12s var(--ease), background 0.12s var(--ease)",
  };
}

const fieldStyle = {
  width: "100%", padding: "10px 13px", borderRadius: 9, border: "1.5px solid var(--c-border)",
  fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: "var(--c-ink)",
  background: "white", outline: "none", boxSizing: "border-box",
  transition: "border-color 0.14s var(--ease), box-shadow 0.14s var(--ease)",
};

Object.assign(window, {
  Sidebar, LiveIndicator, PageHeader, StatCard, Card,
  IssueRow, IssueCard, Badge, FormField, EmptyState,
  SkeletonRow, SkeletonCard,
  btnStyle, fieldStyle,
});
