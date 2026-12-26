import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function InventoryPurchasePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Purchase</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const InventoryPurchasePage = withPageLoader(InventoryPurchasePageBase, {
  skeleton: "module",
  titleKey: "Purchase",
  iconName: "fa-wrench",
  displayName: "InventoryPurchasePage",
});
