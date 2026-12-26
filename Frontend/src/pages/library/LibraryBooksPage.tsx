import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function LibraryBooksPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Books</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const LibraryBooksPage = withPageLoader(LibraryBooksPageBase, {
  skeleton: "module",
  titleKey: "Books",
  iconName: "fa-wrench",
  displayName: "LibraryBooksPage",
});
