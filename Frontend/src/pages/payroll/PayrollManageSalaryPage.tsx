import React, { useState, useEffect, useMemo } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { useLanguage } from "../../context/LanguageContext";
import { useAlert } from "../../context/AlertContext";
import { Icon } from "../../components/ui/Icon";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Modal } from "../../components/ui/Modal";
import { dataService } from "../../services/dataService";
import { withPageLoader, type WithPageLoaderInjectedProps } from "../../hoc";
import { authService } from "../../services/authService";
import type { StaffSalaryItem, SalaryStructure, PayrollPaymentItem } from "../../types";
import { numberToIndianWords } from "../../Utils/numberToWords";
import {
  type ExportColumn,
  handleCopyToClipboard,
  handleExportCsv,
  exportExcelWithImages,
  exportPdfWithImages,
} from "../../Utils/exportService";

const MONTHS_LIST = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS_LIST = [
  (CURRENT_YEAR - 1).toString(),
  CURRENT_YEAR.toString(),
  (CURRENT_YEAR + 1).toString(),
];

function PayrollManageSalaryPageBase({ PageSkeletonInline }: WithPageLoaderInjectedProps) {
  const { t } = useLanguage();
  const { showToast } = useAlert();

  const userRole = (authService.getUserRole() || "Admin").toLowerCase();
  const isAdminOrAccountant = userRole === "admin" || userRole === "administrator" || userRole === "accountant" || userRole === "principal";

  const [selectedRole, setSelectedRole] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState(MONTHS_LIST[new Date().getMonth()]);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR.toString());
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [staffList, setStaffList] = useState<StaffSalaryItem[]>([]);

  // Modal 1: Edit Salary Structure
  const [structureModalOpen, setStructureModalOpen] = useState(false);
  const [targetStaff, setTargetStaff] = useState<StaffSalaryItem | null>(null);
  const [structureForm, setStructureForm] = useState<SalaryStructure>({
    basicSalary: 25000,
    taPercent: 10,
    taAmount: 2500,
    daPercent: 15,
    daAmount: 3750,
    performanceAllowancePercent: 5,
    performanceAllowanceAmount: 1250,
    admissionCommission: 0,
    totalEarnings: 32500,
    ppfPercent: 12,
    ppfAmount: 3000,
    taxDeduction: 500,
    totalDeductions: 3500,
    netSalary: 29000,
    incrementPercent: 10,
    projectedIncrement: 2500,
  });

  // Modal 2: Official Payslip View & Print
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [viewingPayslip, setViewingPayslip] = useState<PayrollPaymentItem | null>(null);

  // Fetch staff salary data
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await dataService.getStaffSalaryList({
        month: selectedMonth,
        year: selectedYear,
        role: selectedRole === "All" ? undefined : selectedRole,
        search: searchTerm || undefined,
      });
      if (res && res.staff) {
        setStaffList(res.staff);
      }
    } catch (err: any) {
      console.error("Error loading staff salary:", err);
      showToast(t("Error loading staff salary records: ") + (err.response?.data?.message || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedMonth, selectedYear, selectedRole]);

  // Filtered staff list
  const filteredStaff = useMemo(() => {
    if (!searchTerm) return staffList;
    const term = searchTerm.toLowerCase();
    return staffList.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        s.role.toLowerCase().includes(term) ||
        s.designation.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term)
    );
  }, [staffList, searchTerm]);

  // Summary statistics
  const summary = useMemo(() => {
    const totalNet = filteredStaff.reduce((sum, s) => sum + (s.salaryStructure?.netSalary || 0), 0);
    const generatedCount = filteredStaff.filter((s) => s.payslip !== null).length;
    const paidCount = filteredStaff.filter((s) => s.payslip?.paymentStatus === "Paid").length;
    return {
      totalStaff: filteredStaff.length,
      totalNet,
      generatedCount,
      paidCount,
    };
  }, [filteredStaff]);

  // Handlers for Salary Structure Edit
  const handleOpenEditStructure = (staff: StaffSalaryItem) => {
    setTargetStaff(staff);
    const existing = staff.salaryStructure || {
      basicSalary: 25000,
      taPercent: 10,
      taAmount: 2500,
      daPercent: 15,
      daAmount: 3750,
      performanceAllowancePercent: 5,
      performanceAllowanceAmount: 1250,
      admissionCommission: 0,
      totalEarnings: 32500,
      ppfPercent: 12,
      ppfAmount: 3000,
      taxDeduction: 500,
      totalDeductions: 3500,
      netSalary: 29000,
      incrementPercent: 10,
      projectedIncrement: 2500,
    };
    setStructureForm(existing);
    setStructureModalOpen(true);
  };

  const handleUpdateStructureValue = (field: keyof SalaryStructure, value: number) => {
    const next = { ...structureForm, [field]: value };
    const basic = Math.max(0, Number(next.basicSalary) || 0);
    const taPct = Math.max(0, Number(next.taPercent) || 0);
    const daPct = Math.max(0, Number(next.daPercent) || 0);
    const perfPct = Math.max(0, Number(next.performanceAllowancePercent) || 0);
    const comm = Math.max(0, Number(next.admissionCommission) || 0);
    const ppfPct = Math.max(0, Number(next.ppfPercent) || 0);
    const tax = Math.max(0, Number(next.taxDeduction) || 0);
    const incrPct = Math.max(0, Number(next.incrementPercent) || 0);

    const taAmount = Math.round((basic * taPct) / 100);
    const daAmount = Math.round((basic * daPct) / 100);
    const performanceAllowanceAmount = Math.round((basic * perfPct) / 100);
    const totalEarnings = basic + taAmount + daAmount + performanceAllowanceAmount + comm;

    const ppfAmount = Math.round((basic * ppfPct) / 100);
    const totalDeductions = ppfAmount + tax;
    const netSalary = Math.max(0, totalEarnings - totalDeductions);
    const projectedIncrement = Math.round((basic * incrPct) / 100);

    setStructureForm({
      ...next,
      basicSalary: basic,
      taAmount,
      daAmount,
      performanceAllowanceAmount,
      totalEarnings,
      ppfAmount,
      totalDeductions,
      netSalary,
      projectedIncrement,
    });
  };

  const handleSaveStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStaff) return;
    setActionLoading(true);
    try {
      await dataService.updateStaffSalaryStructure(
        targetStaff.staffId,
        targetStaff.staffType,
        structureForm
      );
      showToast(t(`Salary structure updated for ${targetStaff.name}!`), "success");
      setStructureModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving salary structure"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Generate single payslip
  const handleGenerateSinglePayslip = async (staff: StaffSalaryItem) => {
    setActionLoading(true);
    try {
      const payslip = await dataService.generatePayslip({
        staffId: staff.staffId,
        staffType: staff.staffType,
        month: selectedMonth,
        year: selectedYear,
        salaryStructure: staff.salaryStructure,
      });
      showToast(t(`Payslip #${payslip.payslipNo} generated for ${staff.name}!`), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error generating payslip"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Batch generate all payslips for the month
  const handleBatchGenerate = async () => {
    if (!window.confirm(t(`Generate monthly salary slips for all ${filteredStaff.length} staff members for ${selectedMonth} ${selectedYear}?`))) {
      return;
    }
    setActionLoading(true);
    try {
      const res = await dataService.batchGeneratePayslips({
        month: selectedMonth,
        year: selectedYear,
      });
      showToast(res.message || t("All payslips generated successfully!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Batch generation error"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // View Payslip Modal
  const handleOpenViewPayslip = (payslip: PayrollPaymentItem) => {
    setViewingPayslip(payslip);
    setPayslipModalOpen(true);
  };

  // Print Payslip
  const handlePrintPayslip = () => {
    window.print();
  };

  // Export Table
  const exportColumns: ExportColumn[] = [
    { header: "Staff Name", accessorKey: "name" },
    { header: "Role", accessorKey: "role" },
    { header: "Designation", accessorKey: "designation" },
    { header: "Basic Salary", accessorKey: "basic" },
    { header: "Allowances", accessorKey: "allowances" },
    { header: "Deductions", accessorKey: "deductions" },
    { header: "Net Salary", accessorKey: "net" },
    { header: "Status", accessorKey: "status" },
  ];

  const handleExport = async (format: "excel" | "csv" | "copy") => {
    const prepared = filteredStaff.map((s) => ({
      name: s.name,
      role: s.role,
      designation: s.designation,
      basic: `₹${s.salaryStructure?.basicSalary || 0}`,
      allowances: `₹${(s.salaryStructure?.totalEarnings || 0) - (s.salaryStructure?.basicSalary || 0)}`,
      deductions: `₹${s.salaryStructure?.totalDeductions || 0}`,
      net: `₹${s.salaryStructure?.netSalary || 0}`,
      status: s.payslip ? s.payslip.paymentStatus : "Not Generated",
    }));

    const filename = `Staff_Salary_${selectedMonth}_${selectedYear}`;
    if (format === "excel") await exportExcelWithImages(prepared, exportColumns, filename);
    else if (format === "csv") handleExportCsv(prepared, exportColumns, filename);
    else {
      handleCopyToClipboard(prepared, exportColumns);
      showToast(t("Copied to clipboard!"), "success");
    }
  };

  return (
    <DashboardLayout>
      <div className="bg-white rounded-[4px] shadow-[0_1px_1px_rgba(0,0,0,.1)] border border-[#e7eaec] overflow-hidden">
        {/* Header Section using PageHeaderBar */}
        <PageHeaderBar
          titleKey="Staff Salary & Payroll Management"
          iconName="fa-calculator"
          breadcrumbLabel="Manage Salary"
        />

        {/* Main Content Area */}
        <div className="p-[15px] space-y-4">
          {/* Top Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded">
                <Icon name="fa-users" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Total Staff")}</span>
                <strong className="text-lg font-bold text-[#333]">{summary.totalStaff} {t("Members")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded">
                <Icon name="fa-file-text-o" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">
                  {t("Slips Generated")} ({selectedMonth})
                </span>
                <strong className="text-lg font-bold text-[#333]">
                  {summary.generatedCount} / {summary.totalStaff}
                </strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded">
                <Icon name="fa-check-circle" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Salaries Paid")}</span>
                <strong className="text-lg font-bold text-[#333]">
                  {summary.paidCount} {t("Disbursed")}
                </strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded">
                <Icon name="fa-money" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Total Net Payroll")}</span>
                <strong className="text-lg font-bold text-[#333]">₹{summary.totalNet.toLocaleString("en-IN")}</strong>
              </div>
            </div>
          </div>

        {/* Filter Bar */}
        <div className="bg-white border border-[#e7eaec] rounded p-4 shadow-xs flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            <div>
              <label className="block text-xs font-semibold text-[#676a6c] uppercase mb-1">{t("Role")}</label>
              <Select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
                <option value="All">{t("All Roles")}</option>
                <option value="Teacher">{t("Teacher")}</option>
                <option value="Staff">{t("Staff")}</option>
                <option value="Accountant">{t("Accountant")}</option>
                <option value="Librarian">{t("Librarian")}</option>
                <option value="Receptionist">{t("Receptionist")}</option>
                <option value="Admin">{t("Admin")}</option>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] uppercase mb-1">{t("Month")}</label>
              <Select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                {MONTHS_LIST.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] uppercase mb-1">{t("Year")}</label>
              <Select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                {YEARS_LIST.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdminOrAccountant && (
              <button
                type="button"
                onClick={handleBatchGenerate}
                disabled={actionLoading}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1ab394] hover:bg-[#18a689] text-white font-bold text-xs rounded transition-colors shadow-xs cursor-pointer select-none"
              >
                <Icon name="fa-magic" className="text-sm" />
                <span>{t("Generate All Payslips")} ({selectedMonth})</span>
              </button>
            )}
          </div>
        </div>

        {/* Staff Salary Table Card matching GenericTablePage */}
        <div className="border border-[#e7eaec] rounded-[3px] overflow-hidden bg-white">
          {/* Single Unified Header: Tab Title + Export Buttons on Left, Search on Right */}
          <div className="bg-[#f5f5f5] border-b border-[#e7eaec] px-4 py-2 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 select-none">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 bg-white border border-[#e7eaec] rounded px-3 py-1.5 text-[13px] font-bold text-dark shadow-2xs">
                <Icon name="fa-calculator" className="mr-0.5 text-gray-700" />
                <span>{t("Staff Salary Master Sheet")}</span>
                <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                  {filteredStaff.length}
                </span>
              </span>

              <div className="hidden sm:block h-4 w-[1px] bg-[#d2d4d6]" />

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleExport("copy")}
                  className="px-2.5 py-1 text-xs font-medium text-dark bg-white border border-[#ccc] rounded hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer inline-flex items-center gap-1"
                >
                  <Icon name="fa-copy" /> <span>{t("Copy")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("csv")}
                  className="px-2.5 py-1 text-xs font-medium text-dark bg-white border border-[#ccc] rounded hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer inline-flex items-center gap-1"
                >
                  <Icon name="fa-file-text-o" /> <span>{t("CSV")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("excel")}
                  className="px-2.5 py-1 text-xs font-medium text-dark bg-white border border-[#ccc] rounded hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer inline-flex items-center gap-1"
                >
                  <Icon name="fa-file-excel-o" /> <span>{t("Excel")}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#676a6c]">{t("Search")}:</label>
              <input
                type="text"
                placeholder={t("Search staff name, role, email...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-[#ccc] rounded px-2.5 py-1 text-xs text-dark bg-white focus:outline-none focus:ring-1 focus:ring-[#1ab394] w-48 sm:w-64"
              />
            </div>
          </div>
          {loading ? (
            PageSkeletonInline ? <PageSkeletonInline rows={8} columns={8} hasAvatar={false} /> : null
          ) : filteredStaff.length === 0 ? (
            <div className="p-12 text-center text-gray-500 italic">
              {t("No staff records found.")}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                    <th className="px-3 py-2.5 border-r border-[#eee]">#</th>
                    <th className="px-3 py-2.5 border-r border-[#eee]">{t("Staff Member")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee]">{t("Role / Designation")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Basic Salary (₹)")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Allowances (₹)")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Deductions (₹)")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Net Take-Home (₹)")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-center">{t("Status")}</th>
                    <th className="px-3 py-2.5 text-center">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaff.map((staff, idx) => {
                    const str = staff.salaryStructure || ({} as any);
                    const basic = str.basicSalary || 0;
                    const allowances = (str.totalEarnings || 0) - basic;
                    const deductions = str.totalDeductions || 0;
                    const net = str.netSalary || 0;
                    const status = staff.payslip ? staff.payslip.paymentStatus : "Not Generated";

                    return (
                      <tr key={staff.id} className="border-b border-[#eee] hover:bg-[#fcfcfc] transition-colors">
                        <td className="px-3 py-2.5 border-r border-[#eee] text-gray-400 font-mono">{idx + 1}</td>
                        <td className="px-3 py-2.5 border-r border-[#eee]">
                          <div className="font-bold text-gray-900 text-[13px]">{staff.name}</div>
                          {staff.email && <div className="text-[10px] text-gray-400">{staff.email}</div>}
                        </td>
                        <td className="px-3 py-2.5 border-r border-[#eee]">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-700">
                            {staff.designation || staff.role}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 border-r border-[#eee] text-right font-medium text-gray-700">
                          ₹{basic.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2.5 border-r border-[#eee] text-right font-semibold text-gray-800">
                          +₹{allowances.toLocaleString("en-IN")}
                          <div className="text-[10px] text-gray-400 font-normal">
                            TA:{str.taPercent}% | DA:{str.daPercent}% | Perf:{str.performanceAllowancePercent}%
                          </div>
                        </td>
                        <td className="px-3 py-2.5 border-r border-[#eee] text-right font-semibold text-gray-800">
                          -₹{deductions.toLocaleString("en-IN")}
                          <div className="text-[10px] text-gray-400 font-normal">
                            PPF:{str.ppfPercent}% | Tax:₹{str.taxDeduction}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 border-r border-[#eee] text-right font-black text-gray-900 text-sm">
                          ₹{net.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2.5 border-r border-[#eee] text-center">
                          {status === "Paid" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              <Icon name="fa-check-circle" /> {t("Paid")}
                            </span>
                          ) : status === "Unpaid" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              <Icon name="fa-file-text" /> {t("Slip Generated")}
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500 border border-gray-200">
                              {t("Pending Slip")}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-center space-x-1 whitespace-nowrap">
                          {/* Quick Edit Salary Structure */}
                          <button
                            type="button"
                            title={t("Edit Staff Salary Structure (%)")}
                            onClick={() => handleOpenEditStructure(staff)}
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer border border-amber-200"
                          >
                            <Icon name="fa-pencil" />
                          </button>

                          {/* Generate Payslip */}
                          {!staff.payslip ? (
                            <button
                              type="button"
                              title={t("Generate Payslip for Month")}
                              onClick={() => handleGenerateSinglePayslip(staff)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors cursor-pointer border border-blue-200"
                            >
                              <Icon name="fa-file-text-o" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              title={t("View & Print Official Payslip")}
                              onClick={() => handleOpenViewPayslip(staff.payslip!)}
                              className="p-1.5 bg-teal/10 hover:bg-teal/20 text-teal rounded transition-colors cursor-pointer border border-teal/30"
                            >
                              <Icon name="fa-print" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>

      {/* ========================================================================= */}
      {/* MODAL 1: EDIT SALARY STRUCTURE (ADMIN ADJUST PERCENTAGES & BASIC)          */}
      {/* ========================================================================= */}
      <Modal
        isOpen={structureModalOpen}
        onClose={() => setStructureModalOpen(false)}
        title={`${t("Configure Salary Structure")} — ${targetStaff?.name}`}
        maxWidthClass="max-w-4xl"
      >
        <form onSubmit={handleSaveStructure} className="space-y-4 text-xs p-1">
          {/* Top Header Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#eee]">
            <div>
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 m-0 uppercase tracking-wide">
                <Icon name="fa-columns" className="text-base text-gray-600" />
                <span>{t("Staff Salary Structure & Compensation")}</span>
              </h3>
              <p className="text-gray-500 text-xs m-0 mt-0.5">
                {t("Configured during staff joining. Percentages and allowances are set by Admin and used for automated monthly payroll slips.")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-[#f3f4f6] text-[#333] border border-[#e7eaec] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-2xs whitespace-nowrap">
                {t("Auto-Calculated")}
              </span>
            </div>
          </div>

          {/* Salary Formula & Breakdown Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 mb-2">
            {/* 1. Basic Pay */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                {t("Basic Salary")} (₹) <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                min="0"
                step="100"
                value={structureForm.basicSalary}
                onChange={(e) => handleUpdateStructureValue("basicSalary", Number(e.target.value))}
                className="font-bold text-gray-900"
                required
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("Base monthly pay component")}
              </span>
            </div>

            {/* 2. TA % */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-800 uppercase">
                  {t("TA (% of Basic)")}
                </label>
                <span className="text-xs font-bold text-[#111]">₹{structureForm.taAmount.toLocaleString("en-IN")}</span>
              </div>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={structureForm.taPercent}
                onChange={(e) => handleUpdateStructureValue("taPercent", Number(e.target.value))}
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("Transport Allowance")} = {structureForm.taPercent}%
              </span>
            </div>

            {/* 3. DA % */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-800 uppercase">
                  {t("DA (% of Basic)")}
                </label>
                <span className="text-xs font-bold text-[#111]">₹{structureForm.daAmount.toLocaleString("en-IN")}</span>
              </div>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={structureForm.daPercent}
                onChange={(e) => handleUpdateStructureValue("daPercent", Number(e.target.value))}
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("Dearness Allowance")} = {structureForm.daPercent}%
              </span>
            </div>

            {/* 4. Performance Allowance % */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-800 uppercase">
                  {t("Performance %")}
                </label>
                <span className="text-xs font-bold text-[#111]">₹{structureForm.performanceAllowanceAmount.toLocaleString("en-IN")}</span>
              </div>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={structureForm.performanceAllowancePercent}
                onChange={(e) => handleUpdateStructureValue("performanceAllowancePercent", Number(e.target.value))}
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("Performance Allowance")} = {structureForm.performanceAllowancePercent}%
              </span>
            </div>

            {/* 5. Admission Commission */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <label className="block text-xs font-bold text-gray-800 uppercase mb-1">
                {t("Admission Commission")} (₹)
              </label>
              <Input
                type="number"
                min="0"
                step="100"
                value={structureForm.admissionCommission}
                onChange={(e) => handleUpdateStructureValue("admissionCommission", Number(e.target.value))}
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("Admission incentive per cycle")}
              </span>
            </div>

            {/* 6. PPF Deductions % */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-800 uppercase">
                  {t("PPF (% of Basic)")}
                </label>
                <span className="text-xs font-bold text-[#111]">-₹{structureForm.ppfAmount.toLocaleString("en-IN")}</span>
              </div>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={structureForm.ppfPercent}
                onChange={(e) => handleUpdateStructureValue("ppfPercent", Number(e.target.value))}
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("Provident Fund Deduction")} = {structureForm.ppfPercent}%
              </span>
            </div>

            {/* 7. Tax Deductions */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-800 uppercase">
                  {t("Tax Deductions")} (₹)
                </label>
                <span className="text-xs font-bold text-[#111]">-₹{structureForm.taxDeduction.toLocaleString("en-IN")}</span>
              </div>
              <Input
                type="number"
                min="0"
                step="50"
                value={structureForm.taxDeduction}
                onChange={(e) => handleUpdateStructureValue("taxDeduction", Number(e.target.value))}
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("TDS / Professional Tax")}
              </span>
            </div>

            {/* 8. Increment % */}
            <div className="bg-white p-3.5 rounded-[4px] border border-[#e7eaec] shadow-2xs">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-800 uppercase">
                  {t("Increment (% of Basic)")}
                </label>
                <span className="text-xs font-bold text-[#111]">₹{structureForm.projectedIncrement.toLocaleString("en-IN")}</span>
              </div>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={structureForm.incrementPercent}
                onChange={(e) => handleUpdateStructureValue("incrementPercent", Number(e.target.value))}
              />
              <span className="text-[10px] text-gray-500 block mt-1">
                {t("Projected Increment value")} = {structureForm.incrementPercent}%
              </span>
            </div>
          </div>

          {/* LIVE SUMMARY RESULT CARD (Matching Other Cards: Black Text, Neutral Borders) */}
          <div className="bg-[#f8f9fa] border border-[#e7eaec] rounded-[4px] p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-center">
            <div className="border-b sm:border-b-0 sm:border-r border-[#e7eaec] pb-2 sm:pb-0 sm:pr-4">
              <span className="text-[11px] uppercase text-[#676a6c] block font-bold tracking-wider mb-0.5">
                {t("Basic Pay")}
              </span>
              <span className="text-xl font-bold text-[#111]">₹{structureForm.basicSalary.toLocaleString("en-IN")}</span>
            </div>

            <div className="border-b sm:border-b-0 sm:border-r border-[#e7eaec] pb-2 sm:pb-0 sm:pr-4">
              <span className="text-[11px] uppercase text-[#676a6c] block font-bold tracking-wider mb-0.5">
                + {t("Total Allowances")}
              </span>
              <span className="text-xl font-bold text-[#111]">
                ₹{(structureForm.totalEarnings - structureForm.basicSalary).toLocaleString("en-IN")}
              </span>
              <div className="text-[10px] text-[#676a6c] font-medium mt-0.5">
                TA: ₹{structureForm.taAmount} | DA: ₹{structureForm.daAmount} | Perf: ₹{structureForm.performanceAllowanceAmount}
              </div>
            </div>

            <div className="border-b sm:border-b-0 sm:border-r border-[#e7eaec] pb-2 sm:pb-0 sm:pr-4">
              <span className="text-[11px] uppercase text-[#676a6c] block font-bold tracking-wider mb-0.5">
                - {t("Total Deductions")}
              </span>
              <span className="text-xl font-bold text-[#111]">
                ₹{structureForm.totalDeductions.toLocaleString("en-IN")}
              </span>
              <div className="text-[10px] text-[#676a6c] font-medium mt-0.5">
                PPF: ₹{structureForm.ppfAmount} | Tax: ₹{structureForm.taxDeduction}
              </div>
            </div>

            <div className="bg-white border border-[#e7eaec] p-3 rounded-[4px] text-center shadow-2xs">
              <span className="text-[10px] text-[#676a6c] uppercase font-bold tracking-wider block">
                {t("Net Take-Home Salary")}
              </span>
              <span className="text-2xl font-black text-[#111] block">
                ₹{structureForm.netSalary.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-[#676a6c] font-medium block">
                / {t("Month")}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setStructureModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button variant="success" type="submit" disabled={actionLoading} className="font-bold px-5 py-2 inline-flex items-center gap-1.5">
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin" /> : <Icon name="fa-save" />}
              <span>{t("Save Structure")}</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 2: OFFICIAL LIVE PRINTABLE PAYSLIP PREVIEW                           */}
      {/* ========================================================================= */}
      {viewingPayslip && (
        <Modal
          isOpen={payslipModalOpen}
          onClose={() => setPayslipModalOpen(false)}
          title={`${t("Official Salary Payslip")} — ${viewingPayslip.payslipNo}`}
          maxWidthClass="max-w-2xl sm:max-w-3xl"
        >
          <div className="space-y-4 text-xs">
            {/* Top Action Toolbar */}
            <div className="flex justify-end gap-2 print:hidden pb-2 border-b border-[#eee]">
              <Button variant="primary" onClick={handlePrintPayslip} className="inline-flex items-center gap-1.5 text-xs">
                <Icon name="fa-print" /> <span>{t("Print Payslip")}</span>
              </Button>
              <Button variant="secondary" onClick={() => setPayslipModalOpen(false)} className="text-xs">
                {t("Close")}
              </Button>
            </div>

            {/* Printable Payslip Card */}
            <div id="salary-payslip-print" className="bg-white p-6 border-2 border-slate-700 rounded text-slate-800">
              {/* Header */}
              <div className="text-center pb-3 border-b-2 border-slate-800 mb-3">
                <h2 className="text-xl font-black text-slate-900 tracking-wider uppercase m-0">
                  KanakLabs International School
                </h2>
                <p className="text-[11px] text-slate-600 m-0">
                  Knowledge Park, Main Educational Complex • Affiliation: CBSE Board
                </p>
                <div className="inline-block bg-slate-900 text-white font-bold px-3 py-0.5 rounded text-[10px] uppercase tracking-wider mt-1.5">
                  MONTHLY SALARY DISBURSEMENT SLIP
                </div>
              </div>

              {/* Staff & Slip Metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded mb-3 text-xs">
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Payslip No")}</span>
                  <span className="font-mono font-bold text-teal">{viewingPayslip.payslipNo}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Pay Period")}</span>
                  <span className="font-semibold text-slate-800">{viewingPayslip.month} {viewingPayslip.year}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Staff Name")}</span>
                  <span className="font-bold text-slate-900">{viewingPayslip.staffName}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Designation")}</span>
                  <span className="font-semibold text-slate-800">{viewingPayslip.designation || viewingPayslip.role}</span>
                </div>
              </div>

              {/* Earnings & Deductions Double Column Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                {/* Column 1: Earnings */}
                <div className="border border-[#e7eaec] rounded overflow-hidden">
                  <div className="bg-[#f5f5f5] text-[#333] font-bold p-2 border-b border-[#e7eaec] uppercase text-[10px] tracking-wider">
                    {t("Earnings / Allowances")}
                  </div>
                  <table className="w-full text-xs">
                    <tbody className="divide-y divide-[#eee]">
                      <tr>
                        <td className="p-2 text-slate-700">{t("Basic Salary")}</td>
                        <td className="p-2 text-right font-semibold text-[#111]">₹{viewingPayslip.basicSalary?.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-slate-700">{t("Transport Allowance (TA)")} ({viewingPayslip.taPercent}%)</td>
                        <td className="p-2 text-right font-semibold text-[#111]">₹{viewingPayslip.taAmount?.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-slate-700">{t("Dearness Allowance (DA)")} ({viewingPayslip.daPercent}%)</td>
                        <td className="p-2 text-right font-semibold text-[#111]">₹{viewingPayslip.daAmount?.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-slate-700">{t("Performance Allowance")} ({viewingPayslip.performanceAllowancePercent}%)</td>
                        <td className="p-2 text-right font-semibold text-[#111]">₹{viewingPayslip.performanceAllowanceAmount?.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-slate-700">{t("Admission Commission")}</td>
                        <td className="p-2 text-right font-semibold text-[#111]">₹{viewingPayslip.admissionCommission?.toLocaleString("en-IN")}</td>
                      </tr>
                    </tbody>
                    <tfoot className="bg-[#f9f9f9] border-t border-[#e7eaec] font-bold">
                      <tr>
                        <td className="p-2 text-slate-800 uppercase text-[10px]">{t("Total Gross Earnings")}</td>
                        <td className="p-2 text-right text-gray-900 font-extrabold">₹{viewingPayslip.totalEarnings?.toLocaleString("en-IN")}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Column 2: Deductions */}
                <div className="border border-[#e7eaec] rounded overflow-hidden">
                  <div className="bg-[#f5f5f5] text-[#333] font-bold p-2 border-b border-[#e7eaec] uppercase text-[10px] tracking-wider">
                    {t("Statutory Deductions")}
                  </div>
                  <table className="w-full text-xs">
                    <tbody className="divide-y divide-[#eee]">
                      <tr>
                        <td className="p-2 text-slate-700">{t("Provident Fund (PPF)")} ({viewingPayslip.ppfPercent}%)</td>
                        <td className="p-2 text-right font-semibold text-gray-800">₹{viewingPayslip.ppfAmount?.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-slate-700">{t("TDS / Professional Tax")}</td>
                        <td className="p-2 text-right font-semibold text-gray-800">₹{viewingPayslip.taxDeduction?.toLocaleString("en-IN")}</td>
                      </tr>
                      <tr>
                        <td className="p-2 text-slate-400 italic" colSpan={2}>
                          {t("No other deductions recorded.")}
                        </td>
                      </tr>
                    </tbody>
                    <tfoot className="bg-[#f9f9f9] border-t border-[#e7eaec] font-bold">
                      <tr>
                        <td className="p-2 text-slate-800 uppercase text-[10px]">{t("Total Deductions")}</td>
                        <td className="p-2 text-right text-gray-900 font-extrabold">₹{viewingPayslip.totalDeductions?.toLocaleString("en-IN")}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Net Pay Banner */}
              <div className="p-3 bg-[#f8f9fa] border border-[#e7eaec] rounded flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold text-[#676a6c] uppercase block tracking-wider">
                    {t("Net Take-Home Pay (Amount in Words)")}
                  </span>
                  <div className="text-xs font-bold text-slate-900 mt-0.5 italic">
                    {numberToIndianWords(viewingPayslip.netSalary || 0)}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-[#676a6c] uppercase block">{t("Net Salary Payable")}</span>
                  <div className="text-2xl font-black text-[#111]">₹{viewingPayslip.netSalary?.toLocaleString("en-IN")}</div>
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-6 border-t border-slate-300 grid grid-cols-1 xs:grid-cols-3 gap-4 text-center text-xs text-slate-600">
                <div>
                  <div className="border-t border-slate-400 pt-1 font-semibold text-[10px]">{t("Prepared by (Accountant)")}</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 pt-1 font-semibold text-[10px]">{t("Sanctioned by (Principal)")}</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 pt-1 font-semibold text-[10px]">{t("Employee Signature")}</div>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export const PayrollManageSalaryPage = withPageLoader(PayrollManageSalaryPageBase, {
  skeleton: "table",
  titleKey: "Manage Salary",
  iconName: "fa-money",
  hasAvatar: false,
  columns: 8,
  displayName: "PayrollManageSalaryPage",
});
