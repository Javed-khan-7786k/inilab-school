import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportPersonalReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Personal Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportPersonalReportPage = withPageLoader(ReportPersonalReportPageBase, {
  skeleton: "module",
  titleKey: "Personal Report",
  iconName: "fa-wrench",
  displayName: "ReportPersonalReportPage",
});
