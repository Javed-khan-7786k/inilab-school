import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportAcademicPaymentFeesReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Academic Payment Fees Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportAcademicPaymentFeesReportPage = withPageLoader(ReportAcademicPaymentFeesReportPageBase, {
  skeleton: "module",
  titleKey: "Academic Payment Fees Report",
  iconName: "fa-wrench",
  displayName: "ReportAcademicPaymentFeesReportPage",
});
