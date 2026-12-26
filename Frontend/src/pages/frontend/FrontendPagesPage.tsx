import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function FrontendPagesPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Pages</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const FrontendPagesPage = withPageLoader(FrontendPagesPageBase, {
  skeleton: "module",
  titleKey: "Pages",
  iconName: "fa-wrench",
  displayName: "FrontendPagesPage",
});
