import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorMakeLoginTemplatesPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Make Login Templates</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorMakeLoginTemplatesPage = withPageLoader(AdministratorMakeLoginTemplatesPageBase, {
  skeleton: "module",
  titleKey: "Make Login Templates",
  iconName: "fa-wrench",
  displayName: "AdministratorMakeLoginTemplatesPage",
});
