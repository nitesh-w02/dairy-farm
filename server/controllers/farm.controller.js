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
import Bird from "../models/Bird.js";
import PoultryBatch from "../models/PoultryBatch.js";
import EggProduction from "../models/EggProduction.js";
import MortalityRecord from "../models/MortalityRecord.js";
import FishStock from "../models/FishStock.js";
import FeedRecord from "../models/FeedRecord.js";
import BreedingRecord from "../models/BreedingRecord.js";

export const resourceHandlers = (Model, fields, sort = { createdAt: -1 }) => ({
  list: async (req, res) => {
    const scope =
      req.user.tenantId && req.user.farmId
        ? { tenant: req.user.tenantId, farm: req.user.farmId }
        : {};
    const records = await Model.find(scope).sort(sort).limit(500).lean();
    res.json({ records });
  },
  create: async (req, res) => {
    const input = Object.fromEntries(
      fields
        .filter((field) => req.body[field] !== undefined)
        .map((field) => [field, req.body[field]]),
    );
    const record = await Model.create({
      ...input,
      ...(req.user.tenantId && req.user.farmId
        ? { tenant: req.user.tenantId, farm: req.user.farmId }
        : {}),
    });
    res.status(201).json({ record });
  },
  update: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid record id" });
    const input = Object.fromEntries(
      fields
        .filter((field) => req.body[field] !== undefined)
        .map((field) => [field, req.body[field]]),
    );
    const scope =
      req.user.tenantId && req.user.farmId
        ? { tenant: req.user.tenantId, farm: req.user.farmId }
        : {};
    const record = await Model.findOneAndUpdate(
      { _id: req.params.id, ...scope },
      input,
      { new: true, runValidators: true },
    );
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ record });
  },
  remove: async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid record id" });
    const scope =
      req.user.tenantId && req.user.farmId
        ? { tenant: req.user.tenantId, farm: req.user.farmId }
        : {};
    const record = await Model.findOneAndDelete({
      _id: req.params.id,
      ...scope,
    });
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Record deleted" });
  },
});

const sum = async (Model, field, match = {}) => {
  const [result] = await Model.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: `$${field}` } } },
  ]);
  return result?.total || 0;
};
const currencyCompact = (value = 0) =>
  Number(value) >= 100000
    ? `₹${(Number(value) / 100000).toFixed(2)}L`
    : `₹${Number(value).toLocaleString("en-IN")}`;

