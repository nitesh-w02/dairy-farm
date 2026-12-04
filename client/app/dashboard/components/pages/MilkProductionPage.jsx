"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Download, Droplets, Plus, Trash2, TrendingUp, X } from "lucide-react";
import useApiRecords from "../useApiRecords";
import { useDashboard } from "../DashboardContext";

const todayInput = () => new Date().toISOString().slice(0, 10);
const inputClass = "w-full rounded-xl border border-[#d9e4dc] bg-white px-3 py-2.5 text-sm text-[#243a2c] outline-none focus:border-[#7ba88a] focus:ring-2 focus:ring-[#dcefe0]";
const dateKey = (date) => new Date(date).toLocaleDateString("en-CA");

export default function MilkProductionPage() {
  const { records, loading, create, remove } = useApiRecords("/farm/milk-records");
  const { permissions } = useDashboard();
  const canManage = permissions.includes("milk.manage");
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ session: "Morning", collectionDate: todayInput(), collector: "", quantity: "", fat: "3.8", snf: "8.4" });
  const today = todayInput();
  const todayRecords = useMemo(() => records.filter((record) => dateKey(record.collectionDate) === today), [records, today]);
  const totalToday = todayRecords.reduce((total, record) => total + Number(record.quantity || 0), 0);
  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - 6); weekStart.setHours(0, 0, 0, 0);
  const weeklyRecords = records.filter((record) => new Date(record.collectionDate) >= weekStart);
  const weeklyAverage = Math.round(weeklyRecords.reduce((total, record) => total + Number(record.quantity || 0), 0) / 7);
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const monthlyRecords = records.filter((record) => new Date(record.collectionDate) >= monthStart);
  const monthlyTotal = monthlyRecords.reduce((total, record) => total + Number(record.quantity || 0), 0);
  const averageFat = records.length ? (records.reduce((total, record) => total + Number(record.fat || 0), 0) / records.length).toFixed(1) : "0.0";
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const dayRecords = weeklyRecords.filter((record) => dateKey(record.collectionDate) === dateKey(date));
    return { date, day: date.toLocaleDateString("en", { weekday: "short" }), morning: dayRecords.filter((record) => record.session === "Morning").reduce((sum, record) => sum + record.quantity, 0), evening: dayRecords.filter((record) => record.session === "Evening").reduce((sum, record) => sum + record.quantity, 0) };
  });
  const todayFat = todayRecords.length ? (todayRecords.reduce((total, record) => total + Number(record.fat || 0), 0) / todayRecords.length).toFixed(1) : averageFat;
  const summary = [
    { label: "Today's Total", value: `${totalToday} L`, note: `${todayRecords.length} collection records`, icon: Droplets, color: "bg-sky-50 text-sky-700" },
    { label: "Weekly Average", value: `${weeklyAverage} L/day`, note: "Last 7 days", icon: TrendingUp, color: "bg-emerald-50 text-emerald-700" },
    { label: "Monthly Total", value: `${monthlyTotal.toLocaleString("en-IN")} L`, note: "Current month", icon: CalendarDays, color: "bg-amber-50 text-amber-700" },
    { label: "Average Fat", value: `${todayFat}%`, note: `Overall average ${averageFat}%`, icon: Droplets, color: "bg-violet-50 text-violet-700" },
  ];

  const exportRecords = () => {
    const rows = [["Session", "Date", "Collector", "Quantity (L)", "Fat %", "SNF %"], ...records.map((record) => [record.session, dateKey(record.collectionDate), record.collector, record.quantity, record.fat, record.snf])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "milk-collection.csv"; link.click(); URL.revokeObjectURL(url);
  };
  const save = async (event) => {
    event.preventDefault(); setSaving(true);
    try { await create({ ...form, quantity: Number(form.quantity), fat: Number(form.fat), snf: Number(form.snf) }); setForm((current) => ({ ...current, collector: "", quantity: "" })); setFormOpen(false); }
    finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-wide text-[#35734c]">Farm operations</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-[#10251a] sm:text-3xl">Milk Production</h1><p className="mt-1 text-sm text-[#718278]">Daily collection tracking and quality logs.</p></div><div className="flex gap-2"><button type="button" onClick={exportRecords} disabled={!records.length} className="inline-flex items-center gap-2 rounded-xl border border-[#d9e4dc] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#526b5b] hover:bg-[#f5f8f5] disabled:opacity-50"><Download size={16} /> Export CSV</button>{canManage && <button type="button" onClick={() => setFormOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e6a3b]"><Plus size={17} /> Record Collection</button>}</div></div>
      {formOpen && <form onSubmit={save} className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-[#14281d]">Record milk collection</h2><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-[#61796a] hover:bg-[#f1f5f1]"><X size={18} /></button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[["session","Session"],["collectionDate","Date"],["collector","Collector"],["quantity","Quantity (L)"],["fat","Fat %"],["snf","SNF %"]].map(([key,label]) => <label key={key} className="text-xs font-semibold text-[#61796a]">{label}{key === "session" ? <select className={`${inputClass} mt-1.5`} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}><option>Morning</option><option>Evening</option></select> : <input required type={key === "collectionDate" ? "date" : key === "collector" ? "text" : "number"} min={key === "collector" ? undefined : 0} step={key === "quantity" ? "0.1" : "0.01"} className={`${inputClass} mt-1.5`} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} />}</label>)}</div><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-[#d9e4dc] px-4 py-2 text-sm font-semibold text-[#526b5b]">Cancel</button><button disabled={saving} className="rounded-xl bg-[#14532d] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : "Save record"}</button></div></form>}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">{summary.map(({ label, value, note, icon: Icon, color }) => <article key={label} className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><span className={`mb-3 inline-grid h-10 w-10 place-items-center rounded-xl ${color}`}><Icon size={19} /></span><p className="text-2xl font-bold text-[#10251a]">{value}</p><p className="mt-1 text-sm font-medium text-[#273a30]">{label}</p><p className="mt-1 text-xs text-[#87978e]">{note}</p></article>)}</section>
      <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6"><div className="mb-5"><h2 className="font-bold text-[#14281d]">Weekly Production Overview</h2><p className="text-sm text-[#7d8e84]">Milk collected by session (litres)</p></div><div className="grid h-56 grid-cols-7 items-end gap-3 border-b border-[#e1e8e2] px-1 sm:gap-6 sm:px-4">{daily.map(({ date, day, morning, evening }) => <div key={date.toISOString()} className="flex h-full flex-col items-center justify-end gap-2"><div className="flex h-[85%] w-full max-w-12 items-end gap-1" title={`${day}: ${morning + evening} L`}><div className="w-1/2 rounded-t-md bg-[#277547]" style={{ height: `${Math.min((morning / Math.max(...daily.map((item) => item.morning + item.evening), 1)) * 100, 100)}%` }} /><div className="w-1/2 rounded-t-md bg-amber-400" style={{ height: `${Math.min((evening / Math.max(...daily.map((item) => item.morning + item.evening), 1)) * 100, 100)}%` }} /></div><span className="pb-2 text-xs text-[#829188]">{day}</span></div>)}</div><p className="mt-3 text-right text-xs text-[#8a988f]">{loading ? "Loading records…" : `${records.length} collection records`}</p></section>
      <section className="overflow-hidden rounded-2xl border border-[#d9e4dc] bg-white shadow-sm"><div className="border-b border-[#e1e8e2] px-4 py-4 sm:px-5"><h2 className="font-bold text-[#14281d]">Today’s Collection</h2><p className="mt-1 text-sm text-[#7d8e84]">{new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}</p></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#f5f8f5] text-[11px] uppercase tracking-wide text-[#74877c]"><tr>{["Session","Time","Collector","Quantity","Fat %","SNF %","Actions"].map((heading) => <th key={heading} className="whitespace-nowrap px-5 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#edf1ed]">{todayRecords.map((record) => <tr key={record._id} className="hover:bg-[#f8faf8]"><td className="px-5 py-4 font-semibold text-[#243a2c]">{record.session}</td><td className="px-5 py-4 text-[#5f7367]">{new Date(record.collectionDate).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</td><td className="px-5 py-4 text-[#5f7367]">{record.collector}</td><td className="px-5 py-4 font-semibold text-[#246d41]">{record.quantity} L</td><td className="px-5 py-4 text-[#5f7367]">{record.fat}%</td><td className="px-5 py-4 text-[#5f7367]">{record.snf}%</td><td className="px-5 py-4"><button type="button" disabled={!canManage} onClick={() => remove(record._id)} aria-label={`Delete ${record.session} collection`} className="rounded p-1 text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={15} /></button></td></tr>)}{!loading && todayRecords.length === 0 && <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-[#74877c]">No milk collections recorded today.</td></tr>}{loading && <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-[#74877c]">Loading collection records…</td></tr>}</tbody><tfoot className="bg-[#f8faf8]"><tr><td colSpan={3} className="px-5 py-3 font-semibold text-[#243a2c]">Total</td><td className="px-5 py-3 font-bold text-[#246d41]">{totalToday} L</td><td colSpan={3} /></tr></tfoot></table></div></section>
    </div>
  );
}
