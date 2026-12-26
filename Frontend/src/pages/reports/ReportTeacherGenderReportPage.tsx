import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function ReportTeacherGenderReportPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Teacher Gender Report</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const ReportTeacherGenderReportPage = withPageLoader(ReportTeacherGenderReportPageBase, {
  skeleton: "module",
  titleKey: "Teacher Gender Report",
  iconName: "fa-wrench",
  displayName: "ReportTeacherGenderReportPage",
});
