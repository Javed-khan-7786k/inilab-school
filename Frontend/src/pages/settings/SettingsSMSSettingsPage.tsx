import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function SettingsSMSSettingsPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">SMS Settings</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const SettingsSMSSettingsPage = withPageLoader(SettingsSMSSettingsPageBase, {
  skeleton: "module",
  titleKey: "SMS Settings",
  iconName: "fa-wrench",
  displayName: "SettingsSMSSettingsPage",
});
