import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportProductSaleReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Product Sale Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportProductSaleReportPage = withPageLoader(ReportProductSaleReportPageBase, {
  skeleton: "module",
  titleKey: "Product Sale Report",
  iconName: "fa-wrench",
  displayName: "ReportProductSaleReportPage",
});
