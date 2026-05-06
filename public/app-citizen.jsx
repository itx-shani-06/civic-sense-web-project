
// Citizen App — Dashboard, Submit, My Complaints, Track Status

function CitizenApp({ user, issues, setIssues, onLogout }) {
  const [page, setPage] = React.useState("dashboard");
  const [selectedIssue, setSelectedIssue] = React.useState(null);

  const myIssues = issues.filter(i => i.reportedBy === user.id);
  const stats = {
    total: myIssues.length,
    pending: myIssues.filter(i => i.status === "Pending" || i.status === "Under Review").length,
    active: myIssues.filter(i => i.status === "Assigned" || i.status === "In Progress").length,
    resolved: myIssues.filter(i => i.status === "Resolved").length,
  };

  function viewIssue(issue) { setSelectedIssue(issue); setPage("detail"); }
  function goBack() { setSelectedIssue(null); setPage("dashboard"); }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▣" },
    { id: "submit", label: "Report Issue", icon: "+" },
    { id: "myissues", label: "My Complaints", icon: "≡" },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: "oklch(96% 0.008 250)", fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar user={user} navItems={navItems} page={page} setPage={p => { setPage(p); setSelectedIssue(null); }} onLogout={onLogout} roleLabel="Citizen" />
      <div style={{ flex: 1, overflowY: "auto" }}>
        {page === "dashboard" && <CitizenDashboard user={user} issues={issues} myIssues={myIssues} stats={stats} onView={viewIssue} setPage={setPage} />}
        {page === "submit" && <SubmitIssue user={user} issues={issues} setIssues={setIssues} onDone={() => setPage("myissues")} />}
        {page === "myissues" && <MyIssues myIssues={myIssues} onView={viewIssue} />}
        {page === "detail" && selectedIssue && <IssueDetail issue={issues.find(i => i.id === selectedIssue.id) || selectedIssue} onBack={goBack} issues={issues} setIssues={setIssues} />}
      </div>
    </div>
  );
}

