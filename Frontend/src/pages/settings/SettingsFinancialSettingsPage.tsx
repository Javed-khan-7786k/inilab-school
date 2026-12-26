import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function SettingsFinancialSettingsPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Financial Settings</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const SettingsFinancialSettingsPage = withPageLoader(SettingsFinancialSettingsPageBase, {
  skeleton: "module",
  titleKey: "Financial Settings",
  iconName: "fa-wrench",
  displayName: "SettingsFinancialSettingsPage",
});
