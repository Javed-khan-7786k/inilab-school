import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function FrontendVisitorCommentsPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Visitor Comments</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const FrontendVisitorCommentsPage = withPageLoader(FrontendVisitorCommentsPageBase, {
  skeleton: "module",
  titleKey: "Visitor Comments",
  iconName: "fa-wrench",
  displayName: "FrontendVisitorCommentsPage",
});
