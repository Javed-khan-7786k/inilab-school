import React from "react";
import { StaffAttendancePage } from "./StaffAttendancePage";
import { withPageLoader } from "../../hoc";

const UserAttendancePageBase: React.FC = () => {
  return <StaffAttendancePage title="Staff Attendance" targetRole="Staff" />;
};

export const UserAttendancePage = withPageLoader(UserAttendancePageBase, {
  skeleton: "attendance",
  titleKey: "Staff Attendance",
  iconName: "fa-users",
  minLoadingMs: 0,
  displayName: "UserAttendancePage",
});
