
// Citizen App — Dashboard, Submit, My Complaints, Track Status

function CitizenApp({ user, issues, freshIds, setIssues, onLogout }) {
  const [page, setPage] = React.useState("dashboard");
  const [selectedIssue, setSelectedIssue] = React.useState(null);
  useTicker(15000);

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
    { id: "myissues", label: "My Complaints", icon: "≡", badge: stats.total },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--c-canvas)", fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar user={user} navItems={navItems} page={page} setPage={p => { setPage(p); setSelectedIssue(null); }} onLogout={onLogout} roleLabel="Citizen" />
      <div key={page} className="page-enter" style={{ flex: 1, overflowY: "auto" }}>
        {page === "dashboard" && <CitizenDashboard user={user} issues={issues} myIssues={myIssues} stats={stats} freshIds={freshIds} onView={viewIssue} setPage={setPage} />}
        {page === "submit" && <SubmitIssue user={user} setIssues={setIssues} onDone={() => setPage("myissues")} />}
        {page === "myissues" && <MyIssues myIssues={myIssues} freshIds={freshIds} onView={viewIssue} />}
        {page === "detail" && selectedIssue && <IssueDetail issue={issues.find(i => i.id === selectedIssue.id) || selectedIssue} onBack={goBack} issues={issues} setIssues={setIssues} user={user} />}
      </div>
    </div>
  );
}

function CitizenDashboard({ user, issues, myIssues, stats, freshIds, onView, setPage }) {
  const recent = [...myIssues].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)).slice(0, 4);
  const allRecent = [...issues].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)).slice(0, 6);

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1000 }}>
      <PageHeader
        accent={`${user.ward || "Your ward"}`}
        title={`Good day, ${user.name.split(" ")[0]} 👋`}
        subtitle="Here's what's happening in your community"
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
        <StatCard label="Total Reported" value={stats.total} accent="#22c55e" />
        <StatCard label="Pending Review" value={stats.pending} color="#f59e0b" bg="#fffbeb" accent="#f59e0b" />
        <StatCard label="In Progress" value={stats.active} color="#8b5cf6" bg="#f5f3ff" accent="#8b5cf6" />
        <StatCard label="Resolved" value={stats.resolved} color="#10b981" bg="#ecfdf5" accent="#10b981" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <Card title="My Recent Complaints" action={{ label: "View all →", onClick: () => setPage("myissues") }}>
          {recent.length === 0
            ? <EmptyState icon="📝" text="No complaints yet" sub="Tap 'Report Issue' to get started" />
            : recent.map(issue => <IssueRow key={issue.id} issue={issue} fresh={freshIds.has(issue.id)} onClick={() => onView(issue)} />)}
        </Card>
        <Card title="Community Feed" sub="Latest issues in your area">
          {allRecent.map(issue => <IssueRow key={issue.id} issue={issue} fresh={freshIds.has(issue.id)} onClick={() => onView(issue)} compact />)}
        </Card>
      </div>

      <div onClick={() => setPage("submit")} className="hover-lift" style={{
        marginTop: 18, background: "linear-gradient(135deg, oklch(22% 0.07 250) 0%, oklch(28% 0.08 270) 100%)",
        borderRadius: 14, padding: "22px 24px", cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "var(--shadow-md)", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle, oklch(68% 0.18 52 / 0.25), transparent 70%)" }} />
        <div style={{ position: "relative" }}>
          <div style={{ color: "white", fontWeight: 700, fontSize: 16 }}>Spotted a problem?</div>
          <div style={{ color: "oklch(72% 0.04 250)", fontSize: 13, marginTop: 3 }}>Report it in seconds — we'll make sure the right people see it.</div>
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--c-accent)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 22, fontWeight: 700, flexShrink: 0, boxShadow: "0 6px 16px oklch(68% 0.18 52 / 0.4)", position: "relative" }}>+</div>
      </div>
    </div>
  );
}

