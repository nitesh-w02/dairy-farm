"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck, Sparkles } from "lucide-react";
import api from "@/app/lib/api";

const defaultEmail = "superadmin@dairyday.com";
const defaultPassword = "DairyDay@Admin2026!";

export default function SuperadminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const useDefaultCredentials = () => {
    setEmail(defaultEmail);
    setPassword(defaultPassword);
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      if (data.user.role !== "admin") throw new Error("This sign-in is for superadmins only");
      localStorage.setItem("token", data.token);
      sessionStorage.removeItem("token");
      router.replace("/superadmin");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f3f7f3] text-[#183222]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(76,155,98,0.16),_transparent_42%),radial-gradient(ellipse_at_bottom_right,_rgba(24,84,48,0.12),_transparent_40%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#277547]">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#14532d] text-emerald-100 shadow-lg shadow-[#14532d]/20"><ShieldCheck size={23}/></span>
            <span><span className="block text-lg font-extrabold tracking-tight">DairyDay</span><span className="block text-[10px] font-bold uppercase tracking-[.2em] text-[#708276]">Platform control</span></span>
          </Link>
          <Link href="/auth/login" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#52705d] transition hover:bg-white hover:text-[#14532d]"><ArrowLeft size={16}/>Farm user sign in</Link>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_440px] lg:gap-20">
          <section className="mx-auto max-w-2xl lg:mx-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#cfe2d2] bg-white/75 px-3 py-1.5 text-xs font-bold text-[#34724a]"><Sparkles size={14}/>SUPERADMIN WORKSPACE</div>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-[#14301f] sm:text-5xl">One clear view of every farm on your platform.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#65796b]">Review farm registrations, manage user access, configure subscription plans, and keep platform settings in one secure place.</p>
            <div className="mt-9 grid gap-3 sm:grid-cols-3">
              {[["01","Review farms"],["02","Manage access"],["03","Configure platform"]].map(([number,label])=><div key={number} className="rounded-2xl border border-white bg-white/70 p-4 shadow-sm"><span className="text-xs font-extrabold tracking-widest text-[#56a06b]">{number}</span><p className="mt-2 text-sm font-bold text-[#284332]">{label}</p></div>)}
            </div>
          </section>

          <section className="w-full rounded-[28px] border border-white/90 bg-white p-6 shadow-[0_28px_80px_-30px_rgba(20,66,37,0.28)] sm:p-8">
            <div className="mb-7"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf5ec] text-[#277547]"><LockKeyhole size={22}/></div><p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-[#418058]">Administrator access</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight">Welcome back</h2><p className="mt-2 text-sm leading-6 text-[#738378]">Sign in to open your platform control center.</p></div>
            <form onSubmit={submit} className="space-y-4">
              <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">Email address</span><span className="relative block"><Mail className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#8b9a8f]"/><input className="w-full rounded-xl border border-[#dce6de] bg-[#fbfdfb] py-3 pl-11 pr-3 text-sm outline-none transition placeholder:text-[#a1ada4] focus:border-[#67a37a] focus:ring-4 focus:ring-[#e7f3e9]" type="email" autoComplete="username" placeholder="admin@example.com" required value={email} onChange={(event)=>setEmail(event.target.value)}/></span></label>
              <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">Password</span><span className="relative block"><KeyRound className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#8b9a8f]"/><input className="w-full rounded-xl border border-[#dce6de] bg-[#fbfdfb] py-3 pl-11 pr-12 text-sm outline-none transition placeholder:text-[#a1ada4] focus:border-[#67a37a] focus:ring-4 focus:ring-[#e7f3e9]" type={showPassword?"text":"password"} autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={(event)=>setPassword(event.target.value)}/><button type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?"Hide password":"Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#77897c] hover:text-[#277547]">{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>
              {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
              <button disabled={busy} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532d] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#14532d]/15 transition hover:bg-[#1d6b3b] disabled:cursor-wait disabled:opacity-60">{busy?"Signing in…":"Sign in to dashboard"}<span className="transition-transform group-hover:translate-x-0.5">→</span></button>
            </form>

            <div className="mt-6 rounded-2xl border border-[#d9e9dc] bg-[#f4faf5] p-4">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#34724a]">Default setup credentials</p><p className="mt-1 text-xs text-[#708276]">Use these for the first local sign-in.</p></div><button type="button" onClick={useDefaultCredentials} className="shrink-0 rounded-lg border border-[#cfe0d2] bg-white px-3 py-2 text-xs font-bold text-[#277547] transition hover:bg-[#eaf5ec]">Fill form</button></div>
              <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-[68px_1fr]"><dt className="pt-1 font-semibold text-[#718278]">Email</dt><dd className="rounded-lg border border-[#e3ece4] bg-white px-3 py-2 font-mono text-[#243a2c]">{defaultEmail}</dd><dt className="pt-1 font-semibold text-[#718278]">Password</dt><dd className="rounded-lg border border-[#e3ece4] bg-white px-3 py-2 font-mono text-[#243a2c]">{defaultPassword}</dd></dl>
              <p className="mt-3 text-[11px] leading-5 text-[#7c8c81]">These are development defaults. Change the password in <code className="rounded bg-white px-1">server/.env</code> before deployment.</p>
            </div>
            <p className="mt-5 text-center text-xs text-[#98a49b]">Protected admin area · DairyDay platform</p>
          </section>
        </div>
      </div>
    </main>
  );
}
