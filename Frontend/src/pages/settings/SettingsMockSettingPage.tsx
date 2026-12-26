import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function SettingsMockSettingPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Mock Setting</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const SettingsMockSettingPage = withPageLoader(SettingsMockSettingPageBase, {
  skeleton: "module",
  titleKey: "Mock Setting",
  iconName: "fa-wrench",
  displayName: "SettingsMockSettingPage",
});
