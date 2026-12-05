import express from "express";
import { assignUserRole, createAdminPlan, createRole, deleteRole, getAdminData, getAdminPlans, getSystemSettings, setUserDisabled, updateAdminPlan, updateRole, updateSystemSettings } from "../controllers/admin.controller.js";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";
import { downloadFarmDocument, downloadKycDocument, listApplications, reviewApplication, reviewKyc } from "../controllers/application.controller.js";

const router = express.Router();
router.use(protect, requireAdmin);
router.get("/overview", getAdminData);
router.get("/settings", getSystemSettings);
router.patch("/settings", updateSystemSettings);
router.get("/plans", getAdminPlans);
router.post("/plans", createAdminPlan);
router.patch("/plans/:id", updateAdminPlan);
router.patch("/users/:userId/disabled", setUserDisabled);
router.get("/applications", listApplications);
router.get("/applications/:id/kyc/:index", downloadKycDocument);
router.get("/applications/:id/documents/:index", downloadFarmDocument);
router.patch("/applications/:id/kyc-review", reviewKyc);
router.patch("/applications/:id/review", reviewApplication);
router.post("/roles", createRole);
router.patch("/roles/:id", updateRole);
router.delete("/roles/:id", deleteRole);
router.patch("/users/:userId/role", assignUserRole);

export default router;
