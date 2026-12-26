import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportMarkUsageReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Mark Usage Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportMarkUsageReportPage = withPageLoader(ReportMarkUsageReportPageBase, {
  skeleton: "module",
  titleKey: "Mark Usage Report",
  iconName: "fa-wrench",
  displayName: "ReportMarkUsageReportPage",
});
