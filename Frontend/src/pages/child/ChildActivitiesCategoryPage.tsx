import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ChildActivitiesCategoryPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Activities Category</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ChildActivitiesCategoryPage = withPageLoader(ChildActivitiesCategoryPageBase, {
  skeleton: "module",
  titleKey: "Activities Category",
  iconName: "fa-wrench",
  displayName: "ChildActivitiesCategoryPage",
});
