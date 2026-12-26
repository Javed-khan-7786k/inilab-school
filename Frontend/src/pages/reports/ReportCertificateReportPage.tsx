import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportCertificateReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Certificate Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportCertificateReportPage = withPageLoader(ReportCertificateReportPageBase, {
  skeleton: "module",
  titleKey: "Certificate Report",
  iconName: "fa-wrench",
  displayName: "ReportCertificateReportPage",
});
