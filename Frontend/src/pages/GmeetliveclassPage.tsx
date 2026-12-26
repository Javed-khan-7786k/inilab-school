import { DashboardLayout } from "../components/layout/DashboardLayout";
import { withPageLoader } from "../hoc";

function GmeetliveclassPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">gmeetliveclass</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const GmeetliveclassPage = withPageLoader(GmeetliveclassPageBase, {
  skeleton: "module",
  titleKey: "gmeetliveclass",
  iconName: "fa-wrench",
  displayName: "GmeetliveclassPage",
});
