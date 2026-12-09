import Farm from "../models/Farm.js";
import FarmType from "../models/FarmType.js";
import FarmTypeModule from "../models/FarmTypeModule.js";
import Module from "../models/Module.js";
import FarmSubscription from "../models/FarmSubscription.js";

let defaultsLoaded = false;
const mappedFarmTypeIds = new Set();
const common = [
  [
    "dashboard",
    "Dashboard",
    "LayoutDashboard",
    "/dashboard",
    "dashboard.view",
    "Overview",
  ],
  [
    "animals",
    "Animals",
    "Beef",
    "/dashboard/animals",
    "animals.view",
    "Farm operations",
  ],
  [
    "milk",
    "Milk Production",
    "Milk",
    "/dashboard/milk-production",
    "milk.view",
    "Farm operations",
  ],
  [
    "sales",
    "Sales & Billing",
    "ShoppingCart",
    "/dashboard/sales-billing",
    "sales.view",
    "Finance",
  ],
  [
    "expenses",
    "Expenses",
    "Wallet",
    "/dashboard/expenses",
    "expenses.view",
    "Finance",
  ],
  [
    "employees",
    "Employees",
    "Users",
    "/dashboard/employees",
    "employees.view",
    "Team",
  ],
  [
    "reports",
    "Reports",
    "BarChart3",
    "/dashboard/reports",
    "reports.view",
    "Insights",
  ],
  [
    "roles",
    "Roles & Permissions",
    "ShieldCheck",
    "/dashboard/roles-permissions",
    "roles.manage",
    "Administration",
  ],
  [
    "settings",
    "Settings",
    "Settings",
    "/dashboard/settings",
    "roles.manage",
    "Administration",
  ],
  [
    "subscription",
    "Subscription",
    "CreditCard",
    "/dashboard/subscription",
    "roles.manage",
    "Administration",
  ],
  [
    "inventory",
    "Inventory",
    "Package",
    "/dashboard/inventory",
    "inventory.view",
    "Farm operations",
  ],
  [
    "purchase",
    "Purchases",
    "Truck",
    "/dashboard/purchases",
    "purchase.view",
    "Farm operations",
  ],
  [
    "customers",
    "Customers",
    "ContactRound",
    "/dashboard/customers",
    "customers.view",
    "Sales",
  ],
  [
    "suppliers",
    "Suppliers",
    "Warehouse",
    "/dashboard/suppliers",
    "suppliers.view",
    "Purchasing",
  ],
];
const specific = {
  dairy: [
    [
      "breeding",
      "Breeding & Calving",
      "HeartPulse",
      "/dashboard/breeding",
      "breeding.view",
      ["animals.total", "milk.today", "animals.pregnant", "animals.sick"],
    ],
  ],
  goat: [
    [
      "breeding",
      "Breeding & Kidding",
      "HeartPulse",
      "/dashboard/breeding",
      "breeding.view",
      [
        "animals.total",
        "animals.pregnant",
        "animals.averageWeight",
        "animals.sick",
      ],
    ],
  ],
  poultry: [
    [
      "poultry",
      "Poultry & Batches",
      "Bird",
      "/dashboard/poultry",
      "poultry.view",
      [
        "poultry.birds",
        "poultry.eggsToday",
        "poultry.mortality",
        "poultry.batches",
      ],
    ],
  ],
  fish: [
    [
      "aquaculture",
      "Fish Stock",
      "Fish",
      "/dashboard/aquaculture",
      "fish.view",
      ["fish.stock", "fish.mortality", "fish.feedToday"],
    ],
  ],
  sheep: [
    [
      "breeding",
      "Breeding & Lambing",
      "HeartPulse",
      "/dashboard/breeding",
      "breeding.view",
      [
        "animals.total",
        "animals.pregnant",
        "animals.averageWeight",
        "animals.sick",
      ],
    ],
  ],
};

