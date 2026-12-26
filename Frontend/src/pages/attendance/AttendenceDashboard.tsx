/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useLanguage } from '../../context/LanguageContext';
import { Icon } from '../../components/ui/Icon';
import { AttendanceCalendarGrid } from '../../components/attendance/AttendanceCalendarGrid';
import { Button } from '../../components/ui/Button';
import { userApi } from '../../services/api/userApi';
import { attendanceApi, type AttendanceRecord } from '../../services/api/attendanceApi';
import type { ProfileDetails } from '../../types';
import { getPhotoUrl, handleImageError } from "../../Utils/image";
import { withPageLoader, type WithPageLoaderInjectedProps } from '../../hoc';

interface AttendenceViewData {
  profile: ProfileDetails | null;
  attendance: AttendanceRecord[];
}

const AttendenceViewPageBase: React.FC<WithPageLoaderInjectedProps<AttendenceViewData>> = ({
  pageData,
}) => {
  const { t } = useLanguage();
  const profile = pageData?.profile ?? null;
  const attendance = pageData?.attendance ?? [];

  const handlePrint = () => {
    window.print();
  };

  const handleMail = () => {
    alert("Email sent: Success!");
  };

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="p-6 text-center text-muted">{t("Profile not found")}</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 select-none animate-fadeIn">
        <h1 className="text-[18px] sm:text-2xl font-bold text-dark">
          {t("Attendance")}
        </h1>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#ff7675] hover:opacity-90 text-white rounded transition-opacity text-[13px] font-medium border-0 cursor-pointer shadow-sm active:scale-95"
          >
            <Icon name="fa-print" className="w-4 h-4" />
            {t("Print")}
          </Button>
          <Button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#ff7675] hover:opacity-90 text-white rounded transition-opacity text-[13px] font-medium border-0 cursor-pointer shadow-sm active:scale-95"
          >
            <Icon name="fa-file-pdf-o" className="w-4 h-4" />
            {t("PDF Preview")}
          </Button>
          <Button
            onClick={handleMail}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#ff7675] hover:opacity-90 text-white rounded transition-opacity text-[13px] font-medium border-0 cursor-pointer shadow-sm active:scale-95"
          >
            <Icon name="fa-envelope" className="w-4 h-4" />
            {t("Send PDF To Mail")}
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 animate-fadeIn">
        <div className="w-full lg:w-1/4 bg-white rounded-lg shadow-sm border border-[#e7eaec] p-4 sm:p-6 flex flex-col items-center">
          <div className="w-28 h-28 rounded-full border-[5px] border-[#e1e1e1] shadow-inner overflow-hidden mb-4">
            <img
              src={getPhotoUrl(profile.photo)}
              onError={handleImageError}
              alt={profile.name}
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="text-[18px] font-bold text-dark">{profile.name}</h2>
          <p className="text-muted text-[12px] mt-1 mb-6">{t(profile.roleLabel)}</p>

          <div className="w-full border border-[#e7eaec] rounded-[4px] overflow-hidden text-[12px]">
            <div className="flex justify-between p-3 border-b border-[#f0f0f0]">
              <span className="font-semibold text-muted">{t("Gender")}</span>
              <span className="text-dark font-medium">{t(profile.gender)}</span>
            </div>
            <div className="flex justify-between p-3 border-b border-[#f0f0f0]">
              <span className="font-semibold text-muted">{t("Date of Birth")}</span>
              <span className="text-dark font-medium">{profile.dob}</span>
            </div>
            <div className="flex justify-between p-3 bg-[#fcfcfc]">
              <span className="font-semibold text-muted">{t("Phone")}</span>
              <span className="text-dark font-medium">{profile.phone}</span>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-3/4 bg-white rounded-lg shadow-sm border border-[#e7eaec] overflow-hidden flex flex-col">
          <div className="bg-[#fdfdfd] border-b border-[#e7eaec] px-4 sm:px-6 flex space-x-1 select-none">
            <Button
              variant="link"
              className="py-3.5 px-4 text-sm font-semibold transition-all border-b-2 rounded-none hover:no-underline active:scale-100 shadow-none border-teal text-teal font-bold"
            >
              {t("Attendance")}
            </Button>
          </div>

          <div className="p-3 sm:p-5">
            <div className="space-y-4">
              <AttendanceCalendarGrid
                attendance={attendance.reduce((acc, curr) => {
                  const day = parseInt(curr.date.split('-')[2]);
                  acc[day] = curr.status;
                  return acc;
                }, {} as Record<number, string>)}
              />

              <div className="mt-4 text-[13px] text-muted select-none">
                {t("Present")}: {attendance.filter(a => a.status === 'Present').length}, {t("Absent")}: {attendance.filter(a => a.status === 'Absent').length}, {t("Late")}: {attendance.filter(a => a.status === 'Late').length}, {t("Half Day")}: {attendance.filter(a => a.status === 'Half Day').length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const AttendenceViewPage = withPageLoader<
  WithPageLoaderInjectedProps<AttendenceViewData>,
  AttendenceViewData
>(AttendenceViewPageBase, {
  skeleton: 'detail',
  deps: (_props, { type, id }) => [type, id],
  fetchData: async (_props, { type, id }) => {
    const profileKey = type && type.includes('attendance') ? type.split('-')[0] : type;
    if (!profileKey || !id) {
      return { profile: null, attendance: [] };
    }
    const profileData = await userApi.getProfile(profileKey, id);
    const month = new Date().toISOString().slice(0, 7);
    let attendanceData: AttendanceRecord[] = [];
    try {
      attendanceData = await attendanceApi.getUserAttendance(profileKey, id, month);
    } catch (attErr) {
      console.warn("Failed to fetch attendance:", attErr);
    }
    return { profile: profileData, attendance: attendanceData };
  },
  errorFallback: 'Failed to load details',
  displayName: 'AttendenceViewPage',
});