function SubmitIssue({ user, setIssues, onDone }) {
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
      const newIssue = await api.createIssue({ ...form });
      // Don't manually prepend — the socket "issue:created" event will do it.
      // But guard against the socket being disconnected by adding optimistically too:
      setIssues(prev => prev.find(i => i.id === newIssue.id) ? prev : [newIssue, ...prev]);
      setSubmitted(true);
      toast.success("Complaint submitted", "The authority has been notified.");
    } catch (err) {
      setError(err.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) return (
    <div style={{ padding: "80px 40px", textAlign: "center", maxWidth: 520, margin: "0 auto" }} className="fade-in">
      <div style={{ fontSize: 64, marginBottom: 18, animation: "splash-pulse 1.6s var(--ease) 1" }}>✅</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "var(--c-ink)", marginBottom: 8, letterSpacing: "-0.4px" }}>Complaint Submitted!</div>
      <div style={{ color: "var(--c-muted)", fontSize: 15, lineHeight: 1.6, marginBottom: 28 }}>
        Your report has been logged and the municipal authority has been notified in real-time.
      </div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button onClick={onDone} style={btnStyle("var(--c-ink)")}>View My Complaints</button>
        <button onClick={() => { setSubmitted(false); setForm({ title: "", category: "", location: "", priority: "Medium", description: "" }); setStep(1); }} style={btnStyle("white", "var(--c-ink)", true)}>Report Another</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "32px 36px", maxWidth: 720 }}>
      <PageHeader title="Report an Issue" subtitle="Help improve your neighbourhood — every report matters." />

      <div style={{ display: "flex", gap: 8, marginBottom: 26, alignItems: "center" }}>
        {[1, 2].map(s => (
          <React.Fragment key={s}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                background: step >= s ? "var(--c-ink)" : "oklch(88% 0.006 250)",
                color: step >= s ? "white" : "var(--c-muted)",
                fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s var(--ease)",
              }}>{step > s ? "✓" : s}</div>
              <span style={{ fontSize: 13, color: step >= s ? "var(--c-ink)" : "var(--c-muted-soft)", fontWeight: step >= s ? 600 : 400 }}>{s === 1 ? "Issue Details" : "Location & Priority"}</span>
            </div>
            {s < 2 && <div style={{ width: 36, height: 2, background: step > s ? "var(--c-ink)" : "oklch(88% 0.006 250)", borderRadius: 2, transition: "all 0.2s var(--ease)" }} />}
          </React.Fragment>
        ))}
      </div>

      <div style={{ background: "white", borderRadius: 16, padding: 28, border: "1.5px solid var(--c-border)", boxShadow: "var(--shadow-sm)" }}>
        {step === 1 && (
          <div className="fade-in">
            <FormField label="Issue Title">
              <input value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Large pothole near market junction" style={fieldStyle} />
            </FormField>
            <FormField label="Category">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {CATEGORIES.map(c => (
                  <button key={c.id} type="button" onClick={() => set("category", c.id)} style={{
                    padding: "12px 14px", borderRadius: 10,
                    border: `2px solid ${form.category === c.id ? "var(--c-ink)" : "oklch(90% 0.006 250)"}`,
                    background: form.category === c.id ? "oklch(95% 0.01 250)" : "white",
                    cursor: "pointer", textAlign: "left",
                    display: "flex", alignItems: "center", gap: 10,
                    fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.14s var(--ease)",
                  }}>
                    <span style={{ fontSize: 18 }}>{c.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "oklch(25% 0.07 250)" }}>{c.label}</span>
                  </button>
                ))}
              </div>
            </FormField>
            <FormField label="Description">
              <textarea value={form.description} onChange={e => set("description", e.target.value)} placeholder="Describe the issue in detail — the more detail, the faster it gets resolved." rows={4} style={{ ...fieldStyle, resize: "vertical" }} />
            </FormField>
            <button onClick={() => { if (form.title && form.category) setStep(2); }} disabled={!form.title || !form.category} style={btnStyle("var(--c-ink)", null, false, !form.title || !form.category)}>Continue →</button>
          </div>
        )}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="fade-in">
            <FormField label="Location / Address">
              <input value={form.location} onChange={e => set("location", e.target.value)} placeholder="e.g. MG Road, near Bus Stop, Sector 5" style={fieldStyle} />
            </FormField>
            <FormField label="Priority">
              <div style={{ display: "flex", gap: 8 }}>
                {["Low", "Medium", "High"].map(p => (
                  <button key={p} type="button" onClick={() => set("priority", p)} style={{
                    flex: 1, padding: "11px", borderRadius: 10,
                    border: `2px solid ${form.priority === p ? PRIORITY_META[p].color : "oklch(90% 0.006 250)"}`,
                    background: form.priority === p ? PRIORITY_META[p].bg : "white",
                    color: form.priority === p ? PRIORITY_META[p].color : "var(--c-muted)",
                    cursor: "pointer", fontSize: 13, fontWeight: 600,
                    fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.14s var(--ease)",
                  }}>{p}</button>
                ))}
              </div>
            </FormField>
            <FormField label="Photos (optional)">
              <div style={{ border: "2px dashed oklch(85% 0.008 250)", borderRadius: 10, padding: 24, textAlign: "center", color: "var(--c-muted-soft)", fontSize: 13, background: "oklch(98% 0.004 250)", cursor: "pointer", transition: "all 0.14s var(--ease)" }}>
                <div style={{ fontSize: 26, marginBottom: 6 }}>📷</div>
                <div style={{ fontWeight: 600 }}>Drag photos here or click to upload</div>
                <div style={{ fontSize: 11, marginTop: 2 }}>PNG, JPG up to 5MB each</div>
              </div>
            </FormField>
            {error && (
              <div className="fade-in" style={{ background: "#fee2e2", color: "#dc2626", fontSize: 13, padding: "10px 14px", borderRadius: 9, marginBottom: 14 }}>{error}</div>
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button type="button" onClick={() => setStep(1)} style={btnStyle("white", "var(--c-ink)", true)}>← Back</button>
              <button type="submit" disabled={!form.location || submitting} style={{ ...btnStyle("var(--c-accent)"), opacity: !form.location || submitting ? 0.5 : 1 }}>
                {submitting ? "Submitting…" : "Submit Report →"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function MyIssues({ myIssues, freshIds, onView }) {
  const [filter, setFilter] = React.useState("All");
  const filtered = filter === "All" ? myIssues : myIssues.filter(i => i.status === filter);

  return (
    <div style={{ padding: "32px 36px", maxWidth: 880 }}>
      <PageHeader title="My Complaints" subtitle={`${myIssues.length} total reports submitted by you`} />

      <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
        {["All", ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: "7px 14px", borderRadius: 20,
            border: `1.5px solid ${filter === s ? "var(--c-ink)" : "oklch(88% 0.006 250)"}`,
            background: filter === s ? "var(--c-ink)" : "white",
            color: filter === s ? "white" : "var(--c-muted)",
            fontSize: 12, fontWeight: 600, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
            transition: "all 0.14s var(--ease)",
          }}>{s}</button>
        ))}
      </div>

      {filtered.length === 0
        ? <EmptyState text="No issues found" sub="Try a different filter" />
        : <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filtered.map(issue => <IssueCard key={issue.id} issue={issue} fresh={freshIds.has(issue.id)} onClick={() => onView(issue)} />)}
          </div>}
    </div>
  );
}

