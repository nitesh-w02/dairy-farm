"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowDownToLine, ArrowLeft, Building2, CheckCircle2, CreditCard, Eye, FileCheck2, LayoutDashboard, LogOut, Settings, Shield, ShieldCheck, Users, X, XCircle } from "lucide-react";
import api from "@/app/lib/api";

const adminNav = [["/superadmin","Overview",LayoutDashboard],["/superadmin/kyc","KYC review",Shield],["/superadmin/applications","Farm applications",Building2],["/superadmin/document-requirements","Document rules",FileCheck2],["/superadmin","Users",Users],["/superadmin","Roles & access",Shield],["/superadmin","Plans & billing",CreditCard],["/superadmin","Platform settings",Settings]];

export default function KycReviewPage() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState("");
  const load = useCallback(async () => {
    try { const { data } = await api.get("/admin/applications"); setApplications(data.applications || []); }
    catch (err) { if ([401,403].includes(err.response?.status)) router.replace("/superadmin/login"); else setError(err.response?.data?.message || "Could not load KYC submissions"); }
  }, [router]);
  useEffect(() => { load(); }, [load]);
  const pending = applications.filter((app) => app.kycStatus === "pending");
  const review = async (app, decision) => {
    const reviewNote = decision === "correction_required" ? window.prompt("What should the applicant update?") || "" : "";
    setBusy(app._id); setError("");
    try { await api.patch(`/admin/applications/${app._id}/kyc-review`, { decision, reviewNote }); await load(); }
    catch (err) { setError(err.response?.data?.message || "KYC review failed"); }
    finally { setBusy(""); }
  };
  const openPreview = async (app, doc, index) => {
    const key = `${app._id}-${index}`;
    setPreviewing(key); setError("");
    try {
      const { data } = await api.get(`/admin/applications/${app._id}/kyc/${index}`, { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([data], { type: doc.mimeType }));
      setPreview({ url, mimeType: doc.mimeType, fileName: doc.fileName });
    } catch (err) { setError(err.response?.data?.message || "Could not preview the KYC file"); }
    finally { setPreviewing(""); }
  };
  const closePreview = () => { if (preview?.url) URL.revokeObjectURL(preview.url); setPreview(null); };
  const logout = () => { localStorage.removeItem("token"); sessionStorage.removeItem("token"); router.replace("/superadmin/login"); };

  return <div className="min-h-screen bg-[#f5f8f5] text-[#1b3023]">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-[#102c1c] text-white lg:flex"><div className="flex h-20 items-center border-b border-white/10 px-6"><div><p className="font-bold tracking-tight">Dairy<span className="text-emerald-300">Day</span></p><p className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-emerald-200/70">Superadmin console</p></div></div><nav className="flex-1 space-y-1 p-3">{adminNav.map(([href,label,Icon],index)=><Link key={`${href}-${label}`} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${index===1?"bg-emerald-400/15 text-emerald-100":"text-white/70 hover:bg-white/5 hover:text-white"}`}><Icon size={18}/>{label}{index===1&&pending.length>0&&<span className="ml-auto rounded-full bg-amber-300 px-2 py-0.5 text-xs font-bold text-[#47330c]">{pending.length}</span>}</Link>)}</nav><div className="border-t border-white/10 p-3"><button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/70 hover:bg-white/5 hover:text-white"><LogOut size={18}/>Sign out</button></div></aside>
    <main className="lg:pl-64"><header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[#dce8de] bg-white/95 px-5 backdrop-blur sm:px-8"><div className="flex items-center gap-3"><Link href="/superadmin" className="grid h-9 w-9 place-items-center rounded-lg text-[#4f7158] hover:bg-[#eef5ef]"><ArrowLeft size={17}/></Link><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#578166]">Stage 1 · Identity checks</p><h1 className="text-sm font-bold sm:text-base">Owner KYC review</h1></div></div><span className="inline-flex items-center gap-2 rounded-full bg-[#eaf5ec] px-3 py-1.5 text-xs font-bold text-[#34764b]"><ShieldCheck size={15}/>Superadmin</span></header>
      <div className="mx-auto max-w-7xl p-5 sm:p-8"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-extrabold sm:text-3xl">Owner KYC review</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#718278]">Review owner details and private identity documents, then approve KYC before applicants can enter farm details.</p></div><span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900">{pending.length} awaiting review</span></div>
        {error&&<p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
        <section className="grid gap-4">{pending.map((app)=><article key={app._id} className="rounded-2xl border border-[#dce8de] bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><ShieldCheck size={19} className="text-[#398052]"/><h3 className="text-lg font-bold">{app.owner?.firstName} {app.owner?.lastName}</h3></div><p className="mt-1 text-sm text-[#718278]">{app.owner?.email} · Submitted {app.createdAt?new Date(app.createdAt).toLocaleDateString("en-IN"):""}</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold uppercase text-amber-800">KYC pending</span></div><div className="mt-5 grid gap-3 rounded-xl bg-[#f8faf8] p-4 text-sm sm:grid-cols-2">{[["Owner",app.ownerKycDetails?.fullName],["Date of birth",app.ownerKycDetails?.dateOfBirth?new Date(app.ownerKycDetails.dateOfBirth).toLocaleDateString("en-IN"):""],["Mobile",app.ownerKycDetails?.mobileNumber],["Email",app.ownerKycDetails?.email],["Address",app.ownerKycDetails?.address],["City / District / State",[app.ownerKycDetails?.city,app.ownerKycDetails?.district,app.ownerKycDetails?.state].filter(Boolean).join(", ")],["PIN code",app.ownerKycDetails?.pinCode]].map(([label,value])=><div key={label}><span className="text-xs text-[#829187]">{label}</span><p className="font-semibold text-[#385243]">{value||"—"}</p></div>)}</div><div className="mt-5 grid gap-3 sm:grid-cols-2">{(app.kycDocuments||[]).map((doc,index)=><div key={`${doc.type}-${index}`} className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#e5ece6] bg-[#f9fbf9] p-3"><div className="min-w-0"><p className="text-sm font-semibold capitalize">{doc.type.replaceAll("_"," ")}</p><p className="truncate text-xs text-[#718278]">{doc.fileName}</p></div><button disabled={previewing===`${app._id}-${index}`} onClick={()=>openPreview(app,doc,index)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#d4e4d6] bg-white px-3 py-2 text-xs font-bold text-[#277547] hover:bg-[#edf6ee] disabled:opacity-50"><Eye size={14}/>{previewing===`${app._id}-${index}`?"Loading":"Preview"}</button></div>)}</div><div className="mt-5 flex flex-wrap gap-2"><button disabled={busy===app._id} onClick={()=>review(app,"approved")} className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><CheckCircle2 size={16}/>Approve KYC</button><button disabled={busy===app._id} onClick={()=>review(app,"correction_required")} className="inline-flex items-center gap-2 rounded-xl border border-amber-200 px-4 py-2.5 text-sm font-bold text-amber-800 disabled:opacity-50"><XCircle size={16}/>Request corrections</button></div></article>)}{pending.length===0&&!error&&<div className="rounded-2xl border border-[#dce8de] bg-white p-10 text-center"><FileCheck2 className="mx-auto text-[#58a06b]" size={32}/><h3 className="mt-3 font-bold">No KYC reviews waiting</h3><p className="mt-1 text-sm text-[#718278]">New KYC submissions will appear here.</p></div>}</section>
      </div>
    </main>
    {preview&&<div role="dialog" aria-modal="true" aria-label={`Preview ${preview.fileName}`} className="fixed inset-0 z-50 grid place-items-center bg-[#0b1710]/75 p-3 sm:p-6"><section className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"><header className="flex items-center gap-3 border-b border-[#e3ebe4] px-4 py-3 sm:px-5"><div className="min-w-0 flex-1"><h2 className="truncate text-sm font-bold">{preview.fileName}</h2><p className="text-xs text-[#718278]">Private KYC document preview</p></div><a href={preview.url} download={preview.fileName} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold text-[#34764b]"><ArrowDownToLine size={15}/>Download</a><button onClick={closePreview} aria-label="Close preview" className="rounded-lg p-2 text-[#718278] hover:bg-[#f1f5f1]"><X size={18}/></button></header><div className="grid min-h-0 flex-1 place-items-center overflow-auto bg-[#e9eeea] p-3 sm:p-5">{preview.mimeType.startsWith("image/")?<Image src={preview.url} alt={preview.fileName} width={1600} height={1200} unoptimized className="max-h-[78vh] max-w-full rounded-lg object-contain shadow"/>:<iframe title={preview.fileName} src={preview.url} className="h-[78vh] w-full rounded-lg bg-white"/>}</div></section></div>}
  </div>;
}
