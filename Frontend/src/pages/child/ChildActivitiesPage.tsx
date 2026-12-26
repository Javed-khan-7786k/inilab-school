import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ChildActivitiesPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Activities</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ChildActivitiesPage = withPageLoader(ChildActivitiesPageBase, {
  skeleton: "module",
  titleKey: "Activities",
  iconName: "fa-wrench",
  displayName: "ChildActivitiesPage",
});
