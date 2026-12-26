import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AttendanceStaffAttendancePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Staff Attendance</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AttendanceStaffAttendancePage = withPageLoader(AttendanceStaffAttendancePageBase, {
  skeleton: "module",
  titleKey: "Staff Attendance",
  iconName: "fa-wrench",
  displayName: "AttendanceStaffAttendancePage",
});
