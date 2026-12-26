import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportStudentsFineReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Students Fine Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportStudentsFineReportPage = withPageLoader(ReportStudentsFineReportPageBase, {
  skeleton: "module",
  titleKey: "Students Fine Report",
  iconName: "fa-wrench",
  displayName: "ReportStudentsFineReportPage",
});
