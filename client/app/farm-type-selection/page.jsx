"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Leaf } from "lucide-react";
import api from "@/app/lib/api";

export default function FarmTypeSelectionPage() {
  const router = useRouter();
  const [farmTypes, setFarmTypes] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/public/farm-types").then(({ data }) => setFarmTypes(data.farmTypes || []))
      .catch((err) => setError(err.response?.data?.message || "Could not load farm types"))
      .finally(() => setLoading(false));
  }, []);

  const continueOnboarding = async () => {
    if (!selected) return;
    setSaving(true); setError("");
    try {
      await api.post("/auth/select-farm-type", { farmTypeId: selected });
      router.replace("/farm-application");
    } catch (err) { setError(err.response?.data?.message || "Could not save your farm type"); }
    finally { setSaving(false); }
  };

  return <main className="grid min-h-screen place-items-center bg-[#f7f8f5] p-5"><section className="w-full max-w-3xl rounded-3xl border border-[#dce8de] bg-white p-6 shadow-sm sm:p-10">
    <div className="mb-7 grid h-12 w-12 place-items-center rounded-2xl bg-[#e8f3ea] text-[#277547]"><Leaf /></div>
    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#35734c]">Workspace setup · 1 of 3</p>
    <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#14281d]">What kind of farm do you manage?</h1>
    <p className="mt-2 text-sm leading-6 text-[#718278]">We’ll configure your workspace for this farm type. You can add more farms to your organization as your needs grow.</p>
    {loading ? <p className="py-12 text-center text-sm text-[#718278]">Loading available farm types…</p> : <div className="mt-7 grid gap-3 sm:grid-cols-2">{farmTypes.map((type) => <button key={type._id} type="button" onClick={() => setSelected(type._id)} className={`rounded-2xl border p-5 text-left transition ${selected === type._id ? "border-[#398453] bg-[#f1f8f2] ring-2 ring-[#d8eadb]" : "border-[#e0e9e2] hover:border-[#9cb9a2]"}`}><span className="font-semibold text-[#243a2c]">{type.name}</span><span className="mt-1 block text-sm text-[#718278]">{type.description || `Set up a ${type.name.toLowerCase()} workspace.`}</span></button>)}</div>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
    <button onClick={continueOnboarding} disabled={!selected || saving || loading} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532d] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1e6a3b] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">{saving ? "Saving…" : "Continue"}<ArrowRight size={17}/></button>
  </section></main>;
}
