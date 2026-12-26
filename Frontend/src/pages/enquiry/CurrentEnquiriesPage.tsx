import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function CurrentEnquiriesPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Current Enquiries</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const CurrentEnquiriesPage = withPageLoader(CurrentEnquiriesPageBase, {
  skeleton: "module",
  titleKey: "Current Enquiries",
  iconName: "fa-wrench",
  displayName: "CurrentEnquiriesPage",
});