export const getDashboardOverview = async (req, res) => {
  const scope =
    req.user.tenantId && req.user.farmId
      ? {
          tenant: new mongoose.Types.ObjectId(req.user.tenantId),
          farm: new mongoose.Types.ObjectId(req.user.farmId),
        }
      : {};
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [
    animalCount,
    healthyCount,
    pregnantCount,
    sickCount,
    employeeCount,
    activeEmployees,
    leaveEmployees,
    invoiceCount,
    paidCount,
    pendingPayments,
    todayMilk,
    todayMilkBySession,
    monthRevenue,
    monthExpenses,
    animalsByBreed,
    weeklyMilk,
  ] = await Promise.all([
    Animal.countDocuments(scope),
    Animal.countDocuments({ ...scope, status: "Healthy" }),
    Animal.countDocuments({ ...scope, status: "Pregnant" }),
    Animal.countDocuments({ ...scope, status: "Sick" }),
    Employee.countDocuments(scope),
    Employee.countDocuments({ ...scope, status: "Active" }),
    Employee.countDocuments({ ...scope, status: "On Leave" }),
    Invoice.countDocuments({
      ...scope,
      date: { $gte: startMonth, $lt: endMonth },
    }),
    Invoice.countDocuments({
      ...scope,
      date: { $gte: startMonth, $lt: endMonth },
      status: "Paid",
    }),
    sum(Invoice, "amount", {
      ...scope,
      status: { $in: ["Pending", "Overdue"] },
    }),
    sum(MilkRecord, "quantity", {
      ...scope,
      collectionDate: { $gte: startToday },
    }),
    MilkRecord.aggregate([
      { $match: { ...scope, collectionDate: { $gte: startToday } } },
      { $group: { _id: "$session", total: { $sum: "$quantity" } } },
    ]),
    sum(Invoice, "amount", {
      ...scope,
      date: { $gte: startMonth, $lt: endMonth },
    }),
    sum(Expense, "amount", {
      ...scope,
      date: { $gte: startMonth, $lt: endMonth },
    }),
    Animal.aggregate([
      { $match: scope },
      { $group: { _id: "$breed", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    MilkRecord.aggregate([
      {
        $match: {
          ...scope,
          collectionDate: {
            $gte: new Date(startToday.getTime() - 6 * 86400000),
          },
        },
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format: "%Y-%m-%d", date: "$collectionDate" },
            },
            session: "$session",
          },
          total: { $sum: "$quantity" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const [
    birds,
    eggsToday,
    mortalityToday,
    activeBatches,
    fishStock,
    feedToday,
    breedingEvents,
    averageWeight,
    pondCount,
  ] = await Promise.all([
    Bird.countDocuments({ ...scope, status: "active" }),
    sum(EggProduction, "count", { ...scope, recordedAt: { $gte: startToday } }),
    sum(MortalityRecord, "count", {
      ...scope,
      recordedAt: { $gte: startToday },
    }),
    PoultryBatch.countDocuments({ ...scope, status: "active" }),
    sum(FishStock, "quantity", { ...scope, status: "active" }),
    sum(FeedRecord, "quantityKg", {
      ...scope,
      recordedAt: { $gte: startToday },
    }),
    BreedingRecord.countDocuments({
      ...scope,
      eventDate: { $gte: startMonth },
    }),
    Animal.aggregate([
      { $match: scope },
      { $group: { _id: null, value: { $avg: "$weightKg" } } },
    ]).then((rows) => rows[0]?.value || 0),
    FishStock.distinct("pond", scope).then((ponds) => ponds.length),
  ]);
  const farmTypeKey = req.user.farmType?.key || "dairy";
  const widgets =
    {
      dairy: [
        [
          "Beef",
          animalCount,
          "Total Cattle",
          `${healthyCount} healthy animals`,
          "#078744",
          "#dcfce7",
        ],
        [
          "Milk",
          `${todayMilk.toLocaleString("en-IN")} L`,
          "Today's Milk Production",
          "Litres recorded today",
          "#1d4ed8",
          "#dbeafe",
        ],
        [
          "TrendingUp",
          currencyCompact(monthRevenue),
          "Milk Sales",
          "Current month",
          "#c25b00",
          "#fef3c7",
        ],
        [
          "HeartPulse",
          pregnantCount,
          "Pregnant Animals",
          "Current herd",
          "#9333ea",
          "#f3e8ff",
        ],
        [
          "Package",
          `${feedToday.toLocaleString("en-IN")} kg`,
          "Feed Consumption",
          "Recorded today",
          "#0284a8",
          "#cffafe",
        ],
        [
          "AlertTriangle",
          sickCount,
          "Health Alerts",
          "Animals marked sick",
          "#dc2626",
          "#fee2e2",
        ],
      ],
      goat: [
        [
          "Beef",
          animalCount,
          "Total Goats",
          `${healthyCount} healthy`,
          "#078744",
          "#dcfce7",
        ],
        [
          "HeartPulse",
          breedingEvents,
          "Breeding Records",
          "This month",
          "#9333ea",
          "#f3e8ff",
        ],
        [
          "Check",
          pregnantCount,
          "Pregnant Goats",
          "Current herd",
          "#c25b00",
          "#fef3c7",
        ],
        [
          "TrendingUp",
          `${averageWeight.toFixed(1)} kg`,
          "Average Weight",
          "From animal records",
          "#1d4ed8",
          "#dbeafe",
        ],
        [
          "AlertTriangle",
          sickCount,
          "Health Alerts",
          "Animals marked sick",
          "#dc2626",
          "#fee2e2",
        ],
        [
          "ShoppingCart",
          currencyCompact(monthRevenue),
          "Sales",
          "Current month",
          "#0284a8",
          "#cffafe",
        ],
      ],
      sheep: [
        [
          "Beef",
          animalCount,
          "Total Sheep",
          `${healthyCount} healthy`,
          "#078744",
          "#dcfce7",
        ],
        [
          "HeartPulse",
          breedingEvents,
          "Breeding Records",
          "This month",
          "#9333ea",
          "#f3e8ff",
        ],
        [
          "Check",
          pregnantCount,
          "Pregnant Ewes",
          "Current flock",
          "#c25b00",
          "#fef3c7",
        ],
        [
          "TrendingUp",
          `${averageWeight.toFixed(1)} kg`,
          "Average Weight",
          "From flock records",
          "#1d4ed8",
          "#dbeafe",
        ],
        [
          "AlertTriangle",
          sickCount,
          "Health Alerts",
          "Animals marked sick",
          "#dc2626",
          "#fee2e2",
        ],
        [
          "ShoppingCart",
          currencyCompact(monthRevenue),
          "Sales",
          "Current month",
          "#0284a8",
          "#cffafe",
        ],
      ],
      poultry: [
        [
          "Bird",
          birds,
          "Total Birds",
          "Active bird records",
          "#078744",
          "#dcfce7",
        ],
        [
          "Egg",
          eggsToday,
          "Today's Egg Production",
          "Eggs recorded today",
          "#c25b00",
          "#fef3c7",
        ],
        [
          "AlertTriangle",
          mortalityToday,
          "Mortality",
          "Birds recorded today",
          "#dc2626",
          "#fee2e2",
        ],
        [
          "Package",
          `${feedToday.toLocaleString("en-IN")} kg`,
          "Feed Consumption",
          "Recorded today",
          "#0284a8",
          "#cffafe",
        ],
        [
          "Layers",
          activeBatches,
          "Active Batches",
          "Currently running",
          "#9333ea",
          "#f3e8ff",
        ],
        [
          "ShoppingCart",
          currencyCompact(monthRevenue),
          "Sales",
          "Current month",
          "#1d4ed8",
          "#dbeafe",
        ],
      ],
      fish: [
        [
          "Fish",
          fishStock.toLocaleString("en-IN"),
          "Live Fish Stock",
          "Fish across active ponds",
          "#078744",
          "#dcfce7",
        ],
        [
          "Warehouse",
          pondCount,
          "Active Ponds",
          "Ponds with stock records",
          "#1d4ed8",
          "#dbeafe",
        ],
        [
          "Package",
          `${feedToday.toLocaleString("en-IN")} kg`,
          "Feed Consumption",
          "Recorded today",
          "#0284a8",
          "#cffafe",
        ],
        [
          "AlertTriangle",
          mortalityToday,
          "Mortality",
          "Stock losses recorded today",
          "#dc2626",
          "#fee2e2",
        ],
        [
          "ShoppingCart",
          currencyCompact(monthRevenue),
          "Sales",
          "Current month",
          "#c25b00",
          "#fef3c7",
        ],
      ],
    }[farmTypeKey] || [];
  res.json({
    animals: {
      total: animalCount,
      healthy: healthyCount,
      pregnant: pregnantCount,
      sick: sickCount,
    },
    employees: {
      total: employeeCount,
      active: activeEmployees,
      onLeave: leaveEmployees,
    },
    invoices: {
      count: invoiceCount,
      paid: paidCount,
      pendingAmount: pendingPayments,
    },
    todayMilk,
    todayMilkBySession: Object.fromEntries(
      todayMilkBySession.map(({ _id, total }) => [_id.toLowerCase(), total]),
    ),
    monthRevenue,
    monthExpenses,
    animalsByBreed: animalsByBreed.map(({ _id, count }) => ({
      name: _id || "Unspecified",
      count,
    })),
    weeklyMilk: weeklyMilk.map(({ _id, total }) => ({
      date: _id.date,
      session: _id.session,
      total,
    })),
    widgets: widgets.map(([icon, value, label, note, color, tint], index) => ({
      icon,
      value: String(value),
      label,
      note,
      color,
      tint,
      order: index,
    })),
  });
};

export const getReports = async (req, res) => {
  const scope =
    req.user.tenantId && req.user.farmId
      ? {
          tenant: new mongoose.Types.ObjectId(req.user.tenantId),
          farm: new mongoose.Types.ObjectId(req.user.farmId),
        }
      : {};
  const start = new Date();
  start.setDate(1);
  start.setMonth(start.getMonth() - 5);
  start.setHours(0, 0, 0, 0);
  const monthBuckets = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth() + index, 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      month: date.toLocaleString("en", { month: "short" }),
    };
  });
  const groupByMonth = (field, dateField) => [
    { $match: { ...scope, [dateField]: { $gte: start } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: `$${dateField}` } },
        value: { $sum: `$${field}` },
      },
    },
  ];
  const [milk, sales, expenses] = await Promise.all([
    MilkRecord.aggregate(groupByMonth("quantity", "collectionDate")),
    Invoice.aggregate(groupByMonth("amount", "date")),
    Expense.aggregate(groupByMonth("amount", "date")),
  ]);
  const toMap = (rows) => new Map(rows.map((row) => [row._id, row.value]));
  const milkMap = toMap(milk),
    salesMap = toMap(sales),
    expenseMap = toMap(expenses);
  const monthlyData = monthBuckets.map(({ key, month }) => {
    const revenue = salesMap.get(key) || 0;
    const expense = expenseMap.get(key) || 0;
    return {
      month,
      milk: milkMap.get(key) || 0,
      revenue,
      expense,
      profit: revenue - expense,
    };
  });
  res.json({ monthlyData });
};

export const getFarmSettings = async (req, res) => {
  const scope =
    req.user.tenantId && req.user.farmId
      ? { tenant: req.user.tenantId, farm: req.user.farmId }
      : { key: "default" };
  const settings = await FarmSettings.findOneAndUpdate(
    scope,
    { $setOnInsert: scope },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
  res.json({ settings });
};

export const updateFarmSettings = async (req, res) => {
  const fields = [
    "farmName",
    "ownerName",
    "location",
    "contact",
    "notificationPreferences",
  ];
  const input = Object.fromEntries(
    fields
      .filter((field) => req.body[field] !== undefined)
      .map((field) => [field, req.body[field]]),
  );
  const scope =
    req.user.tenantId && req.user.farmId
      ? { tenant: req.user.tenantId, farm: req.user.farmId }
      : { key: "default" };
  const settings = await FarmSettings.findOneAndUpdate(
    scope,
    { $set: input, $setOnInsert: scope },
    { upsert: true, new: true, runValidators: true },
  ).lean();
  res.json({ settings });
};

export const updateAccount = async (req, res) => {
  const { displayName, email } = req.body;
  const [firstName = "", ...lastParts] = String(displayName || "")
    .trim()
    .split(/\s+/);
  const update = {};
  if (displayName !== undefined) {
    if (!firstName)
      return res.status(400).json({ message: "Display name is required" });
    update.firstName = firstName;
    update.lastName = lastParts.join(" ");
  }
  if (email !== undefined) {
    const normalized = String(email).trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalized))
      return res.status(400).json({ message: "Enter a valid email address" });
    update.email = normalized;
  }
  try {
    const user = await User.findByIdAndUpdate(req.user.id, update, {
      new: true,
      runValidators: true,
    }).select("firstName lastName email role");
    res.json({
      user: {
        id: user._id,
        name: `${user.firstName} ${user.lastName}`.trim(),
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000)
      return res
        .status(409)
        .json({ message: "That email address is already in use" });
    throw error;
  }
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || String(newPassword || "").length < 8)
    return res
      .status(400)
      .json({
        message:
          "Enter your current password and a new password of at least 8 characters",
      });
  const user = await User.findById(req.user.id);
  if (!(await bcrypt.compare(currentPassword, user.password)))
    return res.status(400).json({ message: "Current password is incorrect" });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: "Password updated" });
};

