import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportMarkSheetReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Mark Sheet Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportMarkSheetReportPage = withPageLoader(ReportMarkSheetReportPageBase, {
  skeleton: "module",
  titleKey: "Mark Sheet Report",
  iconName: "fa-wrench",
  displayName: "ReportMarkSheetReportPage",
});
