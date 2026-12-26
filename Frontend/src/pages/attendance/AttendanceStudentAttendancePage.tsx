import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { withPageLoader } from "../../hoc";

function AttendanceStudentAttendancePageBase() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Student Attendance</h1>
        <p className="mt-4 text-gray-600">This page is under construction.</p>
      </div>
    </DashboardLayout>
  );
}

export const AttendanceStudentAttendancePage = withPageLoader(AttendanceStudentAttendancePageBase, {
  skeleton: "module",
  titleKey: "Student Attendance",
  iconName: "fa-wrench",
  displayName: "AttendanceStudentAttendancePage",
});
