import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function OnlineAdmissionPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Online Admission</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const OnlineAdmissionPage = withPageLoader(OnlineAdmissionPageBase, {
  skeleton: "module",
  titleKey: "Online Admission",
  iconName: "fa-wrench",
  displayName: "OnlineAdmissionPage",
});
