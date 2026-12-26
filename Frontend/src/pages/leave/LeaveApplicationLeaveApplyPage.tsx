import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function LeaveApplicationLeaveApplyPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Leave Apply</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const LeaveApplicationLeaveApplyPage = withPageLoader(LeaveApplicationLeaveApplyPageBase, {
  skeleton: "module",
  titleKey: "Leave Apply",
  iconName: "fa-wrench",
  displayName: "LeaveApplicationLeaveApplyPage",
});
