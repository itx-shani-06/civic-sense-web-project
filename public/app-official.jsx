
// Field Official App — My Tasks, Task Detail, Mark Resolved

function FieldOfficialApp({ user, issues, freshIds, setIssues, onLogout }) {
  const [page, setPage] = React.useState("tasks");
  const [selectedIssue, setSelectedIssue] = React.useState(null);
  useTicker(15000);

  const myTasks = issues.filter(i => i.assignedTo === user.id);
  const active = myTasks.filter(i => i.status !== "Resolved");
  const resolved = myTasks.filter(i => i.status === "Resolved");
  const newCount = active.filter(i => freshIds.has(i.id)).length;

  const navItems = [
    { id: "tasks", label: "My Tasks", icon: "✓", badge: active.length },
    { id: "resolved", label: "Completed", icon: "★", badge: resolved.length },
  ];

  function viewTask(issue) { setSelectedIssue(issue); setPage("detail"); }

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--c-canvas)", fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar user={user} navItems={navItems} page={page} setPage={p => { setPage(p); setSelectedIssue(null); }} onLogout={onLogout} roleLabel="Field Official" />
      <div key={page} className="page-enter" style={{ flex: 1, overflowY: "auto" }}>
        {page === "tasks" && <OfficialTasks user={user} active={active} resolved={resolved} freshIds={freshIds} newCount={newCount} onView={viewTask} />}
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

function OfficialTasks({ user, active, resolved, freshIds, newCount, onView }) {
  const dept = user.department || "Municipal Department";
  return (
    <div style={{ padding: "32px 36px", maxWidth: 820 }}>
      <div className="hover-lift" style={{
        background: "linear-gradient(135deg, oklch(22% 0.07 250) 0%, oklch(28% 0.08 270) 100%)",
        borderRadius: 18, padding: "26px 30px", marginBottom: 26,
        position: "relative", overflow: "hidden",
        boxShadow: "var(--shadow-md)",
      }}>
        <div style={{ position: "absolute", top: -60, right: -50, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, oklch(68% 0.18 52 / 0.25), transparent 70%)" }} />
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ color: "var(--c-accent)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 4 }}>Field Official</div>
            <div style={{ color: "white", fontSize: 22, fontWeight: 700, letterSpacing: "-0.4px" }}>{user.name}</div>
            <div style={{ color: "oklch(70% 0.06 250)", fontSize: 13, marginTop: 3 }}>{dept}</div>
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "var(--c-accent)", fontSize: 28, fontWeight: 700 }}>
                <span className={newCount > 0 ? "count-flip" : ""} key={active.length}>{active.length}</span>
              </div>
              <div style={{ color: "oklch(65% 0.04 250)", fontSize: 11, fontWeight: 500 }}>Active</div>
            </div>
            <div style={{ width: 1, background: "oklch(32% 0.05 250)" }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "var(--c-green)", fontSize: 28, fontWeight: 700 }}>{resolved.length}</div>
              <div style={{ color: "oklch(65% 0.04 250)", fontSize: 11, fontWeight: 500 }}>Resolved</div>
            </div>
          </div>
        </div>
      </div>

      {active.length === 0 ? (
        <Card>
          <EmptyState icon="🎉" text="All caught up!" sub="No active tasks assigned. The next assignment will pop up here automatically." />
        </Card>
      ) : (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--c-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12, display: "flex", alignItems: "center", gap: 10 }}>
            <span>Active Tasks ({active.length})</span>
            {newCount > 0 && <span style={{ background: "var(--c-accent)", color: "white", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99 }}>{newCount} new</span>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {active.map(issue => <OfficialTaskCard key={issue.id} issue={issue} fresh={freshIds.has(issue.id)} onClick={() => onView(issue)} />)}
          </div>
        </div>
      )}
    </div>
  );
}

