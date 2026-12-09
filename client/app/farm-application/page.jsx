"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, CheckCircle2, FileText, Info, MapPin, Pencil, Phone, Plus, ShieldCheck, Trash2, UploadCloud, UsersRound } from "lucide-react";
import api from "@/app/lib/api";

const inputClass = "w-full rounded-xl border border-[#dce7de] bg-white px-3.5 py-3 text-sm text-[#243a2c] outline-none transition placeholder:text-[#a0ada3] focus:border-[#5c9b70] focus:ring-4 focus:ring-[#e8f3ea]";
const labelClass = "mb-1.5 block text-sm font-semibold text-[#385243]";
const documentTypes = [
  ["Registration / Certificate", "When required"],
  ["FSSAI Registration / Licence", "When selling milk or dairy products directly"],
  ["Dairy Cooperative Registration", "If operating as a cooperative society"],
  ["Gram Panchayat NOC / Local Permission", "As applicable to the farm location"],
  ["Udyam MSME Certificate", "If registering the business as an MSME"],
  ["Shop Act / Trade Licence", "If applicable to the business activity and local rules"],
  ["MPCB Consent", "If the farm or processing activity falls under applicable pollution-control requirements"],
];
const kycTypes = [
  ["owner_identity", "Owner identity proof", "Aadhaar, PAN, passport, voter ID, or driving licence"],
  ["farm_address", "Farm address proof", "Land record, property tax receipt, utility bill, or lease"],
  ["business_registration", "Business registration proof", "Company, partnership, or business registration certificate"],
  ["bank_proof", "Bank account proof", "Cancelled cheque or bank account confirmation"],
  ["owner_photo", "Owner photograph", "Recent photo of the farm owner or applicant"],
  ["other", "Other KYC document", "Additional identity or farm verification document"],
];

