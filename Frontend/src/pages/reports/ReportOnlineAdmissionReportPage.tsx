import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportOnlineAdmissionReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Online Admission Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportOnlineAdmissionReportPage = withPageLoader(ReportOnlineAdmissionReportPageBase, {
  skeleton: "module",
  titleKey: "Online Admission Report",
  iconName: "fa-wrench",
  displayName: "ReportOnlineAdmissionReportPage",
});
