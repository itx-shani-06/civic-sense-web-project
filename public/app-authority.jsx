
// Authority App — Dashboard with Map, All Issues, Officials

function AuthorityApp({ user, issues, freshIds, activity, setIssues, onLogout }) {
  const [page, setPage] = React.useState("dashboard");
  const [selectedIssue, setSelectedIssue] = React.useState(null);
  const [mapFilter, setMapFilter] = React.useState("All");
  useTicker(15000);

  function viewIssue(issue) { setSelectedIssue(issue); setPage("detail"); }

  const newCount = [...freshIds].length;
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▣", badge: newCount },
    { id: "allissues", label: "All Issues", icon: "≡", badge: issues.length },
    { id: "officials", label: "Officials", icon: "👥", badge: mockOfficials.length },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--c-canvas)", fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar user={user} navItems={navItems} page={page} setPage={p => { setPage(p); setSelectedIssue(null); }} onLogout={onLogout} roleLabel="Authority" />
      <div key={page} className="page-enter" style={{ flex: 1, overflowY: "auto" }}>
        {page === "dashboard" && <AuthorityDashboard issues={issues} freshIds={freshIds} activity={activity} onView={viewIssue} mapFilter={mapFilter} setMapFilter={setMapFilter} setPage={setPage} />}
        {page === "allissues" && <AllIssues issues={issues} freshIds={freshIds} onView={viewIssue} />}
        {page === "officials" && <OfficialsPage issues={issues} />}
        {page === "detail" && selectedIssue && <AuthorityIssueDetail issue={issues.find(i => i.id === selectedIssue.id) || selectedIssue} issues={issues} setIssues={setIssues} onBack={() => { setSelectedIssue(null); setPage("allissues"); }} />}
      </div>
    </div>
  );
}

