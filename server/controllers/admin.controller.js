import Role from "../models/Role.js";
import User from "../models/User.js";

export const PERMISSIONS = [
  { key: "dashboard.view", label: "View dashboard", group: "Overview" },
  { key: "animals.view", label: "View animals", group: "Farm operations" },
  { key: "animals.manage", label: "Manage animals", group: "Farm operations" },
  { key: "milk.view", label: "View milk production", group: "Farm operations" },
  { key: "milk.manage", label: "Manage milk records", group: "Farm operations" },
  { key: "sales.view", label: "View sales & billing", group: "Finance" },
  { key: "sales.manage", label: "Manage sales & billing", group: "Finance" },
  { key: "expenses.view", label: "View expenses", group: "Finance" },
  { key: "expenses.manage", label: "Manage expenses", group: "Finance" },
  { key: "reports.view", label: "View reports", group: "Insights" },
  { key: "employees.view", label: "View employees", group: "Team" },
  { key: "employees.manage", label: "Manage employees", group: "Team" },
  { key: "roles.manage", label: "Manage roles & permissions", group: "Administration" },
];

const builtInRoles = [
  { name: "admin", label: "Administrator", description: "Full access to farm data and settings.", isSystem: true, permissions: PERMISSIONS.map((item) => item.key) },
  { name: "manager", label: "Manager", description: "Oversee daily farm operations and team activity.", isSystem: true, permissions: ["dashboard.view", "animals.view", "animals.manage", "milk.view", "milk.manage", "sales.view", "sales.manage", "expenses.view", "expenses.manage", "reports.view", "employees.view"] },
  { name: "staff", label: "Staff", description: "Record daily work and view assigned farm information.", isSystem: true, permissions: ["dashboard.view", "animals.view", "milk.view", "milk.manage"] },
];

export const ensureBuiltInRoles = async () => {
  await Promise.all(builtInRoles.map((role) => Role.findOneAndUpdate(
    { name: role.name }, { $setOnInsert: role }, { upsert: true, new: true }
  )));
};

export const getAdminData = async (req, res) => {
  await ensureBuiltInRoles();
  const [roles, users] = await Promise.all([
    Role.find().sort({ isSystem: -1, label: 1 }).lean(),
    User.find().select("firstName lastName email role isVerified createdAt").sort({ createdAt: -1 }).lean(),
  ]);
  res.json({ roles, users: users.map((user) => ({ ...user, name: `${user.firstName} ${user.lastName}`.trim() })), permissions: PERMISSIONS });
};

export const createRole = async (req, res) => {
  const { name, label, description = "", permissions = [] } = req.body;
  const normalized = String(name || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");
  if (!normalized || !label?.trim()) return res.status(400).json({ message: "Role name and label are required" });
  if (["admin", "manager", "staff"].includes(normalized)) return res.status(409).json({ message: "That role name is reserved" });
  const allowed = new Set(PERMISSIONS.map((permission) => permission.key));
  const safePermissions = [...new Set(Array.isArray(permissions) ? permissions : [])].filter((permission) => allowed.has(permission));
  try {
    const role = await Role.create({ name: normalized, label: label.trim(), description: String(description).trim(), permissions: safePermissions });
    res.status(201).json({ role });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A role with this name already exists" });
    throw error;
  }
};

export const updateRole = async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: "Role not found" });
  if (role.name === "admin" && req.body.permissions !== undefined) {
    return res.status(400).json({ message: "Administrator permissions are fixed" });
  }
  const { label, description, permissions } = req.body;
  if (label !== undefined) role.label = String(label).trim();
  if (description !== undefined) role.description = String(description).trim();
  if (permissions !== undefined) {
    const allowed = new Set(PERMISSIONS.map((permission) => permission.key));
    role.permissions = [...new Set(Array.isArray(permissions) ? permissions : [])].filter((permission) => allowed.has(permission));
  }
  await role.save();
  res.json({ role });
};

export const deleteRole = async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: "Role not found" });
  if (role.isSystem) return res.status(400).json({ message: "System roles cannot be deleted" });
  const assigned = await User.exists({ role: role.name });
  if (assigned) return res.status(409).json({ message: "Reassign users before deleting this role" });
  await role.deleteOne();
  res.json({ message: "Role deleted" });
};

export const assignUserRole = async (req, res) => {
  if (req.user.id === req.params.userId) return res.status(400).json({ message: "You cannot change your own role" });
  const { role } = req.body;
  const validRole = await Role.findOne({ name: role });
  if (!validRole) return res.status(400).json({ message: "Choose a valid role" });
  const user = await User.findByIdAndUpdate(req.params.userId, { role: validRole.name }, { new: true }).select("firstName lastName email role isVerified");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user: { id: user._id, name: `${user.firstName} ${user.lastName}`.trim(), email: user.email, role: user.role, isVerified: user.isVerified } });
};