function CitizenDashboard({ user, issues, myIssues, stats, onView, setPage }) {
  const recent = [...myIssues].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);
  const allRecent = [...issues].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  return (
    <div style={{ padding: "36px 40px", maxWidth: 900 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.4px" }}>Good morning, {user.name.split(" ")[0]} 👋</div>
        <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginTop: 3 }}>{user.ward || "Ward 5"} · CivicSense Civic Portal</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 32 }}>
        {[
          { label: "Total Reported", value: stats.total, color: "oklch(22% 0.07 250)", bg: "white" },
          { label: "Pending Review", value: stats.pending, color: "#f59e0b", bg: "#fffbeb" },
          { label: "In Progress", value: stats.active, color: "#8b5cf6", bg: "#f5f3ff" },
          { label: "Resolved", value: stats.resolved, color: "#10b981", bg: "#ecfdf5" },
        ].map((s, i) => (
          <div key={i} style={{ background: s.bg, borderRadius: 14, padding: "18px 20px", border: "1.5px solid oklch(91% 0.006 250)" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "oklch(55% 0.04 250)", marginTop: 3, fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card title="My Recent Complaints" action={{ label: "View all →", onClick: () => setPage("myissues") }}>
          {recent.length === 0 ? <EmptyState text="No complaints yet" sub="Tap 'Report Issue' to get started" /> :
            recent.map(issue => <IssueRow key={issue.id} issue={issue} onClick={() => onView(issue)} />)}
        </Card>
        <Card title="Community Feed" sub="Latest issues in your area">
          {allRecent.map(issue => <IssueRow key={issue.id} issue={issue} onClick={() => onView(issue)} compact />)}
        </Card>
      </div>

      <div onClick={() => setPage("submit")} style={{ marginTop: 20, background: "oklch(22% 0.07 250)", borderRadius: 14, padding: "20px 24px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ color: "white", fontWeight: 700, fontSize: 16 }}>Spotted a problem?</div>
          <div style={{ color: "oklch(70% 0.04 250)", fontSize: 13, marginTop: 2 }}>Report it in seconds — we'll make sure the right people see it.</div>
        </div>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: "oklch(68% 0.18 52)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 22, fontWeight: 700, flexShrink: 0 }}>+</div>
      </div>
    </div>
  );
}

function SubmitIssue({ user, issues, setIssues, onDone }) {
  const [form, setForm] = React.useState({ title: "", category: "", location: "", priority: "Medium", description: "" });
  const [step, setStep] = React.useState(1);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const newIssue = await api.createIssue({
        title: form.title,
        category: form.category,
        description: form.description,
        location: form.location,
        priority: form.priority,
      });
      setIssues(prev => [newIssue, ...prev]);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) return (
    <div style={{ padding: "80px 40px", textAlign: "center", maxWidth: 500, margin: "0 auto" }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 8 }}>Complaint Submitted!</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 15, lineHeight: 1.6, marginBottom: 28 }}>Your report has been logged. The municipal authority will review it and take action shortly.</div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button onClick={onDone} style={btnStyle("oklch(22% 0.07 250)")}>View My Complaints</button>
        <button onClick={() => { setSubmitted(false); setForm({ title: "", category: "", location: "", priority: "Medium", description: "" }); setStep(1); }} style={btnStyle("white", "oklch(22% 0.07 250)", true)}>Report Another</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "36px 40px", maxWidth: 640 }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 4, letterSpacing: "-0.3px" }}>Report an Issue</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginBottom: 28 }}>Help improve your neighbourhood — every report matters.</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
        {[1, 2].map(s => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", background: step >= s ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)", color: step >= s ? "white" : "oklch(55% 0.04 250)", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{s}</div>
            <span style={{ fontSize: 13, color: step >= s ? "oklch(22% 0.07 250)" : "oklch(60% 0.04 250)", fontWeight: step >= s ? 600 : 400 }}>{s === 1 ? "Issue Details" : "Location & Priority"}</span>
            {s < 2 && <div style={{ width: 32, height: 2, background: step > s ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)", borderRadius: 2 }}></div>}
          </div>
        ))}
      </div>

      <div style={{ background: "white", borderRadius: 16, padding: "28px", border: "1.5px solid oklch(91% 0.006 250)" }}>
        {step === 1 && (
          <div>
            <FormField label="Issue Title">
              <input value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Large pothole near market junction" style={fieldStyle} />
            </FormField>
            <FormField label="Category">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {CATEGORIES.map(c => (
                  <button key={c.id} type="button" onClick={() => set("category", c.id)} style={{ padding: "10px 12px", borderRadius: 9, border: `2px solid ${form.category === c.id ? "oklch(22% 0.07 250)" : "oklch(90% 0.006 250)"}`, background: form.category === c.id ? "oklch(95% 0.01 250)" : "white", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 8, fontFamily: "'DM Sans', sans-serif" }}>
                    <span style={{ fontSize: 16 }}>{c.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "oklch(25% 0.07 250)" }}>{c.label}</span>
                  </button>
                ))}
              </div>
            </FormField>
            <FormField label="Description">
              <textarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Describe the issue in detail — the more detail, the faster it gets resolved." rows={4} style={{ ...fieldStyle, resize: "vertical" }} />
            </FormField>
            <button onClick={() => { if (form.title && form.category) setStep(2); }} style={btnStyle("oklch(22% 0.07 250)", null, false, !form.title || !form.category)}>Continue →</button>
          </div>
        )}
        {step === 2 && (
          <form onSubmit={handleSubmit}>
            <FormField label="Location / Address">
              <input value={form.location} onChange={e => set("location", e.target.value)} placeholder="e.g. MG Road, near Bus Stop, Sector 5" style={fieldStyle} />
            </FormField>
            <FormField label="Priority">
              <div style={{ display: "flex", gap: 8 }}>
                {["Low", "Medium", "High"].map(p => (
                  <button key={p} type="button" onClick={() => set("priority", p)} style={{ flex: 1, padding: "10px", borderRadius: 9, border: `2px solid ${form.priority === p ? PRIORITY_META[p].color : "oklch(90% 0.006 250)"}`, background: form.priority === p ? PRIORITY_META[p].bg : "white", color: form.priority === p ? PRIORITY_META[p].color : "oklch(50% 0.04 250)", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>{p}</button>
                ))}
              </div>
            </FormField>
            <FormField label="Photos (optional)">
              <div style={{ border: "2px dashed oklch(85% 0.008 250)", borderRadius: 10, padding: "24px", textAlign: "center", color: "oklch(60% 0.04 250)", fontSize: 13, background: "oklch(98% 0.004 250)", cursor: "pointer" }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>📷</div>
                <div style={{ fontWeight: 600 }}>Drag photos here or click to upload</div>
                <div style={{ fontSize: 12, marginTop: 2 }}>PNG, JPG up to 5MB each</div>
              </div>
            </FormField>
            {error && <div style={{ background: "#fee2e2", color: "#dc2626", fontSize: 13, padding: "10px 14px", borderRadius: 8, marginBottom: 14 }}>{error}</div>}
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button type="button" onClick={() => setStep(1)} style={btnStyle("white", "oklch(22% 0.07 250)", true)}>← Back</button>
              <button type="submit" disabled={!form.location || submitting} style={{ ...btnStyle("oklch(68% 0.18 52)"), opacity: !form.location || submitting ? 0.5 : 1 }}>
                {submitting ? "Submitting…" : "Submit Report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function MyIssues({ myIssues, onView }) {
  const [filter, setFilter] = React.useState("All");
  const filtered = filter === "All" ? myIssues : myIssues.filter(i => i.status === filter);
  return (
    <div style={{ padding: "36px 40px", maxWidth: 800 }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.3px", marginBottom: 4 }}>My Complaints</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginBottom: 20 }}>{myIssues.length} total reports submitted by you</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["All", ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: "6px 14px", borderRadius: 20, border: `1.5px solid ${filter === s ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)"}`, background: filter === s ? "oklch(22% 0.07 250)" : "white", color: filter === s ? "white" : "oklch(50% 0.04 250)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>{s}</button>
        ))}
      </div>
      {filtered.length === 0 ? <EmptyState text="No issues found" sub="Try a different filter" /> :
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map(issue => <IssueCard key={issue.id} issue={issue} onClick={() => onView(issue)} />)}
        </div>}
    </div>
  );
}

function IssueDetail({ issue, onBack, issues, setIssues }) {
  const [upvoting, setUpvoting] = React.useState(false);
  const [error, setError] = React.useState("");
  const sm = STATUS_META[issue.status] || {};
  const pm = PRIORITY_META[issue.priority] || {};
  const catMeta = getCategoryMeta(issue.category);
  const official = issue.assignedTo ? getOfficial(issue.assignedTo) : null;
  const statusIdx = STATUSES.indexOf(issue.status);
  const live = issues.find(i => i.id === issue.id) || issue;

  async function handleUpvote() {
    if (upvoting) return;
    setUpvoting(true);
    setError("");
    try {
      const updated = await api.upvoteIssue(issue.id);
      setIssues(prev => prev.map(i => i.id === issue.id ? updated : i));
    } catch (err) {
      setError(err.message || "Could not upvote");
      setUpvoting(false);
    }
  }

  return (
    <div style={{ padding: "36px 40px", maxWidth: 720 }}>
      <button onClick={onBack} style={{ border: "none", background: "none", color: "oklch(55% 0.04 250)", fontSize: 13, cursor: "pointer", marginBottom: 20, padding: 0, display: "flex", alignItems: "center", gap: 4, fontFamily: "'DM Sans', sans-serif" }}>← Back</button>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Badge text={issue.status} color={sm.color} bg={sm.bg} />
        <Badge text={issue.priority + " Priority"} color={pm.color} bg={pm.bg} />
        <Badge text={catMeta.label} color="oklch(40% 0.05 250)" bg="oklch(93% 0.006 250)" />
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.3px", marginBottom: 6 }}>{issue.title}</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 13, marginBottom: 20 }}>📍 {issue.location} · Reported {timeAgo(issue.date)}</div>
      <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)", marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: "oklch(22% 0.07 250)", lineHeight: 1.7 }}>{issue.description}</div>
      </div>

      <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)", marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: "oklch(22% 0.07 250)", marginBottom: 16 }}>Resolution Progress</div>
        <div style={{ display: "flex", alignItems: "center" }}>
          {STATUSES.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: i <= statusIdx ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)", border: "2px solid", borderColor: i <= statusIdx ? "oklch(22% 0.07 250)" : "oklch(82% 0.008 250)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "white" }}>{i <= statusIdx ? "✓" : ""}</div>
                <div style={{ fontSize: 9, color: i <= statusIdx ? "oklch(22% 0.07 250)" : "oklch(65% 0.04 250)", fontWeight: i === statusIdx ? 700 : 500, textAlign: "center", maxWidth: 64, lineHeight: 1.3 }}>{s}</div>
              </div>
              {i < STATUSES.length - 1 && <div style={{ flex: 1, height: 2, background: i < statusIdx ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)", margin: "0 2px", marginBottom: 16 }}></div>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {official && (
        <div style={{ background: "oklch(95% 0.01 250)", borderRadius: 14, padding: 18, border: "1.5px solid oklch(88% 0.01 250)", marginBottom: 16, display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: "oklch(22% 0.07 250)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, flexShrink: 0 }}>{official.name[0]}</div>
          <div>
            <div style={{ fontSize: 11, color: "oklch(55% 0.04 250)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Assigned Official</div>
            <div style={{ fontWeight: 700, color: "oklch(22% 0.07 250)", fontSize: 14 }}>{official.name}</div>
            <div style={{ fontSize: 12, color: "oklch(55% 0.04 250)" }}>{official.department}{official.phone ? " · " + official.phone : ""}</div>
          </div>
        </div>
      )}

      {error && <div style={{ background: "#fee2e2", color: "#dc2626", fontSize: 13, padding: "10px 14px", borderRadius: 8, marginBottom: 12 }}>{error}</div>}

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={handleUpvote} style={{ ...btnStyle("white", "oklch(22% 0.07 250)", true), display: "flex", alignItems: "center", gap: 6 }}>
          <span>▲</span><span>{live.upvotes ?? issue.upvotes} Upvotes</span>
        </button>
        <button style={{ ...btnStyle("white", "oklch(22% 0.07 250)", true) }}>Share</button>
      </div>
    </div>
  );
}

// ─── Shared sub-components ───────────────────────────────────────────────────

function Sidebar({ user, navItems, page, setPage, onLogout, roleLabel }) {
  return (
    <div style={{ width: 220, background: "oklch(22% 0.07 250)", display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
      <div style={{ padding: "0 20px 20px", borderBottom: "1px solid oklch(30% 0.05 250)", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: "oklch(68% 0.18 52)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚡</div>
          <div style={{ color: "white", fontWeight: 700, fontSize: 14 }}>CivicSense</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "oklch(40% 0.06 250)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>{user.name[0]}</div>
          <div>
            <div style={{ color: "white", fontSize: 12, fontWeight: 600, maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
            <div style={{ color: "oklch(68% 0.18 52)", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>{roleLabel}</div>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, padding: "8px 12px" }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", marginBottom: 2, background: page === item.id ? "oklch(30% 0.06 250)" : "transparent", color: page === item.id ? "white" : "oklch(65% 0.04 250)", textAlign: "left", fontSize: 13, fontWeight: page === item.id ? 600 : 400, transition: "all 0.12s" }}>
            <span style={{ fontSize: 14, width: 16, textAlign: "center" }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
      <div style={{ padding: "12px 12px 0", borderTop: "1px solid oklch(30% 0.05 250)" }}>
        <button onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", background: "transparent", color: "oklch(55% 0.04 250)", textAlign: "left", fontSize: 13 }}>
          <span>↩</span> Sign out
        </button>
      </div>
    </div>
  );
}

function Card({ title, sub, action, children }) {
  return (
    <div style={{ background: "white", borderRadius: 14, padding: "20px", border: "1.5px solid oklch(91% 0.006 250)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: "oklch(22% 0.07 250)" }}>{title}</div>
          {sub && <div style={{ fontSize: 12, color: "oklch(60% 0.04 250)", marginTop: 2 }}>{sub}</div>}
        </div>
        {action && <button onClick={action.onClick} style={{ border: "none", background: "none", color: "oklch(55% 0.15 52)", fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, padding: 0 }}>{action.label}</button>}
      </div>
      {children}
    </div>
  );
}

function IssueRow({ issue, onClick, compact }) {
  const sm = STATUS_META[issue.status] || {};
  const catMeta = getCategoryMeta(issue.category);
  return (
    <div onClick={onClick} style={{ padding: "10px 0", borderBottom: "1px solid oklch(93% 0.006 250)", cursor: "pointer", display: "flex", alignItems: "flex-start", gap: 10 }}>
      <div style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{catMeta.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "oklch(22% 0.07 250)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{issue.title}</div>
        {!compact && <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)", marginTop: 2 }}>📍 {issue.location}</div>}
        <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)", marginTop: 1 }}>{timeAgo(issue.date)}</div>
      </div>
      <Badge text={issue.status} color={sm.color} bg={sm.bg} small />
    </div>
  );
}

function IssueCard({ issue, onClick }) {
  const sm = STATUS_META[issue.status] || {};
  const pm = PRIORITY_META[issue.priority] || {};
  const catMeta = getCategoryMeta(issue.category);
  return (
    <div onClick={onClick} style={{ background: "white", borderRadius: 12, padding: "16px 18px", border: "1.5px solid oklch(91% 0.006 250)", cursor: "pointer", display: "flex", alignItems: "center", gap: 14, transition: "box-shadow 0.15s" }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: "oklch(95% 0.008 250)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{catMeta.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "oklch(22% 0.07 250)", marginBottom: 3 }}>{issue.title}</div>
        <div style={{ fontSize: 12, color: "oklch(60% 0.04 250)" }}>📍 {issue.location} · {timeAgo(issue.date)}</div>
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
    <span style={{ display: "inline-block", padding: small ? "2px 8px" : "4px 10px", borderRadius: 20, background: bg || "#f3f4f6", color: color || "#6b7280", fontSize: small ? 10 : 12, fontWeight: 700, whiteSpace: "nowrap" }}>{text}</span>
  );
}

function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(45% 0.04 250)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</label>
      {children}
    </div>
  );
}

function EmptyState({ text, sub }) {
  return (
    <div style={{ padding: "30px 0", textAlign: "center" }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
      <div style={{ fontWeight: 600, color: "oklch(40% 0.04 250)", marginBottom: 4 }}>{text}</div>
      {sub && <div style={{ fontSize: 13, color: "oklch(60% 0.04 250)" }}>{sub}</div>}
    </div>
  );
}

function btnStyle(bg, color, outline, disabled) {
  return {
    padding: "10px 20px", borderRadius: 9, border: outline ? `1.5px solid ${color || bg}` : "none",
    background: outline ? "transparent" : bg, color: outline ? color : "white",
    fontSize: 13, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: "'DM Sans', sans-serif", opacity: disabled ? 0.5 : 1, transition: "opacity 0.15s",
  };
}

const fieldStyle = {
  width: "100%", padding: "10px 13px", borderRadius: 9, border: "1.5px solid oklch(88% 0.008 250)",
  fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: "oklch(22% 0.07 250)",
  background: "white", outline: "none", boxSizing: "border-box",
};

Object.assign(window, {
  CitizenApp, Sidebar, Card, IssueRow, IssueCard, Badge, FormField, EmptyState, btnStyle, fieldStyle
});
