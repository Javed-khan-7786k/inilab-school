import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorAcademicYearPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Academic Year</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorAcademicYearPage = withPageLoader(AdministratorAcademicYearPageBase, {
  skeleton: "module",
  titleKey: "Academic Year",
  iconName: "fa-wrench",
  displayName: "AdministratorAcademicYearPage",
});
