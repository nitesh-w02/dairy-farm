import express from "express";
import { forgotPassword, loginUser, registerUser, resendOtp, resetPassword, verifyOtp } from "../controllers/auth.controller.js";
import { otpLimiter } from "../middleware/otpLimiter.js";
import { protect } from "../middleware/auth.middleware.js";
import { ensureBuiltInRoles } from "../controllers/admin.controller.js";

const router = express.Router();

router.post("/register", otpLimiter, registerUser);
router.post("/login", loginUser);
router.post("/verify-otp", verifyOtp);
router.post("/forget-password", otpLimiter, forgotPassword);
router.put("/reset-password", resetPassword);
router.post("/resend-otp", otpLimiter, resendOtp);
router.get("/me", protect, async (req, res) => {
  await ensureBuiltInRoles();
  const Role = (await import("../models/Role.js")).default;
  const role = await Role.findOne({ name: req.user.role }).lean();
  res.json({ user: req.user, permissions: role?.permissions || [] });
});

export default router;
