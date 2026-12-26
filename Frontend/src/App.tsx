import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { LanguageProvider } from "./context/LanguageContext";
import { AlertProvider } from "./context/AlertContext";
import { lazyWithSkeleton } from "./hoc";

const LoginPage = lazyWithSkeleton(() => import("./pages/LoginPage"), "LoginPage", {
  skeleton: "auth",
  withLayout: false,
});
const DashboardDispatcher = lazyWithSkeleton(
  () => import("./pages/dashboard/DashboardDispatcher"),
  "DashboardDispatcher",
  { skeleton: "dashboard" }
);
const StudentPage = lazyWithSkeleton(() => import("./pages/users/StudentPage"), "StudentPage", {
  skeleton: "table",
  titleKey: "Student",
  iconName: "fa-user",
  hasAvatar: true,
});
const StaffPage = lazyWithSkeleton(() => import("./pages/users/StaffPage"), "StaffPage", {
  skeleton: "table",
  titleKey: "Staff",
  iconName: "fa-users",
  hasAvatar: true,
});
const AddTeacherPage = lazyWithSkeleton(
  () => import("./pages/users/AddTeacherPage"),
  "AddTeacherPage",
  { skeleton: "form" }
);
const ParentPage = lazyWithSkeleton(() => import("./pages/users/ParentPage"), "ParentPage", {
  skeleton: "table",
  titleKey: "Parents",
  iconName: "fa-user",
  hasAvatar: true,
});
const StudentAttendancePage = lazyWithSkeleton(
  () => import("./pages/attendance/StudentAttendancePage"),
  "StudentAttendancePage",
  { skeleton: "attendance", titleKey: "Student Attendance", iconName: "fa-user-secret" }
);
const TeacherAttendancePage = lazyWithSkeleton(
  () => import("./pages/attendance/TeacherAttendancePage"),
  "TeacherAttendancePage",
  { skeleton: "attendance", titleKey: "Teacher Attendance", iconName: "fa-users" }
);
const UserAttendancePage = lazyWithSkeleton(
  () => import("./pages/attendance/UserAttendancePage"),
  "UserAttendancePage",
  { skeleton: "attendance", titleKey: "Staff Attendance", iconName: "fa-users" }
);
const DetailViewPage = lazyWithSkeleton(
  () => import("./pages/DetailViewPage"),
  "DetailViewPage",
  { skeleton: "detail" }
);
const MessagePage = lazyWithSkeleton(
  () => import("./pages/announcements/MessagePage"),
  "MessagePage",
  { skeleton: "message" }
);
const MediaPage = lazyWithSkeleton(
  () => import("./pages/announcements/MediaPage"),
  "MediaPage",
  { skeleton: "media", titleKey: "Media", iconName: "fa-camera" }
);
const LeaveApplyPage = lazyWithSkeleton(
  () => import("./pages/leave/LeaveApplyPage"),
  "LeaveApplyPage",
  { skeleton: "table", titleKey: "Leave Apply", iconName: "fa-paper-plane", hasAvatar: false }
);
const NoticePage = lazyWithSkeleton(
  () => import("./pages/announcements/NoticePage"),
  "NoticePage",
  { skeleton: "table", titleKey: "Notice", iconName: "fa-calendar", hasAvatar: false }
);
const EventPage = lazyWithSkeleton(
  () => import("./pages/announcements/EventPage"),
  "EventPage",
  { skeleton: "table", titleKey: "Event", iconName: "fa-calendar-check-o", hasAvatar: false }
);
const HolidayPage = lazyWithSkeleton(
  () => import("./pages/announcements/HolidayPage"),
  "HolidayPage",
  { skeleton: "table", titleKey: "Holiday", iconName: "fa-calendar-o", hasAvatar: false }
);
const MailSMSPage = lazyWithSkeleton(
  () => import("./pages/announcements/MailSMSPage"),
  "MailSMSPage",
  { skeleton: "table", titleKey: "Mail / SMS", iconName: "fa-paper-plane", hasAvatar: false }
);
const VisitorPage = lazyWithSkeleton(
  () => import("./pages/users/VisitorPage"),
  "VisitorPage",
  { skeleton: "table", titleKey: "Visitor Information", iconName: "fa-users", hasAvatar: false }
);
const EnquiryFormPage = lazyWithSkeleton(
  () => import("./pages/enquiry/EnquiryFormPage"),
  "EnquiryFormPage",
  { skeleton: "form" }
);
const EnquiryListPage = lazyWithSkeleton(
  () => import("./pages/enquiry/EnquiryListPage"),
  "EnquiryListPage",
  { skeleton: "table", titleKey: "Current Enquiries", iconName: "fa-list", hasAvatar: true }
);
const AttendenceViewPage = lazyWithSkeleton(
  () => import("./pages/attendance/AttendenceDashboard"),
  "AttendenceViewPage",
  { skeleton: "detail" }
);
const AcademicClassPage = lazyWithSkeleton(
  () => import("./pages/academic/AcademicClassPage"),
  "AcademicClassPage",
  { skeleton: "table", titleKey: "Class", iconName: "fa-building", hasAvatar: false }
);
const AddClassPage = lazyWithSkeleton(
  () => import("./pages/academic/AddClassPage"),
  "AddClassPage",
  { skeleton: "form" }
);
const AcademicSectionPage = lazyWithSkeleton(
  () => import("./pages/academic/AcademicSectionPage"),
  "AcademicSectionPage",
  { skeleton: "table", titleKey: "Section", iconName: "fa-columns", hasAvatar: false }
);
const AddSectionPage = lazyWithSkeleton(
  () => import("./pages/academic/AddSectionPage"),
  "AddSectionPage",
  { skeleton: "form" }
);
const AcademicSubjectPage = lazyWithSkeleton(
  () => import("./pages/academic/AcademicSubjectPage"),
  "AcademicSubjectPage",
  { skeleton: "table", titleKey: "Subject", iconName: "fa-book", hasAvatar: false }
);
const AddSubjectPage = lazyWithSkeleton(
  () => import("./pages/academic/AddSubjectPage"),
  "AddSubjectPage",
  { skeleton: "form" }
);
const AcademicSyllabusPage = lazyWithSkeleton(
  () => import("./pages/academic/AcademicSyllabusPage"),
  "AcademicSyllabusPage",
  { skeleton: "table", titleKey: "Syllabus", iconName: "fa-file-text", hasAvatar: false }
);
const AddSyllabusPage = lazyWithSkeleton(
  () => import("./pages/academic/AddSyllabusPage"),
  "AddSyllabusPage",
  { skeleton: "form" }
);
const AcademicAssignmentsPage = lazyWithSkeleton(
  () => import("./pages/academic/AcademicAssignmentsPage"),
  "AcademicAssignmentsPage",
  { skeleton: "table", titleKey: "Assignment", iconName: "fa-tasks", hasAvatar: false }
);
const AddAssignmentPage = lazyWithSkeleton(
  () => import("./pages/academic/AddAssignmentPage"),
  "AddAssignmentPage",
  { skeleton: "form" }
);
const AcademicRoutinePage = lazyWithSkeleton(
  () => import("./pages/academic/AcademicRoutinePage"),
  "AcademicRoutinePage",
  { skeleton: "table", titleKey: "Routine", iconName: "fa-calendar", hasAvatar: false }
);
const AddRoutinePage = lazyWithSkeleton(
  () => import("./pages/academic/AddRoutinePage"),
  "AddRoutinePage",
  { skeleton: "form" }
);
const ExamExamPage = lazyWithSkeleton(
  () => import("./pages/exam/ExamExamPage"),
  "ExamExamPage",
  { skeleton: "table", titleKey: "Exam", iconName: "fa-pencil", hasAvatar: false }
);
const AddExamPage = lazyWithSkeleton(
  () => import("./pages/exam/AddExamPage"),
  "AddExamPage",
  { skeleton: "form" }
);
const ExamExamSchedulePage = lazyWithSkeleton(
  () => import("./pages/exam/ExamExamSchedulePage"),
  "ExamExamSchedulePage",
  { skeleton: "table", titleKey: "Exam Schedule", iconName: "fa-calendar", hasAvatar: false }
);
const AddExamSchedulePage = lazyWithSkeleton(
  () => import("./pages/exam/AddExamSchedulePage"),
  "AddExamSchedulePage",
  { skeleton: "form" }
);
const ExamGradePage = lazyWithSkeleton(
  () => import("./pages/exam/ExamGradePage"),
  "ExamGradePage",
  { skeleton: "table", titleKey: "Grade", iconName: "fa-graduation-cap", hasAvatar: false }
);
const AddGradePage = lazyWithSkeleton(
  () => import("./pages/exam/AddGradePage"),
  "AddGradePage",
  { skeleton: "form" }
);
const ExamExamAttendancePage = lazyWithSkeleton(
  () => import("./pages/exam/ExamExamAttendancePage"),
  "ExamExamAttendancePage",
  { skeleton: "attendance" }
);
const AddExamAttendancePage = lazyWithSkeleton(
  () => import("./pages/exam/AddExamAttendancePage"),
  "AddExamAttendancePage",
  { skeleton: "attendance" }
);
const ExamAdmitCardPage = lazyWithSkeleton(
  () => import("./pages/exam/ExamAdmitCardPage"),
  "ExamAdmitCardPage",
  { skeleton: "detail" }
);
const MarkMarkPage = lazyWithSkeleton(
  () => import("./pages/mark/MarkMarkPage"),
  "MarkMarkPage",
  { skeleton: "table", titleKey: "Mark", iconName: "fa-flask", hasAvatar: true }
);
const AddMarkPage = lazyWithSkeleton(
  () => import("./pages/mark/AddMarkPage"),
  "AddMarkPage",
  { skeleton: "form" }
);
const MarkMarkDistributionPage = lazyWithSkeleton(
  () => import("./pages/mark/MarkMarkDistributionPage"),
  "MarkMarkDistributionPage",
  { skeleton: "table", titleKey: "Mark Distribution", iconName: "fa-sliders", hasAvatar: false }
);
const AddMarkDistributionPage = lazyWithSkeleton(
  () => import("./pages/mark/AddMarkDistributionPage"),
  "AddMarkDistributionPage",
  { skeleton: "form" }
);
const MarkPromotionPage = lazyWithSkeleton(
  () => import("./pages/mark/MarkPromotionPage"),
  "MarkPromotionPage",
  { skeleton: "form" }
);
const AddMailSMSPage = lazyWithSkeleton(
  () => import("./pages/announcements/AddMailSMSPage"),
  "AddMailSMSPage",
  { skeleton: "form" }
);
const OnlineExamQuestionGroupPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/OnlineExamQuestionGroupPage"),
  "OnlineExamQuestionGroupPage",
  { skeleton: "table", hasAvatar: false }
);
const AddQuestionGroupPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/AddQuestionGroupPage"),
  "AddQuestionGroupPage",
  { skeleton: "form" }
);
const OnlineExamQuestionLevelPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/OnlineExamQuestionLevelPage"),
  "OnlineExamQuestionLevelPage",
  { skeleton: "table", hasAvatar: false }
);
const AddQuestionLevelPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/AddQuestionLevelPage"),
  "AddQuestionLevelPage",
  { skeleton: "form" }
);
const OnlineExamQuestionBankPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/OnlineExamQuestionBankPage"),
  "OnlineExamQuestionBankPage",
  { skeleton: "table", hasAvatar: false }
);
const AddQuestionBankPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/AddQuestionBankPage"),
  "AddQuestionBankPage",
  { skeleton: "form" }
);
const OnlineExamOnlineExamPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/OnlineExamOnlineExamPage"),
  "OnlineExamOnlineExamPage",
  { skeleton: "table", hasAvatar: false }
);
const AddOnlineExamPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/AddOnlineExamPage"),
  "AddOnlineExamPage",
  { skeleton: "form" }
);
const OnlineExamInstructionPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/OnlineExamInstructionPage"),
  "OnlineExamInstructionPage",
  { skeleton: "table", hasAvatar: false }
);
const AddInstructionPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/AddInstructionPage"),
  "AddInstructionPage",
  { skeleton: "form" }
);
const OnlineExamTakeExamPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/OnlineExamTakeExamPage"),
  "OnlineExamTakeExamPage",
  { skeleton: "table", hasAvatar: false }
);
const AddTakeExamPage = lazyWithSkeleton(
  () => import("./pages/onlineExam/AddTakeExamPage"),
  "AddTakeExamPage",
  { skeleton: "form" }
);
const PayrollSalaryTemplatePage = lazyWithSkeleton(
  () => import("./pages/payroll/PayrollSalaryTemplatePage"),
  "PayrollSalaryTemplatePage",
  { skeleton: "table", hasAvatar: false }
);
const AddSalaryTemplatePage = lazyWithSkeleton(
  () => import("./pages/payroll/AddSalaryTemplatePage"),
  "AddSalaryTemplatePage",
  { skeleton: "form" }
);
const PayrollHourlyTemplatePage = lazyWithSkeleton(
  () => import("./pages/payroll/PayrollHourlyTemplatePage"),
  "PayrollHourlyTemplatePage",
  { skeleton: "table", hasAvatar: false }
);
const AddHourlyTemplatePage = lazyWithSkeleton(
  () => import("./pages/payroll/AddHourlyTemplatePage"),
  "AddHourlyTemplatePage",
  { skeleton: "form" }
);
const PayrollManageSalaryPage = lazyWithSkeleton(
  () => import("./pages/payroll/PayrollManageSalaryPage"),
  "PayrollManageSalaryPage",
  { skeleton: "table", hasAvatar: false }
);
const PayrollMakePaymentsPage = lazyWithSkeleton(
  () => import("./pages/payroll/PayrollMakePaymentsPage"),
  "PayrollMakePaymentsPage",
  { skeleton: "table", hasAvatar: false }
);
const PayrollOvertimePage = lazyWithSkeleton(
  () => import("./pages/payroll/PayrollOvertimePage"),
  "PayrollOvertimePage",
  { skeleton: "table", hasAvatar: false }
);
const AddOvertimePage = lazyWithSkeleton(
  () => import("./pages/payroll/AddOvertimePage"),
  "AddOvertimePage",
  { skeleton: "form" }
);
const UnderConstructionPage = lazyWithSkeleton(
  () => import("./pages/common/UnderConstructionPage"),
  "UnderConstructionPage",
  { skeleton: "module" }
);
const SchoolSettingsPage = lazyWithSkeleton(
  () => import("./pages/settings/SchoolSettingsPage"),
  "SchoolSettingsPage",
  { skeleton: "settings" }
);
const UsersPermissionPage = lazyWithSkeleton(
  () => import("./pages/settings/UsersPermissionPage"),
  "UsersPermissionPage",
  { skeleton: "settings" }
);
const MessageMailPage = lazyWithSkeleton(
  () => import("./pages/settings/MessageMailPage"),
  "MessageMailPage",
  { skeleton: "settings" }
);
const ProductLicensePage = lazyWithSkeleton(
  () => import("./pages/settings/ProductLicensePage"),
  "ProductLicensePage",
  { skeleton: "settings" }
);
const SettingsMainPage = lazyWithSkeleton(
  () => import("./pages/settings/SettingsMainPage"),
  "SettingsMainPage",
  { skeleton: "settings" }
);
const AccountFeeTypesPage = lazyWithSkeleton(
  () => import("./pages/accounts/AccountFeeTypesPage"),
  "AccountFeeTypesPage",
  { skeleton: "table", hasAvatar: false }
);
const AccountInvoicePage = lazyWithSkeleton(
  () => import("./pages/accounts/AccountInvoicePage"),
  "AccountInvoicePage",
  { skeleton: "table", hasAvatar: false }
);
const AccountGlobalPaymentPage = lazyWithSkeleton(
  () => import("./pages/accounts/AccountGlobalPaymentPage"),
  "AccountGlobalPaymentPage",
  { skeleton: "form" }
);
const AccountExpensePage = lazyWithSkeleton(
  () => import("./pages/accounts/AccountExpensePage"),
  "AccountExpensePage",
  { skeleton: "table", titleKey: "School Expense & Vendor Management", iconName: "fa-money", hasAvatar: false }
);
const AccountIncomePage = lazyWithSkeleton(
  () => import("./pages/accounts/AccountIncomePage"),
  "AccountIncomePage",
  { skeleton: "table", hasAvatar: false }
);
const AccountPaymentHistoryPage = lazyWithSkeleton(
  () => import("./pages/accounts/AccountPaymentHistoryPage"),
  "AccountPaymentHistoryPage",
  { skeleton: "table", hasAvatar: false }
);
const FeeDashboard = lazyWithSkeleton(
  () => import("./pages/fee/FeeDashboard"),
  "default",
  { skeleton: "table", titleKey: "Fee Dashboard", iconName: "fa-money", hasAvatar: true }
);
const FeeViewPage = lazyWithSkeleton(
  () => import("./pages/fee/FeeViewPage"),
  "default",
  { skeleton: "detail" }
);
const FeeCollectPage = lazyWithSkeleton(
  () => import("./pages/fee/FeeCollectPage"),
  "default",
  { skeleton: "form" }
);
const FeeReceiptsPage = lazyWithSkeleton(
  () => import("./pages/fee/FeeReceiptsPage"),
  "default",
  { skeleton: "table", hasAvatar: false }
);

