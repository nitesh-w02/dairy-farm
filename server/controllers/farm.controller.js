import mongoose from "mongoose";
import Animal from "../models/Animal.js";
import Employee from "../models/Employee.js";
import Expense from "../models/Expense.js";
import FarmSettings from "../models/FarmSettings.js";
import Invoice from "../models/Invoice.js";
import MilkRecord from "../models/MilkRecord.js";
import User from "../models/User.js";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import FarmSubscription from "../models/FarmSubscription.js";
import bcrypt from "bcryptjs";

export const resourceHandlers = (Model, fields, sort = { createdAt: -1 }) => ({
  list: async (req, res) => {
    const records = await Model.find().sort(sort).limit(500).lean();
    res.json({ records });
  },
  create: async (req, res) => {
    const input = Object.fromEntries(fields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]]));
    const record = await Model.create(input);
    res.status(201).json({ record });
  },
  update: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record id" });
    const input = Object.fromEntries(fields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]]));
    const record = await Model.findByIdAndUpdate(req.params.id, input, { new: true, runValidators: true });
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ record });
  },
  remove: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record id" });
    const record = await Model.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Record deleted" });
  },
});

const sum = async (Model, field, match = {}) => {
  const [result] = await Model.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: `$${field}` } } }]);
  return result?.total || 0;
};

