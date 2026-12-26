import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportLeaveApplicationReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Leave Application Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportLeaveApplicationReportPage = withPageLoader(ReportLeaveApplicationReportPageBase, {
  skeleton: "module",
  titleKey: "Leave Application Report",
  iconName: "fa-wrench",
  displayName: "ReportLeaveApplicationReportPage",
});
