"use client";

import { useMemo, useState } from "react";
import { Beef, Filter, Heart, Pencil, Plus, Search, Syringe, Tag, Trash2, X } from "lucide-react";
import useApiRecords from "../useApiRecords";
import { useDashboard } from "../DashboardContext";

const emptyForm = { tag: "", name: "", breed: "", ageYears: "", gender: "Female", status: "Healthy", milkPerDay: "", weightKg: "", lastVaccine: "" };
const inputClass = "w-full rounded-xl border border-[#d9e4dc] bg-white px-3 py-2.5 text-sm text-[#243a2c] outline-none focus:border-[#7ba88a] focus:ring-2 focus:ring-[#dcefe0]";
const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : "";

export default function AnimalsPage() {
  const { records: animals, loading, create, update, remove } = useApiRecords("/farm/animals");
  const { permissions } = useDashboard();
  const canManage = permissions.includes("animals.manage");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const visibleAnimals = useMemo(() => animals.filter((animal) => {
    const matchesQuery = [animal.tag, animal.name, animal.breed].some((value) => value?.toLowerCase().includes(query.trim().toLowerCase()));
    return matchesQuery && (statusFilter === "All statuses" || animal.status === statusFilter);
  }), [animals, query, statusFilter]);
  const summaries = [
    { label: "Total Animals", value: animals.length, icon: Beef, color: "bg-emerald-50 text-emerald-700" },
    { label: "Healthy", value: animals.filter((animal) => animal.status === "Healthy").length, icon: Heart, color: "bg-sky-50 text-sky-700" },
    { label: "Pregnant", value: animals.filter((animal) => animal.status === "Pregnant").length, icon: Tag, color: "bg-amber-50 text-amber-700" },
    { label: "Sick / Under Care", value: animals.filter((animal) => animal.status === "Sick").length, icon: Syringe, color: "bg-rose-50 text-rose-700" },
  ];
  const statusStyles = { Healthy: "bg-emerald-50 text-emerald-700", Pregnant: "bg-amber-50 text-amber-700", Sick: "bg-rose-50 text-rose-700" };

  const startCreate = () => { setEditingId(null); setForm(emptyForm); setFormOpen(true); };
  const startEdit = (animal) => {
    setEditingId(animal._id);
    setForm({ tag: animal.tag, name: animal.name, breed: animal.breed, ageYears: animal.ageYears ?? "", gender: animal.gender, status: animal.status, milkPerDay: animal.milkPerDay ?? "", weightKg: animal.weightKg ?? "", lastVaccine: dateValue(animal.lastVaccine) });
    setFormOpen(true);
  };
  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = { ...form, ageYears: Number(form.ageYears) || 0, milkPerDay: Number(form.milkPerDay) || 0, weightKg: Number(form.weightKg) || 0, lastVaccine: form.lastVaccine || null };
    try {
      if (editingId) await update(editingId, payload);
      else await create(payload);
      setFormOpen(false);
    } finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm font-semibold uppercase tracking-wide text-[#35734c]">Farm operations</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-[#10251a] sm:text-3xl">Animal Management</h1><p className="mt-1 text-sm text-[#718278]">Track livestock health, breeds, and production.</p></div>
        {canManage && <button type="button" onClick={startCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e6a3b]"><Plus size={17} /> Add Animal</button>}
      </div>
      {formOpen && <form onSubmit={save} className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-[#14281d]">{editingId ? "Edit animal" : "Add animal"}</h2><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-[#61796a] hover:bg-[#f1f5f1]"><X size={18} /></button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[["tag","Tag / ID","text"],["name","Name","text"],["breed","Breed","text"],["ageYears","Age (years)","number"],["milkPerDay","Milk per day (L)","number"],["weightKg","Weight (kg)","number"],["lastVaccine","Last vaccine","date"]].map(([key,label,type]) => <label key={key} className="text-xs font-semibold text-[#61796a]">{label}<input required={key === "tag" || key === "name" || key === "breed"} min={type === "number" ? 0 : undefined} type={type} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} className={`${inputClass} mt-1.5`} /></label>)}<label className="text-xs font-semibold text-[#61796a]">Gender<select value={form.gender} onChange={(event) => setForm((current) => ({ ...current, gender: event.target.value }))} className={`${inputClass} mt-1.5`}>{["Female","Male"].map((option) => <option key={option}>{option}</option>)}</select></label><label className="text-xs font-semibold text-[#61796a]">Status<select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))} className={`${inputClass} mt-1.5`}>{["Healthy","Pregnant","Sick"].map((option) => <option key={option}>{option}</option>)}</select></label></div><div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-[#d9e4dc] px-4 py-2 text-sm font-semibold text-[#526b5b]">Cancel</button><button disabled={saving} className="rounded-xl bg-[#14532d] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : editingId ? "Save animal" : "Add animal"}</button></div></form>}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">{summaries.map(({ label, value, icon: Icon, color }) => <article key={label} className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm"><span className={`mb-3 inline-grid h-10 w-10 place-items-center rounded-xl ${color}`}><Icon size={19} /></span><p className="text-2xl font-bold text-[#10251a]">{value}</p><p className="mt-1 text-sm text-[#718278]">{label}</p></article>)}</section>
      <section className="overflow-hidden rounded-2xl border border-[#d9e4dc] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e1e8e2] p-4 sm:p-5"><label className="flex w-full max-w-sm items-center gap-2 rounded-xl bg-[#edf3ee] px-3 py-2.5 text-[#668071]"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, breed, or ID" className="w-full bg-transparent text-sm text-[#243a2c] outline-none placeholder:text-[#819487]" /></label><label className="flex items-center gap-2 rounded-xl border border-[#d9e4dc] px-3 py-2 text-sm text-[#668071]"><Filter size={16} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="bg-transparent text-[#385243] outline-none">{["All statuses","Healthy","Pregnant","Sick"].map((status) => <option key={status}>{status}</option>)}</select></label></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm"><thead className="bg-[#f5f8f5] text-[11px] uppercase tracking-wide text-[#74877c]"><tr>{["ID","Name","Breed","Age","Gender","Status","Milk / Day","Weight","Last Vaccine",...(canManage ? ["Actions"] : [])].map((heading) => <th key={heading} className="whitespace-nowrap px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#edf1ed]">{visibleAnimals.map((animal) => <tr key={animal._id} className="transition-colors hover:bg-[#f8faf8]"><td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#74877c]">{animal.tag}</td><td className="whitespace-nowrap px-4 py-3 font-semibold text-[#243a2c]">{animal.name}</td><td className="whitespace-nowrap px-4 py-3 text-[#5f7367]">{animal.breed}</td><td className="whitespace-nowrap px-4 py-3 text-[#5f7367]">{animal.ageYears} yrs</td><td className="whitespace-nowrap px-4 py-3 text-[#5f7367]">{animal.gender}</td><td className="whitespace-nowrap px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[animal.status] || "bg-slate-100 text-slate-700"}`}>{animal.status}</span></td><td className="whitespace-nowrap px-4 py-3 font-medium text-[#385243]">{animal.gender === "Male" ? "—" : `${animal.milkPerDay || 0} L/day`}</td><td className="whitespace-nowrap px-4 py-3 text-[#5f7367]">{animal.weightKg} kg</td><td className="whitespace-nowrap px-4 py-3 text-xs text-[#74877c]">{animal.lastVaccine ? new Date(animal.lastVaccine).toLocaleDateString("en-IN") : "—"}</td>{canManage && <td className="whitespace-nowrap px-4 py-3"><button type="button" onClick={() => startEdit(animal)} aria-label={`Edit ${animal.name}`} className="mr-2 rounded p-1 text-[#526b5b] hover:bg-[#edf3ee]"><Pencil size={15} /></button><button type="button" onClick={() => remove(animal._id)} aria-label={`Delete ${animal.name}`} className="rounded p-1 text-rose-600 hover:bg-rose-50"><Trash2 size={15} /></button></td>}</tr>)}{!loading && visibleAnimals.length === 0 && <tr><td colSpan={canManage ? 10 : 9} className="px-4 py-10 text-center text-sm text-[#74877c]">{animals.length ? "No animals match your search." : "No animal records yet. Add the first animal to get started."}</td></tr>}{loading && <tr><td colSpan={canManage ? 10 : 9} className="px-4 py-10 text-center text-sm text-[#74877c]">Loading animals…</td></tr>}</tbody></table></div>
        <div className="border-t border-[#e1e8e2] px-4 py-3 text-xs text-[#8a988f] sm:px-5">Showing {visibleAnimals.length} of {animals.length} animal records</div>
      </section>
    </div>
  );
}