function IssueDetail({ issue, onBack, issues, setIssues, user }) {
  const [upvoting, setUpvoting] = React.useState(false);
  const [error, setError] = React.useState("");
  useTicker(10000);
  const sm = STATUS_META[issue.status] || {};
  const pm = PRIORITY_META[issue.priority] || {};
  const catMeta = getCategoryMeta(issue.category);
  const official = issue.assignedTo ? getOfficial(issue.assignedTo) : null;
  const statusIdx = STATUSES.indexOf(issue.status);
  const live = issues.find(i => i.id === issue.id) || issue;
  const upvoted = (live.upvotedBy || []).includes(user.id);

  async function handleUpvote() {
    if (upvoting || upvoted) return;
    setUpvoting(true);
    setError("");
    try {
      const updated = await api.upvoteIssue(issue.id);
      setIssues(prev => prev.map(i => i.id === issue.id ? updated : i));
    } catch (err) {
      setError(err.message || "Could not upvote");
    } finally {
      setUpvoting(false);
    }
  }

  return (
    <div style={{ padding: "32px 36px", maxWidth: 760 }}>
      <button onClick={onBack} style={backButton}>← Back</button>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Badge text={issue.status} color={sm.color} bg={sm.bg} />
        <Badge text={issue.priority + " Priority"} color={pm.color} bg={pm.bg} />
        <Badge text={catMeta.label} color="oklch(40% 0.05 250)" bg="oklch(93% 0.006 250)" />
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "var(--c-ink)", letterSpacing: "-0.4px", marginBottom: 6 }}>{issue.title}</div>
      <div style={{ color: "var(--c-muted)", fontSize: 13, marginBottom: 20 }}>📍 {issue.location} · Reported {timeAgo(issue.createdAt || issue.date)}</div>

      <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid var(--c-border)", marginBottom: 14, boxShadow: "var(--shadow-sm)" }}>
        <div style={{ fontSize: 14, color: "var(--c-ink)", lineHeight: 1.7 }}>{issue.description}</div>
      </div>

      <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid var(--c-border)", marginBottom: 14, boxShadow: "var(--shadow-sm)" }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: "var(--c-ink)", marginBottom: 16 }}>Resolution Progress</div>
        <div style={{ display: "flex", alignItems: "center" }}>
          {STATUSES.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%",
                  background: i <= statusIdx ? "var(--c-ink)" : "oklch(88% 0.006 250)",
                  border: "2px solid",
                  borderColor: i <= statusIdx ? "var(--c-ink)" : "oklch(82% 0.008 250)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, color: "white",
                  transition: "all 0.3s var(--ease)",
                }}>{i <= statusIdx ? "✓" : ""}</div>
                <div style={{ fontSize: 9, color: i <= statusIdx ? "var(--c-ink)" : "var(--c-muted-soft)", fontWeight: i === statusIdx ? 700 : 500, textAlign: "center", maxWidth: 64, lineHeight: 1.3 }}>{s}</div>
              </div>
              {i < STATUSES.length - 1 && <div style={{ flex: 1, height: 2, background: i < statusIdx ? "var(--c-ink)" : "oklch(88% 0.006 250)", margin: "0 4px", marginBottom: 16, transition: "background 0.3s var(--ease)" }} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {official && (
        <div style={{ background: "linear-gradient(135deg, oklch(95% 0.015 52) 0%, white 100%)", borderRadius: 14, padding: 18, border: "1.5px solid var(--c-border)", marginBottom: 14, display: "flex", gap: 14, alignItems: "center", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ width: 46, height: 46, borderRadius: "50%", background: "var(--c-ink)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 700, flexShrink: 0 }}>{official.name[0]}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: "var(--c-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px" }}>Assigned Official</div>
            <div style={{ fontWeight: 700, color: "var(--c-ink)", fontSize: 15 }}>{official.name}</div>
            <div style={{ fontSize: 12, color: "var(--c-muted)" }}>{official.department}{official.phone ? " · " + official.phone : ""}</div>
          </div>
        </div>
      )}

      {(live.remarks || []).length > 0 && (
        <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid var(--c-border)", marginBottom: 14, boxShadow: "var(--shadow-sm)" }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: "var(--c-ink)", marginBottom: 12 }}>Updates</div>
          {(live.remarks || []).map((r, i) => (
            <div key={i} style={{ paddingBottom: 10, marginBottom: 10, borderBottom: i < live.remarks.length - 1 ? "1px solid var(--c-border-soft)" : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--c-ink)" }}>{r.byName} <span style={{ fontWeight: 500, color: "var(--c-muted-soft)", textTransform: "capitalize" }}>· {r.byRole}</span></span>
                <span style={{ fontSize: 11, color: "var(--c-muted-soft)" }}>{timeAgo(r.at)}</span>
              </div>
              <div style={{ fontSize: 13, color: "var(--c-ink-soft)", lineHeight: 1.5 }}>{r.text}</div>
            </div>
          ))}
        </div>
      )}

      {error && <div style={{ background: "#fee2e2", color: "#dc2626", fontSize: 13, padding: "10px 14px", borderRadius: 8, marginBottom: 12 }}>{error}</div>}

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={handleUpvote} disabled={upvoted || upvoting} style={{
          ...btnStyle(upvoted ? "var(--c-accent-bg)" : "white", upvoted ? "var(--c-accent)" : "var(--c-ink)", true),
          display: "flex", alignItems: "center", gap: 6,
          borderColor: upvoted ? "var(--c-accent)" : "var(--c-ink)",
        }}>
          <span style={{ fontSize: 12 }}>▲</span>
          <span>{live.upvotes ?? issue.upvotes} {upvoted ? "Upvoted" : "Upvote"}</span>
        </button>
        <button style={{ ...btnStyle("white", "var(--c-ink)", true) }}>Share</button>
      </div>
    </div>
  );
}

const backButton = {
  border: "none", background: "none", color: "var(--c-muted)",
  fontSize: 13, cursor: "pointer", marginBottom: 20, padding: 0,
  display: "flex", alignItems: "center", gap: 4,
  fontFamily: "'DM Sans', sans-serif",
};

Object.assign(window, { CitizenApp, backButton });
