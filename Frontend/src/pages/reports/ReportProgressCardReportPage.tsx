import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportProgressCardReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Progress Card Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportProgressCardReportPage = withPageLoader(ReportProgressCardReportPageBase, {
  skeleton: "module",
  titleKey: "Progress Card Report",
  iconName: "fa-wrench",
  displayName: "ReportProgressCardReportPage",
});
