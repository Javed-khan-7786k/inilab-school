import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportRoutineReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Routine Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportRoutineReportPage = withPageLoader(ReportRoutineReportPageBase, {
  skeleton: "module",
  titleKey: "Routine Report",
  iconName: "fa-wrench",
  displayName: "ReportRoutineReportPage",
});
