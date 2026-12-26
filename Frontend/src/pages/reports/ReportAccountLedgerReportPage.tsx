import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportAccountLedgerReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Account Ledger Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportAccountLedgerReportPage = withPageLoader(ReportAccountLedgerReportPageBase, {
  skeleton: "module",
  titleKey: "Account Ledger Report",
  iconName: "fa-wrench",
  displayName: "ReportAccountLedgerReportPage",
});
