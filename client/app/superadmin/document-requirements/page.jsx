"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, ShieldCheck } from "lucide-react";
import api from "@/app/lib/api";

const blank = { scope: "kyc", farmTypeId: "", key: "", name: "", description: "", required: false, maxFileSizeBytes: 2097152, active: true };
export default function DocumentRequirementsPage() {
  const router = useRouter();
  const [types, setTypes] = useState([]); const [items, setItems] = useState([]); const [form, setForm] = useState(blank); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try { const [req, farms] = await Promise.all([api.get("/admin/document-requirements"), api.get("/public/farm-types")]); setItems(req.data.requirements || []); setTypes(farms.data.farmTypes || []); }
    catch (err) { if ([401, 403].includes(err.response?.status)) router.replace("/superadmin/login"); else setError(err.response?.data?.message || "Could not load document rules"); }
  }, [router]);
  useEffect(() => { load(); }, [load]);
  const edit = (item) => setForm({ scope: item.scope, farmTypeId: item.farmType?._id || "", key: item.key, name: item.name, description: item.description || "", required: Boolean(item.required), maxFileSizeBytes: item.maxFileSizeBytes, active: item.active });
  const save = async (event) => { event.preventDefault(); setSaving(true); setError(""); try { await api.put("/admin/document-requirements", form); setForm(blank); await load(); } catch (err) { setError(err.response?.data?.message || "Could not save document rule"); } finally { setSaving(false); } };
  return <main className="min-h-screen bg-[#f5f8f5] text-[#1b3023]"><header className="flex items-center gap-3 border-b border-[#dce8de] bg-white px-5 py-4"><Link href="/superadmin" className="rounded-lg p-2 text-[#4f7158]"><ArrowLeft size={18}/></Link><div><p className="text-xs font-bold uppercase tracking-widest text-[#578166]">Superadmin</p><h1 className="font-bold">Document requirements</h1></div></header><div className="mx-auto grid max-w-6xl gap-6 p-5 lg:grid-cols-[360px_1fr] lg:p-8">
    <form onSubmit={save} className="h-fit space-y-4 rounded-2xl border border-[#dce8de] bg-white p-5"><div><h2 className="text-lg font-bold">Configure a requirement</h2><p className="mt-1 text-sm text-[#718278]">Rules control the file types, size limit, and required status used during submission.</p></div>
      <label className="block text-sm font-semibold">Application stage<select className="mt-1.5 w-full rounded-xl border p-3" value={form.scope} onChange={e=>setForm({...form,scope:e.target.value,farmTypeId:""})}><option value="kyc">Owner KYC</option><option value="farm">Farm documents</option></select></label>
      {form.scope==="farm"&&<label className="block text-sm font-semibold">Farm type<select required className="mt-1.5 w-full rounded-xl border p-3" value={form.farmTypeId} onChange={e=>setForm({...form,farmTypeId:e.target.value})}><option value="">Choose farm type</option>{types.map(type=><option key={type._id} value={type._id}>{type.name}</option>)}</select></label>}
      <label className="block text-sm font-semibold">Unique key<input required pattern="[a-z0-9_-]{2,60}" className="mt-1.5 w-full rounded-xl border p-3" value={form.key} onChange={e=>setForm({...form,key:e.target.value})}/></label>
      <label className="block text-sm font-semibold">Document name<input required className="mt-1.5 w-full rounded-xl border p-3" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
      <label className="block text-sm font-semibold">Description<textarea className="mt-1.5 w-full rounded-xl border p-3" rows={2} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label className="block text-sm font-semibold">Maximum file size (MB)<input type="number" min="0.01" max="16" step="0.01" className="mt-1.5 w-full rounded-xl border p-3" value={form.maxFileSizeBytes/1048576} onChange={e=>setForm({...form,maxFileSizeBytes:Math.round(Number(e.target.value)*1048576)})}/></label>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={form.required} onChange={e=>setForm({...form,required:e.target.checked})}/>Required for submission</label><label className="flex gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/>Active</label>
      {error&&<p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-4 py-3 font-semibold text-white disabled:opacity-50"><Save size={16}/>{saving?"Saving…":"Save requirement"}</button>
    </form><section className="space-y-3"><div className="flex items-center gap-2"><ShieldCheck className="text-[#398052]"/><h2 className="text-lg font-bold">Current requirements</h2></div>{items.map(item=><article key={item._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dce8de] bg-white p-4"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.name}</h3><span className="rounded-full bg-[#eef5ef] px-2 py-1 text-[10px] font-bold uppercase text-[#477153]">{item.scope}{item.farmType?` · ${item.farmType.name}`:""}</span>{item.required&&<span className="text-xs font-bold text-amber-700">Required</span>}{!item.active&&<span className="text-xs text-slate-500">Inactive</span>}</div><p className="mt-1 text-xs text-[#718278]">{item.key} · max {(item.maxFileSizeBytes/1048576).toFixed(1)} MB · {item.allowedMimeTypes.join(", ")}</p><p className="mt-1 text-sm text-[#718278]">{item.description}</p></div><button onClick={()=>edit(item)} className="rounded-lg border px-3 py-2 text-sm font-semibold text-[#34764b]">Edit</button></article>)}{!items.length&&<p className="rounded-xl bg-white p-6 text-sm text-[#718278]">No configured requirements yet.</p>}</section>
  </div></main>;
}
