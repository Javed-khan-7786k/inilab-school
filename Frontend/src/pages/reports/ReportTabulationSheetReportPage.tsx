import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportTabulationSheetReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Tabulation Sheet Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportTabulationSheetReportPage = withPageLoader(ReportTabulationSheetReportPageBase, {
  skeleton: "module",
  titleKey: "Tabulation Sheet Report",
  iconName: "fa-wrench",
  displayName: "ReportTabulationSheetReportPage",
});
