"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, User, UserRound } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";

const inputClass = "w-full rounded-xl border border-[#d9e4dc] bg-white py-3 pl-11 pr-4 text-sm text-[#243a2c] outline-none transition placeholder:text-[#9aa89f] focus:border-[#66a47b] focus:ring-4 focus:ring-[#e3f1e7]";

export default function Register() {
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", mobileNumber: "", password: "", confirmPassword: "", termsAccepted: false });
  const router = useRouter();
  const handleChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleRegister = async (event) => {
    event.preventDefault();
    if (!form.firstName || !form.lastName || !form.email || !form.mobileNumber || !form.password || !form.termsAccepted) {
      toast.warning("Please complete all fields");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 8) {
      toast.warning("Password must be at least 8 characters");
      return;
    }
    try {
      setLoading(true);
      const toastId = toast.loading("Creating your account…");
      const { data } = await api.post("/auth/register", { firstName: form.firstName, lastName: form.lastName, email: form.email, mobileNumber: form.mobileNumber, password: form.password, termsAccepted: form.termsAccepted });
      toast.update(toastId, { render: data.message || "OTP sent to email", type: "success", isLoading: false, autoClose: 2500 });
      router.push(`/auth/verify-otp?email=${encodeURIComponent(form.email)}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const passwordInput = (name, label, value, visible, toggle) => <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">{label}</span><span className="relative block"><Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" /><input required type={visible ? "text" : "password"} name={name} autoComplete={name === "password" ? "new-password" : "new-password"} value={value} onChange={handleChange} placeholder={label} className={`${inputClass} pr-12`} /><button type="button" onClick={toggle} aria-label={visible ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#829188] hover:text-[#277547]">{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>;

  return (
    <div>
      <header className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#35734c]">Get started</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#14281d]">Create your account</h2>
        <p className="mt-2 text-sm leading-6 text-[#718278]">Create your owner account to start setting up your farm workspace.</p>
      </header>

      <form onSubmit={handleRegister} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">First name</span><span className="relative block"><User className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" /><input required name="firstName" autoComplete="given-name" value={form.firstName} onChange={handleChange} placeholder="First name" className={inputClass} /></span></label><label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">Last name</span><span className="relative block"><UserRound className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" /><input required name="lastName" autoComplete="family-name" value={form.lastName} onChange={handleChange} placeholder="Last name" className={inputClass} /></span></label></div>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">Email address</span><span className="relative block"><Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" /><input required type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClass} /></span></label>
        <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[#385243]">Mobile number</span><input required type="tel" name="mobileNumber" autoComplete="tel" value={form.mobileNumber} onChange={handleChange} placeholder="Mobile number" className={`${inputClass} pl-4`} /></label>
        {passwordInput("password", "Password", form.password, showPass, () => setShowPass((visible) => !visible))}
        {passwordInput("confirmPassword", "Confirm password", form.confirmPassword, showConfirmPass, () => setShowConfirmPass((visible) => !visible))}
        <label className="flex items-start gap-2 text-sm leading-5 text-[#5d7164]"><input required type="checkbox" checked={form.termsAccepted} onChange={(event) => setForm((current) => ({ ...current, termsAccepted: event.target.checked }))} className="mt-1 accent-[#14532d]" /><span>I accept the Terms and Conditions and Privacy Policy.</span></label>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#14532d] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1e6a3b] disabled:cursor-wait disabled:opacity-60">{loading ? "Creating account…" : "Create account"}</button>
      </form>

      <p className="mt-7 text-center text-sm text-[#718278]">Already have an account? <Link href="/auth/login" className="font-semibold text-[#277547] hover:underline">Sign in</Link></p>
    </div>
  );
}
