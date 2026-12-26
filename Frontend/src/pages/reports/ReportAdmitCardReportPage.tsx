import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportAdmitCardReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Admit Card Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportAdmitCardReportPage = withPageLoader(ReportAdmitCardReportPageBase, {
  skeleton: "module",
  titleKey: "Admit Card Report",
  iconName: "fa-wrench",
  displayName: "ReportAdmitCardReportPage",
});
