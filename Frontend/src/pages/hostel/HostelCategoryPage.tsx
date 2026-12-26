import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function HostelCategoryPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Category</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const HostelCategoryPage = withPageLoader(HostelCategoryPageBase, {
  skeleton: "module",
  titleKey: "Category",
  iconName: "fa-wrench",
  displayName: "HostelCategoryPage",
});