export const getNotifications = async (req, res) => {
  const scope =
    req.user.tenantId && req.user.farmId
      ? { tenant: req.user.tenantId, farm: req.user.farmId }
      : {};
  const [latestMilk, dueAnimal, latestInvoice, latestExpense] =
    await Promise.all([
      MilkRecord.findOne(scope)
        .sort({ collectionDate: -1, createdAt: -1 })
        .lean(),
      Animal.findOne({ ...scope, status: "Sick" })
        .sort({ updatedAt: -1 })
        .lean(),
      Invoice.findOne(scope).sort({ createdAt: -1 }).lean(),
      Expense.findOne(scope).sort({ createdAt: -1 }).lean(),
    ]);
  const items = [];
  if (latestMilk)
    items.push({
      id: `milk-${latestMilk._id}`,
      title: "Milk collection recorded",
      detail: `${latestMilk.session} collection · ${latestMilk.quantity} L`,
      time: latestMilk.createdAt,
      type: "success",
    });
  if (dueAnimal)
    items.push({
      id: `animal-${dueAnimal._id}`,
      title: "Animal needs attention",
      detail: `${dueAnimal.tag} · ${dueAnimal.name} is marked ${dueAnimal.status.toLowerCase()}`,
      time: dueAnimal.updatedAt,
      type: "warning",
    });
  if (latestInvoice)
    items.push({
      id: `invoice-${latestInvoice._id}`,
      title: `Invoice ${latestInvoice.invoiceNumber}`,
      detail: `${latestInvoice.customer} · ${latestInvoice.status}`,
      time: latestInvoice.createdAt,
      type: "info",
    });
  if (latestExpense)
    items.push({
      id: `expense-${latestExpense._id}`,
      title: "Expense recorded",
      detail: `${latestExpense.category} · ₹${latestExpense.amount.toLocaleString("en-IN")}`,
      time: latestExpense.createdAt,
      type: "warning",
    });
  res.json({ notifications: items });
};

