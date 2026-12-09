"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import api from "@/app/lib/api";

function VerifyOtpContent() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email");
  const type = searchParams.get("type");

  const startCooldown = () => {
    let time = 60;
    setCooldown(time);
    const interval = setInterval(() => {
      time -= 1;
      setCooldown(time);
      if (time <= 0) clearInterval(interval);
    }, 1000);
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (otp.length !== 6) {
      toast.warning("Please enter a valid 6 digit OTP");
      return;
    }
    if (!email) {
      toast.error("Email not found");
      return;
    }

    try {
      setLoading(true);
      const toastId = toast.loading("Verifying OTP...");
      const { data } = await api.post("/auth/verify-otp", { email, otp });
      if (type !== "forgot" && data.token) localStorage.setItem("token", data.token);
      toast.update(toastId, { render: data.message || "OTP verified successfully", type: "success", isLoading: false, autoClose: 3000 });
      setTimeout(() => {
        if (type === "forgot") router.push("/auth/reset-password");
        else router.push(data.onboardingStatus === "farm_type_selection" ? "/farm-type-selection" : "/auth/login");
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error("Email not found");
      return;
    }
    try {
      setResendLoading(true);
      const toastId = toast.loading("Resending OTP...");
      const { data } = await api.post("/auth/resend-otp", { email });
      toast.update(toastId, { render: data.message || "OTP resent successfully", type: "success", isLoading: false, autoClose: 3000 });
      startCooldown();
    } catch (err) {
      toast.error(err.response?.data?.message || "Please wait before retrying");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-[#e7f3ea] text-[#277547]"><KeyRound size={22} /></div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#35734c]">Email verification</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#14281d]">{type === "forgot" ? "Verify to reset password" : "Verify your email"}</h2>
        <p className="mt-2 text-sm leading-6 text-[#718278]">Enter the six-digit code sent to {email || "your email address"}.</p>
      </header>

      <form onSubmit={handleVerify} className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#385243]">Verification code</span>
          <input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))} placeholder="000000" className="w-full rounded-xl border border-[#d9e4dc] bg-white px-4 py-4 text-center text-xl font-semibold tracking-[0.55em] text-[#243a2c] outline-none transition placeholder:text-[#bdc8c0] focus:border-[#66a47b] focus:ring-4 focus:ring-[#e3f1e7]" />
        </label>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#14532d] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1e6a3b] disabled:cursor-wait disabled:opacity-60">{loading ? "Verifying..." : "Verify code"}</button>
      </form>

      <p className="mt-6 text-center text-sm text-[#718278]">
        Didn’t receive the code?{" "}
        {cooldown > 0 ? <span className="text-[#8a988f]">Resend in {cooldown}s</span> : <button type="button" onClick={handleResend} disabled={resendLoading} className="font-semibold text-[#277547] hover:underline disabled:opacity-60">{resendLoading ? "Sending..." : "Resend"}</button>}
      </p>
      <p className="mt-4 text-center text-sm"><Link href={type === "forgot" ? "/auth/forget-password" : "/auth/register"} className="font-semibold text-[#277547] hover:underline">Use a different email</Link></p>
    </div>
  );
}

export default function VerifyOtp() {
  return <Suspense fallback={<div className="text-center text-sm text-[#718278]">Loading verification...</div>}><VerifyOtpContent /></Suspense>;
}