function App() {
  return (
    <AlertProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
          {/* Public route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected route for all roles */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardDispatcher />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/student"
            element={
              <ProtectedRoute>
                <StudentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/staff"
            element={
              <ProtectedRoute>
                <StaffPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/teacher"
            element={
              <ProtectedRoute>
                <StaffPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/teacher/add"
            element={
              <ProtectedRoute>
                <AddTeacherPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/teacher/edit/:id"
            element={
              <ProtectedRoute>
                <AddTeacherPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/user/add"
            element={
              <ProtectedRoute>
                <AddTeacherPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/user/edit/:id"
            element={
              <ProtectedRoute>
                <AddTeacherPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/staff/add"
            element={
              <ProtectedRoute>
                <AddTeacherPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/staff/edit/:id"
            element={
              <ProtectedRoute>
                <AddTeacherPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/parents"
            element={
              <ProtectedRoute>
                <ParentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/user"
            element={
              <ProtectedRoute>
                <StaffPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/attendance/student"
            element={
              <ProtectedRoute>
                <StudentAttendancePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/attendance/teacher"
            element={
              <ProtectedRoute>
                <TeacherAttendancePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/attendance/user"
            element={
              <ProtectedRoute>
                <UserAttendancePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/view/:type/:id"
            element={
              <ProtectedRoute>
                <DetailViewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/view/:type/Attendence/:id"
            element={
              <ProtectedRoute>
                <AttendenceViewPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/message"
            element={
              <ProtectedRoute>
                <MessagePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/media"
            element={
              <ProtectedRoute>
                <MediaPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/leave-apply"
            element={
              <ProtectedRoute>
                <LeaveApplyPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/announcement/notice"
            element={
              <ProtectedRoute>
                <NoticePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/announcement/event"
            element={
              <ProtectedRoute>
                <EventPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/announcement/holiday"
            element={
              <ProtectedRoute>
                <HolidayPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mail-sms"
            element={
              <ProtectedRoute>
                <MailSMSPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/announcement/mail-sms"
            element={
              <ProtectedRoute>
                <MailSMSPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/visitor"
            element={
              <ProtectedRoute>
                <VisitorPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/enquiry/new"
            element={
              <ProtectedRoute>
                <EnquiryFormPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/enquiry/edit/:id"
            element={
              <ProtectedRoute>
                <EnquiryFormPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/enquiry/current"
            element={
              <ProtectedRoute>
                <EnquiryListPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/class"
            element={
              <ProtectedRoute>
                <AcademicClassPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/class/add"
            element={
              <ProtectedRoute>
                <AddClassPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/class/edit/:id"
            element={
              <ProtectedRoute>
                <AddClassPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/section"
            element={
              <ProtectedRoute>
                <AcademicSectionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/section/add"
            element={
              <ProtectedRoute>
                <AddSectionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/section/edit/:id"
            element={
              <ProtectedRoute>
                <AddSectionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/subject"
            element={
              <ProtectedRoute>
                <AcademicSubjectPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/subject/add"
            element={
              <ProtectedRoute>
                <AddSubjectPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/subject/edit/:id"
            element={
              <ProtectedRoute>
                <AddSubjectPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/syllabus"
            element={
              <ProtectedRoute>
                <AcademicSyllabusPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/syllabus/add"
            element={
              <ProtectedRoute>
                <AddSyllabusPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/syllabus/edit/:id"
            element={
              <ProtectedRoute>
                <AddSyllabusPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/assignments"
            element={
              <ProtectedRoute>
                <AcademicAssignmentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/assignment"
            element={
              <ProtectedRoute>
                <AcademicAssignmentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/assignment/add"
            element={
              <ProtectedRoute>
                <AddAssignmentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/assignments/add"
            element={
              <ProtectedRoute>
                <AddAssignmentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/assignment/edit/:id"
            element={
              <ProtectedRoute>
                <AddAssignmentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/assignments/edit/:id"
            element={
              <ProtectedRoute>
                <AddAssignmentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/routine"
            element={
              <ProtectedRoute>
                <AcademicRoutinePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/routine/add"
            element={
              <ProtectedRoute>
                <AddRoutinePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/academic/routine/edit/:id"
            element={
              <ProtectedRoute>
                <AddRoutinePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam"
            element={
              <ProtectedRoute>
                <ExamExamPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/add"
            element={
              <ProtectedRoute>
                <AddExamPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/edit/:id"
            element={
              <ProtectedRoute>
                <AddExamPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/schedule"
            element={
              <ProtectedRoute>
                <ExamExamSchedulePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/schedule/add"
            element={
              <ProtectedRoute>
                <AddExamSchedulePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/schedule/edit/:id"
            element={
              <ProtectedRoute>
                <AddExamSchedulePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/grade"
            element={
              <ProtectedRoute>
                <ExamGradePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/grade/add"
            element={
              <ProtectedRoute>
                <AddGradePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/grade/edit/:id"
            element={
              <ProtectedRoute>
                <AddGradePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/attendance"
            element={
              <ProtectedRoute>
                <ExamExamAttendancePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/attendance/add"
            element={
              <ProtectedRoute>
                <AddExamAttendancePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/exam/admit-card"
            element={
              <ProtectedRoute>
                <ExamAdmitCardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mark"
            element={
              <ProtectedRoute>
                <MarkMarkPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mark/add"
            element={
              <ProtectedRoute>
                <AddMarkPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mark/edit/:id"
            element={
              <ProtectedRoute>
                <AddMarkPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mark/distribution"
            element={
              <ProtectedRoute>
                <MarkMarkDistributionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mark/distribution/add"
            element={
              <ProtectedRoute>
                <AddMarkDistributionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mark/distribution/edit/:id"
            element={
              <ProtectedRoute>
                <AddMarkDistributionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/mark/promotion"
            element={
              <ProtectedRoute>
                <MarkPromotionPage />
              </ProtectedRoute>
            }
          />

          {/* Mail / SMS Routes */}
          <Route
            path="/dashboard/mail-sms"
            element={
              <ProtectedRoute>
                <MailSMSPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/mail-sms/add"
            element={
              <ProtectedRoute>
                <AddMailSMSPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/mail-sms/edit/:id"
            element={
              <ProtectedRoute>
                <AddMailSMSPage />
              </ProtectedRoute>
            }
          />

          {/* Online Exam Modules Routes */}
          <Route
            path="/dashboard/online-exam/question-group"
            element={
              <ProtectedRoute>
                <OnlineExamQuestionGroupPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/question-group/add"
            element={
              <ProtectedRoute>
                <AddQuestionGroupPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/question-group/edit/:id"
            element={
              <ProtectedRoute>
                <AddQuestionGroupPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/online-exam/question-level"
            element={
              <ProtectedRoute>
                <OnlineExamQuestionLevelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/question-level/add"
            element={
              <ProtectedRoute>
                <AddQuestionLevelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/question-level/edit/:id"
            element={
              <ProtectedRoute>
                <AddQuestionLevelPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/online-exam/question-bank"
            element={
              <ProtectedRoute>
                <OnlineExamQuestionBankPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/question-bank/add"
            element={
              <ProtectedRoute>
                <AddQuestionBankPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/question-bank/edit/:id"
            element={
              <ProtectedRoute>
                <AddQuestionBankPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/online-exam"
            element={
              <ProtectedRoute>
                <OnlineExamOnlineExamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/add"
            element={
              <ProtectedRoute>
                <AddOnlineExamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/edit/:id"
            element={
              <ProtectedRoute>
                <AddOnlineExamPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/online-exam/online-exam"
            element={
              <ProtectedRoute>
                <OnlineExamOnlineExamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/online-exam/add"
            element={
              <ProtectedRoute>
                <AddOnlineExamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/online-exam/edit/:id"
            element={
              <ProtectedRoute>
                <AddOnlineExamPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/online-exam/instruction"
            element={
              <ProtectedRoute>
                <OnlineExamInstructionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/instruction/add"
            element={
              <ProtectedRoute>
                <AddInstructionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/instruction/edit/:id"
            element={
              <ProtectedRoute>
                <AddInstructionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/online-exam/take-exam"
            element={
              <ProtectedRoute>
                <OnlineExamTakeExamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/online-exam/take-exam/add"
            element={
              <ProtectedRoute>
                <AddTakeExamPage />
              </ProtectedRoute>
            }
          />
          {/* Payroll Routes */}
          <Route
            path="/dashboard/payroll/salary-template"
            element={
              <ProtectedRoute>
                <PayrollSalaryTemplatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/salary-template/add"
            element={
              <ProtectedRoute>
                <AddSalaryTemplatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/salary-template/edit/:id"
            element={
              <ProtectedRoute>
                <AddSalaryTemplatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/hourly-template"
            element={
              <ProtectedRoute>
                <PayrollHourlyTemplatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/hourly-template/add"
            element={
              <ProtectedRoute>
                <AddHourlyTemplatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/hourly-template/edit/:id"
            element={
              <ProtectedRoute>
                <AddHourlyTemplatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/manage-salary"
            element={
              <ProtectedRoute>
                <PayrollManageSalaryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/make-payment"
            element={
              <ProtectedRoute>
                <PayrollMakePaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/overtime"
            element={
              <ProtectedRoute>
                <PayrollOvertimePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/overtime/add"
            element={
              <ProtectedRoute>
                <AddOvertimePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/payroll/overtime/edit/:id"
            element={
              <ProtectedRoute>
                <AddOvertimePage />
              </ProtectedRoute>
            }
          />

          {/* Settings Routes */}
          <Route
            path="/dashboard/settings"
            element={
              <ProtectedRoute>
                <SettingsMainPage defaultModule="school" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings/school"
            element={
              <ProtectedRoute>
                <SchoolSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings/users-permission"
            element={
              <ProtectedRoute>
                <UsersPermissionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings/message-mail"
            element={
              <ProtectedRoute>
                <MessageMailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings/product-license"
            element={
              <ProtectedRoute>
                <ProductLicensePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings/general"
            element={
              <ProtectedRoute>
                <SchoolSettingsPage initialTab="profile" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings/sms"
            element={
              <ProtectedRoute>
                <MessageMailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings/email"
            element={
              <ProtectedRoute>
                <MessageMailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/fee"
            element={
              <ProtectedRoute>
                <FeeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/fee/collect"
            element={
              <ProtectedRoute>
                <FeeCollectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/fee/receipts"
            element={
              <ProtectedRoute>
                <FeeReceiptsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/fee/view/:id"
            element={
              <ProtectedRoute>
                <FeeViewPage />
              </ProtectedRoute>
            }
          />

          {/* Account Routes */}
          <Route
            path="/dashboard/account/fee-types"
            element={
              <ProtectedRoute>
                <AccountFeeTypesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account/fee-type"
            element={
              <ProtectedRoute>
                <AccountFeeTypesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account/fee-heads"
            element={
              <ProtectedRoute>
                <AccountFeeTypesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account/invoice"
            element={
              <ProtectedRoute>
                <AccountInvoicePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account/payment-history"
            element={
              <ProtectedRoute>
                <AccountPaymentHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account/global-payment"
            element={
              <ProtectedRoute>
                <AccountGlobalPaymentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account/expense"
            element={
              <ProtectedRoute allowedRoles={["Admin", "Accountant"]}>
                <AccountExpensePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/account/income"
            element={
              <ProtectedRoute>
                <AccountIncomePage />
              </ProtectedRoute>
            }
          />

          {/* Dashboard Under Construction Fallback Route */}
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute>
                <UnderConstructionPage />
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  </AlertProvider>
  );
}

export default App;