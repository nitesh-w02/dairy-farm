"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity, AlertTriangle, BarChart3, Bell, Beef, Check, ChevronDown,
  ChevronLeft, ClipboardList, Droplets, LayoutDashboard, Leaf, LogOut,
  Menu, Milk, Plus, Search, ShieldCheck, ShoppingCart,
  TrendingUp, Users, Wallet, X,
} from "lucide-react";
import api from "@/app/lib/api";

const green = "#1f7042";
const activity = [
  { type: "SUCCESS", title: "Milk collection recorded", time: "10 min ago" },
  { type: "WARNING", title: "Animal #42 vaccination due", time: "1 hr ago" },
  { type: "INFO", title: "Invoice #INV-089 generated", time: "2 hrs ago" },
  { type: "WARNING", title: "Feed stock running low", time: "3 hrs ago" },
  { type: "SUCCESS", title: "New employee added: Amit Sharma", time: "Yesterday" },
];
const allModules = [
  ["Dashboard", LayoutDashboard, "dashboard.view"], ["Animals", Beef, "animals.view"],
  ["Milk Production", Milk, "milk.view"], ["Sales & Billing", ShoppingCart, "sales.view"],
  ["Expenses", Wallet, "expenses.view"], ["Employees", Users, "employees.view"],
  ["Reports", BarChart3, "reports.view"], ["Roles & Permissions", ShieldCheck, "roles.manage"],
];
const formatDate = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function MetricCard({ metric }) {
  const Icon = metric.icon;
  return <article className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
    <div className="mb-4 flex items-start justify-between gap-3">
      <span className="rounded-xl p-3" style={{ color: metric.color, background: metric.tint }}><Icon size={23} /></span>
      {metric.change && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">↗ {metric.change}</span>}
    </div>
    <div className="text-3xl font-bold tracking-tight text-[#10251a]">{metric.value}</div>
    <div className="mt-1 font-medium text-[#273a30]">{metric.label}</div>
    <div className="mt-1 text-sm text-[#74877c]">{metric.note}</div>
  </article>;
}

function ActivityCard() {
  const tones = { SUCCESS: "bg-emerald-100 text-emerald-700", WARNING: "bg-amber-100 text-amber-700", INFO: "bg-blue-100 text-blue-700" };
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6">
    <h2 className="mb-5 text-lg font-bold text-[#14281d]">Recent Activity</h2>
    <div className="space-y-4">
      {activity.map((item) => <div key={item.title} className="flex items-start gap-3">
        <span className={`mt-0.5 rounded-md px-2 py-1 text-[10px] font-bold ${tones[item.type]}`}>{item.type}</span>
        <div className="min-w-0"><p className="font-medium leading-snug text-[#26392f]">{item.title}</p><p className="text-xs text-[#87978e]">{item.time}</p></div>
      </div>)}
    </div>
  </section>;
}

function ProductionChart() {
  const mornings = [420, 445, 410, 460, 438, 480, 455];
  const evenings = [380, 390, 365, 405, 395, 420, 400];
  const points = (values) => values.map((value, index) => `${45 + index * 105},${190 - (value - 300) * 0.48}`).join(" ");
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold text-[#14281d]">Milk Production — This Week</h2><p className="text-sm text-[#7d8e84]">Morning vs evening (litres)</p></div>
      <div className="flex gap-4 text-xs font-medium"><span className="text-[#246d41]">━ Morning</span><span className="text-amber-500">━ Evening</span></div></div>
    <div className="w-full overflow-hidden"><svg viewBox="0 0 760 230" className="h-auto w-full" role="img" aria-label="Milk production trend for the past seven days">
      {[40, 85, 130, 175, 210].map((y) => <line key={y} x1="45" x2="740" y1={y} y2={y} stroke="#e2ebe4" strokeDasharray="4 5" />)}
      <polyline points={points(mornings)} fill="none" stroke={green} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={points(evenings)} fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((day, index) => <text key={day} x={45 + index * 105} y="228" textAnchor="middle" fill="#829188" fontSize="12">{day}</text>)}
    </svg></div>
  </section>;
}

function BreedCard() {
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6">
    <h2 className="font-bold text-[#14281d]">Cattle by Breed</h2><p className="text-sm text-[#7d8e84]">Total: 248 animals</p>
    <div className="mx-auto my-6 grid h-40 w-40 place-items-center rounded-full" style={{ background: "conic-gradient(#1f7042 0 45%, #8ca997 45% 54%, #168dcc 54% 72%, #f59e0b 72% 100%)" }}><div className="h-24 w-24 rounded-full bg-white" /></div>
    <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-[#77877e]"><span>● Holstein (45%)</span><span className="text-amber-600">● Jersey (28%)</span><span className="text-sky-600">● Sahiwal (18%)</span><span className="text-[#8ca997]">● Others (9%)</span></div>
  </section>;
}

function FinanceChart() {
  const data = [[145, 80], [162, 90], [158, 88], [176, 95], [192, 102], [184, 98]];
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-[#14281d]">Income vs Expenses</h2><p className="text-sm text-[#7d8e84]">Last 6 months (₹)</p></div><div className="text-xs font-medium"><span className="mr-3 text-[#246d41]">● Income</span><span className="text-rose-500">● Expenses</span></div></div>
    <div className="flex h-48 items-end gap-3 border-b border-dashed border-[#dbe5de] px-2 sm:gap-5">{data.map(([income, expense], i) => <div key={i} className="flex h-full flex-1 items-end justify-center gap-1"><div className="w-1/2 rounded-t-md bg-[#277547]" style={{ height: `${income / 2}%` }} /><div className="w-1/2 rounded-t-md bg-rose-500" style={{ height: `${expense / 2}%` }} /></div>)}</div>
    <div className="mt-2 flex justify-around text-xs text-[#829188]">{["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"].map((month) => <span key={month}>{month}</span>)}</div>
  </section>;
}

function RoleManager({ adminData, setAdminData, currentUserId }) {
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ name: "", label: "", description: "", permissions: [] });
  const [saving, setSaving] = useState(false);
  const roles = adminData?.roles || [];
  const permissions = adminData?.permissions || [];
  const current = roles.find((role) => role._id === selected);
  const groupNames = [...new Set(permissions.map((permission) => permission.group))];

  const editRole = (role) => { setSelected(role._id); setCreating(false); };
  const togglePermission = (key) => {
    const role = current;
    const updated = role.permissions.includes(key) ? role.permissions.filter((permission) => permission !== key) : [...role.permissions, key];
    setAdminData((previous) => ({ ...previous, roles: previous.roles.map((item) => item._id === role._id ? { ...item, permissions: updated } : item) }));
  };
  const saveRole = async () => {
    setSaving(true);
    try {
      if (creating) {
        const { data } = await api.post("/admin/roles", draft);
        setAdminData((previous) => ({ ...previous, roles: [...previous.roles, data.role] }));
        setSelected(data.role._id); setCreating(false);
      } else {
        const { data } = await api.patch(`/admin/roles/${current._id}`, { permissions: current.permissions, label: current.label, description: current.description });
        setAdminData((previous) => ({ ...previous, roles: previous.roles.map((item) => item._id === data.role._id ? data.role : item) }));
      }
    } catch { /* The API interceptor reports the failure. */ }
    finally { setSaving(false); }
  };
  const setAssignedRole = async (userId, role) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
      setAdminData((previous) => ({ ...previous, users: previous.users.map((user) => user._id === userId ? { ...user, role: data.user.role } : user) }));
    } catch { /* The API interceptor reports the failure. */ }
  };

  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wide text-[#35734c]">Administration</p><h2 className="mt-1 text-2xl font-bold text-[#14281d]">Roles & permissions</h2><p className="mt-1 text-sm text-[#718278]">Control which farm tools each team role can access.</p></div>
      <button onClick={() => { setDraft({ name: "", label: "", description: "", permissions: [] }); setCreating(true); setSelected(null); }} className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e6a3b]"><Plus size={17} /> Create role</button></div>
    <div className="grid gap-5 xl:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.5fr)]">
      <div className="space-y-3">{roles.map((role) => <button key={role._id} onClick={() => editRole(role)} className={`w-full rounded-2xl border p-4 text-left transition ${current?._id === role._id ? "border-[#318153] bg-[#eff8f1] shadow-sm" : "border-[#dbe5de] bg-white hover:border-[#98b8a1]"}`}>
        <span className="flex items-center justify-between gap-2"><strong className="text-[#173222]">{role.label}</strong>{role.isSystem && <span className="rounded-full bg-[#e8f2eb] px-2 py-1 text-[10px] font-bold uppercase text-[#52745d]">System</span>}</span>
        <span className="mt-1 block text-sm text-[#77877e]">{role.description || "Custom farm role"}</span><span className="mt-3 block text-xs font-semibold text-[#43805a]">{role.permissions.length} permissions</span>
      </button>)}
        <div className="rounded-2xl border border-[#dbe5de] bg-white p-4"><h3 className="mb-3 font-bold text-[#173222]">Team access</h3><div className="max-h-64 space-y-3 overflow-y-auto">{(adminData?.users || []).map((user) => <label key={user._id} className="flex items-center justify-between gap-3 border-t border-[#edf1ee] pt-3"><span className="min-w-0"><span className="block truncate text-sm font-medium text-[#294035]">{user.name}{user._id === currentUserId ? " (you)" : ""}</span><span className="block truncate text-xs text-[#849289]">{user.email}</span></span><select disabled={user._id === currentUserId} value={user.role} onChange={(event) => setAssignedRole(user._id, event.target.value)} className="max-w-32 rounded-lg border border-[#d5e0d8] bg-white px-2 py-1.5 text-xs font-semibold text-[#315d3e] disabled:opacity-50">{roles.map((role) => <option key={role.name} value={role.name}>{role.label}</option>)}</select></label>)}</div></div>
      </div>
      <section className="rounded-2xl border border-[#dbe5de] bg-white p-5 shadow-sm sm:p-6">
        {creating ? <div className="mb-5 grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium text-[#506258]">Role name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. milker" className="mt-1 w-full rounded-xl border border-[#d8e2db] px-3 py-2.5 outline-none focus:border-[#43805a]" /></label><label className="text-sm font-medium text-[#506258]">Display name<input value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} placeholder="e.g. Milker" className="mt-1 w-full rounded-xl border border-[#d8e2db] px-3 py-2.5 outline-none focus:border-[#43805a]" /></label><label className="text-sm font-medium text-[#506258] sm:col-span-2">Description<input value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="What this team role does" className="mt-1 w-full rounded-xl border border-[#d8e2db] px-3 py-2.5 outline-none focus:border-[#43805a]" /></label></div> : current ? <div className="mb-5"><p className="text-xs font-bold uppercase tracking-wide text-[#6e8a75]">Editing role</p><h3 className="mt-1 text-xl font-bold text-[#173222]">{current.label}</h3><p className="text-sm text-[#7d8e84]">Select the permissions this role should have.</p></div> : <div className="mb-5"><h3 className="text-xl font-bold text-[#173222]">Choose a role</h3><p className="text-sm text-[#7d8e84]">Select a role to review or edit its permissions.</p></div>}
        {(creating || current) && <div className="space-y-5">{groupNames.map((group) => <div key={group}><h4 className="mb-2 border-b border-[#edf1ee] pb-2 text-xs font-bold uppercase tracking-wide text-[#708279]">{group}</h4><div className="grid gap-2 sm:grid-cols-2">{permissions.filter((permission) => permission.group === group).map((permission) => { const checked = creating ? draft.permissions.includes(permission.key) : current.permissions.includes(permission.key); return <label key={permission.key} className={`flex items-center gap-3 rounded-xl p-2.5 ${current?.name === "admin" && !creating ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:bg-[#f5f8f5]"}`}><input type="checkbox" disabled={current?.name === "admin" && !creating} checked={checked} onChange={() => creating ? setDraft({ ...draft, permissions: checked ? draft.permissions.filter((key) => key !== permission.key) : [...draft.permissions, permission.key] }) : togglePermission(permission.key)} className="h-4 w-4 accent-[#247343]" /><span className="text-sm text-[#43564a]">{permission.label}</span></label>; })}</div></div>)}
          <div className="flex justify-end border-t border-[#edf1ee] pt-4"><button disabled={saving} onClick={saveRole} className="rounded-xl bg-[#14532d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e6a3b] disabled:opacity-60">{saving ? "Saving…" : creating ? "Create role" : "Save permissions"}</button></div>
        </div>}
      </section>
    </div>
  </div>;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [adminData, setAdminData] = useState(null);
  const [active, setActive] = useState("Dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) { router.replace("/auth/login"); return; }
    api.get("/auth/me").then(({ data }) => {
      setUser(data.user); setPermissions(data.permissions || []);
      if (data.user.role === "admin") return api.get("/admin/overview").then((response) => setAdminData(response.data));
    }).catch(() => { localStorage.removeItem("token"); sessionStorage.removeItem("token"); router.replace("/auth/login"); }).finally(() => setLoading(false));
  }, [router]);

  const role = user?.role || "staff";
  const isAdmin = role === "admin";
  const modules = useMemo(() => allModules.filter(([, , permission]) => permissions.includes(permission)), [permissions]);
  const metrics = isAdmin ? [
    { icon: Beef, value: "248", label: "Total Animals", note: "12 calves born this month", change: "+4", color: "#078744", tint: "#dcfce7" },
    { icon: Milk, value: "855 L", label: "Today's Milk", note: "Morning + evening", change: "+6.2%", color: "#1d4ed8", tint: "#dbeafe" },
    { icon: TrendingUp, value: "₹1.83L", label: "Monthly Revenue", note: "vs ₹1.68L last month", change: "+8.4%", color: "#c25b00", tint: "#fef3c7" },
    { icon: Wallet, value: "₹98,000", label: "Expenses (Month)", note: "Feed 60% · Medical 25%", change: "+3.2%", color: "#dc2626", tint: "#fee2e2" },
    { icon: Users, value: "18", label: "Active Employees", note: "15 permanent, 3 contract", change: "+2", color: "#9333ea", tint: "#f3e8ff" },
    { icon: ShoppingCart, value: "₹42,500", label: "Pending Payments", note: "From 6 customers", color: "#ea580c", tint: "#ffedd5" },
  ] : role === "manager" ? [
    { icon: Beef, value: "248", label: "Total Animals", note: "12 calves born this month", change: "+4", color: "#078744", tint: "#dcfce7" },
    { icon: Milk, value: "855 L", label: "Today's Milk", note: "Morning + evening", change: "+6.2%", color: "#1d4ed8", tint: "#dbeafe" },
    { icon: TrendingUp, value: "₹1.83L", label: "Monthly Revenue", note: "vs ₹1.68L last month", change: "+8.4%", color: "#c25b00", tint: "#fef3c7" },
    { icon: Wallet, value: "₹98,000", label: "Expenses (Month)", note: "Feed 60% · Medical 25%", color: "#dc2626", tint: "#fee2e2" },
  ] : [
    { icon: Milk, value: "455 L", label: "Today's Milk (AM)", note: "Morning collection", change: "+5%", color: "#1d4ed8", tint: "#dbeafe" },
    { icon: Droplets, value: "400 L", label: "Today's Milk (PM)", note: "Evening collection", change: "+1.2%", color: "#0284a8", tint: "#cffafe" },
    { icon: Check, value: "248 / 248", label: "Animals Fed Today", note: "All animals fed ✓", color: "#078744", tint: "#dcfce7" },
    { icon: AlertTriangle, value: "3", label: "Alerts", note: "2 vaccinations due", color: "#c25b00", tint: "#fef3c7" },
  ];

  const logout = () => { localStorage.removeItem("token"); sessionStorage.removeItem("token"); router.replace("/auth/login"); };
  const selectModule = (name) => { setActive(name); setMobileOpen(false); };

  if (loading || !user) return <div className="grid min-h-screen place-items-center bg-[#f7f8f5] text-sm font-medium text-[#52745d]">Loading your farm dashboard…</div>;
  const displayName = user.name || user.email;

  return <div className="min-h-screen bg-[#f7f8f5] text-[#17291e]">
    {mobileOpen && <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#103d24] text-white transition-all duration-200 ${collapsed ? "w-[86px]" : "w-[260px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
      <div className={`flex h-[76px] items-center gap-3 border-b border-white/10 px-5 ${collapsed ? "justify-center px-3" : ""}`}><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#2c8a50]"><Leaf size={23} /></span>{!collapsed && <div><div className="font-bold tracking-tight">DairyDay</div><div className="text-xs text-white/65">Farm Management</div></div>}<button onClick={() => setMobileOpen(false)} className="ml-auto rounded-lg p-2 text-white/75 hover:bg-white/10 lg:hidden" aria-label="Close menu"><X size={19} /></button></div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">{modules.map(([name, Icon]) => <button key={name} onClick={() => selectModule(name)} title={collapsed ? name : undefined} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${active === name ? "border-l-[3px] border-amber-400 bg-[#46501e] text-amber-300" : "text-[#d2e0d5] hover:bg-white/10 hover:text-white"}`}><Icon size={20} className="shrink-0" />{!collapsed && <><span className="flex-1">{name}</span>{active === name && <ChevronDown size={16} />}</>}</button>)}</nav>
      <div className="border-t border-white/10 p-3"><button onClick={logout} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}><LogOut size={19} />{!collapsed && "Sign out"}</button></div>
    </aside>
    <button onClick={() => setCollapsed((value) => !value)} className="fixed left-[calc(260px-15px)] top-[48%] z-[51] hidden h-8 w-8 place-items-center rounded-full border border-[#d9e4dc] bg-white text-[#5c7665] shadow-sm lg:grid" style={{ left: collapsed ? "71px" : "245px" }} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}><ChevronLeft size={17} className={collapsed ? "rotate-180" : ""} /></button>
    <main className={`min-h-screen transition-[margin] duration-200 ${collapsed ? "lg:ml-[86px]" : "lg:ml-[260px]"}`}>
      <header className="sticky top-0 z-30 flex min-h-[76px] items-center gap-3 border-b border-[#dce5de] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
        <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-[#557160] hover:bg-[#f1f5f1] lg:hidden" aria-label="Open navigation"><Menu size={21} /></button>
        <label className="flex max-w-[360px] flex-1 items-center gap-2 rounded-xl bg-[#edf3ee] px-3 py-2.5 text-[#668071]"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search animals, records…" className="w-full bg-transparent text-sm outline-none placeholder:text-[#819487]" /></label>
        <div className="ml-auto flex items-center gap-2 sm:gap-3"><span className="hidden text-sm text-[#738579] sm:inline">Your role:</span><span className="rounded-lg border border-[#cfe0d2] bg-[#eff7f0] px-3 py-1.5 text-xs font-bold capitalize text-[#28633b] sm:text-sm">{role}</span><button className="relative rounded-lg p-2 text-[#61796a] hover:bg-[#f1f5f1]" aria-label="Notifications"><Bell size={20} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500" /></button><div className="hidden h-9 w-9 place-items-center rounded-full bg-[#dcefe0] text-sm font-bold text-[#28633b] sm:grid">{displayName.slice(0, 1).toUpperCase()}</div></div>
      </header>
      <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
        {active === "Roles & Permissions" && isAdmin ? <RoleManager adminData={adminData} setAdminData={setAdminData} currentUserId={user.id} /> : active === "Dashboard" ? <>
          <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight text-[#10251a] sm:text-3xl">{isAdmin ? "Admin Dashboard" : role === "manager" ? "Manager Dashboard" : "My Dashboard"}</h1><p className="mt-1 text-sm text-[#718278]">{formatDate.format(new Date())} <span className="mx-1.5">·</span> Welcome, {displayName}</p></div><div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800"><Activity size={17} /> Farm Status: Operational</div></div>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}</section>
          {isAdmin && <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{adminData && <div className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><div className="text-2xl font-bold text-[#173222]">{adminData.users.length}</div><div className="mt-1 text-sm text-[#718278]">Registered team members</div></div>}<div className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><div className="text-2xl font-bold text-[#173222]">{adminData?.roles.length || 3}</div><div className="mt-1 text-sm text-[#718278]">Configured roles</div><button onClick={() => setActive("Roles & Permissions")} className="mt-3 text-sm font-semibold text-[#277547] hover:underline">Manage access →</button></div></section>}
          {role === "staff" && <ActivityCard />}
          <section className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(300px,0.95fr)]"><ProductionChart /><BreedCard /></section>
          {role !== "staff" && <section className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(300px,0.95fr)]"><FinanceChart /><ActivityCard /></section>}
        </> : <section className="rounded-2xl border border-[#d9e4dc] bg-white p-8 text-center shadow-sm"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e8f3eb] text-[#277547]"><ClipboardList size={26} /></span><h1 className="mt-4 text-2xl font-bold text-[#173222]">{active}</h1><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#718278]">Your {role} workspace for {active.toLowerCase()} will appear here. Dashboard access follows the permissions assigned to your role.</p><button onClick={() => setActive("Dashboard")} className="mt-5 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e6a3b]">Back to dashboard</button></section>}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e1e8e2] pt-4 text-xs text-[#8a988f]"><span>DairyDay Farm Management</span><span>Signed in as {displayName}</span></footer>
      </div>
    </main>
  </div>;
}
