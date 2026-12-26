import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function SettingsGeneralSettingPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">General Setting</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const SettingsGeneralSettingPage = withPageLoader(SettingsGeneralSettingPageBase, {
  skeleton: "module",
  titleKey: "General Setting",
  iconName: "fa-wrench",
  displayName: "SettingsGeneralSettingPage",
});
