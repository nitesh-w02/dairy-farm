"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Beef,
  CreditCard,
  Check,
  ChevronDown,
  ChevronLeft,
  Droplets,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Milk,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
  X,
  Package,
  Truck,
  ContactRound,
  Warehouse,
  Bird,
  Fish,
  HeartPulse,
  Egg,
  Layers,
} from "lucide-react";
import api from "@/app/lib/api";
import { DashboardContext } from "./DashboardContext";

const allModules = [
  ["Dashboard", LayoutDashboard, "dashboard.view"],
  ["Animals", Beef, "animals.view"],
  ["Milk Production", Milk, "milk.view"],
  ["Sales & Billing", ShoppingCart, "sales.view"],
  ["Expenses", Wallet, "expenses.view"],
  ["Employees", Users, "employees.view"],
  ["Reports", BarChart3, "reports.view"],
  ["Roles & Permissions", ShieldCheck, "roles.manage"],
  ["Settings", SettingsIcon, "roles.manage"],
  ["Subscription", CreditCard, "roles.manage"],
];
const iconRegistry = { LayoutDashboard, Beef, Milk, ShoppingCart, Wallet, Users, BarChart3, ShieldCheck, Settings: SettingsIcon, CreditCard, Package, Truck, ContactRound, Warehouse, Bird, Fish, HeartPulse, Egg, Layers, AlertTriangle, TrendingUp, Check };
const slugToModule = Object.fromEntries(
  allModules.map(([name]) => [
    name === "Dashboard"
      ? "overview"
      : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    name,
  ]),
);
const moduleToSlug = Object.fromEntries(
  Object.entries(slugToModule).map(([slug, name]) => [name, slug]),
);
const currencyCompact = (value = 0) => value >= 100000 ? `₹${(value / 100000).toFixed(2)}L` : `₹${Number(value).toLocaleString("en-IN")}`;
export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [farms, setFarms] = useState([]);
  const [activeFarmId, setActiveFarmId] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [configuredModules, setConfiguredModules] = useState([]);
  const [adminData, setAdminData] = useState(null);
  const slug = pathname.split("/").filter(Boolean)[1];
  const active = configuredModules.find((module) => module.route === pathname)?.name || slugToModule[slug] || "Dashboard";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [notificationItems, setNotificationItems] = useState([]);
  const [farmOverview, setFarmOverview] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!notificationsOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setNotificationsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [notificationsOpen]);

  useEffect(() => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      router.replace("/auth/login");
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
        const availableFarms = data.user.farms || [];
        setFarms(availableFarms);
        const savedFarmId = localStorage.getItem("activeFarmId");
        const nextFarmId = availableFarms.some((farm) => farm.id === savedFarmId) ? savedFarmId : availableFarms[0]?.id || "";
        if (nextFarmId) localStorage.setItem("activeFarmId", nextFarmId);
        setActiveFarmId(nextFarmId);
        setPermissions(data.permissions || []);
        if (data.user.role === "admin")
          return api
            .get("/admin/overview")
            .then((response) => setAdminData(response.data));
      })
      .catch(() => {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
        router.replace("/auth/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  useEffect(() => {
    if (!user) return undefined;
    const refreshFarmData = () => {
      api.get("/farm/dashboard/overview")
        .then(({ data }) => setFarmOverview(data))
        .catch(() => setFarmOverview(null));
      api.get("/farm/notifications")
        .then(({ data }) => setNotificationItems(data.notifications || []))
        .catch(() => setNotificationItems([]));
      if (permissions.includes("reports.view")) {
        api.get("/farm/reports")
          .then(({ data }) => setReportData(data))
          .catch(() => setReportData(null));
      }
      api.get("/farm/configuration").then(({ data }) => setConfiguredModules(data.modules || [])).catch(() => setConfiguredModules([]));
    };
    refreshFarmData();
    window.addEventListener("farm-data-changed", refreshFarmData);
    return () => window.removeEventListener("farm-data-changed", refreshFarmData);
  }, [user, permissions]);

  const role = user?.role || "staff";
  const isAdmin = role === "admin";
  const modules = useMemo(() => {
    const source = configuredModules.length ? configuredModules.map((module) => [module.name, iconRegistry[module.icon] || LayoutDashboard, module.permission, module.route]) : allModules.map(([name, Icon, permission]) => [name, Icon, permission, name === "Dashboard" ? "/dashboard" : `/dashboard/${moduleToSlug[name]}`]);
    return source.filter(([, , permission]) => permissions.includes(permission));
  }, [configuredModules, permissions]);
  const animalCount = farmOverview?.animals?.total || 0;
  const todayMilk = farmOverview?.todayMilk || 0;
  const milkBySession = farmOverview?.todayMilkBySession || {};
  const monthRevenue = farmOverview?.monthRevenue || 0;
  const monthExpenses = farmOverview?.monthExpenses || 0;
  const employeeCount = farmOverview?.employees?.active || 0;
  const pendingPayments = farmOverview?.invoices?.pendingAmount || 0;
  const alertCount = farmOverview?.animals?.sick || 0;
  const fallbackMetrics = isAdmin
    ? [
        {
          icon: Beef,
          value: animalCount.toLocaleString("en-IN"),
          label: "Total Animals",
          note: `${farmOverview?.animals?.healthy || 0} healthy animals`,
          color: "#078744",
          tint: "#dcfce7",
        },
        {
          icon: Milk,
          value: `${todayMilk.toLocaleString("en-IN")} L`,
          label: "Today's Milk",
          note: `${(milkBySession.morning || 0).toLocaleString("en-IN")} L morning · ${(milkBySession.evening || 0).toLocaleString("en-IN")} L evening`,
          color: "#1d4ed8",
          tint: "#dbeafe",
        },
        {
          icon: TrendingUp,
          value: currencyCompact(monthRevenue),
          label: "Monthly Revenue",
          note: "Current month",
          color: "#c25b00",
          tint: "#fef3c7",
        },
        {
          icon: Wallet,
          value: currencyCompact(monthExpenses),
          label: "Expenses (Month)",
          note: "Current month",
          color: "#dc2626",
          tint: "#fee2e2",
        },
        {
          icon: Users,
          value: String(employeeCount),
          label: "Active Employees",
          note: "Active team members",
          color: "#9333ea",
          tint: "#f3e8ff",
        },
        {
          icon: ShoppingCart,
          value: currencyCompact(pendingPayments),
          label: "Pending Payments",
          note: "Pending or overdue invoices",
          color: "#ea580c",
          tint: "#ffedd5",
        },
      ]
    : role === "manager"
      ? [
          {
            icon: Beef,
            value: animalCount.toLocaleString("en-IN"),
            label: "Total Animals",
            note: `${farmOverview?.animals?.healthy || 0} healthy animals`,
            color: "#078744",
            tint: "#dcfce7",
          },
          {
            icon: Milk,
            value: `${todayMilk.toLocaleString("en-IN")} L`,
            label: "Today's Milk",
            note: "Today's total collection",
            color: "#1d4ed8",
            tint: "#dbeafe",
          },
          {
            icon: TrendingUp,
            value: currencyCompact(monthRevenue),
            label: "Monthly Revenue",
            note: "Current month",
            color: "#c25b00",
            tint: "#fef3c7",
          },
          {
            icon: Wallet,
            value: currencyCompact(monthExpenses),
            label: "Expenses (Month)",
            note: "Current month",
            color: "#dc2626",
            tint: "#fee2e2",
          },
        ]
      : [
          {
            icon: Milk,
            value: `${(milkBySession.morning || 0).toLocaleString("en-IN")} L`,
            label: "Today's Milk (AM)",
            note: "Morning collection",
            color: "#1d4ed8",
            tint: "#dbeafe",
          },
          {
            icon: Droplets,
            value: `${(milkBySession.evening || 0).toLocaleString("en-IN")} L`,
            label: "Today's Milk (PM)",
            note: "Evening collection",
            color: "#0284a8",
            tint: "#cffafe",
          },
          {
            icon: Check,
            value: animalCount.toLocaleString("en-IN"),
            label: "Registered Animals",
            note: "From animal records",
            color: "#078744",
            tint: "#dcfce7",
          },
          {
            icon: AlertTriangle,
            value: String(alertCount),
            label: "Alerts",
            note: "Animals marked sick",
            color: "#c25b00",
            tint: "#fef3c7",
          },
        ];
  const metrics = !isAdmin && farmOverview?.widgets?.length ? farmOverview.widgets.map((metric) => ({ ...metric, icon: iconRegistry[metric.icon] || LayoutDashboard })) : fallbackMetrics;

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    localStorage.removeItem("activeFarmId");
    router.replace("/auth/login");
  };
  const selectModule = (name) => {
    const module = modules.find(([moduleName]) => moduleName === name);
    router.push(module?.[3] || (name === "Dashboard" ? "/dashboard" : `/dashboard/${moduleToSlug[name] || "overview"}`));
    setMobileOpen(false);
  };
  const openNotifications = async () => {
    setNotificationsOpen(true);
    setNotificationsRead(false);
    try {
      const { data } = await api.get("/farm/notifications");
      setNotificationItems(data.notifications || []);
    } catch {
      setNotificationItems([]);
    }
  };

  if (loading || !user)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f8f5] text-sm font-medium text-[#52745d]">
        Loading your farm dashboard…
      </div>
    );
  if (user.role !== "admin" && !user.teamAccount && user.applicationStatus !== "approved") {
    const status = user.applicationStatus || "not_submitted";
    const kycStatus = user.kycStatus || "not_submitted";
    const needsKyc = kycStatus !== "approved";
    const title = needsKyc ? kycStatus === "pending" ? "KYC documents under review" : kycStatus === "rejected" ? "Update your KYC documents" : "Verify your identity first" : status === "pending" ? "Farm details under review" : status === "rejected" ? "Update your farm application" : "Continue with farm details";
    const message = needsKyc ? kycStatus === "pending" ? "The superadmin is reviewing your owner identity and farm address proofs. Farm details unlock after KYC approval." : kycStatus === "rejected" ? "The superadmin requested changes to your KYC documents. Update and resubmit them to continue." : "Upload owner identity and farm address proof. After superadmin approval, you can enter your dairy farm details." : status === "pending" ? "Your approved KYC is complete. The superadmin is now reviewing your farm details." : status === "rejected" ? "Your farm details need changes. Update the application and submit it again." : "Your KYC is approved. Continue by adding your dairy farm details and required documents.";
    const action = needsKyc ? kycStatus === "pending" ? "View KYC status" : "Submit KYC documents" : status === "pending" ? "View farm application" : "Continue farm application";
    return <main className="grid min-h-screen place-items-center bg-[#f7f8f5] p-6"><section className="w-full max-w-xl rounded-3xl border border-[#dce8de] bg-white p-8 shadow-sm"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#35734c]">Farm access</p><h1 className="mt-3 text-3xl font-bold text-[#14281d]">{title}</h1><p className="mt-3 leading-7 text-[#718278]">{message}</p><a className="mt-6 inline-flex rounded-xl bg-[#14532d] px-5 py-3 font-semibold text-white" href="/farm-application">{action}</a><button onClick={logout} className="ml-3 rounded-xl border px-5 py-3 font-semibold text-[#52685a]">Sign out</button></section></main>;
  }
  if (user.role !== "admin" && !user.teamAccount && user.onboardingStatus === "subscription" && slug !== "subscription") {
    return <main className="grid min-h-screen place-items-center bg-[#f7f8f5] p-6"><section className="w-full max-w-xl rounded-3xl border border-[#dce8de] bg-white p-8 shadow-sm"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#35734c]">Farm access</p><h1 className="mt-3 text-3xl font-bold text-[#14281d]">Choose a subscription to activate your portal</h1><p className="mt-3 leading-7 text-[#718278]">Your owner KYC and farm have been approved. Select a plan and complete verified checkout to unlock the operational dashboard.</p><a className="mt-6 inline-flex rounded-xl bg-[#14532d] px-5 py-3 font-semibold text-white" href="/dashboard/subscription">View subscription plans</a><button onClick={logout} className="ml-3 rounded-xl border px-5 py-3 font-semibold text-[#52685a]">Sign out</button></section></main>;
  }
  const displayName = user.name || user.email;
  const profileImage =
    user.profileImage || user.avatar || user.photoUrl || user.image;
  const dashboardContext = {
    isAdmin,
    role,
    permissions,
    displayName,
    email: user.email,
    updateCurrentUser: (updatedUser) => setUser((current) => ({ ...current, ...updatedUser })),
    farmOverview,
    reportData,
    notificationItems,
    adminData,
    setAdminData,
    currentUserId: user.id,
    metrics,
    modules: configuredModules,
    selectModule,
  };

  return (
    <DashboardContext.Provider value={dashboardContext}>
    <div className="min-h-screen bg-[#f7f8f5] text-[#17291e]">
      {notificationsOpen && (
        <button
          type="button"
          aria-label="Close notifications"
          onClick={() => setNotificationsOpen(false)}
          className="fixed inset-0 z-[60] cursor-default bg-black/30"
        />
      )}
      <aside
        role="dialog"
        aria-modal={notificationsOpen}
        aria-hidden={!notificationsOpen}
        inert={!notificationsOpen}
        aria-labelledby="notifications-title"
        className={`fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col border-l border-[#d9e4dc] bg-white shadow-2xl transition-transform duration-300 ease-out ${notificationsOpen ? "translate-x-0" : "pointer-events-none translate-x-full"}`}
      >
            <div className="flex items-center justify-between border-b border-[#e1e8e2] px-5 py-4">
              <div>
                <h2 id="notifications-title" className="text-lg font-bold text-[#14281d]">Notifications</h2>
                <p className="mt-0.5 text-xs text-[#7d8e84]">Farm updates and reminders</p>
              </div>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg p-2 text-[#61796a] hover:bg-[#f1f5f1]"
              >
                <X size={19} />
              </button>
            </div>
            <div className="flex items-center justify-between border-b border-[#edf1ed] px-5 py-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#829188]">Recent activity</span>
              <button
                type="button"
                onClick={() => setNotificationsRead(true)}
                disabled={notificationsRead}
                className="text-xs font-semibold text-[#277547] hover:underline disabled:cursor-default disabled:text-[#8a988f] disabled:no-underline"
              >
                {notificationsRead ? "All caught up" : "Mark all as read"}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {notificationItems.map((item) => (
                <article key={item.id} className={`flex gap-3 border-b border-[#edf1ed] px-5 py-4 ${notificationsRead ? "" : "bg-[#f8fbf8]"}`}>
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.type === "success" ? "bg-emerald-500" : item.type === "warning" ? "bg-amber-500" : "bg-sky-500"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold text-[#243a2c]">{item.title}</h3>
                      <time className="shrink-0 text-[11px] text-[#8a988f]">{item.time ? new Date(item.time).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : ""}</time>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-[#718278]">{item.detail}</p>
                  </div>
                </article>
              ))}
              {notificationItems.length === 0 && <p className="px-5 py-10 text-center text-sm text-[#829188]">No notifications yet. Farm updates will appear here.</p>}
            </div>
            <div className="border-t border-[#e1e8e2] px-5 py-3 text-xs text-[#8a988f]">
              Live farm updates
            </div>
      </aside>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#103d24] text-white transition-all duration-200 ${collapsed ? "w-[86px]" : "w-[260px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div
          className={`flex h-[76px] items-center gap-3 border-b border-white/10 px-5 ${collapsed ? "justify-center px-3" : ""}`}
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#2c8a50]">
            <Leaf size={23} />
          </span>
          {!collapsed && (
            <div>
              <div className="font-bold tracking-tight">DairyDay</div>
              <div className="text-xs text-white/65">Farm Management</div>
            </div>
          )}
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto rounded-lg p-2 text-white/75 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {modules.map(([name, Icon, permission, route]) => (
            <button
              key={name}
              onClick={() => selectModule(name)}
              title={collapsed ? name : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${active === name ? "border-l-[3px] border-amber-400 bg-[#46501e] text-amber-300" : "text-[#d2e0d5] hover:bg-white/10 hover:text-white"}`}
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1">{name}</span>
                  {active === name && <ChevronDown size={16} />}
                </>
              )}
            </button>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          <button
            onClick={logout}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white ${collapsed ? "justify-center" : ""}`}
          >
            <LogOut size={19} />
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
      <button
        onClick={() => setCollapsed((value) => !value)}
        className="fixed left-[calc(260px-15px)] top-[48%] z-[51] hidden h-8 w-8 place-items-center rounded-full border border-[#d9e4dc] bg-white text-[#5c7665] shadow-sm lg:grid"
        style={{ left: collapsed ? "71px" : "245px" }}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <ChevronLeft size={17} className={collapsed ? "rotate-180" : ""} />
      </button>
      <main
        className={`min-h-screen transition-[margin] duration-200 ${collapsed ? "lg:ml-[86px]" : "lg:ml-[260px]"}`}
      >
        <header className="sticky top-0 z-30 flex min-h-[76px] items-center gap-3 border-b border-[#dce5de] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-[#557160] hover:bg-[#f1f5f1] lg:hidden"
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>
          <label className="flex max-w-[360px] flex-1 items-center gap-2 rounded-xl bg-[#edf3ee] px-3 py-2.5 text-[#668071]">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search animals, records…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#819487]"
            />
          </label>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {farms.length > 1 && <select aria-label="Switch farm" value={activeFarmId} onChange={(event) => { const nextId = event.target.value; localStorage.setItem("activeFarmId", nextId); setActiveFarmId(nextId); window.dispatchEvent(new Event("farm-data-changed")); }} className="max-w-44 rounded-lg border border-[#dce5de] bg-white px-2 py-2 text-xs font-semibold text-[#385243] sm:max-w-56 sm:text-sm">{farms.map((farm) => <option key={farm.id} value={farm.id}>{farm.name} · {farm.farmType}</option>)}</select>}
            <button
              type="button"
              onClick={openNotifications}
              aria-expanded={notificationsOpen}
              aria-controls="notifications-title"
              className="relative rounded-lg p-2 text-[#61796a] hover:bg-[#f1f5f1]"
              aria-label="Notifications"
            >
              <Bell size={20} />
              {!notificationsRead && notificationItems.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500" />}
            </button>
            <div className="flex items-center gap-2.5 border-l border-[#e3ebe5] pl-3 sm:gap-3 sm:pl-4">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={`${displayName} profile`}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-[#e4efe6]"
                />
              ) : (
                <div
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dcefe0] text-sm font-bold text-[#28633b] ring-2 ring-[#e4efe6]"
                  aria-label={`${displayName} profile`}
                >
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-36 truncate text-sm font-semibold text-[#243a2c]">
                  {displayName}
                </p>
                <p className="text-xs capitalize text-[#738579]">{role}</p>
              </div>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
          {children}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e1e8e2] pt-4 text-xs text-[#8a988f]">
            <span>DairyDay Farm Management</span>
            <span>Signed in as {displayName}</span>
          </footer>
        </div>
      </main>
    </div>
    </DashboardContext.Provider>
  );
}
