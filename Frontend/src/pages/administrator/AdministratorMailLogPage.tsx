import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorMailLogPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Mail Log</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorMailLogPage = withPageLoader(AdministratorMailLogPageBase, {
  skeleton: "module",
  titleKey: "Mail Log",
  iconName: "fa-wrench",
  displayName: "AdministratorMailLogPage",
});
