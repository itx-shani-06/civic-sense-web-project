
// Authority App — Dashboard with Map, All Issues, Assign Officials

function AuthorityApp({ user, issues, setIssues, onLogout }) {
  const [page, setPage] = React.useState("dashboard");
  const [selectedIssue, setSelectedIssue] = React.useState(null);
  const [mapFilter, setMapFilter] = React.useState("All");

  function viewIssue(issue) { setSelectedIssue(issue); setPage("detail"); }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▣" },
    { id: "allissues", label: "All Issues", icon: "≡" },
    { id: "officials", label: "Officials", icon: "👥" },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: "oklch(96% 0.008 250)", fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar user={user} navItems={navItems} page={page} setPage={p => { setPage(p); setSelectedIssue(null); }} onLogout={onLogout} roleLabel="Authority" />
      <div style={{ flex: 1, overflowY: "auto" }}>
        {page === "dashboard" && <AuthorityDashboard issues={issues} onView={viewIssue} mapFilter={mapFilter} setMapFilter={setMapFilter} setPage={setPage} />}
        {page === "allissues" && <AllIssues issues={issues} onView={viewIssue} />}
        {page === "officials" && <OfficialsPage issues={issues} />}
        {page === "detail" && selectedIssue && <AuthorityIssueDetail issue={issues.find(i => i.id === selectedIssue.id) || selectedIssue} issues={issues} setIssues={setIssues} onBack={() => { setSelectedIssue(null); setPage("allissues"); }} />}
      </div>
    </div>
  );
}

