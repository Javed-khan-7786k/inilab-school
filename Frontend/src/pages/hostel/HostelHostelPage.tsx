import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function HostelHostelPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Hostel</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const HostelHostelPage = withPageLoader(HostelHostelPageBase, {
  skeleton: "module",
  titleKey: "Hostel",
  iconName: "fa-wrench",
  displayName: "HostelHostelPage",
});
