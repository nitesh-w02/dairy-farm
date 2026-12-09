import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Role from "../models/Role.js";
import SystemSettings from "../models/SystemSettings.js";
import Tenant from "../models/Tenant.js";
import FarmApplication from "../models/FarmApplication.js";
import FarmSubscription from "../models/FarmSubscription.js";
import Farm from "../models/Farm.js";
import Module from "../models/Module.js";
import FarmTypeModule from "../models/FarmTypeModule.js";
import { ensureDefaultModules } from "../controllers/module.controller.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token, access denied" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("firstName lastName email role isVerified accountDisabled teamAccount tenants");
    if (!user || !user.isVerified || user.accountDisabled) return res.status(401).json({ message: "Account is unavailable" });
    if (user.role !== "admin") {
      const settings = await SystemSettings.findOne({ key: "default" }).select("maintenanceMode").lean();
      if (settings?.maintenanceMode) return res.status(503).json({ message: "The platform is temporarily unavailable for maintenance" });
    }
    req.user = { id: user._id.toString(), email: user.email, role: user.role, teamAccount: user.teamAccount || user.role === "manager", tenantId: user.tenants?.[0]?.toString(), name: `${user.firstName} ${user.lastName}`.trim() };
    if (req.user.tenantId && user.role !== "admin") {
      const requestedFarmId = req.get("X-Farm-Id");
      const farmQuery = { tenant: req.user.tenantId, status: "approved" };
      if (requestedFarmId) farmQuery._id = requestedFarmId;
      const farm = await Farm.findOne(farmQuery).populate("farmType", "key name").sort({ createdAt: 1 }).select("_id farmType").lean();
      if (requestedFarmId && !farm) return res.status(403).json({ message: "That farm is not available in your tenant" });
      if (farm) { req.user.farmId = farm._id.toString(); req.user.farmType = farm.farmType; }
    }
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin access required" });
  next();
};

export const requirePermission = (permission) => async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("applicationStatus role teamAccount tenants").lean();
    if (user?.role !== "admin" && !user?.teamAccount && user?.role !== "manager" && user?.applicationStatus !== "approved") {
      return res.status(403).json({ message: "Your dairy farm application must be approved before using farm modules", applicationStatus: user?.applicationStatus || "not_submitted" });
    }
    const tenantId = user?.tenants?.[0];
    if (user?.role !== "admin" && tenantId) {
      const [tenant, application, subscription] = await Promise.all([
        Tenant.findById(tenantId).select("status").lean(),
        FarmApplication.findOne({ owner: req.user.id }).select("kycStatus status").lean(),
        FarmSubscription.findOne({ tenant: tenantId }).select("status periodEndsAt").lean(),
      ]);
      if (!application || application.kycStatus !== "approved" || application.status !== "approved") return res.status(403).json({ message: "Owner KYC and farm approval are required before portal access", onboardingStatus: "farm_approval" });
      if (tenant?.status !== "active" || !["active", "trialing"].includes(subscription?.status) || (subscription.periodEndsAt && subscription.periodEndsAt <= new Date())) return res.status(403).json({ message: "An active subscription is required before portal access", onboardingStatus: "subscription" });
      req.user.tenantId = tenantId.toString();
    }
    const role = await Role.findOne({ name: req.user.role }).select("permissions").lean();
    if (!role?.permissions?.includes(permission)) {
      return res.status(403).json({ message: "You do not have permission to perform this action" });
    }
    req.user.permissions = role.permissions;
    if (req.user.tenantId && req.user.farmId && req.user.farmType) {
      await ensureDefaultModules();
      const pathKey = req.path.includes("subscription") ? "subscription" : req.path.includes("settings") ? "settings" : req.path.includes("roles") ? "roles" : null;
      const module = (pathKey ? await Module.findOne({ key: pathKey, permission, active: true }) : await Module.findOne({ permission, active: true })).select("_id key").lean();
      if (module) {
        const [mapping, subscription] = await Promise.all([
          FarmTypeModule.exists({ farmType: req.user.farmType._id, module: module._id, enabled: true }),
          FarmSubscription.findOne({ tenant: req.user.tenantId, status: { $in: ["active", "trialing"] }, $or: [{ periodEndsAt: null }, { periodEndsAt: { $gt: new Date() } }] }).populate("plan", "moduleKeys").lean(),
        ]);
        if (!mapping || !subscription?.plan?.moduleKeys?.includes(module.key)) return res.status(403).json({ message: "This module is not enabled for the selected farm and subscription" });
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};
