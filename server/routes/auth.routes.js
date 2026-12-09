import express from "express";
import { forgotPassword, loginUser, registerUser, resendOtp, resetPassword, verifyOtp } from "../controllers/auth.controller.js";
import { otpLimiter } from "../middleware/otpLimiter.js";
import { protect } from "../middleware/auth.middleware.js";
import { ensureBuiltInRoles } from "../controllers/admin.controller.js";
import { getMyApplication, selectFarmType, submitApplication, submitKyc } from "../controllers/application.controller.js";
import Tenant from "../models/Tenant.js";
import FarmSubscription from "../models/FarmSubscription.js";
import FarmApplication from "../models/FarmApplication.js";
import Farm from "../models/Farm.js";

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
  const User = (await import("../models/User.js")).default;
  const account = await User.findById(req.user.id).select("applicationStatus kycStatus teamAccount onboardingStatus tenants").lean();
  let onboardingStatus = account?.onboardingStatus || "farm_type_selection";
  if (req.user.role !== "admin" && !account?.teamAccount) {
    const tenantId = account?.tenants?.[0];
    const [application, tenant, subscription] = await Promise.all([
      FarmApplication.findOne({ owner: req.user.id }).select("kycStatus status").lean(),
      tenantId ? Tenant.findById(tenantId).select("status").lean() : null,
      tenantId ? FarmSubscription.findOne({ tenant: tenantId }).select("status periodEndsAt").lean() : null,
    ]);
    onboardingStatus = !tenantId && !application ? "farm_type_selection" : application?.kycStatus !== "approved" ? "kyc" : application?.status !== "approved" ? "farm_application" : tenant?.status === "active" && subscription?.status === "active" && (!subscription.periodEndsAt || subscription.periodEndsAt > new Date()) ? "active" : "subscription";
  }
  const farms = account?.tenants?.[0] ? await Farm.find({ tenant: account.tenants[0], status: "approved" }).populate("farmType", "key name").select("name farmType status").sort({ createdAt: 1 }).lean() : [];
  res.json({ user: { ...req.user, applicationStatus: account?.applicationStatus || "not_submitted", kycStatus: account?.kycStatus || "not_submitted", teamAccount: Boolean(account?.teamAccount || req.user.role === "manager"), onboardingStatus, tenantId: account?.tenants?.[0]?.toString() || null, farms: farms.map((farm) => ({ id: farm._id.toString(), name: farm.name, farmType: farm.farmType?.name, farmTypeKey: farm.farmType?.key })) }, permissions: role?.permissions || [] });
});
router.get("/farm-application", protect, getMyApplication);
router.post("/select-farm-type", protect, selectFarmType);
router.post("/kyc", protect, submitKyc);
router.post("/farm-application", protect, submitApplication);

export default router;
