import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportSalaryReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Salary Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportSalaryReportPage = withPageLoader(ReportSalaryReportPageBase, {
  skeleton: "module",
  titleKey: "Salary Report",
  iconName: "fa-wrench",
  displayName: "ReportSalaryReportPage",
});
