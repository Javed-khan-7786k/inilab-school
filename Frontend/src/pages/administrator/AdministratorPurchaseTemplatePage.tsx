import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AdministratorPurchaseTemplatePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Purchase Template</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AdministratorPurchaseTemplatePage = withPageLoader(AdministratorPurchaseTemplatePageBase, {
  skeleton: "module",
  titleKey: "Purchase Template",
  iconName: "fa-wrench",
  displayName: "AdministratorPurchaseTemplatePage",
});
