import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportAttendanceReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Attendance Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportAttendanceReportPage = withPageLoader(ReportAttendanceReportPageBase, {
  skeleton: "module",
  titleKey: "Attendance Report",
  iconName: "fa-wrench",
  displayName: "ReportAttendanceReportPage",
});
