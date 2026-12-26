import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorBackupPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Backup</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorBackupPage = withPageLoader(AdministratorBackupPageBase, {
  skeleton: "module",
  titleKey: "Backup",
  iconName: "fa-wrench",
  displayName: "AdministratorBackupPage",
});
