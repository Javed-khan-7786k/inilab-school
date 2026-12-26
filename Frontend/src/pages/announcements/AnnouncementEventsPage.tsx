import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AnnouncementEventsPageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Events</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AnnouncementEventsPage = withPageLoader(AnnouncementEventsPageBase, {
  skeleton: "module",
  titleKey: "Events",
  iconName: "fa-wrench",
  displayName: "AnnouncementEventsPage",
});
