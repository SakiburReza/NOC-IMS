import { useState, useEffect } from "react";

// ── Palette & design tokens ──────────────────────────────────────────────────
// Deep navy ops background, electric-cyan accent (signal/network feel),
// amber for warnings, slate panels. Mono data font for counts/logs.
// Signature: live "signal pulse" dot on the dashboard header — one animated element, nowhere else.

const C = {
  bg: "#0d1117",
  panel: "#161b22",
  border: "#21262d",
  borderLight: "#30363d",
  cyan: "#39d0d8",
  cyanDim: "#1a6e74",
  amber: "#f0a500",
  red: "#f85149",
  green: "#3fb950",
  textPrimary: "#e6edf3",
  textSecond: "#8b949e",
  textMuted: "#484f58",
  inputBg: "#0d1117",
};

// ── Seed data ────────────────────────────────────────────────────────────────
const SEED_USERS = [
  { id: 1, name: "Admin User", phone: "01700000000", password: "admin123", role: "admin", active: true },
  { id: 2, name: "Rahim NOC", phone: "01800000001", password: "pass123", role: "user", active: true },
  { id: 3, name: "Karim NOC", phone: "01900000002", password: "pass456", role: "user", active: true },
  { id: 4, name: "Sadia Ops", phone: "01711000003", password: "pass789", role: "user", active: false },
];

const SEED_ITEMS = [
  // ── Paper & Filing ──────────────────────────────────────────────
  { id:  1, name: "Paper A4 80gm",          category: "Paper & Filing",   total: 50,  available: 38, damaged: 0, description: "A4 size 80gsm printing paper, per ream" },
  { id:  2, name: "Office File",            category: "Paper & Filing",   total: 30,  available: 22, damaged: 1, description: "Standard office document file folder" },
  { id:  3, name: "Register Book",          category: "Paper & Filing",   total: 15,  available: 11, damaged: 0, description: "Ruled register/log book for records" },
  { id:  4, name: "Dak File",               category: "Paper & Filing",   total: 20,  available: 15, damaged: 0, description: "Dispatch/dak file for correspondence" },
  { id:  5, name: "Tac Paper",              category: "Paper & Filing",   total: 10,  available:  8, damaged: 0, description: "Adhesive tac/sticky note paper" },
  // ── Writing Instruments ─────────────────────────────────────────
  { id:  6, name: "Ball Pen (Iteen)",       category: "Writing",          total: 100, available: 74, damaged: 0, description: "Iteen brand ballpoint pens, box of 10" },
  { id:  7, name: "Pilot 0.5 Pen",         category: "Writing",          total: 40,  available: 29, damaged: 0, description: "Pilot 0.5mm fine-tip ballpoint pen" },
  { id:  8, name: "Highlighter",           category: "Writing",          total: 20,  available: 14, damaged: 0, description: "Fluorescent highlighter marker" },
  { id:  9, name: "Board Marker (B&B)",    category: "Writing",          total: 24,  available: 17, damaged: 0, description: "B&B brand whiteboard marker" },
  { id: 10, name: "Permanent Marker",      category: "Writing",          total: 15,  available: 10, damaged: 0, description: "Permanent ink marker for labelling" },
  { id: 11, name: "Pencil Sharpener",      category: "Writing",          total:  8,  available:  6, damaged: 1, description: "Handheld pencil sharpener" },
  { id: 12, name: "Fluid (White-out)",     category: "Writing",          total: 12,  available:  9, damaged: 0, description: "Correction fluid / white-out" },
  // ── Fastening & Cutting ─────────────────────────────────────────
  { id: 13, name: "Stapler Machine",       category: "Fastening",        total:  6,  available:  4, damaged: 1, description: "Standard desktop stapler" },
  { id: 14, name: "Stapler Pin",           category: "Fastening",        total: 30,  available: 22, damaged: 0, description: "26/6 stapler pin refill box" },
  { id: 15, name: "Pin Remover",           category: "Fastening",        total:  6,  available:  5, damaged: 0, description: "Staple/pin remover tool" },
  { id: 16, name: "Scissor",               category: "Fastening",        total:  8,  available:  6, damaged: 0, description: "Office scissors" },
  { id: 17, name: "Packaging Tape",        category: "Fastening",        total: 20,  available: 14, damaged: 0, description: "Brown packaging / sealing tape" },
  { id: 18, name: "Scotch Tape",           category: "Fastening",        total: 20,  available: 15, damaged: 0, description: "Clear transparent scotch tape" },
  { id: 19, name: "Both Side Gum Tape",   category: "Fastening",        total: 10,  available:  7, damaged: 0, description: "Double-sided adhesive gum tape" },
  // ── Batteries ───────────────────────────────────────────────────
  { id: 20, name: "Pencil Battery (AA)",  category: "Batteries",        total: 40,  available: 28, damaged: 0, description: "AA-size alkaline pencil batteries" },
  { id: 21, name: "Remote Battery (AAA)", category: "Batteries",        total: 24,  available: 18, damaged: 0, description: "AAA-size alkaline remote batteries" },
  // ── Cleaning & Hygiene ──────────────────────────────────────────
  { id: 22, name: "Tissue Box",           category: "Cleaning",         total: 20,  available: 13, damaged: 0, description: "Facial tissue box" },
  { id: 23, name: "Board Brush",          category: "Cleaning",         total:  6,  available:  4, damaged: 1, description: "Whiteboard eraser/brush" },
  { id: 24, name: "Mr. Brasso",           category: "Cleaning",         total:  8,  available:  6, damaged: 0, description: "Brasso metal/surface polish" },
  { id: 25, name: "Alcohol Pad",          category: "Cleaning",         total: 50,  available: 36, damaged: 0, description: "Isopropyl alcohol cleaning pads" },
  // ── Air & Pest Control ──────────────────────────────────────────
  { id: 26, name: "Air Freshener",        category: "Air & Pest",       total: 10,  available:  7, damaged: 0, description: "Room air freshener spray/refill" },
  { id: 27, name: "Good Night (Refill)",  category: "Air & Pest",       total: 12,  available:  9, damaged: 0, description: "Mosquito repellent liquid refill" },
  { id: 28, name: "Aerosol",              category: "Air & Pest",       total:  8,  available:  5, damaged: 0, description: "Aerosol insect/mosquito spray" },
  // ── Misc ────────────────────────────────────────────────────────
  { id: 29, name: "Glow Stick",           category: "Misc",             total: 10,  available:  8, damaged: 0, description: "Emergency glow sticks for NOC use" },
];

