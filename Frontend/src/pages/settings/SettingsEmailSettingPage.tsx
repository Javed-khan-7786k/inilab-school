import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function SettingsEmailSettingPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Email Setting</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const SettingsEmailSettingPage = withPageLoader(SettingsEmailSettingPageBase, {
  skeleton: "module",
  titleKey: "Email Setting",
  iconName: "fa-wrench",
  displayName: "SettingsEmailSettingPage",
});
