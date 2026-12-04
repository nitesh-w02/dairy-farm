"use client";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import api from "@/app/lib/api";

export default function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const searchParams = useSearchParams();
  const router = useRouter();

  const email = searchParams.get("email");
  const type = searchParams.get("type"); // ✅ register | forgot

  // cooldown timer
  const startCooldown = () => {
    let time = 60;
    setCooldown(time);

    const interval = setInterval(() => {
      time--;
      setCooldown(time);
      if (time <= 0) clearInterval(interval);
    }, 1000);
  };

  const handleVerify = async () => {
    if (!otp || otp.length !== 6) {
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

      toast.update(toastId, {
        render: data.message || "OTP verified successfully",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });

      // ✅ redirect based on flow
      setTimeout(() => {
        if (type === "forgot") {
          router.push(`/auth/reset-password?email=${email}`);
        } else {
          router.push("/auth/login");
        }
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

      toast.update(toastId, {
        render: data.message || "OTP resent successfully",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });

      startCooldown();
    } catch (err) {
      toast.error(err.response?.data?.message || "Please wait before retrying");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-green-100 via-white to-green-200 px-4">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl border border-white/40 shadow-2xl rounded-2xl p-8 relative overflow-hidden">

        {/* Heading */}
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 w-12 h-12 flex items-center justify-center rounded-full bg-green-100">
            <KeyRound className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold">
            {type === "forgot" ? "Verify OTP to Reset Password" : "Verify OTP"}
          </h2>
          <p className="text-sm text-gray-500">
            Enter the OTP sent to your email
          </p>
        </div>

        <input
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter 6 digit OTP"
          className="w-full text-center tracking-widest text-lg py-3 rounded-xl border mb-4"
        />

        <button
          onClick={handleVerify}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-linear-to-r from-green-600 to-emerald-500 text-white font-semibold mb-4 disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        <p className="text-center text-sm text-gray-600">
          Didn’t receive OTP?{" "}
          {cooldown > 0 ? (
            <span className="text-gray-400">
              Resend in {cooldown}s
            </span>
          ) : (
            <span
              onClick={handleResend}
              className="text-green-700 font-semibold hover:underline cursor-pointer"
            >
              {resendLoading ? "Sending..." : "Resend"}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
