import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorAutoLogoutPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Auto Logout</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorAutoLogoutPage = withPageLoader(AdministratorAutoLogoutPageBase, {
  skeleton: "module",
  titleKey: "Auto Logout",
  iconName: "fa-wrench",
  displayName: "AdministratorAutoLogoutPage",
});
