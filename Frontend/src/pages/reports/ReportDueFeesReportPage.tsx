import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportDueFeesReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Due Fees Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportDueFeesReportPage = withPageLoader(ReportDueFeesReportPageBase, {
  skeleton: "module",
  titleKey: "Due Fees Report",
  iconName: "fa-wrench",
  displayName: "ReportDueFeesReportPage",
});
