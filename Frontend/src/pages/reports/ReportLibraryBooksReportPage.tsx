import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportLibraryBooksReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Library Books Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportLibraryBooksReportPage = withPageLoader(ReportLibraryBooksReportPageBase, {
  skeleton: "module",
  titleKey: "Library Books Report",
  iconName: "fa-wrench",
  displayName: "ReportLibraryBooksReportPage",
});