function OfficialTaskCard({ issue, fresh, onClick }) {
  const sm = STATUS_META[issue.status] || {};
  const pm = PRIORITY_META[issue.priority] || {};
  const catMeta = getCategoryMeta(issue.category);
  const isUrgent = issue.priority === "High";

  return (
    <div onClick={onClick} className={`hover-lift ${fresh ? "pulse-once" : ""}`} style={{
      background: "white", borderRadius: 14, padding: "18px 20px",
      border: `1.5px solid ${isUrgent ? "#fca5a5" : "var(--c-border)"}`,
      cursor: "pointer", position: "relative", overflow: "hidden",
      boxShadow: "var(--shadow-sm)",
    }}>
      {isUrgent && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "var(--c-red)" }} />}
      {fresh && <div style={{ position: "absolute", top: 12, right: 12, background: "var(--c-accent)", color: "white", fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99, letterSpacing: "0.5px" }}>NEW</div>}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: "var(--c-canvas)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, flexShrink: 0 }}>{catMeta.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 5, flexWrap: "wrap" }}>
            <Badge text={issue.status} color={sm.color} bg={sm.bg} small />
            <Badge text={issue.priority} color={pm.color} bg={pm.bg} small />
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--c-ink)", marginBottom: 4, letterSpacing: "-0.2px" }}>{issue.title}</div>
          <div style={{ fontSize: 12, color: "var(--c-muted)", marginBottom: 6 }}>📍 {issue.location}</div>
          <div style={{ fontSize: 12, color: "var(--c-muted-soft)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{issue.description}</div>
        </div>
        <div style={{ color: "var(--c-muted-soft)", fontSize: 18, flexShrink: 0, alignSelf: "center" }}>›</div>
      </div>
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--c-border-soft)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 11, color: "var(--c-muted-soft)" }}>Reported {timeAgo(issue.createdAt || issue.date)}</div>
        <div style={{ fontSize: 11, color: "var(--c-muted-soft)" }}>▲ {issue.upvotes} community upvotes</div>
      </div>
    </div>
  );
}