function AuthorityDashboard({ issues, onView, mapFilter, setMapFilter, setPage }) {
  const counts = {
    total: issues.length,
    pending: issues.filter(i => i.status === "Pending").length,
    review: issues.filter(i => i.status === "Under Review").length,
    active: issues.filter(i => i.status === "Assigned" || i.status === "In Progress").length,
    resolved: issues.filter(i => i.status === "Resolved").length,
  };
  const urgent = issues.filter(i => i.priority === "High" && i.status !== "Resolved");

  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.4px" }}>Authority Dashboard</div>
        <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginTop: 2 }}>Municipal Corporation · All Wards Overview</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Total Issues", value: counts.total, color: "oklch(22% 0.07 250)", bg: "white" },
          { label: "Pending", value: counts.pending, color: "#f59e0b", bg: "#fffbeb" },
          { label: "Under Review", value: counts.review, color: "#3b82f6", bg: "#eff6ff" },
          { label: "In Progress", value: counts.active, color: "#8b5cf6", bg: "#f5f3ff" },
          { label: "Resolved", value: counts.resolved, color: "#10b981", bg: "#ecfdf5" },
        ].map((s, i) => (
          <div key={i} style={{ background: s.bg, borderRadius: 12, padding: "16px 18px", border: "1.5px solid oklch(91% 0.006 250)" }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "oklch(55% 0.04 250)", marginTop: 2, fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 18 }}>
        <div style={{ background: "white", borderRadius: 16, border: "1.5px solid oklch(91% 0.006 250)", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid oklch(93% 0.006 250)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "oklch(22% 0.07 250)" }}>Issue Map</div>
            <div style={{ display: "flex", gap: 6 }}>
              {["All", "Pending", "In Progress", "Resolved"].map(f => (
                <button key={f} onClick={() => setMapFilter(f)} style={{ padding: "4px 10px", borderRadius: 16, border: `1.5px solid ${mapFilter === f ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)"}`, background: mapFilter === f ? "oklch(22% 0.07 250)" : "transparent", color: mapFilter === f ? "white" : "oklch(55% 0.04 250)", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>{f}</button>
              ))}
            </div>
          </div>
          <CivicMap issues={issues} filter={mapFilter} onSelect={onView} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ background: "white", borderRadius: 14, border: "1.5px solid oklch(91% 0.006 250)", padding: "16px 18px" }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "oklch(22% 0.07 250)", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: "#ef4444" }}>●</span> Urgent ({urgent.length})
            </div>
            {urgent.length === 0 ? <div style={{ fontSize: 12, color: "oklch(60% 0.04 250)", textAlign: "center", padding: "12px 0" }}>All urgent issues handled ✓</div> :
              urgent.slice(0, 4).map(issue => (
                <div key={issue.id} onClick={() => onView(issue)} style={{ padding: "9px 0", borderBottom: "1px solid oklch(94% 0.006 250)", cursor: "pointer" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "oklch(22% 0.07 250)", marginBottom: 2 }}>{issue.title}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Badge text={issue.status} color={STATUS_META[issue.status]?.color} bg={STATUS_META[issue.status]?.bg} small />
                    <span style={{ fontSize: 10, color: "oklch(60% 0.04 250)" }}>{timeAgo(issue.date)}</span>
                  </div>
                </div>
              ))}
          </div>
          <div style={{ background: "white", borderRadius: 14, border: "1.5px solid oklch(91% 0.006 250)", padding: "16px 18px" }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "oklch(22% 0.07 250)", marginBottom: 12 }}>Category Breakdown</div>
            {CATEGORIES.map(cat => {
              const count = issues.filter(i => i.category === cat.id).length;
              const pct = issues.length > 0 ? Math.round((count / issues.length) * 100) : 0;
              return (
                <div key={cat.id} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: "oklch(35% 0.05 250)", fontWeight: 500 }}>{cat.icon} {cat.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "oklch(22% 0.07 250)" }}>{count}</span>
                  </div>
                  <div style={{ height: 5, background: "oklch(93% 0.006 250)", borderRadius: 3 }}>
                    <div style={{ height: "100%", width: pct + "%", background: "oklch(22% 0.07 250)", borderRadius: 3 }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function CivicMap({ issues, filter, onSelect }) {
  const filtered = filter === "All" ? issues : issues.filter(i => i.status === filter);
  const PIN_COLORS = { "Pending": "#f59e0b", "Under Review": "#3b82f6", "Assigned": "#8b5cf6", "In Progress": "#f97316", "Resolved": "#10b981" };
  const [hovered, setHovered] = React.useState(null);

  return (
    <div style={{ position: "relative", height: 320, background: "oklch(94% 0.01 255)", overflow: "hidden" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="oklch(88% 0.012 255)" strokeWidth="0.8"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="white" strokeWidth="8" strokeOpacity="0.7"/>
        <line x1="35%" y1="0" x2="35%" y2="100%" stroke="white" strokeWidth="8" strokeOpacity="0.7"/>
        <line x1="70%" y1="0" x2="70%" y2="100%" stroke="white" strokeWidth="5" strokeOpacity="0.5"/>
        <line x1="0" y1="25%" x2="100%" y2="25%" stroke="white" strokeWidth="5" strokeOpacity="0.5"/>
        <line x1="0" y1="75%" x2="100%" y2="75%" stroke="white" strokeWidth="5" strokeOpacity="0.5"/>
        <rect x="5%" y="6%" width="25%" height="16%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="38%" y="6%" width="28%" height="16%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="73%" y="6%" width="22%" height="16%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="5%" y="55%" width="25%" height="18%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="38%" y="55%" width="28%" height="18%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="73%" y="55%" width="22%" height="18%" rx="4" fill="white" fillOpacity="0.4"/>
        <rect x="38%" y="28%" width="28%" height="20%" rx="6" fill="oklch(82% 0.08 145)" fillOpacity="0.5"/>
        <text x="52%" y="40%" textAnchor="middle" fontSize="10" fill="oklch(40% 0.1 145)" fontFamily="DM Sans">Central Park</text>
      </svg>

      {filtered.map(issue => (
        <div key={issue.id} onMouseEnter={() => setHovered(issue.id)} onMouseLeave={() => setHovered(null)} onClick={() => onSelect(issue)} style={{ position: "absolute", left: issue.x + "%", top: issue.y + "%", transform: "translate(-50%, -100%)", cursor: "pointer", zIndex: hovered === issue.id ? 10 : 5, transition: "transform 0.1s" }}>
          <div style={{ width: 24, height: 24, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: PIN_COLORS[issue.status] || "#6b7280", border: "2px solid white", boxShadow: "0 2px 6px rgba(0,0,0,0.25)" }}></div>
          {hovered === issue.id && (
            <div style={{ position: "absolute", bottom: 30, left: "50%", transform: "translateX(-50%)", background: "oklch(22% 0.07 250)", color: "white", fontSize: 10, padding: "5px 8px", borderRadius: 6, whiteSpace: "nowrap", pointerEvents: "none", maxWidth: 140, textAlign: "center", lineHeight: 1.3 }}>
              <div style={{ fontWeight: 700 }}>{issue.title}</div>
              <div style={{ opacity: 0.75 }}>{issue.status}</div>
            </div>
          )}
        </div>
      ))}

      <div style={{ position: "absolute", bottom: 10, left: 12, background: "white", borderRadius: 8, padding: "6px 10px", fontSize: 10, display: "flex", gap: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
        {Object.entries(PIN_COLORS).map(([s, c]) => (
          <span key={s} style={{ display: "flex", alignItems: "center", gap: 4, color: "oklch(40% 0.04 250)", fontWeight: 500 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: c, display: "inline-block" }}></span>{s}
          </span>
        ))}
      </div>
    </div>
  );
}

function AllIssues({ issues, onView }) {
  const [filter, setFilter] = React.useState("All");
  const [sort, setSort] = React.useState("date");
  const [search, setSearch] = React.useState("");

  let filtered = filter === "All" ? issues : issues.filter(i => i.status === filter);
  if (search) filtered = filtered.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.location.toLowerCase().includes(search.toLowerCase()));
  filtered = [...filtered].sort((a, b) => {
    if (sort === "date") return new Date(b.date) - new Date(a.date);
    if (sort === "upvotes") return b.upvotes - a.upvotes;
    if (sort === "priority") return ["High","Medium","Low"].indexOf(a.priority) - ["High","Medium","Low"].indexOf(b.priority);
    return 0;
  });

  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.3px", marginBottom: 4 }}>All Issues</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginBottom: 20 }}>{issues.length} total complaints across all wards</div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or location…" style={{ padding: "8px 14px", borderRadius: 9, border: "1.5px solid oklch(88% 0.008 250)", fontSize: 13, fontFamily: "'DM Sans', sans-serif", width: 240, outline: "none", color: "oklch(22% 0.07 250)" }} />
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["All", ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{ padding: "6px 12px", borderRadius: 18, border: `1.5px solid ${filter === s ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)"}`, background: filter === s ? "oklch(22% 0.07 250)" : "white", color: filter === s ? "white" : "oklch(50% 0.04 250)", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>{s}</button>
          ))}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: "7px 12px", borderRadius: 9, border: "1.5px solid oklch(88% 0.008 250)", fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: "oklch(22% 0.07 250)", outline: "none", marginLeft: "auto" }}>
          <option value="date">Sort: Newest</option>
          <option value="upvotes">Sort: Most Votes</option>
          <option value="priority">Sort: Priority</option>
        </select>
      </div>

      <div style={{ background: "white", borderRadius: 14, border: "1.5px solid oklch(91% 0.006 250)", overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 100px 90px 90px", padding: "10px 18px", background: "oklch(96% 0.008 250)", borderBottom: "1px solid oklch(91% 0.006 250)" }}>
          {["Issue", "Location", "Status", "Priority", "Date"].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 700, color: "oklch(50% 0.04 250)", textTransform: "uppercase", letterSpacing: "0.4px" }}>{h}</div>
          ))}
        </div>
        {filtered.map((issue, i) => {
          const sm = STATUS_META[issue.status] || {};
          const pm = PRIORITY_META[issue.priority] || {};
          const catMeta = getCategoryMeta(issue.category);
          return (
            <div key={issue.id} onClick={() => onView(issue)} style={{ display: "grid", gridTemplateColumns: "1fr 120px 100px 90px 90px", padding: "13px 18px", borderBottom: i < filtered.length - 1 ? "1px solid oklch(94% 0.006 250)" : "none", cursor: "pointer", alignItems: "center", background: "white", transition: "background 0.1s" }}
              onMouseEnter={e => e.currentTarget.style.background = "oklch(97% 0.005 250)"}
              onMouseLeave={e => e.currentTarget.style.background = "white"}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 14 }}>{catMeta.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "oklch(22% 0.07 250)" }}>{issue.title}</div>
                    <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)", marginTop: 1 }}>▲ {issue.upvotes} · {issue.comments} comments</div>
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: "oklch(55% 0.04 250)" }}>{issue.location}</div>
              <div><Badge text={issue.status} color={sm.color} bg={sm.bg} small /></div>
              <div><Badge text={issue.priority} color={pm.color} bg={pm.bg} small /></div>
              <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)" }}>{timeAgo(issue.date)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AuthorityIssueDetail({ issue, issues, setIssues, onBack }) {
  const [assignTo, setAssignTo] = React.useState(issue.assignedTo || "");
  const [newStatus, setNewStatus] = React.useState(issue.status);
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
        note: note || undefined,
      });
      setIssues(prev => prev.map(i => i.id === issue.id ? updated : i));
      setSaved(true);
      setNote("");
      setTimeout(() => setSaved(false), 2000);
      // Refresh officials list since active/resolved counts may have changed
      api.refreshOfficials().catch(() => {});
    } catch (err) {
      setError(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: "32px 36px", maxWidth: 820 }}>
      <button onClick={onBack} style={{ border: "none", background: "none", color: "oklch(55% 0.04 250)", fontSize: 13, cursor: "pointer", marginBottom: 20, padding: 0, display: "flex", alignItems: "center", gap: 4, fontFamily: "'DM Sans', sans-serif" }}>← All Issues</button>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Badge text={issue.status} color={sm.color} bg={sm.bg} />
        <Badge text={issue.priority + " Priority"} color={pm.color} bg={pm.bg} />
        <Badge text={catMeta.label} color="oklch(40% 0.05 250)" bg="oklch(93% 0.006 250)" />
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.3px", marginBottom: 6 }}>{issue.title}</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 13, marginBottom: 24 }}>📍 {issue.location} · Reported {timeAgo(issue.date)} · ▲ {issue.upvotes} upvotes</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 18 }}>
        <div>
          <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)", marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "oklch(22% 0.07 250)", marginBottom: 10 }}>Description</div>
            <div style={{ fontSize: 13, color: "oklch(35% 0.04 250)", lineHeight: 1.8 }}>{issue.description}</div>
          </div>
          <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)" }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "oklch(22% 0.07 250)", marginBottom: 4 }}>Location on Map</div>
            <div style={{ color: "oklch(60% 0.04 250)", fontSize: 12, marginBottom: 12 }}>📍 {issue.location}</div>
            <div style={{ height: 160, background: "oklch(94% 0.01 255)", borderRadius: 10, position: "relative", overflow: "hidden" }}>
              <svg width="100%" height="100%">
                <defs><pattern id="g2" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="oklch(88% 0.012 255)" strokeWidth="0.7"/></pattern></defs>
                <rect width="100%" height="100%" fill="url(#g2)"/>
                <line x1="0" y1="50%" x2="100%" y2="50%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
                <line x1="40%" y1="0" x2="40%" y2="100%" stroke="white" strokeWidth="7" strokeOpacity="0.8"/>
              </svg>
              <div style={{ position: "absolute", left: issue.x + "%", top: issue.y + "%", transform: "translate(-50%,-100%)" }}>
                <div style={{ width: 20, height: 20, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: "#ef4444", border: "2px solid white", boxShadow: "0 2px 6px rgba(0,0,0,0.3)" }}></div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "oklch(22% 0.07 250)", marginBottom: 16 }}>Take Action</div>
            <FormField label="Update Status">
              <select value={newStatus} onChange={e => setNewStatus(e.target.value)} style={{ ...fieldStyle, width: "100%" }}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
            <FormField label="Assign Official">
              <select value={assignTo} onChange={e => setAssignTo(e.target.value)} style={{ ...fieldStyle, width: "100%" }}>
                <option value="">— Unassigned —</option>
                {mockOfficials.map(o => (
                  <option key={o.id} value={o.id}>{o.name} ({o.department})</option>
                ))}
              </select>
            </FormField>
            {assignTo && getOfficial(assignTo) && (
              <div style={{ background: "oklch(95% 0.01 250)", borderRadius: 10, padding: "12px 14px", marginBottom: 14, display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "oklch(22% 0.07 250)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, flexShrink: 0 }}>{getOfficial(assignTo)?.name[0]}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "oklch(22% 0.07 250)" }}>{getOfficial(assignTo)?.name}</div>
                  <div style={{ fontSize: 11, color: "oklch(55% 0.04 250)" }}>{getOfficial(assignTo)?.department}</div>
                  <div style={{ fontSize: 11, color: "oklch(55% 0.04 250)" }}>{getOfficial(assignTo)?.active} active · {getOfficial(assignTo)?.resolved} resolved</div>
                </div>
              </div>
            )}
            <FormField label="Internal Note">
              <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Add a note for the assigned official…" rows={3} style={{ ...fieldStyle, width: "100%", resize: "vertical", boxSizing: "border-box" }} />
            </FormField>
            {error && <div style={{ background: "#fee2e2", color: "#dc2626", fontSize: 12, padding: "8px 12px", borderRadius: 6, marginBottom: 10 }}>{error}</div>}
            <button onClick={handleSave} disabled={saving} style={{ ...btnStyle("oklch(22% 0.07 250)"), width: "100%", opacity: saving ? 0.7 : 1 }}>
              {saving ? "Saving…" : saved ? "✓ Saved!" : "Save Changes"}
            </button>
          </div>

          <div style={{ background: "white", borderRadius: 14, padding: 22, border: "1.5px solid oklch(91% 0.006 250)" }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "oklch(22% 0.07 250)", marginBottom: 12 }}>Issue Timeline</div>
            {[
              { label: "Reported by citizen", time: issue.date, done: true },
              { label: "Received by authority", time: issue.date, done: true },
              { label: "Under review", done: ["Under Review","Assigned","In Progress","Resolved"].includes(issue.status) },
              { label: "Official assigned", done: ["Assigned","In Progress","Resolved"].includes(issue.status) },
              { label: "Resolved", done: issue.status === "Resolved" },
            ].map((ev, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: ev.done ? "oklch(22% 0.07 250)" : "oklch(88% 0.006 250)", flexShrink: 0, marginTop: 1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: "white" }}>{ev.done ? "✓" : ""}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: ev.done ? 600 : 400, color: ev.done ? "oklch(22% 0.07 250)" : "oklch(65% 0.04 250)" }}>{ev.label}</div>
                  {ev.time && <div style={{ fontSize: 10, color: "oklch(60% 0.04 250)" }}>{timeAgo(ev.time)}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function OfficialsPage({ issues }) {
  return (
    <div style={{ padding: "32px 36px" }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: "oklch(22% 0.07 250)", letterSpacing: "-0.3px", marginBottom: 4 }}>Field Officials</div>
      <div style={{ color: "oklch(55% 0.04 250)", fontSize: 14, marginBottom: 24 }}>{mockOfficials.length} officials across departments</div>
      {mockOfficials.length === 0 ? <EmptyState text="No officials yet" sub="Run the seed script or register a Field Official account" /> :
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {mockOfficials.map(official => {
            const assigned = issues.filter(i => i.assignedTo === official.id && i.status !== "Resolved");
            const resolved = issues.filter(i => i.assignedTo === official.id && i.status === "Resolved");
            return (
              <div key={official.id} style={{ background: "white", borderRadius: 14, padding: 20, border: "1.5px solid oklch(91% 0.006 250)" }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: "50%", background: "oklch(22% 0.07 250)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, flexShrink: 0 }}>{official.name[0]}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "oklch(22% 0.07 250)" }}>{official.name}</div>
                    <div style={{ fontSize: 12, color: "oklch(55% 0.04 250)" }}>{official.department}</div>
                    <div style={{ fontSize: 11, color: "oklch(60% 0.04 250)" }}>{official.phone}</div>
                  </div>
                  <div style={{ marginLeft: "auto" }}>
                    <Badge text={assigned.length > 0 ? "Active" : "Available"} color={assigned.length > 0 ? "#f97316" : "#10b981"} bg={assigned.length > 0 ? "#ffedd5" : "#d1fae5"} small />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div style={{ background: "oklch(96% 0.008 250)", borderRadius: 10, padding: "10px 14px" }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#f97316" }}>{assigned.length}</div>
                    <div style={{ fontSize: 11, color: "oklch(55% 0.04 250)" }}>Active Cases</div>
                  </div>
                  <div style={{ background: "oklch(96% 0.008 250)", borderRadius: 10, padding: "10px 14px" }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#10b981" }}>{resolved.length}</div>
                    <div style={{ fontSize: 11, color: "oklch(55% 0.04 250)" }}>Resolved</div>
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
