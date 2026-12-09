import Role from "../models/Role.js";
import User from "../models/User.js";
import FarmApplication from "../models/FarmApplication.js";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import FarmSubscription from "../models/FarmSubscription.js";
import SystemSettings from "../models/SystemSettings.js";
import { ensureDefaultPlans } from "./farm.controller.js";

export const PERMISSIONS = [
  { key: "dashboard.view", label: "View dashboard", group: "Overview" },
  { key: "animals.view", label: "View animals", group: "Farm operations" },
  { key: "animals.manage", label: "Manage animals", group: "Farm operations" },
  { key: "milk.view", label: "View milk production", group: "Farm operations" },
  {
    key: "milk.manage",
    label: "Manage milk records",
    group: "Farm operations",
  },
  { key: "sales.view", label: "View sales & billing", group: "Finance" },
  { key: "sales.manage", label: "Manage sales & billing", group: "Finance" },
  { key: "expenses.view", label: "View expenses", group: "Finance" },
  { key: "expenses.manage", label: "Manage expenses", group: "Finance" },
  { key: "reports.view", label: "View reports", group: "Insights" },
  { key: "employees.view", label: "View employees", group: "Team" },
  { key: "employees.manage", label: "Manage employees", group: "Team" },
  { key: "inventory.view", label: "View inventory", group: "Farm operations" },
  {
    key: "inventory.manage",
    label: "Manage inventory",
    group: "Farm operations",
  },
  { key: "purchase.view", label: "View purchases", group: "Farm operations" },
  {
    key: "purchase.manage",
    label: "Manage purchases",
    group: "Farm operations",
  },
  { key: "customers.view", label: "View customers", group: "Sales" },
  { key: "customers.manage", label: "Manage customers", group: "Sales" },
  { key: "suppliers.view", label: "View suppliers", group: "Purchasing" },
  { key: "suppliers.manage", label: "Manage suppliers", group: "Purchasing" },
  { key: "breeding.view", label: "View breeding", group: "Farm operations" },
  {
    key: "breeding.manage",
    label: "Manage breeding",
    group: "Farm operations",
  },
  { key: "poultry.view", label: "View poultry", group: "Farm operations" },
  { key: "poultry.manage", label: "Manage poultry", group: "Farm operations" },
  { key: "fish.view", label: "View aquaculture", group: "Farm operations" },
  { key: "fish.manage", label: "Manage aquaculture", group: "Farm operations" },
  {
    key: "roles.manage",
    label: "Manage roles & permissions",
    group: "Administration",
  },
];

const builtInRoles = [
  {
    name: "admin",
    label: "Administrator",
    description: "Full access to farm data and settings.",
    isSystem: true,
    permissions: PERMISSIONS.map((item) => item.key),
  },
  {
    name: "manager",
    label: "Manager",
    description: "Oversee daily farm operations and team activity.",
    isSystem: true,
    permissions: [
      "dashboard.view",
      "animals.view",
      "animals.manage",
      "milk.view",
      "milk.manage",
      "sales.view",
      "sales.manage",
      "expenses.view",
      "expenses.manage",
      "reports.view",
      "employees.view",
      "inventory.view",
      "purchase.view",
      "customers.view",
      "suppliers.view",
      "breeding.view",
      "poultry.view",
      "fish.view",
    ],
  },
  {
    name: "staff",
    label: "Staff",
    description: "Record daily work and view assigned farm information.",
    isSystem: true,
    permissions: ["dashboard.view", "animals.view", "milk.view", "milk.manage"],
  },
];

export const ensureBuiltInRoles = async () => {
  await Promise.all(
    builtInRoles.map((role) =>
      Role.findOneAndUpdate(
        { name: role.name },
        { $setOnInsert: role },
        { upsert: true, new: true },
      ),
    ),
  );
};

export const getAdminData = async (req, res) => {
  await ensureBuiltInRoles();
  const [
    roles,
    users,
    totalApplications,
    pendingApplications,
    pendingKycApplications,
    approvedApplications,
    plans,
    subscription,
  ] = await Promise.all([
    Role.find().sort({ isSystem: -1, label: 1 }).lean(),
    User.find()
      .select(
        "firstName lastName email role isVerified accountDisabled applicationStatus kycStatus teamAccount createdAt",
      )
      .sort({ createdAt: -1 })
      .lean(),
    FarmApplication.countDocuments(),
    FarmApplication.countDocuments({ status: "pending" }),
    FarmApplication.countDocuments({ kycStatus: "pending" }),
    FarmApplication.countDocuments({ status: "approved" }),
    SubscriptionPlan.countDocuments({ active: true }),
    FarmSubscription.findOne({ key: "default" }).populate("plan").lean(),
  ]);
  res.json({
    roles,
    users: users.map((user) => ({
      ...user,
      name: `${user.firstName} ${user.lastName}`.trim(),
    })),
    permissions: PERMISSIONS,
    stats: {
      users: users.length,
      disabledUsers: users.filter((user) => user.accountDisabled).length,
      totalApplications,
      pendingApplications,
      pendingKycApplications,
      approvedApplications,
      activePlans: plans,
      activeSubscription: subscription,
    },
  });
};

