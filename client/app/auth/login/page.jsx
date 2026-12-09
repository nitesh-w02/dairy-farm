"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";

const inputClass = "w-full rounded-xl border border-[#d9e4dc] bg-white py-3 pl-11 pr-4 text-sm text-[#243a2c] outline-none transition placeholder:text-[#9aa89f] focus:border-[#66a47b] focus:ring-4 focus:ring-[#e3f1e7]";

export default function Login() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const router = useRouter();

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password) {
      toast.warning("Email and password are required");
      return;
    }
    try {
      setLoading(true);
      const toastId = toast.loading("Signing in…");
      const { data } = await api.post("/auth/login", { email: form.email, password: form.password });
      if (form.remember) localStorage.setItem("token", data.token);
      else sessionStorage.setItem("token", data.token);
      localStorage.removeItem("activeFarmId");
      toast.update(toastId, { render: data.message || "Login successful", type: "success", isLoading: false, autoClose: 1800 });
      setTimeout(() => router.push(data.user?.onboardingStatus === "farm_type_selection" ? "/farm-type-selection" : "/dashboard"), 800);
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#35734c]">Welcome back</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#14281d]">Sign in to DairyDay</h2>
        <p className="mt-2 text-sm leading-6 text-[#718278]">Use your farm account to continue to the dashboard.</p>
      </header>

      <form onSubmit={handleLogin} className="space-y-5">
        <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">Email address</span><span className="relative block"><Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" /><input required type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClass} /></span></label>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">Password</span><span className="relative block"><Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" /><input required type={showPass ? "text" : "password"} name="password" autoComplete="current-password" value={form.password} onChange={handleChange} placeholder="Enter your password" className={`${inputClass} pr-12`} /><button type="button" onClick={() => setShowPass((visible) => !visible)} aria-label={showPass ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#829188] hover:text-[#277547]">{showPass ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>

        <div className="flex items-center justify-between gap-3 text-sm"><label className="flex cursor-pointer items-center gap-2 text-[#61796a]"><input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} className="h-4 w-4 accent-[#277547]" />Remember me</label><Link href="/auth/forget-password" className="font-semibold text-[#277547] hover:underline">Forgot password?</Link></div>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#14532d] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1e6a3b] disabled:cursor-wait disabled:opacity-60">{loading ? "Signing in…" : "Sign in"}</button>
      </form>

      <p className="mt-7 text-center text-sm text-[#718278]">New to DairyDay? <Link href="/auth/register" className="font-semibold text-[#277547] hover:underline">Create an account</Link></p>
    </div>
  );
}
