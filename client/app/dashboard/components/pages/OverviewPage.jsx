"use client";

import { Activity } from "lucide-react";
import { useDashboard } from "../DashboardContext";

const green = "#1f7042";
const formatDate = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function MetricCard({ metric }) {
  const Icon = metric.icon;
  return <article className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6"><div className="mb-4 flex items-start justify-between gap-3"><span className="rounded-xl p-3" style={{ color: metric.color, background: metric.tint }}><Icon size={23} /></span>{metric.change && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">↗ {metric.change}</span>}</div><div className="text-3xl font-bold tracking-tight text-[#10251a]">{metric.value}</div><div className="mt-1 font-medium text-[#273a30]">{metric.label}</div><div className="mt-1 text-sm text-[#74877c]">{metric.note}</div></article>;
}

function ActivityCard({ items }) {
  const tones = { success: "bg-emerald-100 text-emerald-700", warning: "bg-amber-100 text-amber-700", info: "bg-blue-100 text-blue-700" };
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6"><h2 className="mb-5 text-lg font-bold text-[#14281d]">Recent Activity</h2><div className="space-y-4">{items.slice(0, 5).map((item) => <div key={item.id} className="flex items-start gap-3"><span className={`mt-0.5 rounded-md px-2 py-1 text-[10px] font-bold ${tones[item.type] || "bg-slate-100 text-slate-700"}`}>{item.type.toUpperCase()}</span><div className="min-w-0"><p className="font-medium leading-snug text-[#26392f]">{item.title}</p><p className="text-xs text-[#87978e]">{item.time ? new Date(item.time).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : item.detail}</p></div></div>)}{items.length === 0 && <p className="text-sm text-[#87978e]">No recent farm activity yet.</p>}</div></section>;
}

function ProductionChart({ weeklyMilk }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const dateKey = date.toISOString().slice(0, 10);
    const rows = weeklyMilk.filter((record) => record.date === dateKey);
    return { dateKey, label: date.toLocaleDateString("en", { weekday: "short" }), morning: rows.find((row) => row.session === "Morning")?.total || 0, evening: rows.find((row) => row.session === "Evening")?.total || 0 };
  });
  const max = Math.max(...days.flatMap((day) => [day.morning, day.evening]), 1);
  const points = (session) => days.map((day, index) => `${45 + index * 105},${190 - (day[session] / max) * 145}`).join(" ");
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6"><div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold text-[#14281d]">Milk Production — This Week</h2><p className="text-sm text-[#7d8e84]">Morning vs evening (litres)</p></div><div className="flex gap-4 text-xs font-medium"><span className="text-[#246d41]">━ Morning</span><span className="text-amber-500">━ Evening</span></div></div><div className="w-full overflow-hidden"><svg viewBox="0 0 760 230" className="h-auto w-full" role="img" aria-label="Milk production trend for the past seven days">{[40,85,130,175,210].map((y) => <line key={y} x1="45" x2="740" y1={y} y2={y} stroke="#e2ebe4" strokeDasharray="4 5" />)}<polyline points={points("morning")} fill="none" stroke={green} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><polyline points={points("evening")} fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />{days.map((day,index) => <text key={day.dateKey} x={45+index*105} y="228" textAnchor="middle" fill="#829188" fontSize="12">{day.label}</text>)}</svg></div></section>;
}

