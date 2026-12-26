import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AssetManagementLocationPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Location</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AssetManagementLocationPage = withPageLoader(AssetManagementLocationPageBase, {
  skeleton: "module",
  titleKey: "Location",
  iconName: "fa-wrench",
  displayName: "AssetManagementLocationPage",
});
