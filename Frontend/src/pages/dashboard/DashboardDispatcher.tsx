import { LibrarianDashboard } from "./LibrarianDashboard";
import { ReceptionistDashboard } from "./ReceptionistDashboard";
import { AdminDashboard } from "./AdminDashboard";
import { DefaultDashboard } from "./DefaultDashboard";
import { withPageLoader } from "../../hoc";

function DashboardDispatcherBase() {
  const userRole = sessionStorage.getItem("userRole");

  switch (userRole) {
    case "Admin":
      return <AdminDashboard />;
    case "Librarian":
      return <LibrarianDashboard />;
    case "Receptionist":
      return <ReceptionistDashboard />;
    default:
      return <DefaultDashboard />;
  }
}

export const DashboardDispatcher = withPageLoader(DashboardDispatcherBase, {
  skeleton: "dashboard",
  minLoadingMs: 0,
  displayName: "DashboardDispatcher",
});
