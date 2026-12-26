import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AssetManagementAssetPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Asset</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AssetManagementAssetPage = withPageLoader(AssetManagementAssetPageBase, {
  skeleton: "module",
  titleKey: "Asset",
  iconName: "fa-wrench",
  displayName: "AssetManagementAssetPage",
});
