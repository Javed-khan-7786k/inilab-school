import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function LeaveApplicationLeaveApplicationPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Leave Application</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const LeaveApplicationLeaveApplicationPage = withPageLoader(LeaveApplicationLeaveApplicationPageBase, {
  skeleton: "module",
  titleKey: "Leave Application",
  iconName: "fa-wrench",
  displayName: "LeaveApplicationLeaveApplicationPage",
});