const SEED_LOGS = [
  { id: 1, itemId:  6, itemName: "Ball Pen (Iteen)",      userId: 2, userName: "Rahim NOC",  action: "use",    qty: 10, status: "in-use",   comment: "Distributed to shift team",         ts: "2026-06-10 09:00" },
  { id: 2, itemId:  1, itemName: "Paper A4 80gm",         userId: 3, userName: "Karim NOC",  action: "use",    qty:  5, status: "in-use",   comment: "Printing weekly shift reports",      ts: "2026-06-10 10:15" },
  { id: 3, itemId: 22, itemName: "Tissue Box",            userId: 2, userName: "Rahim NOC",  action: "use",    qty:  2, status: "in-use",   comment: "NOC desk replenishment",             ts: "2026-06-10 11:30" },
  { id: 4, itemId: 13, itemName: "Stapler Machine",       userId: 3, userName: "Karim NOC",  action: "damaged",qty:  1, status: "damaged",  comment: "Spring broken, sent for replacement",ts: "2026-06-11 08:45" },
  { id: 5, itemId: 20, itemName: "Pencil Battery (AA)",   userId: 2, userName: "Rahim NOC",  action: "use",    qty:  4, status: "in-use",   comment: "Replaced batteries in UPS remotes",  ts: "2026-06-11 14:00" },
  { id: 6, itemId:  9, itemName: "Board Marker (B&B)",   userId: 3, userName: "Karim NOC",  action: "return", qty:  3, status: "available",comment: "Returned after shift briefing",       ts: "2026-06-12 09:20" },
];

