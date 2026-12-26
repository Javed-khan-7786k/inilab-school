import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportSponsorshipReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Sponsorship Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportSponsorshipReportPage = withPageLoader(ReportSponsorshipReportPageBase, {
  skeleton: "module",
  titleKey: "Sponsorship Report",
  iconName: "fa-wrench",
  displayName: "ReportSponsorshipReportPage",
});
