import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AssetManagementAssetCategoryPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Asset Category</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AssetManagementAssetCategoryPage = withPageLoader(AssetManagementAssetCategoryPageBase, {
  skeleton: "module",
  titleKey: "Asset Category",
  iconName: "fa-wrench",
  displayName: "AssetManagementAssetCategoryPage",
});
