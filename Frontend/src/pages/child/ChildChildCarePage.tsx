import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ChildChildCarePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Child Care</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ChildChildCarePage = withPageLoader(ChildChildCarePageBase, {
  skeleton: "module",
  titleKey: "Child Care",
  iconName: "fa-wrench",
  displayName: "ChildChildCarePage",
});
