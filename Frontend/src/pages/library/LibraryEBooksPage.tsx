import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function LibraryEBooksPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">E-Books</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const LibraryEBooksPage = withPageLoader(LibraryEBooksPageBase, {
  skeleton: "module",
  titleKey: "E-Books",
  iconName: "fa-wrench",
  displayName: "LibraryEBooksPage",
});
