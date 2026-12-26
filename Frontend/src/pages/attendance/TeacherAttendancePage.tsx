import React from "react";
import { StaffAttendancePage } from "./StaffAttendancePage";
import { withPageLoader } from "../../hoc";

const TeacherAttendancePageBase: React.FC = () => {
  return <StaffAttendancePage title="Teacher Attendance" targetRole="Teacher" />;
};

export const TeacherAttendancePage = withPageLoader(TeacherAttendancePageBase, {
  skeleton: "attendance",
  titleKey: "Teacher Attendance",
  iconName: "fa-users",
  minLoadingMs: 0,
  displayName: "TeacherAttendancePage",
});