const defaultPlans = [
  {
    code: "starter",
    name: "Starter",
    description: "For small farms getting started",
    priceMonthly: 29,
    currency: "USD",
    animalLimit: 50,
    userLimit: 1,
    farmLimit: 1,
    sortOrder: 1,
    moduleKeys: [
      "dashboard",
      "animals",
      "milk",
      "sales",
      "expenses",
      "employees",
      "reports",
      "settings",
      "subscription",
      "inventory",
    ],
    features: [
      "Up to 50 animals",
      "Milk collection records",
      "Customer invoices",
      "Email support",
      "1 team account",
    ],
  },
  {
    code: "professional",
    name: "Professional",
    description: "For growing dairy operations",
    priceMonthly: 79,
    currency: "USD",
    animalLimit: 200,
    userLimit: 5,
    farmLimit: 3,
    recommended: true,
    sortOrder: 2,
    moduleKeys: [
      "dashboard",
      "animals",
      "milk",
      "sales",
      "expenses",
      "employees",
      "reports",
      "roles",
      "settings",
      "subscription",
      "inventory",
      "purchase",
      "customers",
      "suppliers",
      "breeding-breeding",
      "poultry-poultry",
      "aquaculture-fish",
    ],
    features: [
      "Up to 200 animals",
      "Milk and quality analytics",
      "Sales and expense tracking",
      "Priority support",
      "5 team accounts",
      "Employee management",
      "Custom reports",
    ],
  },
  {
    code: "enterprise",
    name: "Enterprise",
    description: "For large-scale dairy farms",
    priceMonthly: 199,
    currency: "USD",
    animalLimit: null,
    userLimit: null,
    farmLimit: null,
    recommended: false,
    sortOrder: 3,
    moduleKeys: [
      "dashboard",
      "animals",
      "milk",
      "sales",
      "expenses",
      "employees",
      "reports",
      "roles",
      "settings",
      "subscription",
      "inventory",
      "purchase",
      "customers",
      "suppliers",
      "breeding-breeding",
      "poultry-poultry",
      "aquaculture-fish",
    ],
    features: [
      "Unlimited animals",
      "Complete analytics suite",
      "Advanced integrations",
      "Dedicated support",
      "Unlimited team accounts",
      "Custom reports",
      "API access",
    ],
  },
];

