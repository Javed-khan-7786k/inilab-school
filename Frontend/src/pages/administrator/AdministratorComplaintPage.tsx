import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorComplaintPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Complaint</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorComplaintPage = withPageLoader(AdministratorComplaintPageBase, {
  skeleton: "module",
  titleKey: "Complaint",
  iconName: "fa-wrench",
  displayName: "AdministratorComplaintPage",
});
