"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";

const inputClass = "w-full rounded-xl border border-[#d9e4dc] bg-white py-3 pl-11 pr-12 text-sm text-[#243a2c] outline-none transition placeholder:text-[#9aa89f] focus:border-[#66a47b] focus:ring-4 focus:ring-[#e3f1e7]";

export default function NewPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleReset = async (event) => {
    event.preventDefault();
    if (!newPassword || !confirmPassword) {
      toast.warning("Please fill all fields");
      return;
    }
    if (newPassword.length < 6) {
      toast.warning("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const email = localStorage.getItem("resetEmail");
    if (!email) {
      toast.error("Session expired. Please try again");
      router.push("/auth/forget-password");
      return;
    }

    try {
      setLoading(true);
      const toastId = toast.loading("Updating password...");
      const { data } = await api.put("/auth/reset-password", { email, newPassword, confirmPassword });
      toast.update(toastId, { render: data.message || "Password reset successfully", type: "success", isLoading: false, autoClose: 2000 });
      localStorage.removeItem("resetEmail");
      setTimeout(() => router.push("/auth/login"), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const passwordField = (label, value, setValue, visible, toggle) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-[#385243]">{label}</span>
      <span className="relative block">
        <Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" />
        <input required minLength={6} type={visible ? "text" : "password"} autoComplete="new-password" value={value} onChange={(event) => setValue(event.target.value)} placeholder={label} className={inputClass} />
        <button type="button" onClick={toggle} aria-label={visible ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#829188] hover:text-[#277547]">{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </span>
    </label>
  );

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#35734c]">Secure your account</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#14281d]">Create a new password</h2>
        <p className="mt-2 text-sm leading-6 text-[#718278]">Choose a password with at least six characters.</p>
      </header>

      <form onSubmit={handleReset} className="space-y-5">
        {passwordField("New password", newPassword, setNewPassword, showPass, () => setShowPass((visible) => !visible))}
        {passwordField("Confirm new password", confirmPassword, setConfirmPassword, showConfirm, () => setShowConfirm((visible) => !visible))}
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#14532d] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1e6a3b] disabled:cursor-wait disabled:opacity-60">{loading ? "Updating password..." : "Update password"}</button>
      </form>

      <p className="mt-7 text-center text-sm text-[#718278]"><Link href="/auth/login" className="font-semibold text-[#277547] hover:underline">Back to sign in</Link></p>
    </div>
  );
}
