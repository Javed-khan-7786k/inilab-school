import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function FrontendTakeExamFrontendPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Take Exam Frontend</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const FrontendTakeExamFrontendPage = withPageLoader(FrontendTakeExamFrontendPageBase, {
  skeleton: "module",
  titleKey: "Take Exam Frontend",
  iconName: "fa-wrench",
  displayName: "FrontendTakeExamFrontendPage",
});