function BreedCard({ breeds, total }) {
  const palette = ["#1f7042", "#f59e0b", "#168dcc", "#8ca997", "#8b5cf6", "#ef4444"];
  const data = breeds.map((breed,index) => ({ ...breed, color: palette[index % palette.length], percent: total ? Math.round((breed.count / total) * 100) : 0 }));
  let end = 0;
  const gradient = data.length ? `conic-gradient(${data.map((breed) => { const start = end; end += breed.count / total * 100; return `${breed.color} ${start}% ${end}%`; }).join(", ")})` : "conic-gradient(#e8eee9 0 100%)";
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6"><h2 className="font-bold text-[#14281d]">Cattle by Breed</h2><p className="text-sm text-[#7d8e84]">Total: {total} animals</p><div className="mx-auto my-6 grid h-40 w-40 place-items-center rounded-full" style={{ background: gradient }}><div className="grid h-24 w-24 place-items-center rounded-full bg-white text-sm font-bold text-[#173222]">{total}</div></div><div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">{data.map((breed) => <span key={breed.name} className="truncate" style={{ color: breed.color }}>● {breed.name} ({breed.percent}%)</span>)}{!data.length && <span className="col-span-2 text-center text-[#77877e]">Add animals to show breeds.</span>}</div></section>;
}

function FinanceChart({ monthlyData }) {
  const max = Math.max(...monthlyData.flatMap((item) => [item.revenue, item.expense]), 1);
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-[#14281d]">Income vs Expenses</h2><p className="text-sm text-[#7d8e84]">Last six months (₹)</p></div><div className="text-xs font-medium"><span className="mr-3 text-[#246d41]">● Income</span><span className="text-rose-500">● Expenses</span></div></div><div className="flex h-48 items-end gap-3 border-b border-dashed border-[#dbe5de] px-2 sm:gap-5">{monthlyData.map((item) => <div key={item.month} className="flex h-full flex-1 items-end justify-center gap-1"><div title={`Revenue: ₹${item.revenue.toLocaleString("en-IN")}`} className="w-1/2 rounded-t-md bg-[#277547]" style={{ height: `${(item.revenue / max) * 90}%` }} /><div title={`Expenses: ₹${item.expense.toLocaleString("en-IN")}`} className="w-1/2 rounded-t-md bg-rose-500" style={{ height: `${(item.expense / max) * 90}%` }} /></div>)}</div><div className="mt-2 flex justify-around text-xs text-[#829188]">{monthlyData.map((item) => <span key={item.month}>{item.month}</span>)}</div>{monthlyData.length === 0 && <p className="mt-3 text-xs text-[#8a988f]">Finance chart will populate when invoices and expenses are recorded.</p>}</section>;
}

export default function OverviewPage({ isAdmin, role, displayName, adminData, metrics, onNavigate }) {
  const { farmOverview, reportData, notificationItems } = useDashboard();
  const weeklyMilk = farmOverview?.weeklyMilk || [];
  const breeds = farmOverview?.animalsByBreed || [];
  const monthlyData = reportData?.monthlyData || [];
  return <div className="space-y-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight text-[#10251a] sm:text-3xl">{isAdmin ? "Admin Dashboard" : role === "manager" ? "Manager Dashboard" : "My Dashboard"}</h1><p className="mt-1 text-sm text-[#718278]">{formatDate.format(new Date())}<span className="mx-1.5">·</span> Welcome, {displayName}</p></div><div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800"><Activity size={17} /> Farm Status: Operational</div></div>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}</section>
    {isAdmin && <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{adminData && <article className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><div className="text-2xl font-bold text-[#173222]">{adminData.users?.length || 0}</div><div className="mt-1 text-sm text-[#718278]">Registered team members</div></article>}<article className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><div className="text-2xl font-bold text-[#173222]">{adminData?.roles?.length || 0}</div><div className="mt-1 text-sm text-[#718278]">Configured roles</div><button onClick={() => onNavigate("Roles & Permissions")} className="mt-3 text-sm font-semibold text-[#277547] hover:underline">Manage access →</button></article></section>}
    {role !== "staff" && <section className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(300px,0.95fr)]"><ProductionChart weeklyMilk={weeklyMilk} /><BreedCard breeds={breeds} total={farmOverview?.animals?.total || 0} /></section>}
    <section className={`grid gap-4 ${role === "staff" ? "" : "xl:grid-cols-[minmax(0,2fr)_minmax(300px,0.95fr)]"}`}>{role !== "staff" && <FinanceChart monthlyData={monthlyData} />}<ActivityCard items={notificationItems || []} /></section>
  </div>;
}
