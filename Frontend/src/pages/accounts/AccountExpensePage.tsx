import React, { useEffect, useState, useMemo } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Modal } from "../../components/ui/Modal";
import { Spinner } from "../../components/ui/Spinner";
import { dataService } from "../../services/dataService";
import { authService } from "../../services/authService";
import { useLanguage } from "../../context/LanguageContext";
import { useAlert } from "../../context/AlertContext";
import type {
  ExpenseLedger,
  ExpenseLedgerSummary,
  ExpenseItem,
  LedgerCategory,
  LedgerStatement,
} from "../../types";
import { ExpenseVoucherModal } from "../../components/accounts/ExpenseVoucherModal";
import {
  type ExportColumn,
  exportExcelWithImages,
  exportPdfWithImages,
  handleExportCsv,
  handleCopyToClipboard,
} from "../../Utils/exportService";

const CATEGORIES: LedgerCategory[] = [
  "Operational",
  "Administrative",
  "Academic",
  "Infrastructure & Maintenance",
  "Transport & Fuel",
  "Sports & Activities",
  "Events & Functions",
  "Taxes & Legal",
  "Miscellaneous",
];

const PRESET_SCHOOL_LEDGERS = [
  { code: "LEDG-UTIL", name: "Electricity & Utilities", category: "Operational" as LedgerCategory, budget: 60000, description: "Monthly school electricity, water, and power utility bills" },
  { code: "LEDG-STAT", name: "Office Stationery & Paper", category: "Administrative" as LedgerCategory, budget: 25000, description: "Printer ink, paper, files, registers, and office stationery" },
  { code: "LEDG-FUEL", name: "Transport, Fuel & Fleet", category: "Transport & Fuel" as LedgerCategory, budget: 120000, description: "School bus diesel/petrol, vehicle servicing, and fitness" },
  { code: "LEDG-MAIN", name: "Building & Infra Maintenance", category: "Infrastructure & Maintenance" as LedgerCategory, budget: 80000, description: "Civil repair, electrical repair, painting, and plumbing" },
  { code: "LEDG-LAB", name: "Science Lab Supplies & Reagents", category: "Academic" as LedgerCategory, budget: 40000, description: "Physics, Chemistry, and Biology lab apparatus & chemicals" },
  { code: "LEDG-LIB", name: "Library Books & Journals", category: "Academic" as LedgerCategory, budget: 30000, description: "New textbook sets, magazines, encyclopedia, and periodicals" },
  { code: "LEDG-SPOR", name: "Sports Gear & Physical Education", category: "Sports & Activities" as LedgerCategory, budget: 35000, description: "Footballs, cricket kits, badminton rackets, and ground upkeep" },
  { code: "LEDG-EVNT", name: "Annual Day & Cultural Events", category: "Events & Functions" as LedgerCategory, budget: 100000, description: "Stage decoration, sound systems, costumes, and catering" },
  { code: "LEDG-EXAM", name: "Examination Printing & Papers", category: "Academic" as LedgerCategory, budget: 45000, description: "Confidential question paper printing, answer sheets, and laminations" },
  { code: "LEDG-CLEN", name: "Sanitation & Cleaning Consumables", category: "Operational" as LedgerCategory, budget: 20000, description: "Floor cleaners, sanitizers, dustbins, and washroom supplies" },
  { code: "LEDG-NET", name: "High-Speed Internet & Telecom", category: "Operational" as LedgerCategory, budget: 24000, description: "Campus fiber broadband, phone lines, and SMS gateway charges" },
  { code: "LEDG-WEL", name: "Staff Welfare & Tea/Refreshments", category: "Miscellaneous" as LedgerCategory, budget: 18000, description: "Daily staff tea/coffee, snacks, and official meeting refreshments" },
];