export const getSystemSettings = async (req, res) => {
  const settings = await SystemSettings.findOneAndUpdate(
    { key: "default" },
    { $setOnInsert: { key: "default" } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
  res.json({ settings });
};

export const updateSystemSettings = async (req, res) => {
  const fields = [
    "platformName",
    "supportEmail",
    "supportPhone",
    "defaultCurrency",
    "registrationsEnabled",
    "maintenanceMode",
  ];
  const input = Object.fromEntries(
    fields
      .filter((field) => req.body[field] !== undefined)
      .map((field) => [field, req.body[field]]),
  );
  if (input.platformName !== undefined && !String(input.platformName).trim())
    return res.status(400).json({ message: "Platform name cannot be blank" });
  if (input.supportEmail && !/^\S+@\S+\.\S+$/.test(input.supportEmail))
    return res.status(400).json({ message: "Enter a valid support email" });
  const settings = await SystemSettings.findOneAndUpdate(
    { key: "default" },
    { $set: input, $setOnInsert: { key: "default" } },
    { upsert: true, new: true, runValidators: true },
  ).lean();
  res.json({ settings });
};

export const getAdminPlans = async (req, res) => {
  await ensureDefaultPlans();
  const plans = await SubscriptionPlan.find().sort({ sortOrder: 1 }).lean();
  res.json({ plans });
};

export const createAdminPlan = async (req, res) => {
  const {
    code,
    name,
    description = "",
    priceMonthly,
    currency = "INR",
    features = [],
    animalLimit = null,
    userLimit = null,
    recommended = false,
    active = true,
    sortOrder = 0,
  } = req.body;
  if (
    !String(code || "").trim() ||
    !String(name || "").trim() ||
    !Number.isFinite(Number(priceMonthly)) ||
    Number(priceMonthly) < 0
  )
    return res.status(400).json({
      message: "Plan code, name, and a nonnegative monthly price are required",
    });
  try {
    const plan = await SubscriptionPlan.create({
      code: String(code).trim().toLowerCase(),
      name: String(name).trim(),
      description,
      priceMonthly: Number(priceMonthly),
      currency: String(currency).toUpperCase(),
      features: Array.isArray(features)
        ? features.map(String).filter(Boolean)
        : [],
      animalLimit,
      userLimit,
      recommended,
      active,
      sortOrder,
    });
    res.status(201).json({ plan });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({ message: "That plan code already exists" });
    throw error;
  }
};

export const updateAdminPlan = async (req, res) => {
  const plan = await SubscriptionPlan.findById(req.params.id);
  if (!plan) return res.status(404).json({ message: "Plan not found" });
  const fields = [
    "name",
    "description",
    "priceMonthly",
    "currency",
    "features",
    "animalLimit",
    "userLimit",
    "recommended",
    "active",
    "sortOrder",
  ];
  for (const field of fields)
    if (req.body[field] !== undefined) plan[field] = req.body[field];
  await plan.save();
  res.json({ plan });
};

export const setUserDisabled = async (req, res) => {
  if (req.user.id === req.params.userId)
    return res
      .status(400)
      .json({ message: "You cannot disable your own account" });
  const user = await User.findByIdAndUpdate(
    req.params.userId,
    { accountDisabled: Boolean(req.body.disabled) },
    { new: true },
  ).select(
    "firstName lastName email role isVerified accountDisabled applicationStatus",
  );
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({
    user: {
      ...user.toObject(),
      name: `${user.firstName} ${user.lastName}`.trim(),
    },
  });
};

export const createRole = async (req, res) => {
  const { name, label, description = "", permissions = [] } = req.body;
  const normalized = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-");
  if (!normalized || !label?.trim())
    return res
      .status(400)
      .json({ message: "Role name and label are required" });
  if (["admin", "manager", "staff"].includes(normalized))
    return res.status(409).json({ message: "That role name is reserved" });
  const allowed = new Set(PERMISSIONS.map((permission) => permission.key));
  const safePermissions = [
    ...new Set(Array.isArray(permissions) ? permissions : []),
  ].filter((permission) => allowed.has(permission));
  try {
    const role = await Role.create({
      name: normalized,
      label: label.trim(),
      description: String(description).trim(),
      permissions: safePermissions,
    });
    res.status(201).json({ role });
  } catch (error) {
    if (error.code === 11000)
      return res
        .status(409)
        .json({ message: "A role with this name already exists" });
    throw error;
  }
};

export const updateRole = async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: "Role not found" });
  if (role.name === "admin" && req.body.permissions !== undefined) {
    return res
      .status(400)
      .json({ message: "Administrator permissions are fixed" });
  }
  const { label, description, permissions } = req.body;
  if (label !== undefined) role.label = String(label).trim();
  if (description !== undefined) role.description = String(description).trim();
  if (permissions !== undefined) {
    const allowed = new Set(PERMISSIONS.map((permission) => permission.key));
    role.permissions = [
      ...new Set(Array.isArray(permissions) ? permissions : []),
    ].filter((permission) => allowed.has(permission));
  }
  await role.save();
  res.json({ role });
};

export const deleteRole = async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: "Role not found" });
  if (role.isSystem)
    return res.status(400).json({ message: "System roles cannot be deleted" });
  const assigned = await User.exists({ role: role.name });
  if (assigned)
    return res
      .status(409)
      .json({ message: "Reassign users before deleting this role" });
  await role.deleteOne();
  res.json({ message: "Role deleted" });
};

export const assignUserRole = async (req, res) => {
  if (req.user.id === req.params.userId)
    return res.status(400).json({ message: "You cannot change your own role" });
  const { role } = req.body;
  const validRole = await Role.findOne({ name: role });
  if (!validRole)
    return res.status(400).json({ message: "Choose a valid role" });
  const user = await User.findByIdAndUpdate(
    req.params.userId,
    { role: validRole.name, teamAccount: validRole.name !== "admin" },
    { new: true },
  ).select("firstName lastName email role isVerified teamAccount");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({
    user: {
      id: user._id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      teamAccount: user.teamAccount,
    },
  });
};