// ── Tiny helpers ─────────────────────────────────────────────────────────────
const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");
const statusColor = s => s === "available" ? C.green : s === "in-use" ? C.amber : C.red;
const actionColor = a => a === "use" ? C.cyan : a === "return" ? C.green : C.red;

// ── Shared UI components ─────────────────────────────────────────────────────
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

const Btn = ({ children, variant = "primary", small, ...props }) => {
  const bg = variant === "primary" ? C.cyan : variant === "danger" ? C.red : variant === "ghost" ? "transparent" : C.borderLight;
  const fg = variant === "primary" ? "#0d1117" : variant === "danger" ? "#fff" : C.textPrimary;
  return (
    <button {...props} style={{ background: bg, color: fg, border: variant === "ghost" ? `1px solid ${C.borderLight}` : "none", borderRadius: 6, padding: small ? "5px 12px" : "9px 18px", fontSize: small ? 12 : 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", ...props.style }}>{children}</button>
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

// ── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [phone, setPhone] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");

  const handleLogin = () => {
    const u = SEED_USERS.find(u => u.phone === phone && u.password === pass && u.active);
    if (u) { setErr(""); onLogin(u); }
    else setErr("Invalid phone number or password, or account disabled.");
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        {/* Logo / Header */}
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
          <Input label="Phone Number" type="tel" placeholder="01XXXXXXXXX" value={phone} onChange={e => setPhone(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          <Input label="Password" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
          {err && <div style={{ color: C.red, fontSize: 13, marginBottom: 14, background: C.red + "15", border: `1px solid ${C.red}44`, borderRadius: 6, padding: "8px 12px" }}>{err}</div>}
          <Btn style={{ width: "100%" }} onClick={handleLogin}>Sign In</Btn>
        </div>

        <div style={{ textAlign: "center", marginTop: 18, color: C.textMuted, fontSize: 11, fontFamily: "monospace" }}>
          Demo: 01700000000 / admin123 &nbsp;|&nbsp; 01800000001 / pass123
        </div>
      </div>
    </div>
  );
}

// ── Main App Shell ────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [users, setUsers] = useState(SEED_USERS);
  const [items, setItems] = useState(SEED_ITEMS);
  const [logs, setLogs] = useState(SEED_LOGS);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  if (!user) return <LoginScreen onLogin={u => { setUser(u); setPage("dashboard"); }} />;

  const isAdmin = user.role === "admin";
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "inventory", label: "Inventory", icon: "◫" },
    { id: "logs", label: "Usage Log", icon: "≡" },
    ...(isAdmin ? [
      { id: "users", label: "Users", icon: "◎" },
      { id: "reports", label: "Reports", icon: "↗" },
    ] : []),
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.textPrimary, fontFamily: "'Inter', 'Segoe UI', sans-serif", display: "flex", flexDirection: "column" }}>
      {/* Top Nav */}
      <nav style={{ background: C.panel, borderBottom: `1px solid ${C.border}`, padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 54, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "monospace", fontWeight: 900, color: C.cyan, fontSize: 16, letterSpacing: 2 }}>NOC<span style={{ color: C.textPrimary, fontWeight: 400 }}>·IMS</span></span>
          <span style={{ color: C.textMuted, fontSize: 11, marginLeft: 4 }}>BSCPLC</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setPage(n.id)} style={{ background: page === n.id ? C.cyanDim + "44" : "none", color: page === n.id ? C.cyan : C.textSecond, border: "none", borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 13, fontFamily: "inherit", fontWeight: page === n.id ? 700 : 400 }}>
              <span style={{ marginRight: 5 }}>{n.icon}</span>{n.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: 10, color: C.textMuted, fontFamily: "monospace" }}>{isAdmin ? "ADMIN" : "NOC USER"}</div>
          </div>
          <Btn variant="ghost" small onClick={() => setUser(null)}>Sign out</Btn>
        </div>
      </nav>

      {/* Page Content */}
      <main style={{ flex: 1, padding: "28px 24px", maxWidth: 1200, width: "100%", margin: "0 auto", boxSizing: "border-box" }}>
        {page === "dashboard" && <Dashboard items={items} logs={logs} user={user} />}
        {page === "inventory" && <Inventory items={items} setItems={setItems} logs={logs} setLogs={setLogs} user={user} isAdmin={isAdmin} showToast={showToast} />}
        {page === "logs" && <Logs logs={logs} />}
        {page === "users" && isAdmin && <Users users={users} setUsers={setUsers} showToast={showToast} />}
        {page === "reports" && isAdmin && <Reports items={items} logs={logs} users={users} />}
      </main>

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ items, logs, user }) {
  const totalItems = items.reduce((s, i) => s + i.total, 0);
  const totalAvail = items.reduce((s, i) => s + i.available, 0);
  const totalInUse = items.reduce((s, i) => s + (i.total - i.available - i.damaged), 0);
  const totalDamaged = items.reduce((s, i) => s + i.damaged, 0);
  const recent = [...logs].reverse().slice(0, 6);

  const statCards = [
    { label: "Total Items", value: totalItems, sub: `${items.length} SKUs`, color: C.cyan },
    { label: "Available", value: totalAvail, sub: "Ready to use", color: C.green },
    { label: "In Use", value: totalInUse, sub: "Checked out", color: C.amber },
    { label: "Damaged", value: totalDamaged, sub: "Needs repair", color: C.red },
  ];

  return (
    <div>
      {/* Header with signal pulse — the signature element */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <PulseDot />
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Operations Dashboard</h1>
          <div style={{ color: C.textSecond, fontSize: 13, marginTop: 2 }}>Welcome back, {user.name} · {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: "20px 22px", borderLeft: `3px solid ${s.color}` }}>
            <div style={{ color: C.textSecond, fontSize: 12, fontFamily: "monospace", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 36, fontWeight: 900, fontFamily: "monospace", color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ color: C.textMuted, fontSize: 12, marginTop: 6 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Item Status Summary */}
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 22 }}>
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Item Status Overview</div>
          {items.map(item => {
            const inUse = item.total - item.available - item.damaged;
            const pct = Math.round((item.available / item.total) * 100);
            return (
              <div key={item.id} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13 }}>{item.name}</span>
                  <span style={{ fontSize: 12, fontFamily: "monospace", color: C.textSecond }}>{item.available}/{item.total}</span>
                </div>
                <div style={{ height: 6, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ display: "flex", height: "100%" }}>
                    <div style={{ width: `${(item.available / item.total) * 100}%`, background: C.green, transition: "width .3s" }} />
                    <div style={{ width: `${(inUse / item.total) * 100}%`, background: C.amber }} />
                    <div style={{ width: `${(item.damaged / item.total) * 100}%`, background: C.red }} />
                  </div>
                </div>
              </div>
            );
          })}
          <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
            {[["Available", C.green], ["In Use", C.amber], ["Damaged", C.red]].map(([l, c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.textSecond }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />{l}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 22 }}>
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Recent Activity</div>
          {recent.map(log => (
            <div key={log.id} style={{ display: "flex", gap: 12, marginBottom: 14, alignItems: "flex-start" }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: actionColor(log.action) + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 }}>
                {log.action === "use" ? "↑" : log.action === "return" ? "↓" : "⚠"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{log.itemName}</div>
                <div style={{ fontSize: 11, color: C.textSecond }}>{log.userName} · {log.ts}</div>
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

function PulseDot() {
  return (
    <div style={{ position: "relative", width: 14, height: 14, flexShrink: 0 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: C.green, animation: "pulse 2s ease-in-out infinite" }} />
      <div style={{ position: "absolute", inset: 2, borderRadius: "50%", background: C.green }} />
      <style>{`@keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(2.2);opacity:0} }`}</style>
    </div>
  );
}

// ── Inventory ─────────────────────────────────────────────────────────────────
function Inventory({ items, setItems, logs, setLogs, user, isAdmin, showToast }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [modal, setModal] = useState(null); // null | "addItem" | "editItem" | "useItem" | "viewItem"
  const [selected, setSelected] = useState(null);

  const cats = ["All", ...Array.from(new Set(items.map(i => i.category)))];
  const filtered = items.filter(i =>
    (catFilter === "All" || i.category === catFilter) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const saveItem = (data) => {
    if (selected) {
      setItems(items.map(i => i.id === selected.id ? { ...i, ...data } : i));
      showToast("Item updated.");
    } else {
      setItems([...items, { ...data, id: Date.now(), available: data.total, damaged: 0 }]);
      showToast("Item added.");
    }
    setModal(null); setSelected(null);
  };

  const deleteItem = (id) => {
    if (!window.confirm("Delete this item?")) return;
    setItems(items.filter(i => i.id !== id));
    showToast("Item deleted.", "success");
  };

  const submitUse = (logEntry) => {
    setLogs([...logs, { id: Date.now(), ...logEntry, ts: now() }]);
    setItems(items.map(i => {
      if (i.id !== logEntry.itemId) return i;
      let { available, damaged } = i;
      if (logEntry.action === "use") available = Math.max(0, available - logEntry.qty);
      else if (logEntry.action === "return") available = Math.min(i.total, available + logEntry.qty);
      else if (logEntry.action === "damaged") damaged = Math.min(i.total, damaged + logEntry.qty);
      return { ...i, available, damaged };
    }));
    showToast("Log entry saved.");
    setModal(null); setSelected(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Inventory</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search items…" style={{ background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 6, color: C.textPrimary, padding: "7px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", width: 200 }} />
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 6, color: C.textPrimary, padding: "7px 12px", fontSize: 13, fontFamily: "inherit", outline: "none" }}>
            {cats.map(c => <option key={c}>{c}</option>)}
          </select>
          {isAdmin && <Btn onClick={() => { setSelected(null); setModal("addItem"); }}>+ Add Item</Btn>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {filtered.map(item => {
          const inUse = item.total - item.available - item.damaged;
          return (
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
                {[["Available", item.available, C.green], ["In Use", inUse, C.amber], ["Damaged", item.damaged, C.red]].map(([l, v, c]) => (
                  <div key={l} style={{ background: C.bg, borderRadius: 6, padding: "8px 10px", textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 900, fontFamily: "monospace", color: c }}>{v}</div>
                    <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Btn small variant="primary" onClick={() => { setSelected(item); setModal("useItem"); }}>Use / Return</Btn>
                <Btn small variant="ghost" onClick={() => { setSelected(item); setModal("viewItem"); }}>View Log</Btn>
                {isAdmin && <>
                  <Btn small variant="ghost" onClick={() => { setSelected(item); setModal("addItem"); }}>Edit</Btn>
                  <Btn small variant="danger" onClick={() => deleteItem(item.id)}>Delete</Btn>
                </>}
              </div>
            </div>
          );
        })}
      </div>

      {modal === "addItem" && <ItemModal item={selected} onSave={saveItem} onClose={() => { setModal(null); setSelected(null); }} />}
      {modal === "useItem" && <UseModal item={selected} user={user} onSubmit={submitUse} onClose={() => { setModal(null); setSelected(null); }} />}
      {modal === "viewItem" && <ViewLogModal item={selected} logs={logs} onClose={() => { setModal(null); setSelected(null); }} />}
    </div>
  );
}

function ItemModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({ name: item?.name || "", category: item?.category || "", total: item?.total || 1, description: item?.description || "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title={item ? "Edit Item" : "Add New Item"} onClose={onClose}>
      <Input label="Item Name" value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Cisco SFP Module" />
      <Input label="Category" value={form.category} onChange={e => set("category", e.target.value)} placeholder="e.g. Optical, Hardware, Cabling" />
      <Input label="Total Quantity" type="number" min="1" value={form.total} onChange={e => set("total", parseInt(e.target.value) || 1)} />
      <Textarea label="Description" value={form.description} onChange={e => set("description", e.target.value)} placeholder="Brief description of the item" />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={() => form.name && onSave(form)}>Save Item</Btn>
      </div>
    </Modal>
  );
}

function UseModal({ item, user, onSubmit, onClose }) {
  const [action, setAction] = useState("use");
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState("in-use");
  const [comment, setComment] = useState("");

  useEffect(() => {
    setStatus(action === "use" ? "in-use" : action === "return" ? "available" : "damaged");
  }, [action]);

  const submit = () => {
    if (!comment.trim()) { alert("Please add a comment/reason."); return; }
    onSubmit({ itemId: item.id, itemName: item.name, userId: user.id, userName: user.name, action, qty: parseInt(qty), status, comment });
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
      <Textarea label="Comment / Reason *" value={comment} onChange={e => setComment(e.target.value)} placeholder="Describe why, where, or what task this is for…" />
      <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 16, fontFamily: "monospace" }}>
        Available: {item.available} &nbsp;|&nbsp; Total: {item.total}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={submit}>Save Log</Btn>
      </div>
    </Modal>
  );
}

function ViewLogModal({ item, logs, onClose }) {
  const itemLogs = logs.filter(l => l.itemId === item.id).reverse();
  return (
    <Modal title={`Log: ${item.name}`} onClose={onClose}>
      {itemLogs.length === 0 ? <div style={{ color: C.textMuted, fontSize: 13 }}>No log entries yet.</div> :
        itemLogs.map(l => (
          <div key={l.id} style={{ borderBottom: `1px solid ${C.border}`, paddingBottom: 12, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge text={l.action} color={actionColor(l.action)} />
                <span style={{ fontFamily: "monospace", fontSize: 13 }}>×{l.qty}</span>
              </div>
              <Badge text={l.status} color={statusColor(l.status)} />
            </div>
            <div style={{ fontSize: 13, color: C.textSecond }}>{l.userName} · {l.ts}</div>
            <div style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>{l.comment}</div>
          </div>
        ))}
    </Modal>
  );
}

// ── Logs ──────────────────────────────────────────────────────────────────────
function Logs({ logs }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? logs : logs.filter(l => l.action === filter);
  const sorted = [...filtered].reverse();

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Usage Log</h2>
        <div style={{ display: "flex", gap: 8 }}>
          {["all", "use", "return", "damaged"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ background: filter === f ? C.cyanDim + "55" : C.panel, color: filter === f ? C.cyan : C.textSecond, border: `1px solid ${filter === f ? C.cyanDim : C.border}`, borderRadius: 6, padding: "6px 14px", fontSize: 12, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1, cursor: "pointer" }}>{f}</button>
          ))}
        </div>
      </div>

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
            {sorted.map((l, i) => (
              <tr key={l.id} style={{ borderTop: `1px solid ${C.border}`, background: i % 2 === 0 ? "transparent" : C.bg + "66" }}>
                <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 12, color: C.textSecond, whiteSpace: "nowrap" }}>{l.ts}</td>
                <td style={{ padding: "10px 14px", fontWeight: 600 }}>{l.itemName}</td>
                <td style={{ padding: "10px 14px", color: C.textSecond }}>{l.userName}</td>
                <td style={{ padding: "10px 14px" }}><Badge text={l.action} color={actionColor(l.action)} /></td>
                <td style={{ padding: "10px 14px", fontFamily: "monospace", fontWeight: 700 }}>×{l.qty}</td>
                <td style={{ padding: "10px 14px" }}><Badge text={l.status} color={statusColor(l.status)} /></td>
                <td style={{ padding: "10px 14px", color: C.textMuted, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.comment}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && <div style={{ padding: 32, textAlign: "center", color: C.textMuted }}>No log entries for this filter.</div>}
      </div>
    </div>
  );
}

// ── Users (Admin) ─────────────────────────────────────────────────────────────
function Users({ users, setUsers, showToast }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", password: "", role: "user" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addUser = () => {
    if (!form.name || !form.phone || !form.password) { alert("Fill all fields."); return; }
    if (users.find(u => u.phone === form.phone)) { alert("Phone number already exists."); return; }
    setUsers([...users, { ...form, id: Date.now(), active: true }]);
    showToast("User added.");
    setModal(false);
    setForm({ name: "", phone: "", password: "", role: "user" });
  };

  const toggle = (id) => {
    setUsers(users.map(u => u.id === id ? { ...u, active: !u.active } : u));
    showToast("User status updated.");
  };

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
                  <Btn small variant={u.active ? "danger" : "ghost"} onClick={() => toggle(u.id)}>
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
            <Btn onClick={addUser}>Add User</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Reports (Admin) ───────────────────────────────────────────────────────────
function Reports({ items, logs, users }) {
  const byUser = users.filter(u => u.role === "user").map(u => ({
    ...u,
    count: logs.filter(l => l.userId === u.id).length,
    uses: logs.filter(l => l.userId === u.id && l.action === "use").length,
    returns: logs.filter(l => l.userId === u.id && l.action === "return").length,
    damaged: logs.filter(l => l.userId === u.id && l.action === "damaged").length,
  })).sort((a, b) => b.count - a.count);

  const byItem = items.map(i => ({
    ...i,
    uses: logs.filter(l => l.itemId === i.id && l.action === "use").reduce((s, l) => s + l.qty, 0),
    inUse: i.total - i.available - i.damaged,
    utilPct: Math.round(((i.total - i.available) / i.total) * 100),
  })).sort((a, b) => b.uses - a.uses);

  return (
    <div>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, marginBottom: 24 }}>Reports & Analytics</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Usage by User */}
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 22 }}>
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Activity by User</div>
          {byUser.map(u => (
            <div key={u.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</div>
                <div style={{ fontSize: 11, color: C.textMuted, fontFamily: "monospace" }}>{u.phone}</div>
              </div>
              <div style={{ display: "flex", gap: 10, fontSize: 12, fontFamily: "monospace" }}>
                <span style={{ color: C.cyan }}>↑{u.uses}</span>
                <span style={{ color: C.green }}>↓{u.returns}</span>
                <span style={{ color: C.red }}>⚠{u.damaged}</span>
              </div>
            </div>
          ))}
          <div style={{ marginTop: 10, fontSize: 11, color: C.textMuted, fontFamily: "monospace" }}>↑ uses &nbsp; ↓ returns &nbsp; ⚠ damaged</div>
        </div>

        {/* Usage by Item */}
        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 22 }}>
          <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>Item Utilisation</div>
          {byItem.map(i => (
            <div key={i.id} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{i.name}</span>
                <span style={{ fontSize: 12, fontFamily: "monospace", color: i.utilPct > 70 ? C.red : i.utilPct > 40 ? C.amber : C.green }}>{i.utilPct}%</span>
              </div>
              <div style={{ height: 5, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${i.utilPct}%`, height: "100%", background: i.utilPct > 70 ? C.red : i.utilPct > 40 ? C.amber : C.green, transition: "width .3s" }} />
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3, fontFamily: "monospace" }}>Total uses: {i.uses} qty &nbsp;|&nbsp; Currently out: {i.inUse}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Full log table */}
      <div style={{ marginTop: 24, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 22 }}>
        <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 14 }}>All Transactions — {logs.length} entries</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
          {[
            ["Total Transactions", logs.length, C.cyan],
            ["Check-outs", logs.filter(l => l.action === "use").length, C.amber],
            ["Returns", logs.filter(l => l.action === "return").length, C.green],f
            ["Damage Reports", logs.filter(l => l.action === "damaged").length, C.red],
          ].map(([l, v, c]) => (
            <div key={l} style={{ background: C.bg, borderRadius: 8, padding: "14px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900, fontFamily: "monospace", color: c }}>{v}</div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