export function AccountExpensePage() {
  const { t } = useLanguage();
  const { showToast, showAlert } = useAlert();

  // Role validation
  const userRole = (authService.getUserRole() || "Admin").toLowerCase();
  const userName = authService.getUserName() || "Authorized Staff";
  const isAuthorized = userRole === "admin" || userRole === "administrator" || userRole === "accountant";

  // Active view tab
  const [activeTab, setActiveTab] = useState<"ledgers" | "expenses">("ledgers");

  // Loading states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Data states
  const [ledgers, setLedgers] = useState<ExpenseLedger[]>([]);
  const [summary, setSummary] = useState<ExpenseLedgerSummary>({
    totalLedgers: 0,
    totalBudget: 0,
    totalSpent: 0,
    totalRemainingBalance: 0,
  });
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);

  // Filter states
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [ledgerCategoryFilter, setLedgerCategoryFilter] = useState("All");
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState("All");

  const [expenseSearch, setExpenseSearch] = useState("");
  const [expenseLedgerFilter, setExpenseLedgerFilter] = useState("All");
  const [expensePaymentMethodFilter, setExpensePaymentMethodFilter] = useState("All");
  const [expenseStartDate, setExpenseStartDate] = useState("");
  const [expenseEndDate, setExpenseEndDate] = useState("");

  // Export & View Modal states
  const [exportLoading, setExportLoading] = useState(false);
  const [viewingExpense, setViewingExpense] = useState<ExpenseItem | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Modal 1: Single Ledger Create / Edit
  const [singleLedgerModalOpen, setSingleLedgerModalOpen] = useState(false);
  const [editingLedgerId, setEditingLedgerId] = useState<string | null>(null);
  const [ledgerForm, setLedgerForm] = useState<{
    name: string;
    code: string;
    category: LedgerCategory;
    budget: number;
    description: string;
    status: "Active" | "Inactive";
  }>({
    name: "",
    code: "",
    category: "Operational",
    budget: 0,
    description: "",
    status: "Active",
  });

  // Modal 2: Multiple Ledgers Bulk Create
  const [bulkLedgerModalOpen, setBulkLedgerModalOpen] = useState(false);
  const [bulkRows, setBulkRows] = useState<
    Array<{
      code: string;
      name: string;
      category: LedgerCategory;
      budget: number;
      description: string;
    }>
  >([
    { code: "LEDG-01", name: "", category: "Operational", budget: 10000, description: "" },
    { code: "LEDG-02", name: "", category: "Administrative", budget: 15000, description: "" },
  ]);

  // Modal 3: View Ledger Passbook / Statement
  const [passbookModalOpen, setPassbookModalOpen] = useState(false);
  const [statementData, setStatementData] = useState<LedgerStatement | null>(null);
  const [passbookLoading, setPassbookLoading] = useState(false);

  // Modal 4: Delete Ledger Confirmation
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [ledgerToDelete, setLedgerToDelete] = useState<ExpenseLedger | null>(null);

  // Modal 5: Record / Edit Expense Voucher
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState<{
    ledgerId: string;
    voucherNo: string;
    title: string;
    date: string;
    amount: number;
    paymentMethod: "Cash" | "Cheque" | "Bank Transfer" | "UPI" | "Credit/Debit Card";
    referenceNo: string;
    paidTo: string;
    note: string;
  }>({
    ledgerId: "",
    voucherNo: "",
    title: "",
    date: new Date().toISOString().split("T")[0],
    amount: 0,
    paymentMethod: "Cash",
    referenceNo: "",
    paidTo: "",
    note: "",
  });

  // Fetch all initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [ledgersRes, expensesRes] = await Promise.all([
        dataService.getExpenseLedgers(),
        dataService.getExpenses(),
      ]);

      if (ledgersRes) {
        setLedgers(ledgersRes.ledgers || []);
        setSummary(
          ledgersRes.summary || {
            totalLedgers: 0,
            totalBudget: 0,
            totalSpent: 0,
            totalRemainingBalance: 0,
          }
        );
      }

      if (expensesRes) {
        setExpenses(expensesRes.expenses || []);
      }
    } catch (err: any) {
      console.error("Error fetching expense data:", err);
      showToast(t("Error loading expense data: ") + (err.response?.data?.message || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered Ledgers
  const filteredLedgers = useMemo(() => {
    return ledgers.filter((l) => {
      const matchSearch =
        !ledgerSearch ||
        l.name.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
        l.code.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
        (l.description && l.description.toLowerCase().includes(ledgerSearch.toLowerCase()));

      const matchCategory = ledgerCategoryFilter === "All" || l.category === ledgerCategoryFilter;
      const matchStatus = ledgerStatusFilter === "All" || l.status === ledgerStatusFilter;

      return matchSearch && matchCategory && matchStatus;
    });
  }, [ledgers, ledgerSearch, ledgerCategoryFilter, ledgerStatusFilter]);

  // Filtered Expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchSearch =
        !expenseSearch ||
        e.title.toLowerCase().includes(expenseSearch.toLowerCase()) ||
        e.voucherNo.toLowerCase().includes(expenseSearch.toLowerCase()) ||
        e.paidTo.toLowerCase().includes(expenseSearch.toLowerCase()) ||
        e.ledgerName.toLowerCase().includes(expenseSearch.toLowerCase());

      const matchLedger = expenseLedgerFilter === "All" || String(e.ledgerId) === expenseLedgerFilter;
      const matchMethod = expensePaymentMethodFilter === "All" || e.paymentMethod === expensePaymentMethodFilter;

      // Date Range Filter
      const expDate = e.date ? e.date.split("T")[0] : "";
      const matchStartDate = !expenseStartDate || (expDate >= expenseStartDate);
      const matchEndDate = !expenseEndDate || (expDate <= expenseEndDate);

      return matchSearch && matchLedger && matchMethod && matchStartDate && matchEndDate;
    });
  }, [expenses, expenseSearch, expenseLedgerFilter, expensePaymentMethodFilter, expenseStartDate, expenseEndDate]);

  // Total debited amount for current filtered expense vouchers
  const filteredTotalAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [filteredExpenses]);

  // Date range presets helper
  const setQuickDateRange = (preset: "today" | "thisMonth" | "clear") => {
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    if (preset === "today") {
      setExpenseStartDate(todayStr);
      setExpenseEndDate(todayStr);
    } else if (preset === "thisMonth") {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
        .toISOString()
        .split("T")[0];
      setExpenseStartDate(firstDay);
      setExpenseEndDate(todayStr);
    } else {
      setExpenseStartDate("");
      setExpenseEndDate("");
    }
  };

  // Export Expenses using existing exportService module
  const expenseExportColumns: ExportColumn[] = [
    { header: "Voucher No", accessorKey: "voucherNo" },
    { header: "Date", accessorKey: "date" },
    { header: "Ledger Head", accessorKey: "ledgerName" },
    { header: "Expense Title", accessorKey: "title" },
    { header: "Paid To", accessorKey: "paidTo" },
    { header: "Payment Mode", accessorKey: "paymentMethod" },
    { header: "Reference No", accessorKey: "referenceNo" },
    { header: "Amount", accessorKey: "amount" },
    { header: "Notes", accessorKey: "note" },
  ];

  const handleExportExpenses = async (format: "excel" | "pdf" | "csv" | "copy") => {
    if (filteredExpenses.length === 0) {
      showToast(t("No expense vouchers available to export for selected filters"), "warning");
      return;
    }

    const dateSuffix =
      expenseStartDate || expenseEndDate
        ? `_${expenseStartDate || "Start"}_to_${expenseEndDate || "Today"}`
        : "";
    const filename = `Expense_Vouchers${dateSuffix}`;

    const preparedData = filteredExpenses.map((exp, idx) => ({
      sno: idx + 1,
      voucherNo: exp.voucherNo,
      date: exp.date ? exp.date.split("T")[0] : "-",
      ledgerName: exp.ledgerName,
      title: exp.title,
      paidTo: exp.paidTo,
      paymentMethod: exp.paymentMethod,
      referenceNo: exp.referenceNo || "-",
      amount: exp.amount,
      note: exp.note || "-",
    }));

    if (format === "copy") {
      handleCopyToClipboard(preparedData, expenseExportColumns);
      showToast(t("Expense vouchers copied to clipboard!"), "success");
      return;
    }

    setExportLoading(true);
    try {
      if (format === "csv") {
        handleExportCsv(preparedData, expenseExportColumns, filename);
        showToast(t("Expense vouchers exported to CSV!"), "success");
      } else if (format === "excel") {
        try {
          await exportExcelWithImages(preparedData, expenseExportColumns, filename);
          showToast(t("Expense vouchers exported to Excel!"), "success");
        } catch (excelErr) {
          console.warn("Excel export fallback to CSV:", excelErr);
          handleExportCsv(preparedData, expenseExportColumns, filename);
          showToast(t("Excel exported as CSV"), "info");
        }
      } else if (format === "pdf") {
        try {
          await exportPdfWithImages(preparedData, expenseExportColumns, filename);
          showToast(t("Expense vouchers exported to PDF!"), "success");
        } catch (pdfErr) {
          console.warn("PDF export fallback to CSV:", pdfErr);
          handleExportCsv(preparedData, expenseExportColumns, filename);
          showToast(t("PDF exported as CSV"), "info");
        }
      }
    } catch (err: any) {
      showToast(err.message || t("Export failed"), "error");
    } finally {
      setExportLoading(false);
    }
  };

  const handleOpenViewExpense = (expense: ExpenseItem) => {
    setViewingExpense(expense);
    setViewModalOpen(true);
  };

  // Handlers for Single Ledger
  const handleOpenCreateLedger = () => {
    setEditingLedgerId(null);
    const nextCode = `LEDG-${String(ledgers.length + 1).padStart(3, "0")}`;
    setLedgerForm({
      name: "",
      code: nextCode,
      category: "Operational",
      budget: 0,
      description: "",
      status: "Active",
    });
    setSingleLedgerModalOpen(true);
  };

  const handleOpenEditLedger = (ledger: ExpenseLedger) => {
    setEditingLedgerId(ledger.id);
    setLedgerForm({
      name: ledger.name,
      code: ledger.code,
      category: ledger.category,
      budget: ledger.budget,
      description: ledger.description || "",
      status: ledger.status,
    });
    setSingleLedgerModalOpen(true);
  };

  const handleSaveSingleLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) {
      showAlert(t("Permission Denied: Only Admin and Accountant roles can manage ledgers."), "warning");
      return;
    }
    if (!ledgerForm.name.trim()) {
      showToast(t("Ledger name is required"), "warning");
      return;
    }
    if (!ledgerForm.code.trim()) {
      showToast(t("Ledger code is required"), "warning");
      return;
    }

    setActionLoading(true);
    try {
      if (editingLedgerId) {
        await dataService.updateExpenseLedger(editingLedgerId, ledgerForm);
        showToast(t("Ledger updated successfully!"), "success");
      } else {
        await dataService.createExpenseLedger(ledgerForm);
        showToast(t("New Ledger created successfully!"), "success");
      }
      setSingleLedgerModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving ledger"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for Multiple Ledgers Bulk Create
  const handleOpenBulkModal = () => {
    const startNum = ledgers.length + 1;
    setBulkRows([
      { code: `LEDG-${String(startNum).padStart(3, "0")}`, name: "", category: "Operational", budget: 20000, description: "" },
      { code: `LEDG-${String(startNum + 1).padStart(3, "0")}`, name: "", category: "Administrative", budget: 15000, description: "" },
      { code: `LEDG-${String(startNum + 2).padStart(3, "0")}`, name: "", category: "Academic", budget: 30000, description: "" },
    ]);
    setBulkLedgerModalOpen(true);
  };

  const handleAddBulkRow = () => {
    const nextCode = `LEDG-${String(ledgers.length + bulkRows.length + 1).padStart(3, "0")}`;
    setBulkRows((prev) => [
      ...prev,
      { code: nextCode, name: "", category: "Operational", budget: 10000, description: "" },
    ]);
  };

  const handleRemoveBulkRow = (index: number) => {
    if (bulkRows.length <= 1) {
      showToast(t("At least one row is required"), "warning");
      return;
    }
    setBulkRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateBulkRow = (index: number, field: string, value: any) => {
    setBulkRows((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleLoadSchoolPresets = () => {
    const existingCodes = new Set(ledgers.map((l) => l.code.toUpperCase()));
    const existingNames = new Set(ledgers.map((l) => l.name.toLowerCase()));

    const availablePresets = PRESET_SCHOOL_LEDGERS.filter(
      (p) => !existingCodes.has(p.code.toUpperCase()) && !existingNames.has(p.name.toLowerCase())
    );

    if (availablePresets.length === 0) {
      showToast(t("All 12 standard school presets are already loaded!"), "info");
      return;
    }

    setBulkRows(
      availablePresets.map((p) => ({
        code: p.code,
        name: p.name,
        category: p.category,
        budget: p.budget,
        description: p.description,
      }))
    );
    showToast(t(`${availablePresets.length} School Ledger Presets loaded into table!`), "success");
  };

  const handleSaveBulkLedgers = async () => {
    if (!isAuthorized) {
      showAlert(t("Permission Denied: Only Admin and Accountant roles can create ledgers."), "warning");
      return;
    }

    for (let i = 0; i < bulkRows.length; i++) {
      const row = bulkRows[i];
      if (!row.name.trim()) {
        showToast(t(`Row ${i + 1}: Ledger Name is required`), "warning");
        return;
      }
      if (!row.code.trim()) {
        showToast(t(`Row ${i + 1}: Ledger Code is required`), "warning");
        return;
      }
    }

    setActionLoading(true);
    try {
      const res = await dataService.createBulkExpenseLedgers(bulkRows);
      showToast(t(`Successfully created ${res.count || bulkRows.length} Ledgers!`), "success");
      setBulkLedgerModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error creating bulk ledgers"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for View Passbook Statement
  const handleOpenPassbook = async (ledger: ExpenseLedger) => {
    setPassbookLoading(true);
    setPassbookModalOpen(true);
    try {
      const data = await dataService.getExpenseLedgerStatement(ledger.id);
      setStatementData(data);
    } catch (err: any) {
      showToast(t("Error loading passbook statement: ") + (err.response?.data?.message || err.message), "error");
    } finally {
      setPassbookLoading(false);
    }
  };

  // Handlers for Delete Ledger
  const handleOpenDelete = (ledger: ExpenseLedger) => {
    setLedgerToDelete(ledger);
    setDeleteModalOpen(true);
  };

  const handleConfirmDeleteLedger = async () => {
    if (!ledgerToDelete) return;

    if (ledgerToDelete.transactionCount > 0) {
      showAlert(
        t(
          `Accounting Protection: This ledger has ${ledgerToDelete.transactionCount} recorded expense transactions. It cannot be deleted until all transactions are cleared or reassigned to protect audit history.`
        ),
        "warning"
      );
      return;
    }

    setActionLoading(true);
    try {
      await dataService.deleteExpenseLedger(ledgerToDelete.id);
      showToast(t("Ledger deleted successfully!"), "success");
      setDeleteModalOpen(false);
      setLedgerToDelete(null);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error deleting ledger"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for Recording / Editing Expense Vouchers
  const handleOpenRecordExpense = (preselectedLedgerId?: string) => {
    setEditingExpenseId(null);
    const targetLedgerId = preselectedLedgerId || (ledgers.length > 0 ? ledgers[0].id : "");
    setExpenseForm({
      ledgerId: targetLedgerId,
      voucherNo: "",
      title: "",
      date: new Date().toISOString().split("T")[0],
      amount: 0,
      paymentMethod: "Cash",
      referenceNo: "",
      paidTo: "",
      note: "",
    });
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: ExpenseItem) => {
    setEditingExpenseId(expense.id);
    setExpenseForm({
      ledgerId: expense.ledgerId,
      voucherNo: expense.voucherNo,
      title: expense.title,
      date: expense.date,
      amount: expense.amount,
      paymentMethod: expense.paymentMethod,
      referenceNo: expense.referenceNo || "",
      paidTo: expense.paidTo,
      note: expense.note || "",
    });
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) {
      showAlert(t("Permission Denied: Only Admin and Accountant roles can record expenses."), "warning");
      return;
    }
    if (!expenseForm.ledgerId) {
      showToast(t("Please select an Expense Ledger"), "warning");
      return;
    }
    if (!expenseForm.title.trim()) {
      showToast(t("Expense Title is required"), "warning");
      return;
    }
    if (!expenseForm.amount || expenseForm.amount <= 0) {
      showToast(t("Please enter a valid amount greater than 0"), "warning");
      return;
    }
    if (!expenseForm.paidTo.trim()) {
      showToast(t("Payee / Vendor name is required"), "warning");
      return;
    }

    setActionLoading(true);
    try {
      if (editingExpenseId) {
        await dataService.updateExpense(editingExpenseId, expenseForm);
        showToast(t("Expense voucher updated successfully!"), "success");
      } else {
        await dataService.createExpense(expenseForm);
        showToast(t("Expense voucher recorded successfully!"), "success");
      }
      setExpenseModalOpen(false);
      fetchData();

      if (statementData && statementData.ledger.id === expenseForm.ledgerId) {
        const updatedStatement = await dataService.getExpenseLedgerStatement(expenseForm.ledgerId);
        setStatementData(updatedStatement);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving expense"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteExpense = async (expense: ExpenseItem) => {
    if (!isAuthorized) {
      showAlert(t("Permission Denied: Only Admin and Accountant roles can delete expense vouchers."), "warning");
      return;
    }
    if (!window.confirm(t(`Are you sure you want to delete expense voucher '${expense.voucherNo}'?`))) {
      return;
    }

    try {
      await dataService.deleteExpense(expense.id);
      showToast(t("Expense voucher deleted!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error deleting expense"), "error");
    }
  };

  return (
    <DashboardLayout>
      <PageHeaderBar
        titleKey="Expense & Ledger Management"
        iconName="fa-calculator"
        breadcrumbLabel="Expense"
      />

      <div className="p-5 bg-bodyBg space-y-5">
        {/* Top Header & Role Indicator Card (Compatible with Inilab UI) */}
        <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-bold text-[#444] m-0">
                {t("Expense Accounts & Ledger Books")}
              </h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                {t("Financial Control")}
              </span>
            </div>
            <p className="text-[12px] text-gray-500 m-0">
              {t("Manage school expenditure accounts, record debit vouchers, and audit ledger passbooks.")}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">{t("Operator:")}</span>
            <span className="text-xs font-bold text-gray-700 px-3 py-1 bg-gray-100 rounded border border-[#dfe6e9] flex items-center gap-1.5 capitalize">
              <Icon name="fa-user-circle" className="text-teal" />
              {userRole} ({userName})
            </span>
          </div>
        </div>

        {/* Top Operational Metrics Bar (Standard Inilab Card Pattern) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded">
              <Icon name="fa-list-alt" className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Total Ledgers")}</span>
              <strong className="text-lg font-bold text-[#333]">{summary.totalLedgers} {t("Heads")}</strong>
            </div>
          </div>

          <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className="p-3 bg-purple-50 text-purple-600 rounded">
              <Icon name="fa-calculator" className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Total Budget")}</span>
              <strong className="text-lg font-bold text-[#333]">₹{summary.totalBudget.toLocaleString()}</strong>
            </div>
          </div>

          <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className="p-3 bg-rose-50 text-rose-600 rounded">
              <Icon name="fa-credit-card" className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Total Spent")}</span>
              <strong className="text-lg font-bold text-red-600">₹{summary.totalSpent.toLocaleString()}</strong>
            </div>
          </div>

          <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded">
              <Icon name="fa-check-circle" className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Net Balance")}</span>
              <strong className="text-lg font-bold text-green-700">₹{summary.totalRemainingBalance.toLocaleString()}</strong>
            </div>
          </div>
        </div>

        {/* Tab Navigation (Standard Inilab Tabs) */}
        <div className="flex border-b border-[#ddd] bg-white rounded-t px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("ledgers")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "ledgers"
                ? "border-teal text-teal font-extrabold bg-blue-50/50 rounded-t"
                : "border-transparent text-gray-600 hover:text-dark"
            }`}
          >
            <Icon name="fa-book" />
            <span>{t("Expense Ledgers")}</span>
            <span className="ml-1 px-2 py-0.2 rounded-full text-[10px] bg-blue-100 text-blue-800 font-bold">
              {ledgers.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("expenses")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "expenses"
                ? "border-teal text-teal font-extrabold bg-blue-50/50 rounded-t"
                : "border-transparent text-gray-600 hover:text-dark"
            }`}
          >
            <Icon name="fa-file-text-o" />
            <span>{t("Expense Vouchers")}</span>
            <span className="ml-1 px-2 py-0.2 rounded-full text-[10px] bg-gray-200 text-gray-700 font-bold">
              {expenses.length}
            </span>
          </button>
        </div>

        {/* TAB 1: EXPENSE LEDGERS */}
        {activeTab === "ledgers" && (
          <div className="space-y-4">
            {/* Filter & Action Bar */}
            <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="w-full sm:w-64">
                  <Input
                    placeholder={t("Search by name, code, notes...")}
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                  />
                </div>

                <div className="w-full sm:w-48">
                  <Select
                    value={ledgerCategoryFilter}
                    onChange={(e) => setLedgerCategoryFilter(e.target.value)}
                  >
                    <option value="All">{t("All Categories")}</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="w-full sm:w-36">
                  <Select
                    value={ledgerStatusFilter}
                    onChange={(e) => setLedgerStatusFilter(e.target.value)}
                  >
                    <option value="All">{t("All Statuses")}</option>
                    <option value="Active">{t("Active")}</option>
                    <option value="Inactive">{t("Inactive")}</option>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Create Multiple Ledgers Button */}
                <Button
                  variant="primary"
                  onClick={handleOpenBulkModal}
                  className="inline-flex items-center gap-1.5"
                >
                  <Icon name="fa-bolt" /> {t("Create Multiple Ledgers")}
                </Button>

                {/* Single Ledger Button */}
                <Button
                  variant="success"
                  onClick={handleOpenCreateLedger}
                  className="inline-flex items-center gap-1.5"
                >
                  <Icon name="fa-plus" /> {t("New Ledger")}
                </Button>

                {/* Refresh */}
                <button
                  type="button"
                  onClick={fetchData}
                  disabled={loading}
                  className="p-2 text-gray-600 hover:text-dark hover:bg-gray-100 rounded border border-[#dfe6e9] transition-colors cursor-pointer"
                  title={t("Refresh data")}
                >
                  <Icon name={loading ? "fa-spinner fa-spin" : "fa-refresh"} />
                </button>
              </div>
            </div>

            {/* Ledgers Table */}
            <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3.5 flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[#444] m-0">
                  {t("Ledger Accounts List")} ({filteredLedgers.length})
                </h3>
              </div>

              {loading ? (
                <div className="p-12 text-center">
                  <Spinner size="lg" />
                </div>
              ) : filteredLedgers.length === 0 ? (
                <div className="p-12 text-center text-gray-500 italic">
                  {t("No expense ledgers found in database.")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-4 py-3 border-r border-[#eee]">#</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Ledger Code")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Ledger Name")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Category")}</th>
                        <th className="px-4 py-3 border-r border-[#eee] text-right">{t("Budget (₹)")}</th>
                        <th className="px-4 py-3 border-r border-[#eee] text-right">{t("Spent (₹)")}</th>
                        <th className="px-4 py-3 border-r border-[#eee] text-right">{t("Balance (₹)")}</th>
                        <th className="px-4 py-3 border-r border-[#eee] text-center">{t("Status")}</th>
                        <th className="px-4 py-3 border-r border-[#eee] text-center">{t("Vouchers")}</th>
                        <th className="px-4 py-3 text-center">{t("Actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLedgers.map((l, idx) => (
                        <tr key={l.id} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                          <td className="px-4 py-3 border-r border-[#eee]">{idx + 1}</td>
                          <td className="px-4 py-3 border-r border-[#eee] font-mono font-bold text-teal">
                            {l.code}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] font-medium text-[#333]">
                            <div>{l.name}</div>
                            {l.description && (
                              <div className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{l.description}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-gray-600">
                            {l.category}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-right font-semibold text-[#333]">
                            ₹{l.budget.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-right font-bold text-red-600">
                            ₹{l.totalSpent.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-right font-bold text-green-700">
                            ₹{l.remainingBalance.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-center">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${
                                l.status === "Active"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {l.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-center font-bold text-gray-700">
                            {l.transactionCount}
                          </td>
                          <td className="px-4 py-3 text-center space-x-1 whitespace-nowrap">
                            {/* View Passbook */}
                            <button
                              type="button"
                              title={t("View Ledger Passbook & Statement")}
                              onClick={() => handleOpenPassbook(l)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors cursor-pointer"
                            >
                              <Icon name="fa-eye" className="text-sm" />
                            </button>

                            {/* Edit */}
                            <button
                              type="button"
                              title={t("Edit Ledger")}
                              onClick={() => handleOpenEditLedger(l)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer"
                            >
                              <Icon name="fa-pencil" className="text-sm" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              title={t("Delete Ledger")}
                              onClick={() => handleOpenDelete(l)}
                              className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded transition-colors cursor-pointer"
                            >
                              <Icon name="fa-trash-o" className="text-sm" />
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
        )}

        {/* TAB 2: EXPENSE VOUCHERS */}
        {activeTab === "expenses" && (
          <div className="space-y-4">
            {/* Filter & Action Bar */}
            <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-sm space-y-3">
              {/* Row 1: Search, Ledger, Payment Method, Record Button */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="w-full sm:w-64">
                    <Input
                      placeholder={t("Search by voucher #, title, payee...")}
                      value={expenseSearch}
                      onChange={(e) => setExpenseSearch(e.target.value)}
                    />
                  </div>

                  <div className="w-full sm:w-56">
                    <Select
                      value={expenseLedgerFilter}
                      onChange={(e) => setExpenseLedgerFilter(e.target.value)}
                    >
                      <option value="All">{t("All Ledgers")}</option>
                      {ledgers.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="w-full sm:w-44">
                    <Select
                      value={expensePaymentMethodFilter}
                      onChange={(e) => setExpensePaymentMethodFilter(e.target.value)}
                    >
                      <option value="All">{t("All Payment Modes")}</option>
                      <option value="Cash">Cash</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="UPI">UPI</option>
                      <option value="Credit/Debit Card">Card</option>
                    </Select>
                  </div>
                </div>

                <div>
                  <Button
                    variant="primary"
                    onClick={() => handleOpenRecordExpense()}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Icon name="fa-plus" /> {t("Record New Voucher")}
                  </Button>
                </div>
              </div>

              {/* Row 2: Date Range Filter & Export Toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#f0f0f0]">
                {/* Date Range Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-gray-600 flex items-center gap-1">
                    <Icon name="fa-calendar" className="text-teal" />
                    <span>{t("Date Range:")}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-gray-500">{t("From")}:</span>
                    <input
                      type="date"
                      value={expenseStartDate}
                      onChange={(e) => setExpenseStartDate(e.target.value)}
                      className="px-2 py-1 text-xs border border-[#dfe6e9] rounded bg-white focus:outline-none focus:border-teal"
                      title={t("From Date")}
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-gray-500">{t("To")}:</span>
                    <input
                      type="date"
                      value={expenseEndDate}
                      onChange={(e) => setExpenseEndDate(e.target.value)}
                      className="px-2 py-1 text-xs border border-[#dfe6e9] rounded bg-white focus:outline-none focus:border-teal"
                      title={t("To Date")}
                    />
                  </div>

                  {/* Preset Pills */}
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      type="button"
                      onClick={() => setQuickDateRange("today")}
                      className="px-2 py-0.5 text-[11px] font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 rounded border border-[#ddd] transition-colors cursor-pointer"
                    >
                      {t("Today")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickDateRange("thisMonth")}
                      className="px-2 py-0.5 text-[11px] font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 rounded border border-[#ddd] transition-colors cursor-pointer"
                    >
                      {t("This Month")}
                    </button>
                    {(expenseStartDate || expenseEndDate) && (
                      <button
                        type="button"
                        onClick={() => setQuickDateRange("clear")}
                        className="px-2 py-0.5 text-[11px] font-semibold bg-red-50 hover:bg-red-100 text-red-600 rounded border border-red-200 transition-colors cursor-pointer flex items-center gap-1"
                        title={t("Clear date range filter")}
                      >
                        <Icon name="fa-times" />
                        <span>{t("Clear")}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Export Buttons using existing exportService */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500 hidden sm:inline">
                    {t("Export:")}
                  </span>
                  <div className="flex items-center border border-[#d2d6de] rounded overflow-hidden text-xs bg-white shadow-2xs">
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("excel")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-[#f0f9f4] border-r border-[#d2d6de] text-emerald-700 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title={t("Export to Excel (.xlsx)")}
                    >
                      <Icon name="fa-file-excel-o" />
                      <span>{t("Excel")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("pdf")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-[#fef2f2] border-r border-[#d2d6de] text-rose-700 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title={t("Export to PDF document")}
                    >
                      <Icon name="fa-file-pdf-o" />
                      <span>{t("PDF")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("csv")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-gray-100 border-r border-[#d2d6de] text-gray-700 font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title={t("Export to CSV")}
                    >
                      <Icon name="fa-file-text-o" />
                      <span>{t("CSV")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("copy")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-gray-100 text-gray-700 font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      title={t("Copy table data to clipboard")}
                    >
                      <Icon name="fa-copy" />
                      <span>{t("Copy")}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Expenses Table */}
            <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-[#444] m-0 flex items-center gap-2">
                  <span>{t("Expense Vouchers List")}</span>
                  <span className="text-xs font-normal text-gray-500">
                    ({filteredExpenses.length} {filteredExpenses.length === 1 ? t("voucher") : t("vouchers")})
                  </span>
                </h3>

                {filteredExpenses.length > 0 && (
                  <div className="text-xs text-gray-600 font-medium bg-white px-3 py-1 rounded border border-[#e1e1e1]">
                    {t("Filtered Total")}:{" "}
                    <strong className="text-red-600 font-bold">
                      ₹{filteredTotalAmount.toLocaleString("en-IN")}
                    </strong>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="p-12 text-center">
                  <Spinner size="lg" />
                </div>
              ) : filteredExpenses.length === 0 ? (
                <div className="p-12 text-center text-gray-500 italic">
                  {t("No expense vouchers recorded in database.")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-4 py-3 border-r border-[#eee]">#</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Voucher No")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Date")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Ledger Head")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Expense Title")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Paid To")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Mode / Ref")}</th>
                        <th className="px-4 py-3 border-r border-[#eee] text-right">{t("Amount (₹)")}</th>
                        <th className="px-4 py-3 text-center">{t("Actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredExpenses.map((exp, idx) => (
                        <tr key={exp.id} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                          <td className="px-4 py-3 border-r border-[#eee]">{idx + 1}</td>
                          <td className="px-4 py-3 border-r border-[#eee] font-mono font-bold text-teal">
                            {exp.voucherNo}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-gray-600">
                            {exp.date}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] font-semibold text-[#333]">
                            {exp.ledgerName}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-[#333]">
                            <div className="font-medium">{exp.title}</div>
                            {exp.note && (
                              <div className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{exp.note}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-gray-700">
                            {exp.paidTo}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-xs text-gray-600">
                            <span>{exp.paymentMethod}</span>
                            {exp.referenceNo && (
                              <span className="block text-[11px] text-gray-400 font-mono">Ref: {exp.referenceNo}</span>
                            )}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-right font-bold text-red-600">
                            ₹{exp.amount.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-center space-x-1 whitespace-nowrap">
                            {/* View Voucher / Print Preview */}
                            <button
                              type="button"
                              title={t("View Voucher & Print Preview")}
                              onClick={() => handleOpenViewExpense(exp)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors cursor-pointer"
                            >
                              <Icon name="fa-eye" className="text-sm" />
                            </button>
                            <button
                              type="button"
                              title={t("Edit Voucher")}
                              onClick={() => handleOpenEditExpense(exp)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer"
                            >
                              <Icon name="fa-pencil" className="text-sm" />
                            </button>
                            <button
                              type="button"
                              title={t("Delete Voucher")}
                              onClick={() => handleDeleteExpense(exp)}
                              className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded transition-colors cursor-pointer"
                            >
                              <Icon name="fa-trash-o" className="text-sm" />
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
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: CREATE MULTIPLE LEDGERS (BATCH CREATION / PRESETS)                */}
      {/* ========================================================================= */}
      <Modal
        isOpen={bulkLedgerModalOpen}
        onClose={() => setBulkLedgerModalOpen(false)}
        title={t("Create Multiple Expense Ledgers")}
        maxWidthClass="max-w-4xl"
      >
        <div className="space-y-4">
          <div className="p-3 bg-[#fcfcfc] border border-[#e1e1e1] rounded-[3px] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-[#444] m-0">{t("Batch Multi-Row Ledger Creator")}</h4>
              <p className="text-[11px] text-gray-500 m-0">
                {t("Enter multiple ledger heads below or load all 12 standard school expenditure categories automatically.")}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadSchoolPresets}
              className="inline-flex items-center gap-1.5"
            >
              <Icon name="fa-magic" />
              <span>{t("Load 12 School Presets")}</span>
            </Button>
          </div>

          <div className="overflow-x-auto border border-[#e1e1e1] rounded-[3px] max-h-[380px] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#f9f9f9] text-[#444] font-semibold sticky top-0 border-b border-[#e1e1e1]">
                <tr>
                  <th className="px-3 py-2 border-r border-[#eee] w-8">#</th>
                  <th className="px-3 py-2 border-r border-[#eee] w-28">{t("Code *")}</th>
                  <th className="px-3 py-2 border-r border-[#eee] w-48">{t("Ledger Name *")}</th>
                  <th className="px-3 py-2 border-r border-[#eee] w-40">{t("Category *")}</th>
                  <th className="px-3 py-2 border-r border-[#eee] w-28 text-right">{t("Budget (₹)")}</th>
                  <th className="px-3 py-2 border-r border-[#eee]">{t("Description")}</th>
                  <th className="px-3 py-2 text-center w-10">{t("Del")}</th>
                </tr>
              </thead>
              <tbody>
                {bulkRows.map((row, idx) => (
                  <tr key={idx} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                    <td className="px-3 py-2 border-r border-[#eee] text-gray-400 font-mono">{idx + 1}</td>
                    <td className="px-2 py-1.5 border-r border-[#eee]">
                      <input
                        type="text"
                        value={row.code}
                        onChange={(e) => handleUpdateBulkRow(idx, "code", e.target.value.toUpperCase())}
                        placeholder="LEDG-001"
                        className="w-full px-2 py-1 text-xs border border-[#dfe6e9] rounded font-mono uppercase focus:outline-none focus:border-teal"
                      />
                    </td>
                    <td className="px-2 py-1.5 border-r border-[#eee]">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => handleUpdateBulkRow(idx, "name", e.target.value)}
                        placeholder="e.g. Science Lab Supplies"
                        className="w-full px-2 py-1 text-xs border border-[#dfe6e9] rounded focus:outline-none focus:border-teal font-medium"
                      />
                    </td>
                    <td className="px-2 py-1.5 border-r border-[#eee]">
                      <select
                        value={row.category}
                        onChange={(e) => handleUpdateBulkRow(idx, "category", e.target.value)}
                        className="w-full px-2 py-1 text-xs border border-[#dfe6e9] rounded focus:outline-none focus:border-teal bg-white"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-1.5 border-r border-[#eee]">
                      <input
                        type="number"
                        min="0"
                        value={row.budget}
                        onChange={(e) => handleUpdateBulkRow(idx, "budget", Number(e.target.value))}
                        className="w-full px-2 py-1 text-xs border border-[#dfe6e9] rounded text-right focus:outline-none focus:border-teal"
                      />
                    </td>
                    <td className="px-2 py-1.5 border-r border-[#eee]">
                      <input
                        type="text"
                        value={row.description}
                        onChange={(e) => handleUpdateBulkRow(idx, "description", e.target.value)}
                        placeholder="Optional note"
                        className="w-full px-2 py-1 text-xs border border-[#dfe6e9] rounded focus:outline-none focus:border-teal"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveBulkRow(idx)}
                        className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                        title={t("Remove row")}
                      >
                        <Icon name="fa-times" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button variant="secondary" size="sm" onClick={handleAddBulkRow} className="cursor-pointer">
              <Icon name="fa-plus" className="mr-1" />
              <span>{t("Add Row")}</span>
            </Button>

            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setBulkLedgerModalOpen(false)}>
                {t("Cancel")}
              </Button>
              <Button
                variant="primary"
                onClick={handleSaveBulkLedgers}
                disabled={actionLoading}
              >
                {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : null}
                <span>{t("Save All Ledgers")} ({bulkRows.length})</span>
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 2: SINGLE LEDGER (CREATE / EDIT)                                    */}
      {/* ========================================================================= */}
      <Modal
        isOpen={singleLedgerModalOpen}
        onClose={() => setSingleLedgerModalOpen(false)}
        title={editingLedgerId ? t("Edit Expense Ledger") : t("Create New Expense Ledger")}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveSingleLedger} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                label={t("Ledger Code")}
                requiredField
                value={ledgerForm.code}
                onChange={(e) => setLedgerForm({ ...ledgerForm, code: e.target.value.toUpperCase() })}
                placeholder="LEDG-ELEC"
              />
            </div>

            <div>
              <Select
                label={t("Status")}
                value={ledgerForm.status}
                onChange={(e) => setLedgerForm({ ...ledgerForm, status: e.target.value as "Active" | "Inactive" })}
              >
                <option value="Active">{t("Active")}</option>
                <option value="Inactive">{t("Inactive")}</option>
              </Select>
            </div>
          </div>

          <div>
            <Input
              label={t("Ledger Name")}
              requiredField
              value={ledgerForm.name}
              onChange={(e) => setLedgerForm({ ...ledgerForm, name: e.target.value })}
              placeholder="e.g. Electricity & Power Utility"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Select
                label={t("Category")}
                requiredField
                value={ledgerForm.category}
                onChange={(e) => setLedgerForm({ ...ledgerForm, category: e.target.value as LedgerCategory })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Input
                label={t("Allocated Budget (₹)")}
                type="number"
                min="0"
                value={ledgerForm.budget}
                onChange={(e) => setLedgerForm({ ...ledgerForm, budget: Number(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-muted uppercase tracking-wider mb-1">
              {t("Description / Notes")}
            </label>
            <textarea
              rows={3}
              value={ledgerForm.description}
              onChange={(e) => setLedgerForm({ ...ledgerForm, description: e.target.value })}
              placeholder="Specify expenditure scope..."
              className="block w-full px-3 py-2 text-[13px] text-dark bg-white border border-[#dfe6e9] rounded shadow-sm focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setSingleLedgerModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button variant="primary" type="submit" disabled={actionLoading}>
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : null}
              {editingLedgerId ? t("Update Ledger") : t("Create Ledger")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 3: VIEW LEDGER PASSBOOK (STATEMENT & TRANSACTIONS)                  */}
      {/* ========================================================================= */}
      <Modal
        isOpen={passbookModalOpen}
        onClose={() => setPassbookModalOpen(false)}
        title={t("Ledger Passbook Statement")}
        maxWidthClass="max-w-4xl"
      >
        {passbookLoading || !statementData ? (
          <div className="p-12 text-center">
            <Spinner size="lg" />
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            {/* Ledger Header Card */}
            <div className="bg-[#fcfcfc] p-4 rounded-[3px] border border-[#e1e1e1] shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-gray-100 text-teal font-bold border border-[#ddd]">
                      {statementData.ledger.code}
                    </span>
                    <h3 className="text-[16px] font-bold text-[#333] m-0">{statementData.ledger.name}</h3>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 m-0">
                    {t("Category:")} {statementData.ledger.category} • {statementData.ledger.description || t("School Expenditure Head")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="export"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Icon name="fa-print" />
                    <span>{t("Print Statement")}</span>
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setPassbookModalOpen(false);
                      handleOpenRecordExpense(statementData.ledger.id);
                    }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Icon name="fa-plus" />
                    <span>{t("Record Expense")}</span>
                  </Button>
                </div>
              </div>

              {/* Statement KPI Balance Strip */}
              <div className="grid grid-cols-4 gap-3 pt-3 text-center">
                <div className="bg-white p-2.5 rounded border border-[#eee]">
                  <span className="text-[11px] text-gray-500 uppercase font-semibold">{t("Allocated Budget")}</span>
                  <div className="text-base font-bold text-[#333] mt-0.5">
                    ₹{statementData.summary.allocatedBudget.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded border border-[#eee]">
                  <span className="text-[11px] text-gray-500 uppercase font-semibold">{t("Total Debited")}</span>
                  <div className="text-base font-bold text-red-600 mt-0.5">
                    ₹{statementData.summary.totalDebited.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded border border-[#eee]">
                  <span className="text-[11px] text-gray-500 uppercase font-semibold">{t("Closing Balance")}</span>
                  <div className="text-base font-bold text-green-700 mt-0.5">
                    ₹{statementData.summary.closingBalance.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded border border-[#eee]">
                  <span className="text-[11px] text-gray-500 uppercase font-semibold">{t("Total Vouchers")}</span>
                  <div className="text-base font-bold text-[#333] mt-0.5">
                    {statementData.summary.totalTransactions}
                  </div>
                </div>
              </div>
            </div>

            {/* Passbook Transactions Table */}
            <div>
              <h4 className="font-bold text-[#444] text-[13px] mb-2 flex items-center gap-1.5">
                <Icon name="fa-list-ul" className="text-teal" />
                <span>{t("Itemized Debit Vouchers")}</span>
              </h4>

              {statementData.transactions.length === 0 ? (
                <div className="p-8 text-center text-gray-400 italic bg-gray-50 border border-[#eee] rounded">
                  {t("No expenses recorded under this ledger yet.")}
                </div>
              ) : (
                <div className="overflow-x-auto border border-[#e1e1e1] rounded-[3px] max-h-[300px] overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#f9f9f9] text-[#444] font-semibold sticky top-0 border-b border-[#e1e1e1]">
                      <tr>
                        <th className="px-3 py-2 border-r border-[#eee]">{t("Date")}</th>
                        <th className="px-3 py-2 border-r border-[#eee]">{t("Voucher No")}</th>
                        <th className="px-3 py-2 border-r border-[#eee]">{t("Expense Title")}</th>
                        <th className="px-3 py-2 border-r border-[#eee]">{t("Payee / Vendor")}</th>
                        <th className="px-3 py-2 border-r border-[#eee]">{t("Mode / Ref")}</th>
                        <th className="px-3 py-2 text-right">{t("Debit Amount (₹)")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statementData.transactions.map((tx) => (
                        <tr key={tx.id} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                          <td className="px-3 py-2 border-r border-[#eee] text-gray-600">{tx.date}</td>
                          <td className="px-3 py-2 border-r border-[#eee] font-mono font-bold text-teal">
                            {tx.voucherNo}
                          </td>
                          <td className="px-3 py-2 border-r border-[#eee] text-[#333]">
                            <span className="font-semibold">{tx.title}</span>
                            {tx.note && <span className="block text-[11px] text-gray-400">{tx.note}</span>}
                          </td>
                          <td className="px-3 py-2 border-r border-[#eee] text-gray-700">{tx.paidTo}</td>
                          <td className="px-3 py-2 border-r border-[#eee] text-gray-600">
                            {tx.paymentMethod} {tx.referenceNo ? `(${tx.referenceNo})` : ""}
                          </td>
                          <td className="px-3 py-2 text-right font-bold text-red-600">
                            ₹{tx.amount.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#eee]">
              <Button variant="secondary" onClick={() => setPassbookModalOpen(false)}>
                {t("Close Passbook")}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 4: DELETE LEDGER (STRICT ACCOUNTING PROTECTION)                      */}
      {/* ========================================================================= */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={t("Delete Expense Ledger")}
        maxWidthClass="max-w-md"
      >
        {ledgerToDelete && (
          <div className="space-y-3.5 text-xs">
            <div className="p-3 bg-[#fcfcfc] rounded border border-[#e1e1e1]">
              <span className="text-gray-500 block text-[11px]">{t("Ledger to delete:")}</span>
              <h4 className="text-[14px] font-bold text-[#333] mt-0.5 m-0">
                <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-gray-200 text-teal mr-1.5">
                  {ledgerToDelete.code}
                </span>
                {ledgerToDelete.name}
              </h4>
              <p className="text-[11px] text-gray-500 mt-1 m-0">
                {t("Category:")} {ledgerToDelete.category} • {t("Recorded Expenses:")}{" "}
                <span className="font-bold text-red-600">₹{ledgerToDelete.totalSpent.toLocaleString()}</span>
              </p>
            </div>

            {ledgerToDelete.transactionCount > 0 ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Icon name="fa-shield" />
                  <span>{t("Strict Accounting Protection Active")}</span>
                </div>
                <p className="text-[11px] m-0">
                  {t(
                    `This ledger has ${ledgerToDelete.transactionCount} recorded expense transactions. It cannot be deleted because removing it would invalidate historical financial audit logs.`
                  )}
                </p>
                <p className="text-[11px] font-semibold pt-1 m-0">
                  {t("Please remove or reassign associated transactions first.")}
                </p>
              </div>
            ) : (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-900">
                <p className="text-[11px] m-0">
                  {t("Are you sure you want to permanently delete this empty ledger? This action cannot be undone.")}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
              <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
                {t("Cancel")}
              </Button>
              <Button
                variant="danger"
                disabled={actionLoading || ledgerToDelete.transactionCount > 0}
                onClick={handleConfirmDeleteLedger}
              >
                {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : null}
                {t("Confirm Delete")}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 5: RECORD / EDIT EXPENSE VOUCHER                                    */}
      {/* ========================================================================= */}
      <Modal
        isOpen={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title={editingExpenseId ? t("Edit Expense Voucher") : t("Record New Expense Voucher")}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveExpense} className="space-y-3.5 text-xs p-3.5">
          <div>
            <Select
              label={t("Expense Ledger Head")}
              requiredField
              value={expenseForm.ledgerId}
              onChange={(e) => setExpenseForm({ ...expenseForm, ledgerId: e.target.value })}
            >
              <option value="" disabled>
                {t("Select Ledger Head")}
              </option>
              {ledgers.map((l) => (
                <option key={l.id} value={l.id} disabled={l.status === "Inactive"}>
                  {l.code} - {l.name} ({l.category}) {l.status === "Inactive" ? `[${t("Inactive")}]` : ""}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Input
              label={t("Expense Title / Item")}
              requiredField
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              placeholder="e.g. October Campus Electricity Bill Payment"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                label={t("Date")}
                type="date"
                requiredField
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
              />
            </div>

            <div>
              <Input
                label={t("Amount (₹)")}
                type="number"
                min="1"
                requiredField
                value={expenseForm.amount || ""}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Select
                label={t("Payment Mode")}
                value={expenseForm.paymentMethod}
                onChange={(e) =>
                  setExpenseForm({
                    ...expenseForm,
                    paymentMethod: e.target.value as "Cash" | "Cheque" | "Bank Transfer" | "UPI" | "Credit/Debit Card",
                  })
                }
              >
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="Credit/Debit Card">Card</option>
              </Select>
            </div>

            <div>
              <Input
                label={t("Cheque / Txn / Ref #")}
                value={expenseForm.referenceNo}
                onChange={(e) => setExpenseForm({ ...expenseForm, referenceNo: e.target.value })}
                placeholder="Optional Ref ID"
              />
            </div>
          </div>

          <div>
            <Input
              label={t("Paid To (Vendor / Person)")}
              requiredField
              value={expenseForm.paidTo}
              onChange={(e) => setExpenseForm({ ...expenseForm, paidTo: e.target.value })}
              placeholder="e.g. State Electricity Board / ABC Suppliers"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-muted uppercase tracking-wider mb-1">
              {t("Note / Description")}
            </label>
            <textarea
              rows={2}
              value={expenseForm.note}
              onChange={(e) => setExpenseForm({ ...expenseForm, note: e.target.value })}
              placeholder="Remarks or audit reference..."
              className="block w-full px-3 py-2 text-[13px] text-dark bg-white border border-[#dfe6e9] rounded shadow-sm focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setExpenseModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button variant="primary" type="submit" disabled={actionLoading}>
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : null}
              {editingExpenseId ? t("Update Voucher") : t("Record Voucher")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 6: OFFICIAL EXPENSE VOUCHER PREVIEW & PRINT                          */}
      {/* ========================================================================= */}
      <ExpenseVoucherModal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        voucher={viewingExpense}
        onEdit={handleOpenEditExpense}
      />
    </DashboardLayout>
  );
}
