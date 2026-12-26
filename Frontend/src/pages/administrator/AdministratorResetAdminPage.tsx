import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorResetAdminPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Reset Admin</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorResetAdminPage = withPageLoader(AdministratorResetAdminPageBase, {
  skeleton: "module",
  titleKey: "Reset Admin",
  iconName: "fa-wrench",
  displayName: "AdministratorResetAdminPage",
});
