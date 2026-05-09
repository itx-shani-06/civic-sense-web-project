
// Toast notification system — global, accessible from any component.
//
// Usage from anywhere:
//   window.toast.show({ title, msg, type, onClick, ttl });
//   window.toast.success("Saved!");
//   window.toast.error("Failed", "Try again");
//   window.toast.live({ title, msg, onClick });

(function () {
  let listeners = new Set();
  let nextId = 1;
  let toasts = [];

  function emit() { listeners.forEach((fn) => fn(toasts)); }

  function show(opts) {
    const t = {
      id: nextId++,
      title: opts.title || "",
      msg: opts.msg || opts.message || "",
      type: opts.type || "info",
      icon: opts.icon,
      onClick: opts.onClick,
      ttl: opts.ttl ?? 4500,
      ts: Date.now(),
      leaving: false,
    };
    toasts = [t, ...toasts].slice(0, 6);
    emit();
    if (t.ttl > 0) setTimeout(() => dismiss(t.id), t.ttl);
    return t.id;
  }

  function dismiss(id) {
    const i = toasts.findIndex((t) => t.id === id);
    if (i === -1) return;
    toasts = toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t));
    emit();
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== id);
      emit();
    }, 280);
  }

  function info(title, msg)    { return show({ title, msg, type: "info" }); }
  function success(title, msg) { return show({ title, msg, type: "success" }); }
  function warning(title, msg) { return show({ title, msg, type: "warning" }); }
  function error(title, msg)   { return show({ title, msg, type: "error", ttl: 6000 }); }
  function live(opts)          { return show({ ...opts, type: "live" }); }

  function subscribe(fn) {
    listeners.add(fn);
    fn(toasts);
    return () => listeners.delete(fn);
  }

  window.toast = { show, dismiss, info, success, warning, error, live, subscribe };
})();

const TOAST_ICONS = {
  info:    "ℹ",
  success: "✓",
  warning: "⚠",
  error:   "✕",
  live:    "⚡",
};

function ToastStack() {
  const [items, setItems] = React.useState([]);

  React.useEffect(() => {
    return window.toast.subscribe(setItems);
  }, []);

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {items.map((t) => (
        <div
          key={t.id}
          className={`toast ${t.type} ${t.leaving ? "leaving" : ""}`}
          onClick={(e) => {
            if (e.target.classList.contains("toast-close")) return;
            if (t.onClick) t.onClick();
            window.toast.dismiss(t.id);
          }}
          role="status"
        >
          <div className="toast-icon">{t.icon || TOAST_ICONS[t.type] || "•"}</div>
          <div className="toast-body">
            {t.title && <div className="toast-title">{t.title}</div>}
            {t.msg && <div className="toast-msg">{t.msg}</div>}
          </div>
          <button
            className="toast-close"
            onClick={(e) => { e.stopPropagation(); window.toast.dismiss(t.id); }}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { ToastStack });