function AuthorityDashboard({ issues, freshIds, activity, onView, mapFilter, setMapFilter, setPage }) {
  const counts = {
    total: issues.length,
    pending: issues.filter(i => i.status === "Pending").length,
    review: issues.filter(i => i.status === "Under Review").length,
    active: issues.filter(i => i.status === "Assigned" || i.status === "In Progress").length,
    resolved: issues.filter(i => i.status === "Resolved").length,
  };
  const urgent = issues.filter(i => i.priority === "High" && i.status !== "Resolved");

  return (
    <div style={{ padding: "30px 36px" }}>
      <PageHeader
        accent="Municipal Corporation"
        title="Authority Dashboard"
        subtitle="Real-time view of every complaint across the city"
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 22 }}>
        <StatCard label="Total Issues" value={counts.total} accent="#22c55e" />
        <StatCard label="Pending" value={counts.pending} color="#f59e0b" bg="#fffbeb" accent="#f59e0b" />
        <StatCard label="Under Review" value={counts.review} color="#3b82f6" bg="#eff6ff" accent="#3b82f6" />
        <StatCard label="In Progress" value={counts.active} color="#8b5cf6" bg="#f5f3ff" accent="#8b5cf6" />
        <StatCard label="Resolved" value={counts.resolved} color="#10b981" bg="#ecfdf5" accent="#10b981" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 18 }}>
        <div style={{ background: "white", borderRadius: 16, border: "1.5px solid var(--c-border)", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--c-border-soft)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "var(--c-ink)" }}>Issue Map · {mapFilter}</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["All", "Pending", "In Progress", "Resolved"].map(f => (
                <button key={f} onClick={() => setMapFilter(f)} style={{
                  padding: "5px 11px", borderRadius: 16,
                  border: `1.5px solid ${mapFilter === f ? "var(--c-ink)" : "oklch(88% 0.006 250)"}`,
                  background: mapFilter === f ? "var(--c-ink)" : "transparent",
                  color: mapFilter === f ? "white" : "var(--c-muted)",
                  fontSize: 11, fontWeight: 600, cursor: "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "all 0.14s var(--ease)",
                }}>{f}</button>
              ))}
            </div>
          </div>
          <CivicMap issues={issues} freshIds={freshIds} filter={mapFilter} onSelect={onView} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Card title={`Urgent (${urgent.length})`}>
            {urgent.length === 0
              ? <div style={{ fontSize: 12, color: "var(--c-muted-soft)", textAlign: "center", padding: "16px 0" }}>All urgent issues handled ✓</div>
              : urgent.slice(0, 4).map(issue => (
                <div key={issue.id} onClick={() => onView(issue)} className={freshIds.has(issue.id) ? "pulse-once" : ""} style={{
                  padding: "10px 0", borderBottom: "1px solid var(--c-border-soft)", cursor: "pointer",
                  display: "flex", alignItems: "flex-start", gap: 8,
                }}>
                  <span style={{ color: "var(--c-red)", fontSize: 10, marginTop: 4 }}>●</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--c-ink)", marginBottom: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{issue.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Badge text={issue.status} color={STATUS_META[issue.status]?.color} bg={STATUS_META[issue.status]?.bg} small />
                      <span style={{ fontSize: 10, color: "var(--c-muted-soft)" }}>{timeAgo(issue.createdAt || issue.date)}</span>
                    </div>
                  </div>
                </div>
              ))}
          </Card>

          <Card title="Live Activity" sub="Things happening right now">
            {activity.length === 0
              ? <div style={{ fontSize: 12, color: "var(--c-muted-soft)", textAlign: "center", padding: "16px 0" }}>Waiting for events…</div>
              : <div style={{ maxHeight: 260, overflowY: "auto" }}>
                  {activity.slice(0, 12).map(ev => (
                    <div key={ev.id} className="fade-in" style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--c-border-soft)", alignItems: "flex-start" }}>
                      <span style={{ fontSize: 14, marginTop: 1 }}>{ev.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, color: "var(--c-ink)", lineHeight: 1.4 }}>{ev.label}</div>
                        <div style={{ fontSize: 10, color: "var(--c-muted-soft)", marginTop: 2 }}>{timeAgo(ev.ts)}</div>
                      </div>
                    </div>
                  ))}
                </div>}
          </Card>

          <Card title="Category Breakdown">
            {CATEGORIES.map(cat => {
              const count = issues.filter(i => i.category === cat.id).length;
              const pct = issues.length > 0 ? Math.round((count / issues.length) * 100) : 0;
              return (
                <div key={cat.id} style={{ marginBottom: 9 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: "var(--c-ink-soft)", fontWeight: 500 }}>{cat.icon} {cat.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--c-ink)" }}>{count}</span>
                  </div>
                  <div style={{ height: 5, background: "oklch(93% 0.006 250)", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: pct + "%", background: "var(--c-ink)", borderRadius: 3, transition: "width 0.5s var(--ease)" }} />
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}

function CivicMap({ issues, freshIds, filter, onSelect }) {
  const filtered = filter === "All" ? issues : issues.filter(i => i.status === filter);
  const PIN_COLORS = { "Pending": "#f59e0b", "Under Review": "#3b82f6", "Assigned": "#8b5cf6", "In Progress": "#f97316", "Resolved": "#10b981" };
  const [hovered, setHovered] = React.useState(null);

  return (
    <div style={{ position: "relative", height: 360, background: "oklch(94% 0.01 255)", overflow: "hidden" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="oklch(88% 0.012 255)" strokeWidth="0.8"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="white" strokeWidth="9" strokeOpacity="0.7"/>
        <line x1="35%" y1="0" x2="35%" y2="100%" stroke="white" strokeWidth="9" strokeOpacity="0.7"/>
        <line x1="70%" y1="0" x2="70%" y2="100%" stroke="white" strokeWidth="6" strokeOpacity="0.5"/>
        <line x1="0" y1="25%" x2="100%" y2="25%" stroke="white" strokeWidth="6" strokeOpacity="0.5"/>
        <line x1="0" y1="75%" x2="100%" y2="75%" stroke="white" strokeWidth="6" strokeOpacity="0.5"/>
        <rect x="5%" y="6%" width="25%" height="16%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="38%" y="6%" width="28%" height="16%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="73%" y="6%" width="22%" height="16%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="5%" y="55%" width="25%" height="18%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="38%" y="55%" width="28%" height="18%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="73%" y="55%" width="22%" height="18%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="38%" y="28%" width="28%" height="20%" rx="6" fill="oklch(82% 0.08 145)" fillOpacity="0.5"/>
        <text x="52%" y="40%" textAnchor="middle" fontSize="10" fill="oklch(40% 0.1 145)" fontFamily="DM Sans">Central Park</text>
      </svg>

      {filtered.map(issue => {
        const isFresh = freshIds.has(issue.id);
        return (
          <div key={issue.id}
            onMouseEnter={() => setHovered(issue.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelect(issue)}
            style={{
              position: "absolute", left: issue.x + "%", top: issue.y + "%",
              transform: "translate(-50%, -100%)",
              cursor: "pointer", zIndex: hovered === issue.id ? 10 : isFresh ? 8 : 5,
              transition: "transform 0.1s var(--ease)",
            }}>
            {isFresh && (
              <span style={{
                position: "absolute", left: "50%", top: -2, transform: "translate(-50%, -50%)",
                width: 24, height: 24, borderRadius: "50%",
                background: PIN_COLORS[issue.status] || "#6b7280",
                opacity: 0.5, animation: "ping 1.5s var(--ease) infinite",
              }} />
            )}
            <div style={{
              width: 26, height: 26, borderRadius: "50% 50% 50% 0",
              transform: "rotate(-45deg)",
              background: PIN_COLORS[issue.status] || "#6b7280",
              border: "2.5px solid white",
              boxShadow: "0 3px 8px rgba(0,0,0,0.3)",
              position: "relative",
            }} />
            {hovered === issue.id && (
              <div className="fade-in" style={{
                position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)",
                background: "var(--c-ink)", color: "white", fontSize: 11,
                padding: "7px 11px", borderRadius: 8, whiteSpace: "nowrap",
                pointerEvents: "none", maxWidth: 200, textAlign: "center", lineHeight: 1.3,
                boxShadow: "var(--shadow-lg)",
              }}>
                <div style={{ fontWeight: 700 }}>{issue.title}</div>
                <div style={{ opacity: 0.75 }}>{issue.status} · {issue.priority}</div>
              </div>
            )}
          </div>
        );
      })}

      <div style={{ position: "absolute", bottom: 12, left: 14, background: "white", borderRadius: 10, padding: "8px 12px", fontSize: 10, display: "flex", gap: 12, boxShadow: "var(--shadow-md)", flexWrap: "wrap" }}>
        {Object.entries(PIN_COLORS).map(([s, c]) => (
          <span key={s} style={{ display: "flex", alignItems: "center", gap: 5, color: "oklch(40% 0.04 250)", fontWeight: 500 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: c, display: "inline-block" }} />{s}
          </span>
        ))}
      </div>

      <div style={{ position: "absolute", top: 12, right: 14, background: "white", borderRadius: 8, padding: "5px 10px", fontSize: 11, fontWeight: 600, color: "var(--c-muted)", boxShadow: "var(--shadow-sm)" }}>
        {filtered.length} pin{filtered.length !== 1 ? "s" : ""}
      </div>
    </div>
  );
}

function AllIssues({ issues, freshIds, onView }) {
  const [filter, setFilter] = React.useState("All");
  const [sort, setSort] = React.useState("date");
  const [search, setSearch] = React.useState("");

  let filtered = filter === "All" ? issues : issues.filter(i => i.status === filter);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(i =>
      i.title.toLowerCase().includes(q) ||
      i.location.toLowerCase().includes(q) ||
      (i.reportedByName || "").toLowerCase().includes(q)
    );
  }
  filtered = [...filtered].sort((a, b) => {
    if (sort === "date") return new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date);
    if (sort === "upvotes") return b.upvotes - a.upvotes;
    if (sort === "priority") return ["High","Medium","Low"].indexOf(a.priority) - ["High","Medium","Low"].indexOf(b.priority);
    return 0;
  });

  return (
    <div style={{ padding: "30px 36px" }}>
      <PageHeader title="All Issues" subtitle={`${issues.length} total complaints across all wards · ${filtered.length} matching filters`} />

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", width: 280 }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--c-muted-soft)", fontSize: 13 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, location or reporter…" style={{
            width: "100%", padding: "9px 14px 9px 34px", borderRadius: 9, border: "1.5px solid var(--c-border)",
            fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none", color: "var(--c-ink)",
          }} />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["All", ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: "6px 13px", borderRadius: 18,
              border: `1.5px solid ${filter === s ? "var(--c-ink)" : "oklch(88% 0.006 250)"}`,
              background: filter === s ? "var(--c-ink)" : "white",
              color: filter === s ? "white" : "var(--c-muted)",
              fontSize: 11, fontWeight: 600, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", transition: "all 0.14s var(--ease)",
            }}>{s}</button>
          ))}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} style={{
          padding: "8px 12px", borderRadius: 9, border: "1.5px solid var(--c-border)",
          fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: "var(--c-ink)",
          outline: "none", marginLeft: "auto", background: "white",
        }}>
          <option value="date">Sort: Newest</option>
          <option value="upvotes">Sort: Most Votes</option>
          <option value="priority">Sort: Priority</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card><EmptyState icon="🔎" text="No issues match" sub="Try clearing your search or filter" /></Card>
      ) : (
        <div style={{ background: "white", borderRadius: 14, border: "1.5px solid var(--c-border)", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 130px 110px 96px 96px", padding: "11px 18px", background: "var(--c-canvas)", borderBottom: "1px solid var(--c-border)" }}>
            {["Issue", "Location", "Status", "Priority", "Reported"].map(h => (
              <div key={h} style={{ fontSize: 11, fontWeight: 700, color: "var(--c-muted)", textTransform: "uppercase", letterSpacing: "0.4px" }}>{h}</div>
            ))}
          </div>
          {filtered.map((issue, i) => {
            const sm = STATUS_META[issue.status] || {};
            const pm = PRIORITY_META[issue.priority] || {};
            const catMeta = getCategoryMeta(issue.category);
            const isFresh = freshIds.has(issue.id);
            return (
              <div key={issue.id} onClick={() => onView(issue)} className={isFresh ? "pulse-once" : ""} style={{
                display: "grid", gridTemplateColumns: "1fr 130px 110px 96px 96px",
                padding: "13px 18px",
                borderBottom: i < filtered.length - 1 ? "1px solid var(--c-border-soft)" : "none",
                cursor: "pointer", alignItems: "center", background: "white",
                transition: "background 0.1s var(--ease)",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "oklch(97% 0.005 250)"}
                onMouseLeave={e => e.currentTarget.style.background = "white"}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 16 }}>{catMeta.icon}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--c-ink)", display: "flex", alignItems: "center", gap: 6 }}>
                        {issue.title}
                        {isFresh && <span style={{ background: "var(--c-accent)", color: "white", fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 99, letterSpacing: "0.5px" }}>NEW</span>}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--c-muted-soft)", marginTop: 1 }}>▲ {issue.upvotes} · {issue.reportedByName || "Anonymous"}</div>
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: "var(--c-muted)" }}>{issue.location}</div>
                <div><Badge text={issue.status} color={sm.color} bg={sm.bg} small /></div>
                <div><Badge text={issue.priority} color={pm.color} bg={pm.bg} small /></div>
                <div style={{ fontSize: 11, color: "var(--c-muted-soft)" }}>{timeAgo(issue.createdAt || issue.date)}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AuthorityIssueDetail({ issue, issues, setIssues, onBack }) {
  const [assignTo, setAssignTo] = React.useState(issue.assignedTo || "");
  const [newStatus, setNewStatus] = React.useState(issue.status);
  const [newPriority, setNewPriority] = React.useState(issue.priority);
  const [note, setNote] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");

  const sm = STATUS_META[issue.status] || {};
  const pm = PRIORITY_META[issue.priority] || {};
  const catMeta = getCategoryMeta(issue.category);

  async function handleSave() {
    setError("");
    setSaving(true);
    try {
      const updated = await api.updateIssue(issue.id, {
        status: newStatus,
        assignedTo: assignTo || null,
        priority: newPriority,
        note: note || undefined,
      });
      setIssues(prev => prev.map(i => i.id === issue.id ? updated : i));
      setSaved(true);
      setNote("");
      toast.success("Saved", `Issue updated · ${updated.status}`);
      setTimeout(() => setSaved(false), 2000);
      api.refreshOfficials().catch(() => {});
    } catch (err) {
      setError(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: "30px 36px", maxWidth: 880 }}>
      <button onClick={onBack} style={backButton}>← All Issues</button>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Badge text={issue.status} color={sm.color} bg={sm.bg} />
        <Badge text={issue.priority + " Priority"} color={pm.color} bg={pm.bg} />
        <Badge text={catMeta.label} color="oklch(40% 0.05 250)" bg="oklch(93% 0.006 250)" />
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "var(--c-ink)", letterSpacing: "-0.4px", marginBottom: 6 }}>{issue.title}</div>
      <div style={{ color: "var(--c-muted)", fontSize: 13, marginBottom: 22 }}>📍 {issue.location} · Reported by {issue.reportedByName || "Anonymous"} · {timeAgo(issue.createdAt || issue.date)} · ▲ {issue.upvotes} upvotes</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 18 }}>
        <div>
          <Card title="Description">
            <div style={{ fontSize: 14, color: "var(--c-ink-soft)", lineHeight: 1.7 }}>{issue.description}</div>
          </Card>

          <div style={{ marginTop: 14 }}>
            <Card title="Location on Map" sub={`📍 ${issue.location}`}>
              <div style={{ height: 180, background: "oklch(94% 0.01 255)", borderRadius: 10, position: "relative", overflow: "hidden" }}>
                <svg width="100%" height="100%">
                  <defs><pattern id="g2" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="oklch(88% 0.012 255)" strokeWidth="0.7"/></pattern></defs>
                  <rect width="100%" height="100%" fill="url(#g2)"/>
                  <line x1="0" y1="50%" x2="100%" y2="50%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
                  <line x1="40%" y1="0" x2="40%" y2="100%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
                </svg>
                <div style={{ position: "absolute", left: issue.x + "%", top: issue.y + "%", transform: "translate(-50%,-100%)" }}>
                  <div style={{ width: 22, height: 22, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: "var(--c-red)", border: "2px solid white", boxShadow: "0 2px 6px rgba(0,0,0,0.3)" }} />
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
          <Card title="Take Action">
            <FormField label="Status">
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)} style={{ ...fieldStyle, width: "100%" }}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Priority">
              <select value={newPriority} onChange={e => setNewPriority(e.target.value)} style={{ ...fieldStyle, width: "100%" }}>
                {["Low", "Medium", "High"].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </FormField>
            <FormField label="Assign Official" hint="The official will see this task instantly">
              <select value={assignTo} onChange={e => setAssignTo(e.target.value)} style={{ ...fieldStyle, width: "100%" }}>
                <option value="">— Unassigned —</option>
                {mockOfficials.map(o => (
                  <option key={o.id} value={o.id}>{o.name} ({o.department}) · {o.active} active</option>
                ))}
              </select>
            </FormField>
            {assignTo && getOfficial(assignTo) && (
              <div className="fade-in" style={{ background: "var(--c-canvas-2)", borderRadius: 10, padding: "12px 14px", marginBottom: 14, display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--c-ink)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, flexShrink: 0 }}>{getOfficial(assignTo)?.name[0]}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--c-ink)" }}>{getOfficial(assignTo)?.name}</div>
                  <div style={{ fontSize: 11, color: "var(--c-muted)" }}>{getOfficial(assignTo)?.department}</div>
                  <div style={{ fontSize: 11, color: "var(--c-muted)" }}>{getOfficial(assignTo)?.active} active · {getOfficial(assignTo)?.resolved} resolved</div>
                </div>
              </div>
            )}
            <FormField label="Internal Note">
              <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Add a note for the assigned official…" rows={3} style={{ ...fieldStyle, width: "100%", resize: "vertical", boxSizing: "border-box" }} />
            </FormField>
            {error && <div className="fade-in" style={{ background: "#fee2e2", color: "#dc2626", fontSize: 12, padding: "8px 12px", borderRadius: 6, marginBottom: 10 }}>{error}</div>}
            <button onClick={handleSave} disabled={saving} style={{ ...btnStyle("var(--c-ink)"), width: "100%", opacity: saving ? 0.7 : 1 }}>
              {saving ? "Saving…" : saved ? "✓ Saved!" : "Save Changes"}
            </button>
          </Card>

          <div style={{ marginTop: 14 }}>
            <Card title="Issue Timeline">
              {[
                { label: "Reported by citizen", time: issue.createdAt || issue.date, done: true },
                { label: "Received by authority", time: issue.createdAt || issue.date, done: true },
                { label: "Under review", done: ["Under Review","Assigned","In Progress","Resolved"].includes(issue.status) },
                { label: "Official assigned", done: ["Assigned","In Progress","Resolved"].includes(issue.status) },
                { label: "Resolved", done: issue.status === "Resolved" },
              ].map((ev, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: ev.done ? "var(--c-ink)" : "oklch(88% 0.006 250)", flexShrink: 0, marginTop: 1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "white" }}>{ev.done ? "✓" : ""}</div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: ev.done ? 600 : 400, color: ev.done ? "var(--c-ink)" : "var(--c-muted-soft)" }}>{ev.label}</div>
                    {ev.time && ev.done && <div style={{ fontSize: 10, color: "var(--c-muted-soft)" }}>{timeAgo(ev.time)}</div>}
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function OfficialsPage({ issues }) {
  return (
    <div style={{ padding: "30px 36px" }}>
      <PageHeader title="Field Officials" subtitle={`${mockOfficials.length} officials across departments`} />

      {mockOfficials.length === 0
        ? <Card><EmptyState icon="🤷" text="No officials yet" sub="Run the seed script or have a Field Official register" /></Card>
        : <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {mockOfficials.map(official => {
              const assigned = issues.filter(i => i.assignedTo === official.id && i.status !== "Resolved");
              const resolved = issues.filter(i => i.assignedTo === official.id && i.status === "Resolved");
              const isActive = assigned.length > 0;
              return (
                <div key={official.id} className="hover-lift" style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid var(--c-border)", boxShadow: "var(--shadow-sm)" }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 16 }}>
                    <div style={{ width: 50, height: 50, borderRadius: "50%", background: "var(--c-ink)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, fontWeight: 700, flexShrink: 0 }}>{official.name[0]}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: "var(--c-ink)" }}>{official.name}</div>
                      <div style={{ fontSize: 12, color: "var(--c-muted)" }}>{official.department}</div>
                      <div style={{ fontSize: 11, color: "var(--c-muted-soft)" }}>{official.phone || official.email}</div>
                    </div>
                    <Badge text={isActive ? "Active" : "Available"} color={isActive ? "var(--c-orange)" : "var(--c-green)"} bg={isActive ? "#ffedd5" : "#d1fae5"} small />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div style={{ background: "var(--c-canvas)", borderRadius: 10, padding: "11px 14px" }}>
                      <div style={{ fontSize: 22, fontWeight: 700, color: "var(--c-orange)" }}>{assigned.length}</div>
                      <div style={{ fontSize: 11, color: "var(--c-muted)" }}>Active Cases</div>
                    </div>
                    <div style={{ background: "var(--c-canvas)", borderRadius: 10, padding: "11px 14px" }}>
                      <div style={{ fontSize: 22, fontWeight: 700, color: "var(--c-green)" }}>{resolved.length}</div>
                      <div style={{ fontSize: 11, color: "var(--c-muted)" }}>Resolved</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>}
    </div>
  );
}

Object.assign(window, { AuthorityApp, CivicMap });
