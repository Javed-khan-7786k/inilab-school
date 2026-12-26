import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function InventorySalePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Sale</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const InventorySalePage = withPageLoader(InventorySalePageBase, {
  skeleton: "module",
  titleKey: "Sale",
  iconName: "fa-wrench",
  displayName: "InventorySalePage",
});
