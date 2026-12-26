import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AssetManagementVendorPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Vendor</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AssetManagementVendorPage = withPageLoader(AssetManagementVendorPageBase, {
  skeleton: "module",
  titleKey: "Vendor",
  iconName: "fa-wrench",
  displayName: "AssetManagementVendorPage",
});
