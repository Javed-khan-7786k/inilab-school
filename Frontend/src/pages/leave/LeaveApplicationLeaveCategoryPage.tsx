import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function LeaveApplicationLeaveCategoryPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Leave Category</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const LeaveApplicationLeaveCategoryPage = withPageLoader(LeaveApplicationLeaveCategoryPageBase, {
  skeleton: "module",
  titleKey: "Leave Category",
  iconName: "fa-wrench",
  displayName: "LeaveApplicationLeaveCategoryPage",
});
