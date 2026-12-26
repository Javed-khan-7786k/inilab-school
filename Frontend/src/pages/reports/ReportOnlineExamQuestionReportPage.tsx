import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportOnlineExamQuestionReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Online Exam Question Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportOnlineExamQuestionReportPage = withPageLoader(ReportOnlineExamQuestionReportPageBase, {
  skeleton: "module",
  titleKey: "Online Exam Question Report",
  iconName: "fa-wrench",
  displayName: "ReportOnlineExamQuestionReportPage",
});