function Field({ label, icon: Icon, hint, className = "", ...props }) {
  return <label className={`block ${className}`}><span className={labelClass}>{label}</span><span className="relative block">{Icon&&<Icon size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#90a095]"/>}<input className={`${inputClass} ${Icon?"pl-10":""}`} {...props}/></span>{hint&&<span className="mt-1.5 block text-xs text-[#829187]">{hint}</span>}</label>;
}

export default function FarmApplicationPage() {
  const router = useRouter();
  const [form, setForm] = useState({ farmName: "", farmType: "", address: "", phone: "", animalCount: "", registrationNumber: "", ownerKycDetails: { fullName: "", dateOfBirth: "", mobileNumber: "", email: "", address: "", state: "", district: "", city: "", pinCode: "" }, kycDocuments: [{ type: "owner_identity", fileName: "", mimeType: "", data: "" }, { type: "farm_address", fileName: "", mimeType: "", data: "" }], documents: [] });
  const [application, setApplication] = useState(null);
  const [tenantFarmTypeSelected, setTenantFarmTypeSelected] = useState(false);
  const [kycRequirements, setKycRequirements] = useState([]);
  const [farmRequirements, setFarmRequirements] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [newKycType, setNewKycType] = useState("business_registration");
  const [newFarmDocumentType, setNewFarmDocumentType] = useState("Registration / Certificate");
  const [editingDocument, setEditingDocument] = useState(null);
  const farmFileInput = useRef(null);

  useEffect(() => {
    api.get("/public/document-requirements?scope=kyc").then(({ data }) => setKycRequirements(data.requirements || [])).catch(() => {});
    api.get("/auth/farm-application").then(({ data }) => {
      if (data.application) {
        setApplication(data.application);
        setForm({ ...data.application, kycDocuments: data.application.kycDocuments?.length ? data.application.kycDocuments : [{ type: "owner_identity", fileName: "", mimeType: "", data: "" }, { type: "farm_address", fileName: "", mimeType: "", data: "" }], documents: data.application.documents?.length ? data.application.documents.map(doc=>({...doc,source:"file"})) : [] });
      }
      if (data.tenant?.farmType?.name) {
        setTenantFarmTypeSelected(true);
        setForm((current) => ({ ...current, farmType: data.tenant.farmType.name }));
        api.get(`/public/document-requirements?scope=farm&farmTypeId=${data.tenant.farmType.id}`).then(({ data: result }) => { const requirements = result.requirements || []; setFarmRequirements(requirements); setNewFarmDocumentType(requirements[0]?.name || ""); }).catch(() => {});
      }
    }).catch(() => router.replace("/auth/login")).finally(() => setLoaded(true));
  }, [router]);

  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const changeOwnerKyc = (key, value) => setForm((current) => ({ ...current, ownerKycDetails: { ...current.ownerKycDetails, [key]: value } }));
  const readFarmFile = (file) => {
    if (!file) return;
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Farm documents must be PDF, JPG, PNG, or WEBP."); return; }
    const configuredRequirement = farmRequirements.find((item) => item.name === newFarmDocumentType);
    if (file.size > (configuredRequirement?.maxFileSizeBytes || 2 * 1024 * 1024) || (configuredRequirement && !configuredRequirement.allowedMimeTypes.includes(file.type))) { setError("This file does not meet the selected document's configured type or size limit."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const replacement = { name: newFarmDocumentType, source: "file", url: "", fileName: file.name, mimeType: file.type, data: reader.result };
      setForm((current) => {
        const documents = [...current.documents];
        if (editingDocument) documents.splice(Math.min(editingDocument.index, documents.length), 0, replacement);
        else documents.push(replacement);
        return { ...current, documents };
      });
      setEditingDocument(null);
      setNewFarmDocumentType(farmRequirements[0]?.name || "Registration / Certificate");
      if (farmFileInput.current) farmFileInput.current.value = "";
      setError("");
    };
    reader.onerror = () => setError("Could not read that document. Please try again.");
    reader.readAsDataURL(file);
  };
  const editFarmDocument = (index, document) => {
    setForm((current) => ({ ...current, documents: current.documents.filter((_, i) => i !== index) }));
    setEditingDocument({ index, document });
    setNewFarmDocumentType(document.name);
  };
  const cancelFarmDocumentEdit = () => {
    if (editingDocument) setForm((current) => {
      const documents = [...current.documents];
      documents.splice(Math.min(editingDocument.index, documents.length), 0, editingDocument.document);
      return { ...current, documents };
    });
    setEditingDocument(null);
    setNewFarmDocumentType(farmRequirements[0]?.name || "Registration / Certificate");
  };
  const updateKyc = (index, key, value) => setForm((current) => ({ ...current, kycDocuments: current.kycDocuments.map((doc, i) => i === index ? { ...doc, [key]: value } : doc) }));
  const readKycFile = (index, file) => {
    if (!file) return;
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("KYC files must be PDF, JPG, PNG, or WEBP."); return; }
    const configuredRequirement = kycRequirements.find((item) => item.key === form.kycDocuments[index]?.type);
    if (file.size > (configuredRequirement?.maxFileSizeBytes || 2 * 1024 * 1024) || (configuredRequirement && !configuredRequirement.allowedMimeTypes.includes(file.type))) { setError("This file does not meet the selected document's configured type or size limit."); return; }
    const reader = new FileReader();
    reader.onload = () => { updateKyc(index, "fileName", file.name); updateKyc(index, "mimeType", file.type); updateKyc(index, "data", reader.result); setError(""); };
    reader.onerror = () => setError("Could not read that file. Please try again.");
    reader.readAsDataURL(file);
  };
  const submit = async (event) => {
    event.preventDefault();
    if (editingDocument) { setError("Finish replacing the selected document or cancel the edit before submitting."); return; }
    setSaving(true);
    setError("");
    try {
      if (application?.kycStatus !== "approved") {
        const { data } = await api.post("/auth/kyc", { kycDocuments: form.kycDocuments, ownerKycDetails: form.ownerKycDetails });
        setApplication(data.application);
      } else {
        await api.post("/auth/farm-application", { farmName: form.farmName, farmType: form.farmType, address: form.address, phone: form.phone, animalCount: form.animalCount, registrationNumber: form.registrationNumber, documents: form.documents });
        router.replace("/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit your application");
    } finally {
      setSaving(false);
    }
  };

  const kycApproved = application?.kycStatus === "approved";
  const stageStatus = !kycApproved ? application?.kycStatus : application?.status;
  const statusText = stageStatus === "pending" ? "Under review" : stageStatus === "rejected" ? "Changes requested" : stageStatus === "approved" ? "Approved" : "Not submitted";

  if (!loaded) return <main className="grid min-h-screen place-items-center bg-[#f4f7f3] text-sm font-medium text-[#52745d]">Loading your applicationâ€¦</main>;

  return (
    <main className="min-h-screen bg-[#f4f7f3] text-[#183222]">
      <header className="border-b border-[#e1eae2] bg-white/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#42654d] transition hover:text-[#14532d]"><ArrowLeft size={17}/>Back to dashboard</Link>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#718278]"><ShieldCheck size={16} className="text-[#3b8453]"/>Secure farm registration</div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-10">
          <section>
            <div className="mb-7 max-w-3xl">
              <span className="inline-flex items-center rounded-full border border-[#d3e6d6] bg-[#eaf5ec] px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[.15em] text-[#34764b]">{kycApproved ? "Step 2 Â· Farm registration" : "Step 1 Â· Owner KYC"}</span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#173222] sm:text-4xl">{kycApproved ? "Tell us about your dairy farm" : "Verify your identity first"}</h1>
              <p className="mt-3 text-sm leading-6 text-[#718278] sm:text-base">{kycApproved ? "Your KYC is approved. Add farm details and supporting documents for the final review." : "Upload your identity and farm address proofs. Farm details open after a superadmin approves your KYC."}</p>
              <div className="mt-6 flex max-w-xl items-center">
                {[["1","Farm details"],["2","Documents"],["3","Review"]].map(([num,title],i)=><div key={num} className="flex flex-1 items-center last:flex-none"><span className="flex items-center gap-2"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i<2?"bg-[#175b34] text-white":"border border-[#d5e1d7] bg-white text-[#7d8d81]"}`}>{i<2?<Check size={14}/>:num}</span><span className="hidden text-xs font-semibold text-[#526b5b] sm:inline">{title}</span></span>{i<2&&<span className="mx-3 h-px flex-1 bg-[#d7e3d9]"/>}</div>)}
              </div>
            </div>

            {application&&<div className={`mb-5 flex items-start gap-3 rounded-2xl border p-4 ${stageStatus==="approved"?"border-emerald-200 bg-emerald-50":stageStatus==="rejected"?"border-amber-200 bg-amber-50":"border-blue-200 bg-blue-50"}`}><span className="mt-0.5"><Info size={18}/></span><div><p className="text-sm font-bold">{kycApproved?"Farm application":"KYC review"}: {statusText}</p><p className="mt-1 text-sm opacity-80">{application.reviewNote||(stageStatus==="pending"?`Your ${kycApproved?"farm application":"KYC documents"} are with the superadmin for review.`:stageStatus==="approved"?"Your farm has been approved.":"Update your information and submit it for review.")}</p></div></div>}

            <form onSubmit={submit} className="space-y-5">
              {kycApproved ? <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><CheckCircle2 size={20}/><span><b>Owner KYC approved.</b> You can now continue with your dairy farm details.</span></div> : <section className="rounded-3xl border border-[#dfe9e1] bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,75,44,.35)] sm:p-7">
                <div className="mb-5 flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff3df] text-[#a56618]"><ShieldCheck size={19}/></span><div><h2 className="font-bold text-[#203c2a]">Owner KYC verification</h2><p className="mt-1 text-sm text-[#819087]">Upload two required proofs before entering your dairy farm details.</p></div></div>
                <div className="mb-4 rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-xs leading-5 text-[#7c633d]"><Info size={15} className="mr-1.5 inline"/>Required: owner identity proof and farm address proof. Add extra KYC documents from the dropdown if they apply. Only the applicant and superadmin reviewers can access uploaded files.</div>
                <div className="mb-5 grid gap-4 sm:grid-cols-2">
                  <Field label="Owner full name" required value={form.ownerKycDetails?.fullName||""} onChange={e=>changeOwnerKyc("fullName",e.target.value)}/>
                  <Field label="Date of birth" required type="date" value={form.ownerKycDetails?.dateOfBirth?.slice?.(0,10)||""} onChange={e=>changeOwnerKyc("dateOfBirth",e.target.value)}/>
                  <Field label="Mobile number" required type="tel" value={form.ownerKycDetails?.mobileNumber||""} onChange={e=>changeOwnerKyc("mobileNumber",e.target.value)}/>
                  <Field label="Email" required type="email" value={form.ownerKycDetails?.email||""} onChange={e=>changeOwnerKyc("email",e.target.value)}/>
                  <Field label="Address" required value={form.ownerKycDetails?.address||""} onChange={e=>changeOwnerKyc("address",e.target.value)}/>
                  <Field label="State" required value={form.ownerKycDetails?.state||""} onChange={e=>changeOwnerKyc("state",e.target.value)}/>
                  <Field label="District" required value={form.ownerKycDetails?.district||""} onChange={e=>changeOwnerKyc("district",e.target.value)}/>
                  <Field label="City" required value={form.ownerKycDetails?.city||""} onChange={e=>changeOwnerKyc("city",e.target.value)}/>
                  <Field label="PIN code" required inputMode="numeric" value={form.ownerKycDetails?.pinCode||""} onChange={e=>changeOwnerKyc("pinCode",e.target.value)}/>
                </div>
                <div className="space-y-3">{form.kycDocuments.map((doc,index)=>{const typeInfo=kycTypes.find(([value])=>value===doc.type)||kycTypes[5];const requiredType=index===0?"owner_identity":index===1?"farm_address":null;return <div key={`${doc.type}-${index}`} className="rounded-2xl border border-[#e3ebe4] p-4"><div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-start"><label className="block"><span className={labelClass}>{index<2?`Required document ${index+1}`:`Additional document ${index-1}`}</span>{requiredType?<div className={`${inputClass} flex min-h-[50px] items-center bg-[#f8faf8] font-semibold`}>{typeInfo[1]}<span className="ml-auto rounded-full bg-[#e7f2e9] px-2 py-1 text-[10px] font-bold uppercase text-[#34764b]">Required</span></div>:<select className={inputClass} value={doc.type} onChange={e=>updateKyc(index,"type",e.target.value)}>{kycTypes.filter(([value])=>value!=="owner_identity"&&value!=="farm_address").map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>}<span className="mt-2 block min-h-5 text-xs leading-5 text-[#829187]">{typeInfo[2]}</span></label><div><span className={`${labelClass} block`}>Choose file <span className="font-normal text-[#829187]">(PDF/JPG/PNG/WEBP, configured size limit)</span></span><label className="group relative flex min-h-[50px] cursor-pointer items-center gap-3 overflow-hidden rounded-xl border border-[#dce7de] bg-white px-3 transition hover:border-[#9abca1] hover:bg-[#fbfdfb] focus-within:ring-4 focus-within:ring-[#e8f3ea]"><span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#eaf5ec] px-3 py-2 text-xs font-bold text-[#287147] transition group-hover:bg-[#dff0e2]"><UploadCloud size={15}/>{doc.fileName?"Change file":"Choose file"}</span><span className="min-w-0 truncate text-xs text-[#718278]">{doc.fileName||"No file chosen"}</span><input aria-label={`Choose ${typeInfo[1]} file`} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required={!doc.data} onChange={e=>readKycFile(index,e.target.files?.[0])} className="absolute inset-0 h-full w-full cursor-pointer opacity-0"/></label><p className="mt-1.5 min-h-4 truncate text-xs text-[#34764b]">{doc.fileName?`Selected: ${doc.fileName}`:""}</p></div></div>{index>1&&<button type="button" onClick={()=>change("kycDocuments",form.kycDocuments.filter((_,i)=>i!==index))} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-red-600"><Trash2 size={14}/>Remove document</button>}</div>})}</div>
                <div className="mt-4 flex flex-wrap items-center gap-2"><select aria-label="Additional KYC document type" className={`${inputClass} max-w-sm`} value={newKycType} onChange={e=>setNewKycType(e.target.value)}>{kycTypes.filter(([value])=>value!=="owner_identity"&&value!=="farm_address").map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><button type="button" disabled={form.kycDocuments.length>=5} onClick={()=>change("kycDocuments",[...form.kycDocuments,{type:newKycType,fileName:"",mimeType:"",data:""}])} className="inline-flex items-center gap-2 rounded-xl border border-[#cfe1d2] px-3.5 py-3 text-sm font-bold text-[#277547] transition hover:bg-[#f1f8f2] disabled:opacity-50"><Plus size={16}/>Add KYC upload</button></div>
              </section>}

              {kycApproved && <>
              <section className="rounded-3xl border border-[#dfe9e1] bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,75,44,.35)] sm:p-7">
                <div className="mb-6 flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eaf5ec] text-[#277547]"><MapPin size={19}/></span><div><h2 className="font-bold text-[#203c2a]">Farm information</h2><p className="mt-1 text-sm text-[#819087]">Tell us where your farm operates and how to reach you.</p></div></div>
                <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                  <Field label="Farm name" required autoComplete="organization" placeholder="e.g. Green Valley Dairy" value={form.farmName} onChange={e=>change("farmName",e.target.value)}/>
                  <Field label="Farm type" required placeholder="Enter your farm type" value={form.farmType} readOnly={tenantFarmTypeSelected} onChange={e=>change("farmType",e.target.value)}/>
                  <Field label="Contact phone" icon={Phone} required type="tel" autoComplete="tel" placeholder="Your farm contact number" value={form.phone} onChange={e=>change("phone",e.target.value)}/>
                  <Field label="Current number of animals" icon={UsersRound} required type="number" min="0" placeholder="0" value={form.animalCount} onChange={e=>change("animalCount",e.target.value)}/>
                  <Field label="Farm registration number" hint="Optional, if your farm has an official registration." placeholder="Registration or license number" value={form.registrationNumber} onChange={e=>change("registrationNumber",e.target.value)}/>
                  <Field label="Farm address" className="sm:col-span-2" required autoComplete="street-address" placeholder="Street, village or town, district, state" value={form.address} onChange={e=>change("address",e.target.value)}/>
                </div>
              </section>

              <section className="rounded-3xl border border-[#dfe9e1] bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,75,44,.35)] sm:p-7">
                <div className="rounded-xl border border-[#e8ede9] bg-[#f9fbf9] p-3 text-xs leading-5 text-[#718278]"><Info size={15} className="mr-1.5 inline text-[#638a6d]"/>Attach only documents relevant to your farm. Requirements depend on your location and activity. Add a secure HTTP or HTTPS file link that the reviewer can open.</div>
                {editingDocument&&<div className="mb-3 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-900"><span>Replacing <b>{editingDocument.document.name}</b>. Choose the updated file.</span><button type="button" onClick={cancelFarmDocumentEdit} className="font-bold underline">Cancel edit</button></div>}<div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="block"><span className={labelClass}>Document type</span><select className={inputClass} required value={newFarmDocumentType} onChange={e=>setNewFarmDocumentType(e.target.value)}>{farmRequirements.length ? farmRequirements.map(item=><option key={item.key} value={item.name}>{item.name}{item.required ? " (required)" : " (optional)"}</option>) : documentTypes.map(([name])=><option key={name} value={name}>{name}</option>)}</select></label><div><span className={`${labelClass} block`}>{editingDocument?"Replace file":"Choose file"} <span className="font-normal text-[#829187]">(PDF/JPG/PNG/WEBP, max 2 MB)</span></span><label className={`group relative flex min-h-[50px] cursor-pointer items-center gap-3 overflow-hidden rounded-xl border border-[#dce7de] bg-white px-3 transition hover:border-[#9abca1] hover:bg-[#fbfdfb] focus-within:ring-4 focus-within:ring-[#e8f3ea] ${form.documents.length>=7&&!editingDocument?"cursor-not-allowed opacity-50":""}`}><span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#eaf5ec] px-3 py-2 text-xs font-bold text-[#287147]"><UploadCloud size={15}/>{editingDocument?"Replace file":"Choose file"}</span><span className="min-w-0 truncate text-xs text-[#718278]">Select a document to add it</span><input ref={farmFileInput} aria-label={editingDocument?"Choose replacement document file":"Choose supporting document file"} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required={Boolean(farmRequirements.some(item=>item.required&&!form.documents.some(doc=>doc.name===item.name)))} disabled={form.documents.length>=7&&!editingDocument} onChange={e=>readFarmFile(e.target.files?.[0])} className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"/></label></div></div><p className="mt-2 rounded-lg bg-[#f7faf7] px-3 py-2 text-xs leading-5 text-[#718278]"><span className="font-bold text-[#526b5b]">When required: </span>{farmRequirements.find(item=>item.name===newFarmDocumentType)?.description||"As configured for this farm type."}</p><div className="mt-4 space-y-2">{form.documents.map((doc,index)=><div key={`${doc.name}-${index}`} className="flex items-center justify-between gap-3 rounded-xl border border-[#e3ebe4] bg-[#f9fbf9] px-3 py-2.5"><div className="min-w-0"><p className="text-sm font-semibold text-[#385243]">{doc.name}</p><p className="truncate text-xs text-[#718278]">{doc.fileName||"File attached"}</p></div><div className="flex shrink-0 items-center gap-1"><button type="button" disabled={Boolean(editingDocument)} onClick={()=>editFarmDocument(index,doc)} aria-label={`Edit ${doc.name}`} title="Edit document" className="rounded-lg p-2 text-[#34764b] hover:bg-[#eaf5ec] disabled:opacity-40"><Pencil size={15}/></button><button type="button" disabled={Boolean(editingDocument)} onClick={()=>setForm(current=>({...current,documents:current.documents.filter((_,i)=>i!==index)}))} aria-label={`Delete ${doc.name}`} title="Delete document" className="rounded-lg p-2 text-[#a26b6b] hover:bg-red-50 disabled:opacity-40"><Trash2 size={15}/></button></div></div>)}</div><p className="mt-2 text-xs text-[#829187]">{form.documents.length} of 7 documents added. Choose a type and file; each upload is added to this list automatically.</p>
                <button type="button" disabled={form.documents.length>=7} onClick={()=>change("documents",[...form.documents,{name:"Registration / Certificate",source:"file",url:"",fileName:"",mimeType:"",data:""}])} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#cfe1d2] px-3.5 py-2.5 text-sm font-bold text-[#277547] transition hover:bg-[#f1f8f2] disabled:opacity-50"><Plus size={16}/>Add a document</button>
              </section>
              </>}
              {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[#87958a]">You can update your application until it is approved.</p><button type="submit" disabled={saving||application?.status==="approved"} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14532d] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#14532d]/15 transition hover:bg-[#1c6b3a] disabled:cursor-not-allowed disabled:opacity-60">{saving?"Submitting for reviewâ€¦":application?.status==="approved"?"Farm approved":"Submit application"}<CheckCircle2 size={17}/></button></div>
            </form>
          </section>

          <aside className="space-y-4 xl:pt-36">
            <section className="overflow-hidden rounded-3xl bg-[#143d25] p-6 text-white shadow-xl shadow-[#143d25]/10"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-emerald-200"><ShieldCheck size={21}/></div><h2 className="mt-4 text-lg font-bold">What happens next?</h2><p className="mt-2 text-sm leading-6 text-white/70">A superadmin checks your farm information and documents. Youâ€™ll get access to the farm workspace once approved.</p><ol className="mt-5 space-y-4">{[["01","Submit your details"],["02","Documents are reviewed"],["03","Farm modules unlock"]].map(([n,title],i)=><li key={n} className="flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i===0?"bg-emerald-300 text-[#143d25]":"bg-white/10 text-white/75"}`}>{n}</span><span className="text-sm font-medium text-white/90">{title}</span></li>)}</ol></section>
            <section className="rounded-3xl border border-[#dfe9e1] bg-white p-5"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-700"><Info size={17}/></span><h3 className="font-bold text-[#294234]">Before you submit</h3></div><ul className="mt-4 space-y-3 text-sm leading-5 text-[#718278]"><li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-[#4c9461]"/>Make sure the farm contact details are current.</li><li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-[#4c9461]"/>Check that document links are accessible to the reviewer.</li><li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-[#4c9461]"/>Use clear document names to help identify each file.</li></ul></section>
          </aside>
        </div>
      </div>
    </main>
  );
}
