import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportIDCardReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">ID Card Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportIDCardReportPage = withPageLoader(ReportIDCardReportPageBase, {
  skeleton: "module",
  titleKey: "ID Card Report",
  iconName: "fa-wrench",
  displayName: "ReportIDCardReportPage",
});
