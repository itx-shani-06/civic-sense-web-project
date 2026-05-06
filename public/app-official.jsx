
// Field Official App — My Tasks, Task Detail, Mark Resolved

function FieldOfficialApp({ user, issues, setIssues, onLogout }) {
  const [page, setPage] = React.useState("tasks");
  const [selectedIssue, setSelectedIssue] = React.useState(null);

  const myTasks = issues.filter(i => i.assignedTo === user.id);
  const active = myTasks.filter(i => i.status !== "Resolved");
  const resolved = myTasks.filter(i => i.status === "Resolved");

  const navItems = [
    { id: "tasks", label: "My Tasks", icon: "✓" },
    { id: "resolved", label: "Completed", icon: "★" },
  ];

  function viewTask(issue) { setSelectedIssue(issue); setPage("detail"); }

  return (
    <div style={{ display: "flex", height: "100vh", background: "oklch(96% 0.008 250)", fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar user={user} navItems={navItems} page={page} setPage={p => { setPage(p); setSelectedIssue(null); }} onLogout={onLogout} roleLabel="Field Official" />
      <div style={{ flex: 1, overflowY: "auto" }}>
        {page === "tasks" && <OfficialTasks user={user} active={active} resolved={resolved} onView={viewTask} />}
        {page === "resolved" && <OfficialResolved resolved={resolved} onView={viewTask} />}
        {page === "detail" && selectedIssue && (
          <OfficialTaskDetail
            issue={issues.find(i => i.id === selectedIssue.id) || selectedIssue}
            issues={issues}
            setIssues={setIssues}
            onBack={() => { setSelectedIssue(null); setPage("tasks"); }}
          />
        )}
      </div>
    </div>
  );
}

function OfficialTasks({ user, active, resolved, onView }) {
  const official = getOfficial(user.id) || { department: user.department, resolved: 0 };
  return (
    <div style={{ padding: "36px 40px", maxWidth: 780 }}>
      <div style={{ background: "oklch(22% 0.07 250)", borderRadius: 16, padding: "24px 28px", marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ color: "oklch(68% 0.18 52)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Field Official</div>
          <div style={{ color: "white", fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px" }}>{user.name}</div>
          <div style={{ color: "oklch(68% 0.06 250)", fontSize: 13, marginTop: 3 }}>{official?.department || user.department || "Municipal Department"}</div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "oklch(68% 0.18 52)", fontSize: 26, fontWeight: 700 }}>{active.length}</div>
            <div style={{ color: "oklch(65% 0.04 250)", fontSize: 11 }}>Active</div>
          </div>
          <div style={{ width: 1, background: "oklch(32% 0.05 250)" }}></div>
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#10b981", fontSize: 26, fontWeight: 700 }}>{resolved.length}</div>
            <div style={{ color: "oklch(65% 0.04 250)", fontSize: 11 }}>Resolved</div>
          </div>
        </div>
      </div>

      {active.length === 0 ? (
        <div style={{ background: "white", borderRadius: 14, padding: "48px 28px", textAlign: "center", border: "1.5px solid oklch(91% 0.006 250)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
          <div style={{ fontWeight: 700, color: "oklch(22% 0.07 250)", fontSize: 16, marginBottom: 6 }}>All caught up!</div>
          <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14 }}>No active tasks assigned. Check back later.</div>
        </div>
      ) : (
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "oklch(45% 0.04 250)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>Active Tasks ({active.length})</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {active.map(issue => <OfficialTaskCard key={issue.id} issue={issue} onClick={() => onView(issue)} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function OfficialTaskCard({ issue, onClick }) {
  const sm = STATUS_META[issue.status] || {};
  const pm = PRIORITY_META[issue.priority] || {};
  const catMeta = getCategoryMeta(issue.category);
  const isUrgent = issue.priority === "High";

  return (
    <div onClick={onClick} style={{ background: "white", borderRadius: 14, padding: "18px 20px", border: `1.5px solid ${isUrgent ? "#fca5a5" : "oklch(91% 0.006 250)"}`, cursor: "pointer", transition: "box-shadow 0.15s, transform 0.1s", position: "relative", overflow: "hidden" }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}>
      {isUrgent && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "#ef4444" }}></div>}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "oklch(95% 0.008 250)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{catMeta.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 5, flexWrap: "wrap" }}>
            <Badge text={issue.status} color={sm.color} bg={sm.bg} small />
            <Badge text={issue.priority} color={pm.color} bg={pm.bg} small />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 4, letterSpacing: "-0.2px" }}>{issue.title}</div>
          <div style={{ fontSize: 12, color: "oklch(55% 0.04 250)", marginBottom: 6 }}>📍 {issue.location}</div>
          <div style={{ fontSize: 12, color: "oklch(65% 0.04 250)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{issue.description}</div>
        </div>
        <div style={{ color: "oklch(75% 0.04 250)", fontSize: 18, flexShrink: 0, alignSelf: "center" }}>›</div>
      </div>
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid oklch(94% 0.006 250)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)" }}>Reported {timeAgo(issue.date)}</div>
        <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)" }}>▲ {issue.upvotes} community upvotes</div>
      </div>
    </div>
  );
}

function OfficialResolved({ resolved, onView }) {
  return (
    <div style={{ padding: "36px 40px", maxWidth: 780 }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.3px", marginBottom: 4 }}>Completed Tasks</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginBottom: 20 }}>Your resolved complaints history</div>
      {resolved.length === 0 ? (
        <EmptyState text="No completed tasks yet" sub="Resolved tasks will appear here" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {resolved.map(issue => {
            const catMeta = getCategoryMeta(issue.category);
            return (
              <div key={issue.id} onClick={() => onView(issue)} style={{ background: "white", borderRadius: 12, padding: "14px 18px", border: "1.5px solid oklch(91% 0.006 250)", cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{catMeta.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "oklch(22% 0.07 250)" }}>{issue.title}</div>
                  <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)", marginTop: 2 }}>📍 {issue.location} · {timeAgo(issue.date)}</div>
                </div>
                <Badge text="Resolved" color="#10b981" bg="#d1fae5" small />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function OfficialTaskDetail({ issue, issues, setIssues, onBack }) {
  const [status, setStatus] = React.useState(issue.status);
  const [remark, setRemark] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const catMeta = getCategoryMeta(issue.category);
  const sm = STATUS_META[status] || {};
  const isResolved = status === "Resolved";

  async function handleUpdate(newStatus) {
    setError("");
    setSaving(true);
    try {
      const updated = await api.updateIssue(issue.id, { status: newStatus });
      setStatus(newStatus);
      setIssues(prev => prev.map(i => i.id === issue.id ? updated : i));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      api.refreshOfficials().catch(() => {});
    } catch (err) {
      setError(err.message || "Failed to update status");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemark() {
    if (!remark.trim()) return;
    setError("");
    setSaving(true);
    try {
      const updated = await api.updateIssue(issue.id, { note: remark });
      setIssues(prev => prev.map(i => i.id === issue.id ? updated : i));
      setRemark("");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message || "Failed to submit remark");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: "36px 40px", maxWidth: 700 }}>
      <button onClick={onBack} style={{ border: "none", background: "none", color: "oklch(55% 0.04 250)", fontSize: 13, cursor: "pointer", marginBottom: 20, padding: 0, display: "flex", alignItems: "center", gap: 4, fontFamily: "'DM Sans', sans-serif" }}>← My Tasks</button>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <Badge text={status} color={sm.color} bg={sm.bg} />
        <Badge text={issue.priority + " Priority"} color={PRIORITY_META[issue.priority]?.color} bg={PRIORITY_META[issue.priority]?.bg} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.3px", marginBottom: 6 }}>{issue.title}</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 13, marginBottom: 24 }}>📍 {issue.location} · Reported {timeAgo(issue.date)}</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 18 }}>
        <div>
          <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)", marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 10 }}>Issue Details</div>
            <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "oklch(95% 0.008 250)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{catMeta.icon}</div>
              <div>
                <div style={{ fontSize: 12, color: "oklch(55% 0.04 250)", marginBottom: 1 }}>Category</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "oklch(22% 0.07 250)" }}>{catMeta.label}</div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: "oklch(35% 0.04 250)", lineHeight: 1.8 }}>{issue.description}</div>
          </div>

          <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 10 }}>Site Location</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "oklch(35% 0.04 250)", marginBottom: 10 }}>📍 {issue.location}</div>
            <div style={{ height: 130, background: "oklch(94% 0.01 255)", borderRadius: 10, position: "relative", overflow: "hidden" }}>
              <svg width="100%" height="100%">
                <defs><pattern id="g3" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="oklch(88% 0.012 255)" strokeWidth="0.7"/></pattern></defs>
                <rect width="100%" height="100%" fill="url(#g3)"/>
                <line x1="0" y1="50%" x2="100%" y2="50%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
                <line x1="40%" y1="0" x2="40%" y2="100%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
              </svg>
              <div style={{ position: "absolute", left: issue.x + "%", top: issue.y + "%", transform: "translate(-50%,-100%)" }}>
                <div style={{ width: 18, height: 18, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: "#ef4444", border: "2px solid white", boxShadow: "0 2px 5px rgba(0,0,0,0.3)" }}></div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div style={{ background: "white", borderRadius: 14, padding: 20, border: "1.5px solid oklch(91% 0.006 250)", marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 16 }}>Update Status</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {["In Progress", "Resolved"].map(s => {
                const meta = STATUS_META[s];
                const isCurrent = status === s;
                return (
                  <button key={s} onClick={() => !isCurrent && !saving && handleUpdate(s)} disabled={isCurrent || saving} style={{ padding: "12px 14px", borderRadius: 10, border: `2px solid ${isCurrent ? meta.color : "oklch(88% 0.008 250)"}`, background: isCurrent ? meta.bg : "white", color: isCurrent ? meta.color : "oklch(45% 0.04 250)", cursor: isCurrent || saving ? "default" : "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, textAlign: "left", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: isCurrent ? meta.color : "oklch(80% 0.006 250)", display: "inline-block" }}></span>
                    {s}
                    {isCurrent && <span style={{ marginLeft: "auto", fontSize: 10 }}>● Current</span>}
                  </button>
                );
              })}
            </div>
            {error && <div style={{ marginTop: 10, fontSize: 12, color: "#dc2626", fontWeight: 600 }}>{error}</div>}
            {saved && <div style={{ marginTop: 10, fontSize: 12, color: "#10b981", fontWeight: 600 }}>✓ Saved successfully</div>}
          </div>

          <div style={{ background: "white", borderRadius: 14, padding: 20, border: "1.5px solid oklch(91% 0.006 250)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "oklch(22% 0.07 250)", marginBottom: 10 }}>Field Remark</div>
            <textarea value={remark} onChange={e => setRemark(e.target.value)} placeholder="Note what action was taken on-site…" rows={4} style={{ ...fieldStyle, width: "100%", resize: "none", boxSizing: "border-box", fontSize: 13 }} />
            <button onClick={handleRemark} disabled={!remark.trim() || saving} style={{ ...btnStyle("oklch(22% 0.07 250)"), width: "100%", marginTop: 10, opacity: !remark.trim() || saving ? 0.5 : 1 }}>
              {saving ? "Submitting…" : "Submit Remark"}
            </button>
          </div>

          {isResolved && (
            <div style={{ background: "#d1fae5", borderRadius: 12, padding: "14px", marginTop: 14, textAlign: "center" }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>✅</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#065f46" }}>Issue Resolved</div>
              <div style={{ fontSize: 11, color: "#047857" }}>This task is marked as complete.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { FieldOfficialApp });