function OfficialResolved({ resolved, onView }) {
  return (
    <div style={{ padding: "32px 36px", maxWidth: 820 }}>
      <PageHeader title="Completed Tasks" subtitle="Your resolved complaints history" />
      {resolved.length === 0 ? (
        <Card><EmptyState icon="✅" text="No completed tasks yet" sub="Resolved tasks will appear here" /></Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {resolved.map(issue => {
            const catMeta = getCategoryMeta(issue.category);
            return (
              <div key={issue.id} onClick={() => onView(issue)} className="hover-lift" style={{ background: "white", borderRadius: 12, padding: "14px 18px", border: "1.5px solid var(--c-border)", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, boxShadow: "var(--shadow-sm)" }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>{catMeta.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--c-ink)" }}>{issue.title}</div>
                  <div style={{ fontSize: 11, color: "var(--c-muted-soft)", marginTop: 2 }}>📍 {issue.location} · {timeAgo(issue.updatedAt || issue.createdAt || issue.date)}</div>
                </div>
                <Badge text="Resolved" color="var(--c-green)" bg="#d1fae5" small />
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

  React.useEffect(() => {
    setStatus(issue.status);
  }, [issue.status]);

  async function handleUpdate(newStatus) {
    setError("");
    setSaving(true);
    try {
      const updated = await api.updateIssue(issue.id, { status: newStatus });
      setStatus(newStatus);
      setIssues(prev => prev.map(i => i.id === issue.id ? updated : i));
      setSaved(true);
      toast.success(`Marked ${newStatus}`, "Citizen and authority were notified.");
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
      toast.success("Remark submitted", "Visible to the citizen and the authority.");
    } catch (err) {
      setError(err.message || "Failed to submit remark");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: "32px 36px", maxWidth: 760 }}>
      <button onClick={onBack} style={backButton}>← My Tasks</button>

      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Badge text={status} color={sm.color} bg={sm.bg} />
        <Badge text={issue.priority + " Priority"} color={PRIORITY_META[issue.priority]?.color} bg={PRIORITY_META[issue.priority]?.bg} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "var(--c-ink)", letterSpacing: "-0.4px", marginBottom: 6 }}>{issue.title}</div>
      <div style={{ color: "var(--c-muted)", fontSize: 13, marginBottom: 22 }}>📍 {issue.location} · Reported by {issue.reportedByName || "Anonymous"} · {timeAgo(issue.createdAt || issue.date)}</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 290px", gap: 18 }}>
        <div>
          <Card title="Issue Details">
            <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: "var(--c-canvas)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21 }}>{catMeta.icon}</div>
              <div>
                <div style={{ fontSize: 12, color: "var(--c-muted)", marginBottom: 1 }}>Category</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--c-ink)" }}>{catMeta.label}</div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: "var(--c-ink-soft)", lineHeight: 1.8 }}>{issue.description}</div>
          </Card>

          <div style={{ marginTop: 14 }}>
            <Card title="Site Location" sub={`📍 ${issue.location}`}>
              <div style={{ height: 150, background: "oklch(94% 0.01 255)", borderRadius: 10, position: "relative", overflow: "hidden" }}>
                <svg width="100%" height="100%">
                  <defs><pattern id="g3" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="oklch(88% 0.012 255)" strokeWidth="0.7"/></pattern></defs>
                  <rect width="100%" height="100%" fill="url(#g3)"/>
                  <line x1="0" y1="50%" x2="100%" y2="50%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
                  <line x1="40%" y1="0" x2="40%" y2="100%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
                </svg>
                <div style={{ position: "absolute", left: issue.x + "%", top: issue.y + "%", transform: "translate(-50%,-100%)" }}>
                  <div style={{ width: 20, height: 20, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: "var(--c-red)", border: "2px solid white", boxShadow: "0 2px 5px rgba(0,0,0,0.3)" }} />
                </div>
              </div>
            </Card>
          </div>

          {(issue.remarks || []).length > 0 && (
            <div style={{ marginTop: 14 }}>
              <Card title={`Activity (${issue.remarks.length})`}>
                {issue.remarks.map((r, i) => (
                  <div key={i} style={{ paddingBottom: 10, marginBottom: 10, borderBottom: i < issue.remarks.length - 1 ? "1px solid var(--c-border-soft)" : "none" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "var(--c-ink)" }}>{r.byName} <span style={{ fontWeight: 500, color: "var(--c-muted-soft)", textTransform: "capitalize" }}>· {r.byRole}</span></span>
                      <span style={{ fontSize: 11, color: "var(--c-muted-soft)" }}>{timeAgo(r.at)}</span>
                    </div>
                    <div style={{ fontSize: 13, color: "var(--c-ink-soft)", lineHeight: 1.5 }}>{r.text}</div>
                  </div>
                ))}
              </Card>
            </div>
          )}
        </div>

        <div>
          <Card title="Update Status">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {["In Progress", "Resolved"].map(s => {
                const meta = STATUS_META[s];
                const isCurrent = status === s;
                return (
                  <button key={s} onClick={() => !isCurrent && !saving && handleUpdate(s)} disabled={isCurrent || saving} style={{
                    padding: "13px 14px", borderRadius: 10,
                    border: `2px solid ${isCurrent ? meta.color : "oklch(88% 0.008 250)"}`,
                    background: isCurrent ? meta.bg : "white",
                    color: isCurrent ? meta.color : "var(--c-muted)",
                    cursor: isCurrent || saving ? "default" : "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 700, fontSize: 13, textAlign: "left",
                    display: "flex", alignItems: "center", gap: 8,
                    transition: "all 0.14s var(--ease)",
                  }}>
                    <span style={{ width: 10, height: 10, borderRadius: "50%", background: isCurrent ? meta.color : "oklch(80% 0.006 250)", display: "inline-block", flexShrink: 0 }} />
                    <span>{s}</span>
                    {isCurrent && <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 600 }}>● Current</span>}
                  </button>
                );
              })}
            </div>
            {error && <div className="fade-in" style={{ marginTop: 10, fontSize: 12, color: "#dc2626", fontWeight: 600 }}>{error}</div>}
            {saved && <div className="fade-in" style={{ marginTop: 10, fontSize: 12, color: "var(--c-green)", fontWeight: 600 }}>✓ Saved successfully</div>}
          </Card>

          <div style={{ marginTop: 14 }}>
            <Card title="Field Remark">
              <textarea value={remark} onChange={e => setRemark(e.target.value)} placeholder="Note what action was taken on-site…" rows={4} style={{ ...fieldStyle, width: "100%", resize: "none", boxSizing: "border-box", fontSize: 13 }} />
              <button onClick={handleRemark} disabled={!remark.trim() || saving} style={{ ...btnStyle("var(--c-ink)"), width: "100%", marginTop: 10, opacity: !remark.trim() || saving ? 0.5 : 1 }}>
                {saving ? "Submitting…" : "Submit Remark"}
              </button>
            </Card>
          </div>

          {isResolved && (
            <div className="fade-in" style={{ background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)", borderRadius: 12, padding: 16, marginTop: 14, textAlign: "center" }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>✅</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#065f46" }}>Issue Resolved</div>
              <div style={{ fontSize: 11, color: "#047857", marginTop: 2 }}>Citizen and authority have been notified.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { FieldOfficialApp });
