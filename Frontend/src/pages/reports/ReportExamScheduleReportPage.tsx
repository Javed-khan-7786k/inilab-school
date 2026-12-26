import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportExamScheduleReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Exam Schedule Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportExamScheduleReportPage = withPageLoader(ReportExamScheduleReportPageBase, {
  skeleton: "module",
  titleKey: "Exam Schedule Report",
  iconName: "fa-wrench",
  displayName: "ReportExamScheduleReportPage",
});