export const ensureDefaultModules = async () => {
  const modules = [
    ...common.map(([key, name, icon, route, permission, category], index) => ({
      key,
      name,
      icon,
      route,
      permission,
      category,
      displayOrder: index,
    })),
    ...Object.values(specific).flatMap((items) =>
      items.map(([key, name, icon, route, permission, metrics]) => ({
        key: `${key}-${name.toLowerCase().split(" ")[0]}`,
        name,
        icon,
        route,
        permission,
        category: "Farm operations",
        displayOrder: 20,
        dashboardWidgets: metrics.map((metricKey, index) => ({
          key: metricKey,
          title: metricKey
            .split(".")
            .at(-1)
            .replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`)
            .replace(/^./, (c) => c.toUpperCase()),
          metricKey,
          icon,
          displayOrder: index,
        })),
      })),
    ),
  ];
  if (!defaultsLoaded) {
    for (const item of modules) await Module.findOneAndUpdate({ key: item.key }, { $setOnInsert: item }, { upsert: true, new: true });
    defaultsLoaded = true;
  }
  const types = await FarmType.find({ active: true }).lean();
  const allModules = await Module.find({ active: true }).lean();
  for (const type of types) {
    if (mappedFarmTypeIds.has(String(type._id))) continue;
    const allowedSpecific = new Set(
      (specific[type.key] || []).map(
        ([key, name]) => `${key}-${name.toLowerCase().split(" ")[0]}`,
      ),
    );
    for (const module of allModules) {
      const enabled =
        common.some(([key]) => key === module.key) ||
        allowedSpecific.has(module.key);
      await FarmTypeModule.findOneAndUpdate(
        { farmType: type._id, module: module._id },
        {
          $setOnInsert: {
            farmType: type._id,
            module: module._id,
            enabled,
            displayOrder: module.displayOrder,
            dashboardWidgets: module.dashboardWidgets.map((widget) => ({
              key: widget.key,
              enabled: true,
              displayOrder: widget.displayOrder,
            })),
          },
        },
        { upsert: true, new: true },
      );
    }
    mappedFarmTypeIds.add(String(type._id));
  }
};

export const getFarmConfiguration = async (req, res) => {
  await ensureDefaultModules();
  const farm = req.user.farmId
    ? await Farm.findOne({ _id: req.user.farmId, tenant: req.user.tenantId })
        .populate("farmType", "key name detailsFields")
        .lean()
    : null;
  if (!farm)
    return res.status(403).json({ message: "No approved farm is selected" });
  const [subscription, associations] = await Promise.all([
    FarmSubscription.findOne({
      tenant: req.user.tenantId,
      status: { $in: ["active", "trialing"] },
      $or: [{ periodEndsAt: null }, { periodEndsAt: { $gt: new Date() } }],
    })
      .populate("plan", "moduleKeys features")
      .lean(),
    FarmTypeModule.find({ farmType: farm.farmType._id, enabled: true })
      .populate({ path: "module", match: { active: true } })
      .sort({ displayOrder: 1 })
      .lean(),
  ]);
  const included = new Set(subscription?.plan?.moduleKeys || []);
  const permissions = req.user.permissions || [];
  const modules = associations
    .map((association) => association.module)
    .filter(
      (module) =>
        module &&
        included.has(module.key) &&
        permissions.includes(module.permission),
    )
    .map((module) => ({
      ...module,
      displayOrder: association.displayOrder,
      dashboardWidgets: module.dashboardWidgets
        .filter((widget) => {
          const selected = association.dashboardWidgets.find(
            (entry) => entry.key === widget.key,
          );
          return !selected || selected.enabled;
        })
        .sort((a, b) => {
          const ai =
            association.dashboardWidgets.find((entry) => entry.key === a.key)
              ?.displayOrder ?? a.displayOrder;
          const bi =
            association.dashboardWidgets.find((entry) => entry.key === b.key)
              ?.displayOrder ?? b.displayOrder;
          return ai - bi;
        }),
    }));
  res.json({
    farm: { id: farm._id, name: farm.name, farmType: farm.farmType },
    modules,
    widgets: modules.flatMap((module) => module.dashboardWidgets),
    subscription: subscription?.status || "inactive",
  });
};

export const listAdminModules = async (req, res) => {
  await ensureDefaultModules();
  const [modules, farmTypes, associations] = await Promise.all([
    Module.find().sort({ displayOrder: 1 }).lean(),
    FarmType.find().sort({ displayOrder: 1 }).lean(),
    FarmTypeModule.find().lean(),
  ]);
  res.json({ modules, farmTypes, associations });
};

export const updateFarmTypeModule = async (req, res) => {
  const { enabled, displayOrder, dashboardWidgets } = req.body;
  const mapping = await FarmTypeModule.findOneAndUpdate(
    { farmType: req.params.farmTypeId, module: req.params.moduleId },
    {
      $set: {
        enabled: Boolean(enabled),
        ...(Number.isFinite(Number(displayOrder))
          ? { displayOrder: Number(displayOrder) }
          : {}),
        ...(Array.isArray(dashboardWidgets) ? { dashboardWidgets } : {}),
      },
      $setOnInsert: {
        farmType: req.params.farmTypeId,
        module: req.params.moduleId,
      },
    },
    { upsert: true, new: true, runValidators: true },
  );
  res.json({ mapping });
};
