import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function SettingsPaymentSettingsPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Payment Settings</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const SettingsPaymentSettingsPage = withPageLoader(SettingsPaymentSettingsPageBase, {
  skeleton: "module",
  titleKey: "Payment Settings",
  iconName: "fa-wrench",
  displayName: "SettingsPaymentSettingsPage",
});
