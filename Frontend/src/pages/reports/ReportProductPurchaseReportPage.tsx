import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportProductPurchaseReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Product Purchase Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportProductPurchaseReportPage = withPageLoader(ReportProductPurchaseReportPageBase, {
  skeleton: "module",
  titleKey: "Product Purchase Report",
  iconName: "fa-wrench",
  displayName: "ReportProductPurchaseReportPage",
});
