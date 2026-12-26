import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportLibraryCardReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Library Card Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportLibraryCardReportPage = withPageLoader(ReportLibraryCardReportPageBase, {
  skeleton: "module",
  titleKey: "Library Card Report",
  iconName: "fa-wrench",
  displayName: "ReportLibraryCardReportPage",
});
