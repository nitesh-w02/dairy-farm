import express from "express";
import Animal from "../models/Animal.js";
import Employee from "../models/Employee.js";
import Expense from "../models/Expense.js";
import Invoice from "../models/Invoice.js";
import MilkRecord from "../models/MilkRecord.js";
import { changePassword, getDashboardOverview, getFarmSettings, getNotifications, getReports, getSubscription, resourceHandlers, selectSubscriptionPlan, updateAccount, updateFarmSettings } from "../controllers/farm.controller.js";
import { protect, requirePermission } from "../middleware/auth.middleware.js";
import { createSubscriptionOrder, getPaymentHistory, verifySubscriptionPayment } from "../controllers/payment.controller.js";
import { getFarmConfiguration } from "../controllers/module.controller.js";
import Bird from "../models/Bird.js";
import PoultryBatch from "../models/PoultryBatch.js";
import EggProduction from "../models/EggProduction.js";
import MortalityRecord from "../models/MortalityRecord.js";
import FishStock from "../models/FishStock.js";
import FeedRecord from "../models/FeedRecord.js";
import BreedingRecord from "../models/BreedingRecord.js";
import InventoryItem from "../models/InventoryItem.js";
import Purchase from "../models/Purchase.js";
import Customer from "../models/Customer.js";
import Supplier from "../models/Supplier.js";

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
registerResource("inventory", InventoryItem, ["sku", "name", "category", "unit", "quantity", "reorderLevel", "unitCost"], "inventory.view", "inventory.manage", { name: 1 });
registerResource("purchases", Purchase, ["supplier", "reference", "date", "total", "status", "notes"], "purchase.view", "purchase.manage");
registerResource("customers", Customer, ["name", "phone", "email", "address", "status"], "customers.view", "customers.manage", { name: 1 });
registerResource("suppliers", Supplier, ["name", "phone", "email", "address", "status"], "suppliers.view", "suppliers.manage", { name: 1 });
registerResource("breeding-records", BreedingRecord, ["animalTag", "eventType", "eventDate", "outcome", "notes"], "breeding.view", "breeding.manage");
registerResource("birds", Bird, ["tag", "batch", "breed", "sex", "ageDays", "status"], "poultry.view", "poultry.manage");
registerResource("poultry-batches", PoultryBatch, ["name", "poultryType", "startedAt", "birdCapacity", "startingBirdCount", "status"], "poultry.view", "poultry.manage");
registerResource("egg-production", EggProduction, ["recordedAt", "batch", "count", "broken", "grade"], "poultry.view", "poultry.manage");
registerResource("mortality-records", MortalityRecord, ["recordedAt", "batch", "species", "count", "cause", "notes"], "poultry.view", "poultry.manage");
registerResource("fish-stock", FishStock, ["pond", "species", "stockedAt", "quantity", "averageWeightGrams", "status"], "fish.view", "fish.manage");
registerResource("feed-records", FeedRecord, ["recordedAt", "feedType", "quantityKg", "animalGroup", "notes"], "animals.view", "animals.manage");

router.get("/dashboard/overview", requirePermission("dashboard.view"), getDashboardOverview);
router.get("/configuration", requirePermission("dashboard.view"), getFarmConfiguration);
router.get("/reports", requirePermission("reports.view"), getReports);
router.get("/notifications", requirePermission("dashboard.view"), getNotifications);
router.get("/settings", requirePermission("roles.manage"), getFarmSettings);
router.patch("/settings", requirePermission("roles.manage"), updateFarmSettings);
router.patch("/account", updateAccount);
router.patch("/account/password", changePassword);
router.get("/subscription", getSubscription);
router.post("/subscription", selectSubscriptionPlan);
router.post("/subscription/order", createSubscriptionOrder);
router.post("/subscription/verify", verifySubscriptionPayment);
router.get("/subscription/payments", getPaymentHistory);

export default router;
