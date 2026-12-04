"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Send } from "lucide-react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";

const inputClass = "w-full rounded-xl border border-[#d9e4dc] bg-white py-3 pl-11 pr-4 text-sm text-[#243a2c] outline-none transition placeholder:text-[#9aa89f] focus:border-[#66a47b] focus:ring-4 focus:ring-[#e3f1e7]";

export default function EmailVerification() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSendOtp = async (event) => {
    event.preventDefault();
    if (!email) {
      toast.warning("Please enter your email");
      return;
    }

    try {
      setLoading(true);
      const toastId = toast.loading("Sending OTP...");
      const { data } = await api.post("/auth/forget-password", { email });
      toast.update(toastId, { render: data.message || "OTP sent successfully", type: "success", isLoading: false, autoClose: 2000 });
      localStorage.setItem("resetEmail", email);
      setTimeout(() => router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}&type=forgot`), 1200);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#35734c]">Account recovery</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#14281d]">Forgot your password?</h2>
        <p className="mt-2 text-sm leading-6 text-[#718278]">Enter your account email and we’ll send you a verification code.</p>
      </header>

      <form onSubmit={handleSendOtp} className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#385243]">Email address</span>
          <span className="relative block">
            <Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#829188]" />
            <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className={inputClass} />
          </span>
        </label>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#14532d] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1e6a3b] disabled:cursor-wait disabled:opacity-60">
          <span className="inline-flex items-center justify-center gap-2">{loading ? "Sending code..." : <><Send size={17} /> Send verification code</>}</span>
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-[#718278]"><Link href="/auth/login" className="font-semibold text-[#277547] hover:underline">Back to sign in</Link></p>
    </div>
  );
}
