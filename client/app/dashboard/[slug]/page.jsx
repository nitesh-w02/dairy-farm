"use client";

import { useParams } from "next/navigation";
import { ClipboardList } from "lucide-react";
import { useDashboard } from "../components/DashboardContext";
import AnimalsPage from "../components/pages/AnimalsPage";
import EmployeesPage from "../components/pages/EmployeesPage";
import ExpensesPage from "../components/pages/ExpensesPage";
import MilkProductionPage from "../components/pages/MilkProductionPage";
import RolesPermissionsPage from "../components/pages/RolesPermissionsPage";
import SalesBillingPage from "../components/pages/SalesBillingPage";
import OverviewPage from "../components/pages/OverviewPage";
import ReportsPage from "../components/pages/ReportsPage";
import SettingsPage from "../components/pages/SettingsPage";
import SubscriptionPage from "../components/pages/SubscriptionPage";
import RecordsModulePage from "../components/pages/RecordsModulePage";

const slugToModule = {
  overview: "Dashboard",
  animals: "Animals",
  "milk-production": "Milk Production",
  "sales-billing": "Sales & Billing",
  expenses: "Expenses",
  employees: "Employees",
  reports: "Reports",
  "roles-permissions": "Roles & Permissions",
  settings: "Settings",
  subscription: "Subscription",
};

export default function DashboardSlugPage() {
  const { slug } = useParams();
  const { isAdmin, role, permissions, displayName, adminData, setAdminData, currentUserId, metrics, selectModule, modules = [] } = useDashboard();
  const configured = modules.find((module) => module.route?.split("/").at(-1) === slug);
  const active = configured?.name || slugToModule[slug] || "Dashboard";

  if (active === "Dashboard") {
    return (
      <OverviewPage
        isAdmin={isAdmin}
        role={role}
        displayName={displayName}
        adminData={adminData}
        metrics={metrics}
        onNavigate={selectModule}
      />
    );
  }
  if (active === "Animals") return <AnimalsPage />;
  if (active === "Milk Production") return <MilkProductionPage />;
  if (active === "Sales & Billing") return <SalesBillingPage />;
  if (active === "Expenses") return <ExpensesPage />;
  if (active === "Employees") return <EmployeesPage />;
  if (active === "Reports") return <ReportsPage />;
  if (active === "Settings" && permissions.includes("roles.manage")) return <SettingsPage />;
  if (active === "Subscription" && permissions.includes("roles.manage")) return <SubscriptionPage />;
  if (active === "Roles & Permissions" && isAdmin) {
    return (
      <RolesPermissionsPage
        adminData={adminData}
        setAdminData={setAdminData}
        currentUserId={currentUserId}
      />
    );
  }

  if (configured) return <RecordsModulePage module={configured} />;

  return (
    <section className="rounded-2xl border border-[#d9e4dc] bg-white p-8 text-center shadow-sm">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e8f3eb] text-[#277547]">
        <ClipboardList size={26} />
      </span>
      <h1 className="mt-4 text-2xl font-bold text-[#173222]">{active}</h1>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#718278]">
        Your {role} workspace for {active.toLowerCase()} will appear here. Dashboard access follows the permissions assigned to your role.
      </p>
    </section>
  );
}
