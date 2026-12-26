import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function LibraryIssuePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Issue</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const LibraryIssuePage = withPageLoader(LibraryIssuePageBase, {
  skeleton: "module",
  titleKey: "Issue",
  iconName: "fa-wrench",
  displayName: "LibraryIssuePage",
});
