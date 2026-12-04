"use client";
import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";

export default function EmailVerification() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSendOtp = async () => {
    if (!email) {
      toast.warning("Please enter email");
      return;
    }

    try {
      setLoading(true);
      const toastId = toast.loading("Sending OTP...");

      const { data } = await api.post("/auth/forget-password", { email });

      toast.update(toastId, {
        render: data.message || "OTP sent successfully",
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });

      // Save email for OTP page
      localStorage.setItem("resetEmail", email);

      setTimeout(() => {
        router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}&type=forgot`);
      }, 1200);

    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-green-100 via-white to-green-200 px-4">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-xl border border-white/40 shadow-2xl rounded-2xl p-8 relative overflow-hidden">

        {/* Glow */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-green-400/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-emerald-400/30 rounded-full blur-3xl"></div>

        {/* Heading */}
        <div className="text-center mb-6 relative z-10">
          <div className="mx-auto mb-3 w-12 h-12 flex items-center justify-center rounded-full bg-green-100">
            <Mail className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            Verify your Email
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Enter your email to receive OTP
          </p>
        </div>

        {/* Form */}
        <div className="space-y-4 relative z-10">
          {/* Email */}
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none"
            />
          </div>

          {/* Button */}
          <button
            onClick={handleSendOtp}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-linear-to-r from-green-600 to-emerald-500 text-white font-semibold shadow-lg transition disabled:opacity-70"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Sending OTP...
              </span>
            ) : (
              <>
                <Send className="inline-block w-4 h-4 mr-2" />
                Send OTP
              </>
            )}
          </button>

          {/* Info */}
          <p className="text-center text-sm text-gray-600">
            You will receive a 6-digit OTP on your email
          </p>
        </div>
      </div>
    </div>
  );
}