export const ensureDefaultPlans = async () => {
  const plans = await Promise.all(
    defaultPlans.map((plan) =>
      SubscriptionPlan.findOneAndUpdate(
        { code: plan.code },
        { $setOnInsert: plan },
        { upsert: true, new: true },
      ),
    ),
  );
  for (const plan of defaultPlans)
    await SubscriptionPlan.updateOne(
      { code: plan.code, moduleKeys: { $size: 0 } },
      { $set: { moduleKeys: plan.moduleKeys } },
    );
  return plans;
};

export const getPublicPlans = async (req, res) => {
  await ensureDefaultPlans();
  const plans = await SubscriptionPlan.find({ active: true })
    .sort({ sortOrder: 1 })
    .select(
      "code name description priceMonthly currency features animalLimit userLimit recommended",
    )
    .lean();
  res.json({ plans });
};

export const getPublicSummary = async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [animalCount, employeeCount, monthlyMilk] = await Promise.all([
    Animal.countDocuments(),
    Employee.countDocuments({ status: "Active" }),
    sum(MilkRecord, "quantity", {
      collectionDate: { $gte: monthStart, $lt: nextMonth },
    }),
  ]);
  res.json({ summary: { animalCount, employeeCount, monthlyMilk } });
};

export const getSubscription = async (req, res) => {
  await ensureDefaultPlans();
  const subscription = req.user.tenantId
    ? await FarmSubscription.findOne({ tenant: req.user.tenantId })
        .populate("plan pendingPlan")
        .lean()
    : await FarmSubscription.findOne({ key: "default" })
        .populate("plan pendingPlan")
        .lean();
  res.json({ subscription });
};

