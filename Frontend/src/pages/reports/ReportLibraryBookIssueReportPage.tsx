import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportLibraryBookIssueReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Library Book Issue Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportLibraryBookIssueReportPage = withPageLoader(ReportLibraryBookIssueReportPageBase, {
  skeleton: "module",
  titleKey: "Library Book Issue Report",
  iconName: "fa-wrench",
  displayName: "ReportLibraryBookIssueReportPage",
});
