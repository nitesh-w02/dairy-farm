"use client";

import OverviewPage from "./components/pages/OverviewPage";
import { useDashboard } from "./components/DashboardContext";

export default function DashboardPage() {
  const { isAdmin, role, displayName, adminData, metrics, selectModule } = useDashboard();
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
