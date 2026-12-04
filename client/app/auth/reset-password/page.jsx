"use client";
import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import api from "@/app/lib/api";

export default function NewPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleReset = async () => {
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

      const { data } = await api.put("/auth/reset-password", {
        email,
        newPassword,
        confirmPassword,
      });

      toast.update(toastId, {
        render: data.message || "Password reset successfully",
        type: "success",
        isLoading: false,
        autoClose: 2000,
      });

      // cleanup
      localStorage.removeItem("resetEmail");

      setTimeout(() => {
        router.push("/auth/login");
      }, 1500);

    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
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
          <h2 className="text-2xl font-bold text-gray-800">
            Create New Password
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Your new password must be strong
          </p>
        </div>

        <div className="space-y-4 relative z-10">
          {/* New Password */}
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
            <input
              type={showPass ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className="w-full pl-10 pr-12 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-3 text-gray-500 hover:text-green-600"
            >
              {showPass ? <EyeOff /> : <Eye />}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
            <input
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="w-full pl-10 pr-12 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-400 outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-3 text-gray-500 hover:text-green-600"
            >
              {showConfirm ? <EyeOff /> : <Eye />}
            </button>
          </div>

          {/* Button */}
          <button
            onClick={handleReset}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-linear-to-r from-green-600 to-emerald-500 text-white font-semibold shadow-lg transition disabled:opacity-70"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </div>
      </div>
    </div>
  );
}