export const selectSubscriptionPlan = async (req, res) => {
  await ensureDefaultPlans();
  const code = String(req.body.planCode || "")
    .trim()
    .toLowerCase();
  const plan = await SubscriptionPlan.findOne({ code, active: true });
  if (!plan)
    return res.status(404).json({ message: "Subscription package not found" });
  if (req.user.tenantId) {
    if (plan.priceMonthly > 0)
      return res
        .status(409)
        .json({
          message: "Paid plans must be activated through verified checkout",
          checkoutRequired: true,
        });
    const application = await (
      await import("../models/FarmApplication.js")
    ).default
      .findOne({ owner: req.user.id })
      .select("kycStatus status")
      .lean();
    if (
      application?.kycStatus !== "approved" ||
      application?.status !== "approved"
    )
      return res
        .status(403)
        .json({
          message:
            "Owner KYC and farm approval are required before plan activation",
        });
    const subscription = await FarmSubscription.findOneAndUpdate(
      { tenant: req.user.tenantId },
      {
        $set: {
          plan: plan._id,
          status: "trialing",
          selectedAt: new Date(),
          trialEndsAt: new Date(
            Date.now() + Math.max(1, plan.trialPeriodDays || 14) * 86400000,
          ),
        },
        $setOnInsert: {
          tenant: req.user.tenantId,
          key: `tenant:${req.user.tenantId}`,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).populate("plan pendingPlan");
    const TenantModel = (await import("../models/Tenant.js")).default;
    await TenantModel.findByIdAndUpdate(req.user.tenantId, {
      status: "active",
    });
    return res.status(201).json({ subscription, message: "Trial activated" });
  }
  const current = await FarmSubscription.findOne({ key: "default" });
  if (current?.status === "active") {
    current.pendingPlan = plan._id;
    current.changeRequestedAt = new Date();
    current.updatedBy = req.user.id;
    await current.save();
    await current.populate("plan pendingPlan");
    return res
      .status(201)
      .json({
        subscription: current.toObject(),
        message:
          "Package change request saved. Payment setup is required to apply it.",
      });
  }
  const subscription = await FarmSubscription.findOneAndUpdate(
    { key: "default" },
    {
      $set: {
        plan: plan._id,
        status: plan.priceMonthly === 0 ? "trialing" : "pending_payment",
        selectedAt: new Date(),
        periodEndsAt:
          plan.priceMonthly === 0 ? new Date(Date.now() + 14 * 86400000) : null,
        updatedBy: req.user.id,
      },
      $setOnInsert: { key: "default" },
    },
    { upsert: true, new: true, runValidators: true },
  )
    .populate("plan pendingPlan")
    .lean();
  res
    .status(201)
    .json({
      subscription,
      message:
        "Package selection saved. Payment setup is required to activate this plan.",
    });
};
