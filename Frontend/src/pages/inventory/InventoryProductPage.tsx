import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function InventoryProductPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Product</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const InventoryProductPage = withPageLoader(InventoryProductPageBase, {
  skeleton: "module",
  titleKey: "Product",
  iconName: "fa-wrench",
  displayName: "InventoryProductPage",
});
