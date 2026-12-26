import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportOnlineExamReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Online Exam Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportOnlineExamReportPage = withPageLoader(ReportOnlineExamReportPageBase, {
  skeleton: "module",
  titleKey: "Online Exam Report",
  iconName: "fa-wrench",
  displayName: "ReportOnlineExamReportPage",
});
