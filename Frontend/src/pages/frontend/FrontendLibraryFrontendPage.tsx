import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function FrontendLibraryFrontendPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Library Frontend</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const FrontendLibraryFrontendPage = withPageLoader(FrontendLibraryFrontendPageBase, {
  skeleton: "module",
  titleKey: "Library Frontend",
  iconName: "fa-wrench",
  displayName: "FrontendLibraryFrontendPage",
});
