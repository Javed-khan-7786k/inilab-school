import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportOnlineExamQuestionAnswersReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Online Exam Question Answers Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportOnlineExamQuestionAnswersReportPage = withPageLoader(ReportOnlineExamQuestionAnswersReportPageBase, {
  skeleton: "module",
  titleKey: "Online Exam Question Answers Report",
  iconName: "fa-wrench",
  displayName: "ReportOnlineExamQuestionAnswersReportPage",
});
