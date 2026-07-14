import { useState, useEffect, useCallback } from "react";
import { authAPI, itemsAPI, logsAPI, usersAPI, getToken, setToken, clearToken } from "./api";

// ── Palette ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#0d1117", panel: "#161b22", border: "#21262d", borderLight: "#30363d",
  cyan: "#39d0d8", cyanDim: "#1a6e74", amber: "#f0a500",
  red: "#f85149", green: "#3fb950",
  textPrimary: "#e6edf3", textSecond: "#8b949e", textMuted: "#484f58",
  inputBg: "#0d1117",
};

const statusColor = s => s === "available" ? C.green : s === "in-use" ? C.amber : C.red;
const actionColor = a => a === "use" ? C.cyan : a === "return" ? C.green : C.red;

// ── Shared UI ─────────────────────────────────────────────────────────────────
const Badge = ({ text, color }) => (
  <span style={{ background: color + "22", color, border: `1px solid ${color}55`, borderRadius: 4, padding: "2px 8px", fontSize: 11, fontFamily: "monospace", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{text}</span>
);

const Input = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <div style={{ color: C.textSecond, fontSize: 12, marginBottom: 5, fontFamily: "monospace", letterSpacing: 1, textTransform: "uppercase" }}>{label}</div>}
    <input {...props} style={{ width: "100%", background: C.inputBg, border: `1px solid ${C.borderLight}`, borderRadius: 6, color: C.textPrimary, padding: "9px 12px", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box", ...props.style }} />
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <div style={{ color: C.textSecond, fontSize: 12, marginBottom: 5, fontFamily: "monospace", letterSpacing: 1, textTransform: "uppercase" }}>{label}</div>}
    <textarea {...props} rows={3} style={{ width: "100%", background: C.inputBg, border: `1px solid ${C.borderLight}`, borderRadius: 6, color: C.textPrimary, padding: "9px 12px", fontSize: 14, fontFamily: "inherit", outline: "none", resize: "vertical", boxSizing: "border-box" }} />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <div style={{ color: C.textSecond, fontSize: 12, marginBottom: 5, fontFamily: "monospace", letterSpacing: 1, textTransform: "uppercase" }}>{label}</div>}
    <select {...props} style={{ width: "100%", background: C.inputBg, border: `1px solid ${C.borderLight}`, borderRadius: 6, color: C.textPrimary, padding: "9px 12px", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}>{children}</select>
  </div>
);

const Btn = ({ children, variant = "primary", small, loading, ...props }) => {
  const bg = variant === "primary" ? C.cyan : variant === "danger" ? C.red : variant === "ghost" ? "transparent" : C.borderLight;
  const fg = variant === "primary" ? "#0d1117" : variant === "danger" ? "#fff" : C.textPrimary;
  return (
    <button {...props} disabled={loading || props.disabled} style={{ background: bg, color: fg, border: variant === "ghost" ? `1px solid ${C.borderLight}` : "none", borderRadius: 6, padding: small ? "5px 12px" : "9px 18px", fontSize: small ? 12 : 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.6 : 1, ...props.style }}>
      {loading ? "…" : children}
    </button>
  );
};

const Modal = ({ title, onClose, children }) => (
  <div style={{ position: "fixed", inset: 0, background: "#000a", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
    <div style={{ background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 12, width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", borderBottom: `1px solid ${C.border}` }}>
        <span style={{ fontWeight: 700, color: C.textPrimary, fontSize: 15 }}>{title}</span>
        <button onClick={onClose} style={{ background: "none", border: "none", color: C.textSecond, fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
      </div>
      <div style={{ padding: 22 }}>{children}</div>
    </div>
  </div>
);

const Toast = ({ msg, type }) => (
  <div style={{ position: "fixed", bottom: 24, right: 24, background: type === "error" ? C.red : C.green, color: "#fff", padding: "11px 20px", borderRadius: 8, fontWeight: 700, fontSize: 13, zIndex: 200, boxShadow: "0 4px 20px #0008" }}>{msg}</div>
);

const Spinner = () => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 60, color: C.textMuted, fontSize: 13 }}>
    <div style={{ width: 24, height: 24, border: `2px solid ${C.border}`, borderTop: `2px solid ${C.cyan}`, borderRadius: "50%", animation: "spin 0.8s linear infinite", marginRight: 12 }} />
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    Loading…
  </div>
);

function PulseDot() {
  return (
    <div style={{ position: "relative", width: 14, height: 14, flexShrink: 0 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: C.green, animation: "pulse 2s ease-in-out infinite" }} />
      <div style={{ position: "absolute", inset: 2, borderRadius: "50%", background: C.green }} />
      <style>{`@keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(2.2);opacity:0}}`}</style>
    </div>
  );
}

// ── Login Screen ──────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [phone, setPhone]   = useState("");
  const [pass,  setPass]    = useState("");
  const [err,   setErr]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone || !pass) { setErr("Please enter your phone number and password."); return; }
    setLoading(true); setErr("");
    try {
      const data = await authAPI.login(phone, pass);
      setToken(data.access_token);
      onLogin(data.user);
    } catch (e) {
      setErr(e.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <svg width="36" height="36" viewBox="0 0 36 36"><rect width="36" height="36" rx="8" fill={C.cyanDim}/><rect x="7" y="11" width="22" height="3" rx="1.5" fill={C.cyan}/><rect x="7" y="17" width="16" height="3" rx="1.5" fill={C.cyan} opacity=".7"/><rect x="7" y="23" width="10" height="3" rx="1.5" fill={C.cyan} opacity=".4"/></svg>
            <span style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 900, color: C.cyan, letterSpacing: 2 }}>NOC<span style={{ color: C.textPrimary, fontWeight: 400 }}>·IMS</span></span>
          </div>
          <div style={{ color: C.textSecond, fontSize: 13 }}>BSCPLC — Network Operations Centre</div>
          <div style={{ color: C.textMuted, fontSize: 12, marginTop: 3 }}>Inventory Management System</div>
        </div>

        <div style={{ background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: 28 }}>
          <div style={{ color: C.textSecond, fontSize: 12, fontFamily: "monospace", letterSpacing: 1, marginBottom: 20, textTransform: "uppercase" }}>Sign in to continue</div>
          <Input label="Phone Number" type="tel" placeholder="01XXXXXXXXX" value={phone}
            onChange={e => setPhone(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          <Input label="Password" type="password" placeholder="••••••••" value={pass}
            onChange={e => setPass(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          {err && <div style={{ color: C.red, fontSize: 13, marginBottom: 14, background: C.red + "15", border: `1px solid ${C.red}44`, borderRadius: 6, padding: "8px 12px" }}>{err}</div>}
          <Btn style={{ width: "100%" }} onClick={handleLogin} loading={loading}>Sign In</Btn>
        </div>

        <div style={{ textAlign: "center", marginTop: 18, color: C.textMuted, fontSize: 11, fontFamily: "monospace" }}>
          BSCPLC NOC · Inventory Management System
        </div>
      </div>
    </div>
  );
}

// ── Main App Shell ────────────────────────────────────────────────────────────
export default function App() {
  const [user,  setUser]  = useState(null);
  const [page,  setPage]  = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  // Re-hydrate session from stored token on page load
  useEffect(() => {
    const token = getToken();
    if (!token) { setBootstrapping(false); return; }
    authAPI.me()
      .then(data => setUser(data.user))
      .catch(() => clearToken())
      .finally(() => setBootstrapping(false));
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
    setPage("dashboard");
  };

  if (bootstrapping) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Spinner />
    </div>
  );

  if (!user) return <LoginScreen onLogin={u => { setUser(u); setPage("dashboard"); }} />;

  const isAdmin = user.role === "admin";
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "inventory", label: "Inventory", icon: "◫" },
    { id: "logs",      label: "Usage Log", icon: "≡" },
    ...(isAdmin ? [{ id: "users", label: "Users", icon: "◎" }] : []),
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.textPrimary, fontFamily: "'Inter','Segoe UI',sans-serif", display: "flex", flexDirection: "column" }}>
      <nav style={{ background: C.panel, borderBottom: `1px solid ${C.border}`, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 54, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "monospace", fontWeight: 900, color: C.cyan, fontSize: 16, letterSpacing: 2 }}>NOC<span style={{ color: C.textPrimary, fontWeight: 400 }}>·IMS</span></span>
          <span style={{ color: C.textMuted, fontSize: 11, marginLeft: 4 }}>BSCPLC</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setPage(n.id)}
              style={{ background: page === n.id ? C.cyanDim + "44" : "none", color: page === n.id ? C.cyan : C.textSecond, border: "none", borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 13, fontFamily: "inherit", fontWeight: page === n.id ? 700 : 400 }}>
              <span style={{ marginRight: 5 }}>{n.icon}</span>{n.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: 10, color: C.textMuted, fontFamily: "monospace" }}>{isAdmin ? "ADMIN" : "NOC USER"}</div>
          </div>
          <Btn variant="ghost" small onClick={handleLogout}>Sign out</Btn>
        </div>
      </nav>

      <main style={{ flex: 1, padding: "28px 24px", maxWidth: 1200, width: "100%", margin: "0 auto", boxSizing: "border-box" }}>
        {page === "dashboard" && <Dashboard user={user} showToast={showToast} />}
        {page === "inventory" && <Inventory user={user} isAdmin={isAdmin} showToast={showToast} />}
        {page === "logs"      && <Logs />}
        {page === "users"     && isAdmin && <Users showToast={showToast} />}
      </main>

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ user, showToast }) {
  const [items,  setItems]  = useState([]);
  const [logs,   setLogs]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([itemsAPI.list(), logsAPI.list({ limit: 5 })])
      .then(([iRes, lRes]) => { setItems(iRes.items); setLogs(lRes.logs); })
      .catch(e => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const totalAvail   = items.reduce((s, i) => s + i.available, 0);
  const totalInUse   = items.reduce((s, i) => s + i.in_use,   0);
  const totalDamaged = items.reduce((s, i) => s + i.damaged,  0);

  // Low stock = available ≤ 20% of total, or absolute ≤ 2
  const lowStock = items
    .filter(i => i.available <= Math.max(2, Math.round(i.total * 0.2)))
    .sort((a, b) => (a.available / a.total) - (b.available / b.total));

  const statCards = [
    { label: "Available Units", value: totalAvail,      sub: "Ready to use",    color: C.green },
    { label: "In Use",          value: totalInUse,      sub: "Checked out",     color: C.amber },
    { label: "Damaged",         value: totalDamaged,    sub: "Needs attention", color: C.red   },
    { label: "Low Stock Items", value: lowStock.length, sub: "Need restocking", color: lowStock.length > 0 ? C.red : C.green },
  ];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <PulseDot />
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Operations Dashboard</h1>
          <div style={{ color: C.textSecond, fontSize: 13, marginTop: 2 }}>
            Welcome back, {user.name} · {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: "20px 22px", borderLeft: `3px solid ${s.color}` }}>
            <div style={{ color: C.textSecond, fontSize: 12, fontFamily: "monospace", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 36, fontWeight: 900, fontFamily: "monospace", color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ color: C.textMuted, fontSize: 12, marginTop: 6 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div style={{ background: C.red + "10", border: `1px solid ${C.red}44`, borderRadius: 10, padding: "16px 20px", marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 16 }}>⚠</span>
            <span style={{ fontWeight: 700, color: C.red, fontSize: 14 }}>Low Stock Alert — {lowStock.length} item{lowStock.length > 1 ? "s" : ""} need restocking</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
            {lowStock.map(item => {
              const pct = Math.round((item.available / item.total) * 100);
              return (
                <div key={item.id} style={{ background: C.panel, borderRadius: 8, padding: "12px 14px", border: `1px solid ${C.border}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, flex: 1, marginRight: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</span>
                    <span style={{ fontFamily: "monospace", fontSize: 12, color: pct <= 10 ? C.red : C.amber, fontWeight: 700, flexShrink: 0 }}>{item.available}/{item.total}</span>
                  </div>
                  <div style={{ height: 4, background: C.border, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: pct <= 10 ? C.red : C.amber }} />
                  </div>
                  <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4, fontFamily: "monospace" }}>{item.category} · {pct}% remaining</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 22 }}>
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Item Status Overview</div>
          <div style={{ maxHeight: 380, overflowY: "auto", paddingRight: 4 }}>
            {items.map(item => (
              <div key={item.id} style={{ marginBottom: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12 }}>{item.name}</span>
                  <span style={{ fontSize: 11, fontFamily: "monospace", color: C.textSecond }}>{item.available}/{item.total}</span>
                </div>
                <div style={{ height: 5, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ display: "flex", height: "100%" }}>
                    <div style={{ width: `${(item.available / item.total) * 100}%`, background: C.green }} />
                    <div style={{ width: `${(item.in_use / item.total) * 100}%`, background: C.amber }} />
                    <div style={{ width: `${(item.damaged / item.total) * 100}%`, background: C.red }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${C.border}` }}>
            {[["Available", C.green], ["In Use", C.amber], ["Damaged", C.red]].map(([l, c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.textSecond }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />{l}
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 22 }}>
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Recent Activity</div>
          {logs.length === 0 ? (
            <div style={{ color: C.textMuted, fontSize: 13, textAlign: "center", padding: "40px 0" }}>
              No activity yet.<br /><span style={{ fontSize: 11 }}>Usage logs will appear here.</span>
            </div>
          ) : logs.map(log => (
            <div key={log.id} style={{ display: "flex", gap: 12, marginBottom: 14, alignItems: "flex-start" }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: actionColor(log.action) + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0, color: actionColor(log.action) }}>
                {log.action === "use" ? "↑" : log.action === "return" ? "↓" : "⚠"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{log.item_name}</div>
                <div style={{ fontSize: 11, color: C.textSecond }}>{log.user_name} · {log.timestamp}</div>
                <div style={{ fontSize: 11, color: C.textMuted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{log.comment}</div>
              </div>
              <Badge text={log.action} color={actionColor(log.action)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Inventory ─────────────────────────────────────────────────────────────────
function Inventory({ user, isAdmin, showToast }) {
  const [items,    setItems]   = useState([]);
  const [loading,  setLoading] = useState(true);
  const [search,   setSearch]  = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [modal,    setModal]   = useState(null);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await itemsAPI.list();
      setItems(data.items);
    } catch (e) { showToast(e.message, "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cats     = ["All", ...Array.from(new Set(items.map(i => i.category)))];
  const filtered = items.filter(i =>
    (catFilter === "All" || i.category === catFilter) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const saveItem = async (data) => {
    try {
      if (selected) {
        await itemsAPI.update(selected.id, data);
        showToast("Item updated.");
      } else {
        await itemsAPI.create(data);
        showToast("Item added.");
      }
      await load();
    } catch (e) { showToast(e.message, "error"); }
    setModal(null); setSelected(null);
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item? This cannot be undone.")) return;
    try {
      await itemsAPI.delete(id);
      showToast("Item deleted.");
      await load();
    } catch (e) { showToast(e.message, "error"); }
  };

  const submitUse = async (logEntry) => {
    try {
      const data = await logsAPI.create(logEntry);
      // Update item count locally from response (no extra fetch needed)
      setItems(prev => prev.map(i => i.id === data.item.id ? data.item : i));
      showToast("Log entry saved.");
    } catch (e) { showToast(e.message, "error"); }
    setModal(null); setSelected(null);
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Inventory</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items…"
            style={{ background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 6, color: C.textPrimary, padding: "7px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", width: 200 }} />
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
            style={{ background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 6, color: C.textPrimary, padding: "7px 12px", fontSize: 13, fontFamily: "inherit", outline: "none" }}>
            {cats.map(c => <option key={c}>{c}</option>)}
          </select>
          {isAdmin && <Btn onClick={() => { setSelected(null); setModal("addItem"); }}>+ Add Item</Btn>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {filtered.map(item => (
          <div key={item.id} style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                <div style={{ color: C.textMuted, fontSize: 12, marginTop: 2 }}>{item.category}</div>
              </div>
              <Badge text={item.available > 0 ? "available" : "out"} color={item.available > 0 ? C.green : C.red} />
            </div>
            <div style={{ fontSize: 12, color: C.textSecond, borderTop: `1px solid ${C.border}`, paddingTop: 10 }}>{item.description}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[["Available", item.available, C.green], ["In Use", item.in_use, C.amber], ["Damaged", item.damaged, C.red]].map(([l, v, c]) => (
                <div key={l} style={{ background: C.bg, borderRadius: 6, padding: "8px 10px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 900, fontFamily: "monospace", color: c }}>{v}</div>
                  <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Btn small onClick={() => { setSelected(item); setModal("useItem"); }}>Use / Return</Btn>
              <Btn small variant="ghost" onClick={() => { setSelected(item); setModal("viewItem"); }}>View Log</Btn>
              {isAdmin && <>
                <Btn small variant="ghost" onClick={() => { setSelected(item); setModal("addItem"); }}>Edit</Btn>
                <Btn small variant="danger" onClick={() => deleteItem(item.id)}>Delete</Btn>
              </>}
            </div>
          </div>
        ))}
      </div>

      {modal === "addItem"  && <ItemModal item={selected} onSave={saveItem} onClose={() => { setModal(null); setSelected(null); }} />}
      {modal === "useItem"  && <UseModal  item={selected} user={user} onSubmit={submitUse} onClose={() => { setModal(null); setSelected(null); }} />}
      {modal === "viewItem" && <ViewLogModal item={selected} onClose={() => { setModal(null); setSelected(null); }} showToast={showToast} />}
    </div>
  );
}

function ItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({ name: item?.name || "", category: item?.category || "", total: item?.total || 1, description: item?.description || "" });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSave = async () => {
    if (!form.name || !form.category) return;
    setSaving(true);
    await onSave({ ...form, total: parseInt(form.total) });
    setSaving(false);
  };
  return (
    <Modal title={item ? "Edit Item" : "Add New Item"} onClose={onClose}>
      <Input label="Item Name" value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Stapler Machine" />
      <Input label="Category" value={form.category} onChange={e => set("category", e.target.value)} placeholder="e.g. Fastening, Writing" />
      <Input label="Total Quantity" type="number" min="1" value={form.total} onChange={e => set("total", e.target.value)} />
      <Textarea label="Description" value={form.description} onChange={e => set("description", e.target.value)} placeholder="Brief description of the item" />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={handleSave} loading={saving}>Save Item</Btn>
      </div>
    </Modal>
  );
}

function UseModal({ item, user, onSubmit, onClose }) {
  const [action,  setAction]  = useState("use");
  const [qty,     setQty]     = useState(1);
  const [status,  setStatus]  = useState("in-use");
  const [comment, setComment] = useState("");
  const [saving,  setSaving]  = useState(false);
  const [err,     setErr]     = useState("");

  useEffect(() => {
    setStatus(action === "use" ? "in-use" : action === "return" ? "available" : "damaged");
  }, [action]);

  const submit = async () => {
    if (!comment.trim()) { setErr("A comment or reason is required."); return; }
    setSaving(true); setErr("");
    await onSubmit({ item_id: item.id, action, qty: parseInt(qty), status, comment });
    setSaving(false);
  };

  return (
    <Modal title={`Log: ${item.name}`} onClose={onClose}>
      <Select label="Action" value={action} onChange={e => setAction(e.target.value)}>
        <option value="use">Use (Check Out)</option>
        <option value="return">Return (Check In)</option>
        <option value="damaged">Mark as Damaged</option>
      </Select>
      <Input label="Quantity" type="number" min="1" value={qty} onChange={e => setQty(e.target.value)} />
      <Select label="Status" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="in-use">In Use</option>
        <option value="available">Available</option>
        <option value="damaged">Damaged</option>
      </Select>
      <Textarea label="Comment / Reason *" value={comment} onChange={e => { setComment(e.target.value); setErr(""); }}
        placeholder="Describe why, where, or what task this is for…" />
      {err && <div style={{ color: C.red, fontSize: 12, marginBottom: 12 }}>{err}</div>}
      <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 16, fontFamily: "monospace" }}>
        Available: {item.available} &nbsp;|&nbsp; Total: {item.total}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit} loading={saving}>Save Log</Btn>
      </div>
    </Modal>
  );
}

function ViewLogModal({ item, onClose, showToast }) {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    logsAPI.forItem(item.id)
      .then(data => setLogs(data.logs))
      .catch(e => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  }, [item.id]);

  return (
    <Modal title={`Log: ${item.name}`} onClose={onClose}>
      {loading ? <Spinner /> : logs.length === 0
        ? <div style={{ color: C.textMuted, fontSize: 13 }}>No log entries yet for this item.</div>
        : logs.map(l => (
          <div key={l.id} style={{ borderBottom: `1px solid ${C.border}`, paddingBottom: 12, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge text={l.action} color={actionColor(l.action)} />
                <span style={{ fontFamily: "monospace", fontSize: 13 }}>×{l.qty}</span>
              </div>
              <Badge text={l.status} color={statusColor(l.status)} />
            </div>
            <div style={{ fontSize: 13, color: C.textSecond }}>{l.user_name} · {l.timestamp}</div>
            <div style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>{l.comment}</div>
          </div>
        ))
      }
    </Modal>
  );
}

// ── Logs Page ─────────────────────────────────────────────────────────────────
function Logs() {
  const [logs,    setLogs]    = useState([]);
  const [filter,  setFilter]  = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = filter !== "all" ? { action: filter } : {};
    logsAPI.list(params)
      .then(data => setLogs(data.logs))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Usage Log</h2>
        <div style={{ display: "flex", gap: 8 }}>
          {["all", "use", "return", "damaged"].map(f => (
            <button key={f} onClick={() => { setFilter(f); setLoading(true); }}
              style={{ background: filter === f ? C.cyanDim + "55" : C.panel, color: filter === f ? C.cyan : C.textSecond, border: `1px solid ${filter === f ? C.cyanDim : C.border}`, borderRadius: 6, padding: "6px 14px", fontSize: 12, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1, cursor: "pointer" }}>{f}
            </button>
          ))}
        </div>
      </div>

      {loading ? <Spinner /> : (
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.bg }}>
                {["Timestamp", "Item", "User", "Action", "Qty", "Status", "Comment"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: C.textMuted, fontWeight: 600, fontFamily: "monospace", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((l, i) => (
                <tr key={l.id} style={{ borderTop: `1px solid ${C.border}`, background: i % 2 === 0 ? "transparent" : C.bg + "66" }}>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 12, color: C.textSecond, whiteSpace: "nowrap" }}>{l.timestamp}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{l.item_name}</td>
                  <td style={{ padding: "10px 14px", color: C.textSecond }}>{l.user_name}</td>
                  <td style={{ padding: "10px 14px" }}><Badge text={l.action} color={actionColor(l.action)} /></td>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontWeight: 700 }}>×{l.qty}</td>
                  <td style={{ padding: "10px 14px" }}><Badge text={l.status} color={statusColor(l.status)} /></td>
                  <td style={{ padding: "10px 14px", color: C.textMuted, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.comment}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && <div style={{ padding: 32, textAlign: "center", color: C.textMuted }}>No log entries for this filter.</div>}
        </div>
      )}
    </div>
  );
}

// ── Users (Admin) ─────────────────────────────────────────────────────────────
function Users({ showToast }) {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ name: "", phone: "", password: "", role: "user" });
  const [saving,  setSaving]  = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const load = async () => {
    try {
      const data = await usersAPI.list();
      setUsers(data.users);
    } catch (e) { showToast(e.message, "error"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const addUser = async () => {
    if (!form.name || !form.phone || !form.password) { showToast("Fill all fields.", "error"); return; }
    setSaving(true);
    try {
      await usersAPI.create(form);
      showToast("User added.");
      setModal(false);
      setForm({ name: "", phone: "", password: "", role: "user" });
      await load();
    } catch (e) { showToast(e.message, "error"); }
    finally { setSaving(false); }
  };

  const toggle = async (u) => {
    try {
      await usersAPI.update(u.id, { active: !u.active });
      showToast(`User ${!u.active ? "enabled" : "disabled"}.`);
      await load();
    } catch (e) { showToast(e.message, "error"); }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Users</h2>
        <Btn onClick={() => setModal(true)}>+ Add User</Btn>
      </div>

      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: C.bg }}>
              {["Name", "Phone", "Role", "Status", "Actions"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", color: C.textMuted, fontWeight: 600, fontFamily: "monospace", fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id} style={{ borderTop: `1px solid ${C.border}`, background: i % 2 === 0 ? "transparent" : C.bg + "66" }}>
                <td style={{ padding: "12px 16px", fontWeight: 600 }}>{u.name}</td>
                <td style={{ padding: "12px 16px", fontFamily: "monospace", color: C.textSecond }}>{u.phone}</td>
                <td style={{ padding: "12px 16px" }}><Badge text={u.role} color={u.role === "admin" ? C.cyan : C.textSecond} /></td>
                <td style={{ padding: "12px 16px" }}><Badge text={u.active ? "active" : "disabled"} color={u.active ? C.green : C.red} /></td>
                <td style={{ padding: "12px 16px" }}>
                  <Btn small variant={u.active ? "danger" : "ghost"} onClick={() => toggle(u)}>
                    {u.active ? "Disable" : "Enable"}
                  </Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title="Add New User" onClose={() => setModal(false)}>
          <Input label="Full Name" value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Rahim NOC" />
          <Input label="Phone Number" type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="01XXXXXXXXX" />
          <Input label="Password" type="password" value={form.password} onChange={e => set("password", e.target.value)} placeholder="Set a secure password" />
          <Select label="Role" value={form.role} onChange={e => set("role", e.target.value)}>
            <option value="user">NOC User</option>
            <option value="admin">Admin</option>
          </Select>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={addUser} loading={saving}>Add User</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
