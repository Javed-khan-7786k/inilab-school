import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function InventoryWarehousePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Warehouse</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const InventoryWarehousePage = withPageLoader(InventoryWarehousePageBase, {
  skeleton: "module",
  titleKey: "Warehouse",
  iconName: "fa-wrench",
  displayName: "InventoryWarehousePage",
});
