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
import type { PayrollPaymentItem } from "../../types";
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

function PayrollMakePaymentsPageBase({ PageSkeletonInline }: WithPageLoaderInjectedProps) {
  const { t } = useLanguage();
  const { showToast } = useAlert();

  const userRole = (authService.getUserRole() || "Admin").toLowerCase();
  const isAdminOrAccountant =
    userRole === "admin" || userRole === "administrator" || userRole === "accountant" || userRole === "principal";

  const [selectedRole, setSelectedRole] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState(MONTHS_LIST[new Date().getMonth()]);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR.toString());
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [payments, setPayments] = useState<PayrollPaymentItem[]>([]);

  // Modal 1: Disburse / Pay Salary
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PayrollPaymentItem | null>(null);
  const [payForm, setPayForm] = useState({
    paymentDate: new Date().toISOString().split("T")[0],
    paymentMethod: "Bank Transfer",
    transactionReference: "",
    paymentRemarks: "",
  });

  // Modal 2: View Payslip
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [viewingPayslip, setViewingPayslip] = useState<PayrollPaymentItem | null>(null);

  // Fetch payments
  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await dataService.getPayrollPayments({
        month: selectedMonth === "All" ? undefined : selectedMonth,
        year: selectedYear,
        role: selectedRole === "All" ? undefined : selectedRole,
        paymentStatus: selectedStatus === "All" ? undefined : selectedStatus,
        search: searchTerm || undefined,
      });
      if (res && res.payments) {
        setPayments(res.payments);
      }
    } catch (err: any) {
      console.error("Error fetching payroll payments:", err);
      showToast(t("Error loading payments: ") + (err.response?.data?.message || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [selectedMonth, selectedYear, selectedRole, selectedStatus]);

  // Filtered payments
  const filteredPayments = useMemo(() => {
    if (!searchTerm) return payments;
    const term = searchTerm.toLowerCase();
    return payments.filter(
      (p) =>
        p.staffName.toLowerCase().includes(term) ||
        p.payslipNo.toLowerCase().includes(term) ||
        p.role.toLowerCase().includes(term) ||
        (p.expenseVoucherNo && p.expenseVoucherNo.toLowerCase().includes(term)) ||
        (p.transactionReference && p.transactionReference.toLowerCase().includes(term))
    );
  }, [payments, searchTerm]);

  // Statistics
  const summary = useMemo(() => {
    const totalDisbursed = filteredPayments
      .filter((p) => p.paymentStatus === "Paid")
      .reduce((sum, p) => sum + (Number(p.netSalary) || 0), 0);

    const totalPending = filteredPayments
      .filter((p) => p.paymentStatus !== "Paid")
      .reduce((sum, p) => sum + (Number(p.netSalary) || 0), 0);

    const paidCount = filteredPayments.filter((p) => p.paymentStatus === "Paid").length;
    const pendingCount = filteredPayments.filter((p) => p.paymentStatus !== "Paid").length;

    return {
      totalCount: filteredPayments.length,
      totalDisbursed,
      totalPending,
      paidCount,
      pendingCount,
    };
  }, [filteredPayments]);

  // Open Payment Modal
  const handleOpenPayModal = (payment: PayrollPaymentItem) => {
    setSelectedPayment(payment);
    setPayForm({
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod: payment.paymentMethod || "Bank Transfer",
      transactionReference: "",
      paymentRemarks: `Salary disbursed for ${payment.month} ${payment.year}`,
    });
    setPayModalOpen(true);
  };

  // Submit Payment & Create Expense
  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;

    setActionLoading(true);
    try {
      const res = await dataService.paySalary(selectedPayment.id, payForm);
      showToast(
        t(
          `Salary successfully disbursed to ${selectedPayment.staffName}! Auto-created Expense Voucher: ${res.expenseVoucher?.voucherNo}`
        ),
        "success"
      );
      setPayModalOpen(false);
      setSelectedPayment(null);
      fetchPayments();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error processing payment"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Export
  const exportColumns: ExportColumn[] = [
    { header: "Payslip #", accessorKey: "payslipNo" },
    { header: "Staff Name", accessorKey: "staffName" },
    { header: "Role", accessorKey: "role" },
    { header: "Month & Year", accessorKey: "period" },
    { header: "Gross Earnings (₹)", accessorKey: "gross" },
    { header: "Deductions (₹)", accessorKey: "deductions" },
    { header: "Net Salary (₹)", accessorKey: "net" },
    { header: "Status", accessorKey: "status" },
    { header: "Payment Mode", accessorKey: "mode" },
    { header: "Expense Voucher", accessorKey: "voucher" },
  ];

  const handleExport = async (format: "excel" | "csv" | "copy") => {
    const prepared = filteredPayments.map((p) => ({
      payslipNo: p.payslipNo,
      staffName: p.staffName,
      role: p.role,
      period: `${p.month} ${p.year}`,
      gross: p.totalEarnings,
      deductions: p.totalDeductions,
      net: p.netSalary,
      status: p.paymentStatus,
      mode: p.paymentMethod || "-",
      voucher: p.expenseVoucherNo || "-",
    }));

    const filename = `Payroll_Payments_${selectedMonth}_${selectedYear}`;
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
          titleKey="Salary Disbursement & Payment Module"
          iconName="fa-money"
          breadcrumbLabel="Make Payment"
        />

        {/* Main Content Area */}
        <div className="p-[15px] space-y-4">
          {/* Top Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded">
                <Icon name="fa-file-text-o" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Total Payslips")}</span>
                <strong className="text-lg font-bold text-[#333]">{summary.totalCount} {t("Slips")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded">
                <Icon name="fa-check-circle" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Total Disbursed")}</span>
                <strong className="text-lg font-bold text-[#333]">₹{summary.totalDisbursed.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded">
                <Icon name="fa-clock-o" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Pending Payouts")}</span>
                <strong className="text-lg font-bold text-[#333]">₹{summary.totalPending.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded">
                <Icon name="fa-book" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Expense Ledger Linked")}</span>
                <strong className="text-xs font-extrabold text-[#333]">LEDG-PAYROLL</strong>
              </div>
            </div>
          </div>

        {/* Filter Bar */}
        <div className="bg-white border border-[#e7eaec] rounded p-4 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#676a6c] uppercase mb-1">{t("Role")}</label>
            <Select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
              <option value="All">{t("All Roles")}</option>
              <option value="Teacher">{t("Teacher")}</option>
              <option value="Staff">{t("Staff")}</option>
              <option value="Accountant">{t("Accountant")}</option>
              <option value="Librarian">{t("Librarian")}</option>
              <option value="Receptionist">{t("Receptionist")}</option>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#676a6c] uppercase mb-1">{t("Month")}</label>
            <Select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
              <option value="All">{t("All Months")}</option>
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

          <div>
            <label className="block text-xs font-semibold text-[#676a6c] uppercase mb-1">{t("Payment Status")}</label>
            <Select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
              <option value="All">{t("All Statuses")}</option>
              <option value="Unpaid">{t("Unpaid / Pending")}</option>
              <option value="Paid">{t("Paid (Disbursed)")}</option>
            </Select>
          </div>
        </div>

        {/* Payment Data Table Card matching GenericTablePage */}
        <div className="border border-[#e7eaec] rounded-[3px] overflow-hidden bg-white">
          {/* Single Unified Header: Tab Title + Export Buttons on Left, Search on Right */}
          <div className="bg-[#f5f5f5] border-b border-[#e7eaec] px-4 py-2 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 select-none">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 bg-white border border-[#e7eaec] rounded px-3 py-1.5 text-[13px] font-bold text-dark shadow-2xs">
                <Icon name="fa-money" className="mr-0.5 text-gray-700" />
                <span>{t("Salary Disbursement & Payout Records")}</span>
                <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                  {filteredPayments.length}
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
                placeholder={t("Search by name, payslip #, voucher...")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border border-[#ccc] rounded px-2.5 py-1 text-xs text-dark bg-white focus:outline-none focus:ring-1 focus:ring-[#1ab394] w-48 sm:w-64"
              />
            </div>
          </div>
          {loading ? (
            PageSkeletonInline ? <PageSkeletonInline rows={8} columns={7} hasAvatar={false} /> : null
          ) : filteredPayments.length === 0 ? (
            <div className="p-12 text-center text-gray-500 italic">
              {t("No payroll payment records found for selected period. Generate payslips in 'Manage Salary' first.")}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                    <th className="px-3 py-2.5 border-r border-[#eee]">#</th>
                    <th className="px-3 py-2.5 border-r border-[#eee]">{t("Payslip #")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee]">{t("Staff Name")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee]">{t("Role / Designation")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee]">{t("Month & Year")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Gross (₹)")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Deductions (₹)")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Net Salary (₹)")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee] text-center">{t("Status")}</th>
                    <th className="px-3 py-2.5 border-r border-[#eee]">{t("Linked Expense Voucher")}</th>
                    <th className="px-3 py-2.5 text-center">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((p, idx) => (
                    <tr key={p.id} className="border-b border-[#eee] hover:bg-[#fcfcfc] transition-colors">
                      <td className="px-3 py-2.5 border-r border-[#eee] text-gray-400 font-mono">{idx + 1}</td>
                      <td className="px-3 py-2.5 border-r border-[#eee] font-mono font-bold text-teal">
                        {p.payslipNo}
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#eee] font-bold text-gray-900">
                        {p.staffName}
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#eee]">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-700">
                          {p.designation || p.role}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#eee] text-gray-600 font-medium">
                        {p.month} {p.year}
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#eee] text-right font-medium text-gray-700">
                        ₹{p.totalEarnings?.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#eee] text-right font-semibold text-rose-600">
                        -₹{p.totalDeductions?.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#eee] text-right font-black text-emerald-700 text-sm">
                        ₹{p.netSalary?.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3 py-2.5 border-r border-[#eee] text-center">
                        {p.paymentStatus === "Paid" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <Icon name="fa-check-circle" /> {t("Paid")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            <Icon name="fa-clock-o" /> {t("Unpaid")}
                          </span>
                        )}
                      </td>
                      {/* Linked Expense Voucher */}
                      <td className="px-3 py-2.5 border-r border-[#eee]">
                        {p.expenseVoucherNo ? (
                          <div className="font-mono text-xs font-bold text-purple-700 flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                            <Icon name="fa-link text-[10px]" />
                            <span>{p.expenseVoucherNo}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">{t("Appears on payment")}</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-center space-x-1 whitespace-nowrap">
                        {/* Disburse / Pay Salary */}
                        {p.paymentStatus !== "Paid" && isAdminOrAccountant && (
                          <button
                            type="button"
                            title={t("Pay Salary & Log to Expenses")}
                            onClick={() => handleOpenPayModal(p)}
                            className="px-2.5 py-1 bg-[#1ab394] hover:bg-[#18a689] text-white font-bold rounded text-xs transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                          >
                            <Icon name="fa-credit-card" />
                            <span>{t("Pay Salary")}</span>
                          </button>
                        )}

                        {/* View Payslip */}
                        <button
                          type="button"
                          title={t("View Payslip")}
                          onClick={() => {
                            setViewingPayslip(p);
                            setPayslipModalOpen(true);
                          }}
                          className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors cursor-pointer border border-blue-200"
                        >
                          <Icon name="fa-eye" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>

      {/* ========================================================================= */}
      {/* MODAL: PAY SALARY & AUTOMATICALLY LOG TO EXPENSE LEDGER                    */}
      {/* ========================================================================= */}
      {selectedPayment && (
        <Modal
          isOpen={payModalOpen}
          onClose={() => setPayModalOpen(false)}
          title={`${t("Disburse Salary")} — ${selectedPayment.staffName} (${selectedPayment.month} ${selectedPayment.year})`}
          maxWidthClass="max-w-md"
        >
          <form onSubmit={handleConfirmPayment} className="space-y-3.5 text-xs p-1">
            {/* Amount Banner */}
            <div className="bg-emerald-50 border-2 border-emerald-400 rounded-lg p-3.5 text-center">
              <span className="text-[11px] text-emerald-800 uppercase font-bold tracking-wider block">
                {t("Net Amount to Disburse")}
              </span>
              <div className="text-3xl font-black text-emerald-700 mt-0.5">
                ₹{selectedPayment.netSalary?.toLocaleString("en-IN")}
              </div>
              <span className="text-[10px] text-emerald-600 italic block mt-1">
                {numberToIndianWords(selectedPayment.netSalary || 0)}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Payment Disbursement Date")} <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={payForm.paymentDate}
                onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                  {t("Payment Mode")} <span className="text-red-500">*</span>
                </label>
                <Select
                  value={payForm.paymentMethod}
                  onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                >
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                  <option value="UPI">UPI</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </Select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                  {t("Transaction Ref / Cheque #")}
                </label>
                <Input
                  value={payForm.transactionReference}
                  onChange={(e) => setPayForm({ ...payForm, transactionReference: e.target.value })}
                  placeholder="e.g. UTR-12345678"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">{t("Remarks / Notes")}</label>
              <Input
                value={payForm.paymentRemarks}
                onChange={(e) => setPayForm({ ...payForm, paymentRemarks: e.target.value })}
                placeholder="Optional remarks"
              />
            </div>

            {/* Crucial Note about Automatic Expense Integration */}
            <div className="bg-purple-50 border border-purple-200 rounded p-2.5 text-purple-900 text-[11px] flex items-start gap-2">
              <Icon name="fa-info-circle text-purple-600 mt-0.5" />
              <span>
                <strong>{t("Automatic Expense Integration:")}</strong>{" "}
                {t(
                  "Confirming this salary disbursement will immediately record a linked Expense Voucher in the Accounting module under 'Staff Salaries & Payroll'."
                )}
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
              <Button variant="secondary" onClick={() => setPayModalOpen(false)}>
                {t("Cancel")}
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={actionLoading}
                className="bg-[#1ab394] hover:bg-[#18a689] text-white font-bold"
              >
                {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : <Icon name="fa-check mr-1" />}
                <span>{t("Confirm & Disburse Salary")}</span>
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================================= */}
      {/* MODAL: OFFICIAL PAYSLIP VIEW & PRINT                                      */}
      {/* ========================================================================= */}
      {viewingPayslip && (
        <Modal
          isOpen={payslipModalOpen}
          onClose={() => setPayslipModalOpen(false)}
          title={`${t("Salary Payslip")} — ${viewingPayslip.payslipNo}`}
          maxWidthClass="max-w-2xl"
        >
          <div className="space-y-3.5 text-xs">
            <div className="flex justify-end gap-2 pb-2 border-b border-[#eee]">
              <Button variant="primary" onClick={() => window.print()} className="inline-flex items-center gap-1.5 text-xs">
                <Icon name="fa-print" /> <span>{t("Print Payslip")}</span>
              </Button>
              <Button variant="secondary" onClick={() => setPayslipModalOpen(false)} className="text-xs">
                {t("Close")}
              </Button>
            </div>

            <div className="bg-white p-5 border border-slate-300 rounded text-slate-800">
              <div className="text-center pb-2 border-b-2 border-slate-800 mb-2">
                <h2 className="text-lg font-bold text-slate-900 uppercase m-0">KanakLabs School</h2>
                <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  SALARY PAYMENT VOUCHER SLIP
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-2 bg-slate-50 rounded mb-3 text-xs">
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Staff Name")}</span>
                  <span className="font-bold text-slate-900">{viewingPayslip.staffName}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Payslip #")}</span>
                  <span className="font-mono font-bold text-teal">{viewingPayslip.payslipNo}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Pay Period")}</span>
                  <span className="font-semibold text-slate-800">{viewingPayslip.month} {viewingPayslip.year}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Net Disbursed")}</span>
                  <span className="font-black text-emerald-700">₹{viewingPayslip.netSalary?.toLocaleString("en-IN")}</span>
                </div>
                {viewingPayslip.expenseVoucherNo && (
                  <div className="col-span-2">
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Linked Expense Voucher")}</span>
                    <span className="font-mono text-purple-700 font-bold">{viewingPayslip.expenseVoucherNo}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center p-3 bg-emerald-50 border border-emerald-300 rounded font-bold">
                <span>{t("Total Net Paid")}:</span>
                <span className="text-xl text-emerald-700">₹{viewingPayslip.netSalary?.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export const PayrollMakePaymentsPage = withPageLoader(PayrollMakePaymentsPageBase, {
  skeleton: "table",
  titleKey: "Make Payment",
  iconName: "fa-credit-card",
  hasAvatar: false,
  columns: 7,
  displayName: "PayrollMakePaymentsPage",
});
