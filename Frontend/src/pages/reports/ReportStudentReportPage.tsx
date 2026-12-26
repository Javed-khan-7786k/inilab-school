import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportStudentReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Student Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportStudentReportPage = withPageLoader(ReportStudentReportPageBase, {
  skeleton: "module",
  titleKey: "Student Report",
  iconName: "fa-wrench",
  displayName: "ReportStudentReportPage",
});
