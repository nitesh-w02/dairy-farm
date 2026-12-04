import express from "express";
import Animal from "../models/Animal.js";
import Employee from "../models/Employee.js";
import Expense from "../models/Expense.js";
import Invoice from "../models/Invoice.js";
import MilkRecord from "../models/MilkRecord.js";
import { changePassword, getDashboardOverview, getFarmSettings, getNotifications, getReports, getSubscription, resourceHandlers, selectSubscriptionPlan, updateAccount, updateFarmSettings } from "../controllers/farm.controller.js";
import { protect, requirePermission } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(protect);

const registerResource = (path, Model, fields, viewPermission, managePermission, sort) => {
  const handlers = resourceHandlers(Model, fields, sort);
  router.get(`/${path}`, requirePermission(viewPermission), handlers.list);
  router.post(`/${path}`, requirePermission(managePermission), handlers.create);
  router.patch(`/${path}/:id`, requirePermission(managePermission), handlers.update);
  router.delete(`/${path}/:id`, requirePermission(managePermission), handlers.remove);
};

registerResource("animals", Animal, ["tag", "name", "breed", "ageYears", "gender", "status", "milkPerDay", "weightKg", "lastVaccine"], "animals.view", "animals.manage", { tag: 1 });
registerResource("milk-records", MilkRecord, ["session", "collectionDate", "collector", "quantity", "fat", "snf"], "milk.view", "milk.manage");
registerResource("invoices", Invoice, ["invoiceNumber", "customer", "date", "quantityLitres", "amount", "status"], "sales.view", "sales.manage");
registerResource("expenses", Expense, ["category", "date", "description", "amount", "incurredBy"], "expenses.view", "expenses.manage");
registerResource("employees", Employee, ["employeeId", "name", "jobTitle", "department", "joinDate", "salary", "attendancePresent", "attendanceTotal", "status"], "employees.view", "employees.manage", { employeeId: 1 });

router.get("/dashboard/overview", requirePermission("dashboard.view"), getDashboardOverview);
router.get("/reports", requirePermission("reports.view"), getReports);
router.get("/notifications", requirePermission("dashboard.view"), getNotifications);
router.get("/settings", requirePermission("roles.manage"), getFarmSettings);
router.patch("/settings", requirePermission("roles.manage"), updateFarmSettings);
router.patch("/account", updateAccount);
router.patch("/account/password", changePassword);
router.get("/subscription", requirePermission("roles.manage"), getSubscription);
router.post("/subscription", requirePermission("roles.manage"), selectSubscriptionPlan);

export default router;
