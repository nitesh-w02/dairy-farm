import express from "express";
import { assignUserRole, createRole, deleteRole, getAdminData, updateRole } from "../controllers/admin.controller.js";
import { protect, requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(protect, requireAdmin);
router.get("/overview", getAdminData);
router.post("/roles", createRole);
router.patch("/roles/:id", updateRole);
router.delete("/roles/:id", deleteRole);
router.patch("/users/:userId/role", assignUserRole);

export default router;