export const getDashboardOverview = async (req, res) => {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [
    animalCount, healthyCount, pregnantCount, sickCount, employeeCount,
    activeEmployees, leaveEmployees, invoiceCount, paidCount, pendingPayments,
    todayMilk, todayMilkBySession, monthRevenue, monthExpenses, animalsByBreed, weeklyMilk,
  ] = await Promise.all([
    Animal.countDocuments(),
    Animal.countDocuments({ status: "Healthy" }),
    Animal.countDocuments({ status: "Pregnant" }),
    Animal.countDocuments({ status: "Sick" }),
    Employee.countDocuments(),
    Employee.countDocuments({ status: "Active" }),
    Employee.countDocuments({ status: "On Leave" }),
    Invoice.countDocuments({ date: { $gte: startMonth, $lt: endMonth } }),
    Invoice.countDocuments({ date: { $gte: startMonth, $lt: endMonth }, status: "Paid" }),
    sum(Invoice, "amount", { status: { $in: ["Pending", "Overdue"] } }),
    sum(MilkRecord, "quantity", { collectionDate: { $gte: startToday } }),
    MilkRecord.aggregate([{ $match: { collectionDate: { $gte: startToday } } }, { $group: { _id: "$session", total: { $sum: "$quantity" } } }]),
    sum(Invoice, "amount", { date: { $gte: startMonth, $lt: endMonth } }),
    sum(Expense, "amount", { date: { $gte: startMonth, $lt: endMonth } }),
    Animal.aggregate([{ $group: { _id: "$breed", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    MilkRecord.aggregate([
      { $match: { collectionDate: { $gte: new Date(startToday.getTime() - 6 * 86400000) } } },
      { $group: { _id: { date: { $dateToString: { format: "%Y-%m-%d", date: "$collectionDate" } }, session: "$session" }, total: { $sum: "$quantity" } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  res.json({
    animals: { total: animalCount, healthy: healthyCount, pregnant: pregnantCount, sick: sickCount },
    employees: { total: employeeCount, active: activeEmployees, onLeave: leaveEmployees },
    invoices: { count: invoiceCount, paid: paidCount, pendingAmount: pendingPayments },
    todayMilk,
    todayMilkBySession: Object.fromEntries(todayMilkBySession.map(({ _id, total }) => [_id.toLowerCase(), total])),
    monthRevenue,
    monthExpenses,
    animalsByBreed: animalsByBreed.map(({ _id, count }) => ({ name: _id || "Unspecified", count })),
    weeklyMilk: weeklyMilk.map(({ _id, total }) => ({ date: _id.date, session: _id.session, total })),
  });
};

export const getReports = async (req, res) => {
  const start = new Date();
  start.setDate(1);
  start.setMonth(start.getMonth() - 5);
  start.setHours(0, 0, 0, 0);
  const monthBuckets = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth() + index, 1);
    return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`, month: date.toLocaleString("en", { month: "short" }) };
  });
  const groupByMonth = (field, dateField) => [{ $match: { [dateField]: { $gte: start } } }, { $group: { _id: { $dateToString: { format: "%Y-%m", date: `$${dateField}` } }, value: { $sum: `$${field}` } } }];
  const [milk, sales, expenses] = await Promise.all([
    MilkRecord.aggregate(groupByMonth("quantity", "collectionDate")),
    Invoice.aggregate(groupByMonth("amount", "date")),
    Expense.aggregate(groupByMonth("amount", "date")),
  ]);
  const toMap = (rows) => new Map(rows.map((row) => [row._id, row.value]));
  const milkMap = toMap(milk), salesMap = toMap(sales), expenseMap = toMap(expenses);
  const monthlyData = monthBuckets.map(({ key, month }) => {
    const revenue = salesMap.get(key) || 0;
    const expense = expenseMap.get(key) || 0;
    return { month, milk: milkMap.get(key) || 0, revenue, expense, profit: revenue - expense };
  });
  res.json({ monthlyData });
};

export const getFarmSettings = async (req, res) => {
  const settings = await FarmSettings.findOneAndUpdate({ key: "default" }, { $setOnInsert: { key: "default" } }, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
  res.json({ settings });
};

export const updateFarmSettings = async (req, res) => {
  const fields = ["farmName", "ownerName", "location", "contact", "notificationPreferences"];
  const input = Object.fromEntries(fields.filter((field) => req.body[field] !== undefined).map((field) => [field, req.body[field]]));
  const settings = await FarmSettings.findOneAndUpdate({ key: "default" }, { $set: input, $setOnInsert: { key: "default" } }, { upsert: true, new: true, runValidators: true }).lean();
  res.json({ settings });
};

export const updateAccount = async (req, res) => {
  const { displayName, email } = req.body;
  const [firstName = "", ...lastParts] = String(displayName || "").trim().split(/\s+/);
  const update = {};
  if (displayName !== undefined) {
    if (!firstName) return res.status(400).json({ message: "Display name is required" });
    update.firstName = firstName;
    update.lastName = lastParts.join(" ");
  }
  if (email !== undefined) {
    const normalized = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalized)) return res.status(400).json({ message: "Enter a valid email address" });
    update.email = normalized;
  }
  try {
    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true, runValidators: true }).select("firstName lastName email role");
    res.json({ user: { id: user._id, name: `${user.firstName} ${user.lastName}`.trim(), email: user.email, role: user.role } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That email address is already in use" });
    throw error;
  }
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || String(newPassword || "").length < 8) return res.status(400).json({ message: "Enter your current password and a new password of at least 8 characters" });
  const user = await User.findById(req.user.id);
  if (!await bcrypt.compare(currentPassword, user.password)) return res.status(400).json({ message: "Current password is incorrect" });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: "Password updated" });
};

export const getNotifications = async (req, res) => {
  const [latestMilk, dueAnimal, latestInvoice, latestExpense] = await Promise.all([
    MilkRecord.findOne().sort({ collectionDate: -1, createdAt: -1 }).lean(),
    Animal.findOne({ status: "Sick" }).sort({ updatedAt: -1 }).lean(),
    Invoice.findOne().sort({ createdAt: -1 }).lean(),
    Expense.findOne().sort({ createdAt: -1 }).lean(),
  ]);
  const items = [];
  if (latestMilk) items.push({ id: `milk-${latestMilk._id}`, title: "Milk collection recorded", detail: `${latestMilk.session} collection · ${latestMilk.quantity} L`, time: latestMilk.createdAt, type: "success" });
  if (dueAnimal) items.push({ id: `animal-${dueAnimal._id}`, title: "Animal needs attention", detail: `${dueAnimal.tag} · ${dueAnimal.name} is marked ${dueAnimal.status.toLowerCase()}`, time: dueAnimal.updatedAt, type: "warning" });
  if (latestInvoice) items.push({ id: `invoice-${latestInvoice._id}`, title: `Invoice ${latestInvoice.invoiceNumber}`, detail: `${latestInvoice.customer} · ${latestInvoice.status}`, time: latestInvoice.createdAt, type: "info" });
  if (latestExpense) items.push({ id: `expense-${latestExpense._id}`, title: "Expense recorded", detail: `${latestExpense.category} · ₹${latestExpense.amount.toLocaleString("en-IN")}`, time: latestExpense.createdAt, type: "warning" });
  res.json({ notifications: items });
};

const defaultPlans = [
  {
    code: "starter", name: "Starter", description: "For small farms getting started", priceMonthly: 29, currency: "USD", animalLimit: 50, userLimit: 1, sortOrder: 1,
    features: ["Up to 50 animals", "Milk collection records", "Customer invoices", "Email support", "1 team account"],
  },
  {
    code: "professional", name: "Professional", description: "For growing dairy operations", priceMonthly: 79, currency: "USD", animalLimit: 200, userLimit: 5, recommended: true, sortOrder: 2,
    features: ["Up to 200 animals", "Milk and quality analytics", "Sales and expense tracking", "Priority support", "5 team accounts", "Employee management", "Custom reports"],
  },
  {
    code: "enterprise", name: "Enterprise", description: "For large-scale dairy farms", priceMonthly: 199, currency: "USD", animalLimit: null, userLimit: null, sortOrder: 3,
    features: ["Unlimited animals", "Complete analytics suite", "Advanced integrations", "Dedicated support", "Unlimited team accounts", "Custom reports", "API access"],
  },
];

export const ensureDefaultPlans = async () => Promise.all(defaultPlans.map((plan) =>
  SubscriptionPlan.findOneAndUpdate({ code: plan.code }, { $setOnInsert: plan }, { upsert: true, new: true }),
));

export const getPublicPlans = async (req, res) => {
  await ensureDefaultPlans();
  const plans = await SubscriptionPlan.find({ active: true }).sort({ sortOrder: 1 }).select("code name description priceMonthly currency features animalLimit userLimit recommended").lean();
  res.json({ plans });
};

export const getPublicSummary = async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [animalCount, employeeCount, monthlyMilk] = await Promise.all([
    Animal.countDocuments(),
    Employee.countDocuments({ status: "Active" }),
    sum(MilkRecord, "quantity", { collectionDate: { $gte: monthStart, $lt: nextMonth } }),
  ]);
  res.json({ summary: { animalCount, employeeCount, monthlyMilk } });
};

export const getSubscription = async (req, res) => {
  await ensureDefaultPlans();
  const subscription = await FarmSubscription.findOne({ key: "default" }).populate("plan pendingPlan").lean();
  res.json({ subscription });
};

export const selectSubscriptionPlan = async (req, res) => {
  await ensureDefaultPlans();
  const code = String(req.body.planCode || "").trim().toLowerCase();
  const plan = await SubscriptionPlan.findOne({ code, active: true });
  if (!plan) return res.status(404).json({ message: "Subscription package not found" });
  const current = await FarmSubscription.findOne({ key: "default" });
  if (current?.status === "active") {
    current.pendingPlan = plan._id;
    current.changeRequestedAt = new Date();
    current.updatedBy = req.user.id;
    await current.save();
    await current.populate("plan pendingPlan");
    return res.status(201).json({ subscription: current.toObject(), message: "Package change request saved. Payment setup is required to apply it." });
  }
  const subscription = await FarmSubscription.findOneAndUpdate(
    { key: "default" },
    {
      $set: {
        plan: plan._id,
        status: plan.priceMonthly === 0 ? "trialing" : "pending_payment",
        selectedAt: new Date(),
        periodEndsAt: plan.priceMonthly === 0 ? new Date(Date.now() + 14 * 86400000) : null,
        updatedBy: req.user.id,
      },
      $setOnInsert: { key: "default" },
    },
    { upsert: true, new: true, runValidators: true },
  ).populate("plan pendingPlan").lean();
  res.status(201).json({ subscription, message: "Package selection saved. Payment setup is required to activate this plan." });
};
