import React, { useEffect, useState, useMemo } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Modal } from "../../components/ui/Modal";
import { dataService } from "../../services/dataService";
import { withPageLoader, type WithPageLoaderInjectedProps } from "../../hoc";
import { authService } from "../../services/authService";
import { useLanguage } from "../../context/LanguageContext";
import { useAlert } from "../../context/AlertContext";
import type {
  ExpenseLedger,
  ExpenseLedgerSummary,
  ExpenseItem,
  LedgerCategory,
  LedgerStatement,
  Vendor,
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

const VENDOR_CATEGORIES = [
  "Stationery & Books",
  "Uniform & Dress",
  "Hardware & IT Equipment",
  "Electrical & Maintenance",
  "Civil & Infrastructure",
  "Transport & Fleet Fuel",
  "Science Lab Supplies",
  "Sports & Physical Edu",
  "Catering & Canteen",
  "Event & Decoration",
  "Security & Sanitation",
  "General Supplier",
  "Other",
];

function AccountExpensePageBase({ PageSkeletonInline }: WithPageLoaderInjectedProps) {
  const { t } = useLanguage();
  const { showToast, showAlert } = useAlert();

  // Role validation
  const userRole = (authService.getUserRole() || "Admin").toLowerCase();
  const userName = authService.getUserName() || "Authorized Staff";
  const isAuthorized = userRole === "admin" || userRole === "administrator" || userRole === "principal" || userRole === "accountant";
  const isAdminOrPrincipal = userRole === "admin" || userRole === "administrator" || userRole === "principal";

  // Active view tab: "expenses" | "vendors" | "ledgers"
  const [activeTab, setActiveTab] = useState<"expenses" | "vendors" | "ledgers">("expenses");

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
  const [vendors, setVendors] = useState<Vendor[]>([]);

  // Filter states: Expenses
  const [expenseSearch, setExpenseSearch] = useState("");
  const [expenseLedgerFilter, setExpenseLedgerFilter] = useState("All");
  const [expenseVendorFilter, setExpenseVendorFilter] = useState("All");
  const [expenseApprovalFilter, setExpenseApprovalFilter] = useState("All");
  const [expensePaymentMethodFilter, setExpensePaymentMethodFilter] = useState("All");
  const [expenseStartDate, setExpenseStartDate] = useState("");
  const [expenseEndDate, setExpenseEndDate] = useState("");

  // Filter states: Vendors
  const [vendorSearch, setVendorSearch] = useState("");
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState("All");
  const [vendorStatusFilter, setVendorStatusFilter] = useState("All");

  // Filter states: Ledgers
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [ledgerCategoryFilter, setLedgerCategoryFilter] = useState("All");
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState("All");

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

  // Modal 2: View Ledger Passbook / Statement
  const [passbookModalOpen, setPassbookModalOpen] = useState(false);
  const [statementData, setStatementData] = useState<LedgerStatement | null>(null);
  const [passbookLoading, setPassbookLoading] = useState(false);

  // Modal 3: Delete Ledger Confirmation
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [ledgerToDelete, setLedgerToDelete] = useState<ExpenseLedger | null>(null);

  // Modal 4: Record / Edit Expense Voucher
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState<{
    vendorId: string;
    vendorName: string;
    ledgerId: string;
    voucherNo: string;
    title: string;
    date: string;
    amount: number;
    paymentMethod: "Cash" | "Cheque" | "Bank Transfer" | "UPI" | "Credit/Debit Card";
    referenceNo: string;
    paidTo: string;
    note: string;
    approvalStatus: "Pending Approval" | "Approved" | "Paid" | "Rejected";
  }>({
    vendorId: "",
    vendorName: "",
    ledgerId: "",
    voucherNo: "",
    title: "",
    date: new Date().toISOString().split("T")[0],
    amount: 0,
    paymentMethod: "Cash",
    referenceNo: "",
    paidTo: "",
    note: "",
    approvalStatus: isAdminOrPrincipal ? "Approved" : "Pending Approval",
  });

  // Modal 5: Vendor Create / Edit
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [editingVendorId, setEditingVendorId] = useState<string | null>(null);
  const [vendorForm, setVendorForm] = useState<{
    vendorCode: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email: string;
    category: string;
    address: string;
    gstNo: string;
    panNo: string;
    bankName: string;
    accountNo: string;
    ifscCode: string;
    branch: string;
    status: "Active" | "Inactive";
    notes: string;
  }>({
    vendorCode: "",
    companyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    category: "General Supplier",
    address: "",
    gstNo: "",
    panNo: "",
    bankName: "",
    accountNo: "",
    ifscCode: "",
    branch: "",
    status: "Active",
    notes: "",
  });

  // Modal 6: Rejection Remarks Modal
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectingExpenseId, setRejectingExpenseId] = useState<string | null>(null);
  const [rejectionRemarks, setRejectionRemarks] = useState("");

  // Fetch all initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [ledgersRes, expensesRes, vendorsRes] = await Promise.all([
        dataService.getExpenseLedgers(),
        dataService.getExpenses(),
        dataService.getVendors(),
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

      if (vendorsRes) {
        setVendors(vendorsRes.vendors || []);
      }
    } catch (err: any) {
      console.error("Error fetching expense data:", err);
      showToast(t("Error loading data: ") + (err.response?.data?.message || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered Expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchSearch =
        !expenseSearch ||
        e.title.toLowerCase().includes(expenseSearch.toLowerCase()) ||
        e.voucherNo.toLowerCase().includes(expenseSearch.toLowerCase()) ||
        e.paidTo.toLowerCase().includes(expenseSearch.toLowerCase()) ||
        (e.vendorName && e.vendorName.toLowerCase().includes(expenseSearch.toLowerCase())) ||
        e.ledgerName.toLowerCase().includes(expenseSearch.toLowerCase());

      const matchLedger = expenseLedgerFilter === "All" || String(e.ledgerId) === expenseLedgerFilter;
      const matchVendor = expenseVendorFilter === "All" || String(e.vendorId) === expenseVendorFilter;
      const matchApproval =
        expenseApprovalFilter === "All" || (e.approvalStatus || "Pending Approval") === expenseApprovalFilter;
      const matchMethod = expensePaymentMethodFilter === "All" || e.paymentMethod === expensePaymentMethodFilter;

      const expDate = e.date ? e.date.split("T")[0] : "";
      const matchStartDate = !expenseStartDate || expDate >= expenseStartDate;
      const matchEndDate = !expenseEndDate || expDate <= expenseEndDate;

      return matchSearch && matchLedger && matchVendor && matchApproval && matchMethod && matchStartDate && matchEndDate;
    });
  }, [
    expenses,
    expenseSearch,
    expenseLedgerFilter,
    expenseVendorFilter,
    expenseApprovalFilter,
    expensePaymentMethodFilter,
    expenseStartDate,
    expenseEndDate,
  ]);

  // Filtered Vendors
  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const matchSearch =
        !vendorSearch ||
        v.companyName.toLowerCase().includes(vendorSearch.toLowerCase()) ||
        v.vendorCode.toLowerCase().includes(vendorSearch.toLowerCase()) ||
        v.contactPerson.toLowerCase().includes(vendorSearch.toLowerCase()) ||
        v.phone.includes(vendorSearch) ||
        (v.gstNo && v.gstNo.toLowerCase().includes(vendorSearch.toLowerCase()));

      const matchCategory = vendorCategoryFilter === "All" || v.category === vendorCategoryFilter;
      const matchStatus = vendorStatusFilter === "All" || v.status === vendorStatusFilter;

      return matchSearch && matchCategory && matchStatus;
    });
  }, [vendors, vendorSearch, vendorCategoryFilter, vendorStatusFilter]);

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

  // Summary figures for filtered expenses
  const filteredTotalAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [filteredExpenses]);

  const pendingApprovalCount = useMemo(() => {
    return expenses.filter((e) => e.approvalStatus === "Pending Approval").length;
  }, [expenses]);

  // Date range presets helper
  const setQuickDateRange = (preset: "today" | "thisMonth" | "clear") => {
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    if (preset === "today") {
      setExpenseStartDate(todayStr);
      setExpenseEndDate(todayStr);
    } else if (preset === "thisMonth") {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
      setExpenseStartDate(firstDay);
      setExpenseEndDate(todayStr);
    } else {
      setExpenseStartDate("");
      setExpenseEndDate("");
    }
  };

  // Export Expenses
  const expenseExportColumns: ExportColumn[] = [
    { header: "Voucher No", accessorKey: "voucherNo" },
    { header: "Date", accessorKey: "date" },
    { header: "Vendor / Payee", accessorKey: "paidTo" },
    { header: "Ledger Head", accessorKey: "ledgerName" },
    { header: "Expense Title", accessorKey: "title" },
    { header: "Payment Mode", accessorKey: "paymentMethod" },
    { header: "Amount (₹)", accessorKey: "amount" },
    { header: "Status", accessorKey: "approvalStatus" },
    { header: "Notes", accessorKey: "note" },
  ];

  const handleExportExpenses = async (format: "excel" | "pdf" | "csv" | "copy") => {
    if (filteredExpenses.length === 0) {
      showToast(t("No expense vouchers available to export"), "warning");
      return;
    }

    const filename = "Expense_Vouchers_Report";
    const preparedData = filteredExpenses.map((exp, idx) => ({
      sno: idx + 1,
      voucherNo: exp.voucherNo,
      date: exp.date ? exp.date.split("T")[0] : "-",
      paidTo: exp.vendorName ? `${exp.vendorName} (${exp.paidTo})` : exp.paidTo,
      ledgerName: exp.ledgerName,
      title: exp.title,
      paymentMethod: exp.paymentMethod,
      amount: exp.amount,
      approvalStatus: exp.approvalStatus || "Pending Approval",
      note: exp.note || "-",
    }));

    setExportLoading(true);
    try {
      if (format === "excel") {
        await exportExcelWithImages(preparedData, expenseExportColumns, filename);
      } else if (format === "pdf") {
        await exportPdfWithImages(preparedData, expenseExportColumns, filename);
      } else if (format === "csv") {
        handleExportCsv(preparedData, expenseExportColumns, filename);
      } else {
        handleCopyToClipboard(preparedData, expenseExportColumns);
        showToast(t("Copied to clipboard!"), "success");
      }
    } catch (err: any) {
      showToast(t("Export failed: ") + err.message, "error");
    } finally {
      setExportLoading(false);
    }
  };

  // Export Vendors
  const vendorExportColumns: ExportColumn[] = [
    { header: "Vendor Code", accessorKey: "vendorCode" },
    { header: "Company Name", accessorKey: "companyName" },
    { header: "Contact Person", accessorKey: "contactPerson" },
    { header: "Phone", accessorKey: "phone" },
    { header: "Category", accessorKey: "category" },
    { header: "GST No", accessorKey: "gstNo" },
    { header: "Status", accessorKey: "status" },
  ];

  const handleExportVendors = async (format: "excel" | "csv" | "copy") => {
    const prepared = filteredVendors.map((v) => ({
      vendorCode: v.vendorCode,
      companyName: v.companyName,
      contactPerson: v.contactPerson,
      phone: v.phone,
      category: v.category,
      gstNo: v.gstNo || "-",
      status: v.status,
    }));
    if (format === "excel") await exportExcelWithImages(prepared, vendorExportColumns, "Vendor_Directory");
    else if (format === "csv") handleExportCsv(prepared, vendorExportColumns, "Vendor_Directory");
    else {
      handleCopyToClipboard(prepared, vendorExportColumns);
      showToast(t("Copied to clipboard!"), "success");
    }
  };

  // Handlers for Expense Vouchers
  const handleOpenRecordExpense = (preselectedVendorId?: string, preselectedLedgerId?: string) => {
    setEditingExpenseId(null);
    const targetVendor = vendors.find((v) => v.id === preselectedVendorId);
    setExpenseForm({
      vendorId: preselectedVendorId || "",
      vendorName: targetVendor ? targetVendor.companyName : "",
      ledgerId: preselectedLedgerId || (ledgers.length > 0 ? ledgers[0].id : ""),
      voucherNo: "",
      title: "",
      date: new Date().toISOString().split("T")[0],
      amount: 0,
      paymentMethod: "Cash",
      referenceNo: "",
      paidTo: targetVendor ? targetVendor.companyName : "",
      note: "",
      approvalStatus: isAdminOrPrincipal ? "Approved" : "Pending Approval",
    });
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: ExpenseItem) => {
    setEditingExpenseId(expense.id);
    setExpenseForm({
      vendorId: expense.vendorId || "",
      vendorName: expense.vendorName || "",
      ledgerId: expense.ledgerId,
      voucherNo: expense.voucherNo,
      title: expense.title,
      date: expense.date,
      amount: expense.amount,
      paymentMethod: expense.paymentMethod,
      referenceNo: expense.referenceNo || "",
      paidTo: expense.paidTo,
      note: expense.note || "",
      approvalStatus: expense.approvalStatus || "Pending Approval",
    });
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.ledgerId) {
      showToast(t("Please select an Expense Ledger Head"), "warning");
      return;
    }
    if (!expenseForm.paidTo.trim()) {
      showToast(t("Vendor / Payee name is required"), "warning");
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

    setActionLoading(true);
    try {
      if (editingExpenseId) {
        await dataService.updateExpense(editingExpenseId, expenseForm);
        showToast(t("Expense voucher updated successfully!"), "success");
      } else {
        await dataService.createExpense(expenseForm);
        showToast(
          expenseForm.approvalStatus === "Pending Approval"
            ? t("Expense voucher recorded & submitted for Approval!")
            : t("Expense voucher recorded & approved successfully!"),
          "success"
        );
      }
      setExpenseModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving expense"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Approval Actions
  const handleApproveExpense = async (id: string) => {
    setActionLoading(true);
    try {
      await dataService.approveExpense(id, "Sanctioned by Administrator");
      showToast(t("Expense voucher successfully Approved!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error approving voucher"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenRejectModal = (id: string) => {
    setRejectingExpenseId(id);
    setRejectionRemarks("");
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!rejectingExpenseId) return;
    setActionLoading(true);
    try {
      await dataService.rejectExpense(rejectingExpenseId, rejectionRemarks || "Rejected by Administrator");
      showToast(t("Expense voucher marked as Rejected."), "warning");
      setRejectModalOpen(false);
      setRejectingExpenseId(null);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error rejecting voucher"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkExpensePaid = async (id: string) => {
    setActionLoading(true);
    try {
      await dataService.markExpensePaid(id, { date: new Date().toISOString().split("T")[0] });
      showToast(t("Expense voucher marked as Paid!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error updating payment"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteExpense = async (expense: ExpenseItem) => {
    if (!window.confirm(t(`Are you sure you want to delete voucher #${expense.voucherNo}?`))) return;
    setActionLoading(true);
    try {
      await dataService.deleteExpense(expense.id);
      showToast(t("Expense voucher deleted successfully!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error deleting voucher"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for Vendor Management
  const handleOpenAddVendor = () => {
    setEditingVendorId(null);
    setVendorForm({
      vendorCode: "",
      companyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      category: "General Supplier",
      address: "",
      gstNo: "",
      panNo: "",
      bankName: "",
      accountNo: "",
      ifscCode: "",
      branch: "",
      status: "Active",
      notes: "",
    });
    setVendorModalOpen(true);
  };

  const handleOpenEditVendor = (v: Vendor) => {
    setEditingVendorId(v.id);
    setVendorForm({
      vendorCode: v.vendorCode,
      companyName: v.companyName,
      contactPerson: v.contactPerson,
      phone: v.phone,
      email: v.email || "",
      category: v.category,
      address: v.address || "",
      gstNo: v.gstNo || "",
      panNo: v.panNo || "",
      bankName: v.bankDetails?.bankName || "",
      accountNo: v.bankDetails?.accountNo || "",
      ifscCode: v.bankDetails?.ifscCode || "",
      branch: v.bankDetails?.branch || "",
      status: v.status,
      notes: v.notes || "",
    });
    setVendorModalOpen(true);
  };

  const handleSaveVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorForm.companyName.trim()) {
      showToast(t("Company / Vendor name is required"), "warning");
      return;
    }
    if (!vendorForm.contactPerson.trim()) {
      showToast(t("Contact Person name is required"), "warning");
      return;
    }
    if (!vendorForm.phone.trim()) {
      showToast(t("Phone number is required"), "warning");
      return;
    }

    const payload = {
      ...vendorForm,
      bankDetails: {
        bankName: vendorForm.bankName,
        accountNo: vendorForm.accountNo,
        ifscCode: vendorForm.ifscCode,
        branch: vendorForm.branch,
      },
    };

    setActionLoading(true);
    try {
      if (editingVendorId) {
        await dataService.updateVendor(editingVendorId, payload);
        showToast(t("Vendor updated successfully!"), "success");
      } else {
        const created = await dataService.createVendor(payload);
        showToast(t("Vendor registered successfully!"), "success");
        // If recording an expense, auto-select this new vendor
        if (expenseModalOpen) {
          setExpenseForm((prev) => ({
            ...prev,
            vendorId: created.id,
            vendorName: created.companyName,
            paidTo: created.companyName,
          }));
        }
      }
      setVendorModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving vendor"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteVendor = async (v: Vendor) => {
    if (!window.confirm(t(`Are you sure you want to delete vendor '${v.companyName}'?`))) return;
    setActionLoading(true);
    try {
      await dataService.deleteVendor(v.id);
      showToast(t("Vendor deleted successfully!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error deleting vendor"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for Ledger Management
  const handleOpenAddLedger = () => {
    setEditingLedgerId(null);
    setLedgerForm({
      name: "",
      code: "",
      category: "Operational",
      budget: 50000,
      description: "",
      status: "Active",
    });
    setSingleLedgerModalOpen(true);
  };

  const handleOpenEditLedger = (l: ExpenseLedger) => {
    setEditingLedgerId(l.id);
    setLedgerForm({
      name: l.name,
      code: l.code,
      category: l.category,
      budget: l.allocatedBudget ?? l.budget ?? 0,
      description: l.description || "",
      status: l.status,
    });
    setSingleLedgerModalOpen(true);
  };

  const handleSaveLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledgerForm.name.trim() || !ledgerForm.code.trim()) {
      showToast(t("Ledger Name and Code are required"), "warning");
      return;
    }

    setActionLoading(true);
    try {
      if (editingLedgerId) {
        await dataService.updateExpenseLedger(editingLedgerId, ledgerForm);
        showToast(t("Expense ledger updated successfully!"), "success");
      } else {
        await dataService.createExpenseLedger(ledgerForm);
        showToast(t("Expense ledger created successfully!"), "success");
      }
      setSingleLedgerModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving ledger"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenPassbook = async (ledger: ExpenseLedger) => {
    setPassbookLoading(true);
    setPassbookModalOpen(true);
    try {
      const data = await dataService.getExpenseLedgerStatement(ledger.id);
      setStatementData(data);
    } catch (err: any) {
      showToast(t("Error loading statement: ") + (err.response?.data?.message || err.message), "error");
    } finally {
      setPassbookLoading(false);
    }
  };

  const handleOpenDeleteLedger = (ledger: ExpenseLedger) => {
    setLedgerToDelete(ledger);
    setDeleteModalOpen(true);
  };

  const handleConfirmDeleteLedger = async () => {
    if (!ledgerToDelete) return;
    if (ledgerToDelete.transactionCount > 0) {
      showAlert(
        t(
          `Accounting Protection: This ledger has ${ledgerToDelete.transactionCount} transactions. It cannot be deleted until all transactions are cleared.`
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

  return (
    <DashboardLayout>
      <div className="bg-white rounded-[4px] shadow-[0_1px_1px_rgba(0,0,0,.1)] border border-[#e7eaec] overflow-hidden">
        {/* Header Section using PageHeaderBar */}
        <PageHeaderBar
          titleKey="School Expense & Vendor Management"
          iconName="fa-credit-card"
          breadcrumbLabel="Expense & Vendors"
        />

        {/* Main Content Area */}
        <div className="p-[15px] space-y-4">
          {/* Top Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded">
                <Icon name="fa-truck" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Registered Vendors")}</span>
                <strong className="text-lg font-bold text-[#333]">{vendors.length} {t("Vendors")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded">
                <Icon name="fa-book" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Expense Ledgers")}</span>
                <strong className="text-lg font-bold text-[#333]">{summary.totalLedgers} {t("Heads")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded">
                <Icon name="fa-money" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Total Spent")}</span>
                <strong className="text-lg font-bold text-red-600">₹{summary.totalSpent.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded">
                <Icon name="fa-clock-o" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Pending Approvals")}</span>
                <strong className="text-lg font-bold text-amber-600">{pendingApprovalCount} {t("Vouchers")}</strong>
              </div>
            </div>
          </div>

          {/* Table Container Card matching GenericTablePage */}
          <div className="border border-[#e7eaec] rounded-[3px] overflow-hidden bg-white">
            {/* Tab Header Strip matching GenericTablePage */}
            <div className="bg-[#f5f5f5] border-b border-[#e7eaec] px-4 py-2 flex flex-wrap gap-2 select-none">
              {/* Tab 1: Expense Vouchers */}
              <button
                type="button"
                onClick={() => setActiveTab("expenses")}
                className={`px-4 py-1.5 text-[13px] rounded-t font-bold transition-all cursor-pointer flex items-center gap-2 select-none -mb-[9px] ${
                  activeTab === "expenses"
                    ? "bg-white border border-[#e7eaec] border-b-white text-dark shadow-2xs"
                    : "text-[#676a6c] hover:text-dark hover:bg-gray-100"
                }`}
              >
                <Icon name="fa-file-text-o" />
                <span>{t("Expense Vouchers")}</span>
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-gray-200 text-gray-700 font-bold">
                  {expenses.length}
                </span>
                {pendingApprovalCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-extrabold animate-pulse">
                    {pendingApprovalCount}
                  </span>
                )}
              </button>

              {/* Tab 2: Vendors */}
              <button
                type="button"
                onClick={() => setActiveTab("vendors")}
                className={`px-4 py-1.5 text-[13px] rounded-t font-bold transition-all cursor-pointer flex items-center gap-2 select-none -mb-[9px] ${
                  activeTab === "vendors"
                    ? "bg-white border border-[#e7eaec] border-b-white text-dark shadow-2xs"
                    : "text-[#676a6c] hover:text-dark hover:bg-gray-100"
                }`}
              >
                <Icon name="fa-truck" />
                <span>{t("Vendor Directory")}</span>
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-blue-800 font-bold">
                  {vendors.length}
                </span>
              </button>

              {/* Tab 3: Ledgers */}
              <button
                type="button"
                onClick={() => setActiveTab("ledgers")}
                className={`px-4 py-1.5 text-[13px] rounded-t font-bold transition-all cursor-pointer flex items-center gap-2 select-none -mb-[9px] ${
                  activeTab === "ledgers"
                    ? "bg-white border border-[#e7eaec] border-b-white text-dark shadow-2xs"
                    : "text-[#676a6c] hover:text-dark hover:bg-gray-100"
                }`}
              >
                <Icon name="fa-book" />
                <span>{t("Expense Ledgers / Heads")}</span>
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-purple-100 text-purple-800 font-bold">
                  {ledgers.length}
                </span>
              </button>
            </div>

        {/* ========================================================================= */}
        {/* TAB 1: EXPENSE VOUCHERS (WITH VENDOR SELECT & APPROVAL WORKFLOW)           */}
        {/* ========================================================================= */}
        {activeTab === "expenses" && (
          <div className="p-4 space-y-4">
            {/* Filter & Action Toolbar */}
            <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-sm space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1">
                  <div className="w-full sm:w-56">
                    <Input
                      placeholder={t("Search voucher, vendor, title...")}
                      value={expenseSearch}
                      onChange={(e) => setExpenseSearch(e.target.value)}
                    />
                  </div>

                  {/* Vendor Filter */}
                  <div className="w-full sm:w-44">
                    <Select
                      value={expenseVendorFilter}
                      onChange={(e) => setExpenseVendorFilter(e.target.value)}
                    >
                      <option value="All">{t("All Vendors")}</option>
                      {vendors.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.companyName}
                        </option>
                      ))}
                    </Select>
                  </div>

                  {/* Ledger Head Filter */}
                  <div className="w-full sm:w-44">
                    <Select
                      value={expenseLedgerFilter}
                      onChange={(e) => setExpenseLedgerFilter(e.target.value)}
                    >
                      <option value="All">{t("All Ledger Heads")}</option>
                      {ledgers.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  {/* Approval Status Filter */}
                  <div className="w-full sm:w-40">
                    <Select
                      value={expenseApprovalFilter}
                      onChange={(e) => setExpenseApprovalFilter(e.target.value)}
                    >
                      <option value="All">{t("All Statuses")}</option>
                      <option value="Pending Approval">{t("⏳ Pending Approval")}</option>
                      <option value="Approved">{t("✓ Approved")}</option>
                      <option value="Paid">{t("✓ Paid")}</option>
                      <option value="Rejected">{t("✗ Rejected")}</option>
                    </Select>
                  </div>

                  {/* Payment Method Filter */}
                  <div className="w-full sm:w-36">
                    <Select
                      value={expensePaymentMethodFilter}
                      onChange={(e) => setExpensePaymentMethodFilter(e.target.value)}
                    >
                      <option value="All">{t("All Modes")}</option>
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
                    className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#1ab394] hover:bg-[#18a689] text-white font-bold"
                  >
                    <Icon name="fa-plus" /> {t("Record Expense")}
                  </Button>
                </div>
              </div>

              {/* Row 2: Date Filters & Export */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#f0f0f0]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-gray-600 flex items-center gap-1">
                    <Icon name="fa-calendar" />
                    <span>{t("Dates")}:</span>
                  </span>
                  <input
                    type="date"
                    value={expenseStartDate}
                    onChange={(e) => setExpenseStartDate(e.target.value)}
                    className="px-2 py-1 text-xs border border-[#dfe6e9] rounded bg-white"
                  />
                  <span className="text-xs text-gray-400">to</span>
                  <input
                    type="date"
                    value={expenseEndDate}
                    onChange={(e) => setExpenseEndDate(e.target.value)}
                    className="px-2 py-1 text-xs border border-[#dfe6e9] rounded bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setQuickDateRange("today")}
                    className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded font-medium cursor-pointer"
                  >
                    {t("Today")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDateRange("thisMonth")}
                    className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded font-medium cursor-pointer"
                  >
                    {t("This Month")}
                  </button>
                  {(expenseStartDate || expenseEndDate) && (
                    <button
                      type="button"
                      onClick={() => setQuickDateRange("clear")}
                      className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded font-medium cursor-pointer"
                    >
                      {t("Clear")}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-600">{t("Export:")}</span>
                  <div className="flex items-center border border-[#d2d6de] rounded overflow-hidden text-xs bg-white shadow-2xs">
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("excel")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-[#f0f9f4] border-r border-[#d2d6de] text-emerald-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-file-excel-o" /> <span>{t("Excel")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("pdf")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-[#fef2f2] border-r border-[#d2d6de] text-rose-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-file-pdf-o" /> <span>{t("PDF")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("csv")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-gray-100 border-r border-[#d2d6de] text-gray-700 font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-file-text-o" /> <span>{t("CSV")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportExpenses("copy")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-gray-100 text-gray-700 font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-copy" /> <span>{t("Copy")}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Expenses Data Table */}
            <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-[#444] m-0 flex items-center gap-2">
                  <span>{t("Expense Vouchers List")}</span>
                  <span className="text-xs font-normal text-gray-500">
                    ({filteredExpenses.length} {t("vouchers")})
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
                PageSkeletonInline ? <PageSkeletonInline rows={8} columns={7} hasAvatar={false} /> : null
              ) : filteredExpenses.length === 0 ? (
                <div className="p-12 text-center text-gray-500 italic">
                  {t("No expense vouchers match the selected filter criteria.")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-3 py-2.5 border-r border-[#eee]">#</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Voucher #")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Date")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Vendor / Beneficiary")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Ledger Head")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Expense Title")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Mode / Ref")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Amount (₹)")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-center">{t("Approval Status")}</th>
                        <th className="px-3 py-2.5 text-center">{t("Actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredExpenses.map((exp, idx) => {
                        const status = exp.approvalStatus || "Pending Approval";
                        return (
                          <tr key={exp.id} className="border-b border-[#eee] hover:bg-[#fcfcfc] transition-colors">
                            <td className="px-3 py-2.5 border-r border-[#eee] text-gray-500 font-mono text-xs">
                              {idx + 1}
                            </td>
                            <td className="px-3 py-2.5 border-r border-[#eee] font-mono font-bold text-teal text-xs">
                              {exp.voucherNo}
                            </td>
                            <td className="px-3 py-2.5 border-r border-[#eee] text-gray-600 text-xs">
                              {exp.date}
                            </td>
                            <td className="px-3 py-2.5 border-r border-[#eee] text-[#333]">
                              <div className="font-bold flex items-center gap-1.5">
                                <Icon name="fa-truck text-xs text-gray-400" />
                                <span>{exp.vendorName || exp.paidTo}</span>
                              </div>
                              {exp.vendorName && exp.paidTo !== exp.vendorName && (
                                <span className="text-[11px] text-gray-500 block">Attn: {exp.paidTo}</span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 border-r border-[#eee] font-semibold text-[#444] text-xs">
                              {exp.ledgerName}
                            </td>
                            <td className="px-3 py-2.5 border-r border-[#eee] text-[#333]">
                              <div className="font-medium">{exp.title}</div>
                              {exp.note && (
                                <div className="text-[11px] text-gray-400 line-clamp-1">{exp.note}</div>
                              )}
                            </td>
                            <td className="px-3 py-2.5 border-r border-[#eee] text-xs text-gray-600">
                              <span className="font-semibold text-gray-700">{exp.paymentMethod}</span>
                              {exp.referenceNo && (
                                <span className="block text-[11px] text-gray-400 font-mono">Ref: {exp.referenceNo}</span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 border-r border-[#eee] text-right font-bold text-red-600 text-xs sm:text-sm">
                              ₹{exp.amount.toLocaleString("en-IN")}
                            </td>
                            {/* Approval Status Badge */}
                            <td className="px-3 py-2.5 border-r border-[#eee] text-center">
                              {status === "Paid" ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                  <Icon name="fa-check-circle" /> {t("Paid")}
                                </span>
                              ) : status === "Approved" ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                                  <Icon name="fa-check" /> {t("Approved")}
                                </span>
                              ) : status === "Rejected" ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300" title={exp.approvalRemarks}>
                                  <Icon name="fa-times-circle" /> {t("Rejected")}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                  <Icon name="fa-clock-o" /> {t("Pending Approval")}
                                </span>
                              )}
                            </td>
                            {/* Action Buttons */}
                            <td className="px-3 py-2.5 text-center space-x-1 whitespace-nowrap">
                              {/* Admin / Principal Approval Actions */}
                              {isAdminOrPrincipal && status === "Pending Approval" && (
                                <>
                                  <button
                                    type="button"
                                    title={t("Approve Expense Voucher")}
                                    onClick={() => handleApproveExpense(exp.id)}
                                    className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded transition-colors cursor-pointer border border-emerald-200"
                                  >
                                    <Icon name="fa-check" className="text-xs" />
                                  </button>
                                  <button
                                    type="button"
                                    title={t("Reject Expense Voucher")}
                                    onClick={() => handleOpenRejectModal(exp.id)}
                                    className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded transition-colors cursor-pointer border border-rose-200"
                                  >
                                    <Icon name="fa-times" className="text-xs" />
                                  </button>
                                </>
                              )}

                              {isAdminOrPrincipal && status === "Approved" && (
                                <button
                                  type="button"
                                  title={t("Disburse & Mark as Paid")}
                                  onClick={() => handleMarkExpensePaid(exp.id)}
                                  className="p-1.5 bg-teal/10 hover:bg-teal/20 text-teal rounded transition-colors cursor-pointer border border-teal/30"
                                >
                                  <Icon name="fa-credit-card" className="text-xs" />
                                </button>
                              )}

                              {/* View Voucher Details Modal */}
                              <button
                                type="button"
                                title={t("View Voucher & Print Preview")}
                                onClick={() => {
                                  setViewingExpense(exp);
                                  setViewModalOpen(true);
                                }}
                                className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors cursor-pointer"
                              >
                                <Icon name="fa-eye" className="text-xs" />
                              </button>

                              {/* Edit Voucher */}
                              <button
                                type="button"
                                title={t("Edit Voucher")}
                                onClick={() => handleOpenEditExpense(exp)}
                                className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer"
                              >
                                <Icon name="fa-pencil" className="text-xs" />
                              </button>

                              {/* Delete Voucher */}
                              <button
                                type="button"
                                title={t("Delete Voucher")}
                                onClick={() => handleDeleteExpense(exp)}
                                className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded transition-colors cursor-pointer"
                              >
                                <Icon name="fa-trash-o" className="text-xs" />
                              </button>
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
        )}

        {/* ========================================================================= */}
        {/* TAB 2: VENDOR DIRECTORY & MANAGEMENT                                      */}
        {/* ========================================================================= */}
        {activeTab === "vendors" && (
          <div className="p-4 space-y-4">
            <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="w-full sm:w-64">
                  <Input
                    placeholder={t("Search vendor name, code, phone, GST...")}
                    value={vendorSearch}
                    onChange={(e) => setVendorSearch(e.target.value)}
                  />
                </div>

                <div className="w-full sm:w-56">
                  <Select
                    value={vendorCategoryFilter}
                    onChange={(e) => setVendorCategoryFilter(e.target.value)}
                  >
                    <option value="All">{t("All Categories")}</option>
                    {VENDOR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="w-full sm:w-40">
                  <Select
                    value={vendorStatusFilter}
                    onChange={(e) => setVendorStatusFilter(e.target.value)}
                  >
                    <option value="All">{t("All Statuses")}</option>
                    <option value="Active">{t("Active")}</option>
                    <option value="Inactive">{t("Inactive")}</option>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="export"
                  onClick={() => handleExportVendors("excel")}
                  className="inline-flex items-center gap-1.5 text-xs"
                >
                  <Icon name="fa-file-excel-o" /> {t("Excel")}
                </Button>
                <Button
                  variant="primary"
                  onClick={handleOpenAddVendor}
                  className="inline-flex items-center gap-1.5 bg-[#1ab394] hover:bg-[#18a689] text-white font-bold text-xs"
                >
                  <Icon name="fa-plus" /> {t("Add Vendor")}
                </Button>
              </div>
            </div>

            {/* Vendor Table */}
            <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#444] m-0 flex items-center gap-2">
                  <Icon name="fa-truck text-teal" />
                  <span>{t("Registered Vendors & Suppliers")}</span>
                  <span className="text-xs font-normal text-gray-500">
                    ({filteredVendors.length} {t("vendors")})
                  </span>
                </h3>
              </div>

              {filteredVendors.length === 0 ? (
                <div className="p-12 text-center text-gray-500 italic">
                  {t("No vendors found. Click '+ Add Vendor' to register school suppliers and payees.")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-3 py-2.5 border-r border-[#eee]">#</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Code")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Company / Firm Name")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Contact Person")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Category")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Phone / Email")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("GST / PAN")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Bank Details")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-center">{t("Status")}</th>
                        <th className="px-3 py-2.5 text-center">{t("Actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVendors.map((v, idx) => (
                        <tr key={v.id} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                          <td className="px-3 py-2.5 border-r border-[#eee] text-gray-400 font-mono">{idx + 1}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-mono font-bold text-teal">
                            {v.vendorCode}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-bold text-gray-800">
                            {v.companyName}
                            {v.address && <span className="block text-[10px] text-gray-400 font-normal">{v.address}</span>}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-gray-700">{v.contactPerson}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee]">
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                              {v.category}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee]">
                            <div className="font-semibold text-gray-800">{v.phone}</div>
                            {v.email && <div className="text-[10px] text-gray-400">{v.email}</div>}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-mono text-[11px]">
                            {v.gstNo ? <div>GST: {v.gstNo}</div> : null}
                            {v.panNo ? <div>PAN: {v.panNo}</div> : null}
                            {!v.gstNo && !v.panNo ? <span className="text-gray-400">-</span> : null}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-[11px]">
                            {v.bankDetails?.bankName ? (
                              <div>
                                <span className="font-bold">{v.bankDetails.bankName}</span>
                                <div className="text-gray-500 font-mono">A/C: {v.bankDetails.accountNo}</div>
                                <div className="text-gray-400 font-mono">IFSC: {v.bankDetails.ifscCode}</div>
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-center">
                            <span
                              className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${v.status === "Active"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : "bg-gray-100 text-gray-600 border border-gray-300"
                                }`}
                            >
                              {v.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center space-x-1 whitespace-nowrap">
                            {/* Quick Record Expense for this vendor */}
                            <button
                              type="button"
                              title={t("Pay / Record Expense for this Vendor")}
                              onClick={() => {
                                handleOpenRecordExpense(v.id);
                              }}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded transition-colors cursor-pointer border border-emerald-200"
                            >
                              <Icon name="fa-credit-card" />
                            </button>
                            <button
                              type="button"
                              title={t("Edit Vendor")}
                              onClick={() => handleOpenEditVendor(v)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer border border-amber-200"
                            >
                              <Icon name="fa-pencil" />
                            </button>
                            <button
                              type="button"
                              title={t("Delete Vendor")}
                              onClick={() => handleDeleteVendor(v)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded transition-colors cursor-pointer border border-rose-200"
                            >
                              <Icon name="fa-trash-o" />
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

        {/* ========================================================================= */}
        {/* TAB 3: EXPENSE LEDGERS / HEADS (BUDGET & PASSBOOK)                         */}
        {/* ========================================================================= */}
        {activeTab === "ledgers" && (
          <div className="p-4 space-y-4">
            <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="w-full sm:w-64">
                  <Input
                    placeholder={t("Search ledgers by code, name...")}
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                  />
                </div>
                <div className="w-full sm:w-56">
                  <Select
                    value={ledgerCategoryFilter}
                    onChange={(e) => setLedgerCategoryFilter(e.target.value)}
                  >
                    <option value="All">{t("All Categories")}</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <Button
                  variant="primary"
                  onClick={handleOpenAddLedger}
                  className="inline-flex items-center gap-1.5 bg-[#1ab394] hover:bg-[#18a689] text-white font-bold text-xs"
                >
                  <Icon name="fa-plus" /> {t("New Ledger Head")}
                </Button>
              </div>
            </div>

            {/* Ledgers Table */}
            <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#444] m-0 flex items-center gap-2">
                  <Icon name="fa-book text-teal" />
                  <span>{t("Expense Ledgers & Budget Allocations")}</span>
                </h3>
              </div>

              {filteredLedgers.length === 0 ? (
                <div className="p-12 text-center text-gray-500 italic">
                  {t("No expense ledgers found.")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-3 py-2.5 border-r border-[#eee]">#</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Code")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Ledger Head Name")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Category")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Allocated Budget (₹)")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Total Spent (₹)")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Remaining (₹)")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-center">{t("Status")}</th>
                        <th className="px-3 py-2.5 text-center">{t("Actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLedgers.map((l, idx) => (
                        <tr key={l.id} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                          <td className="px-3 py-2.5 border-r border-[#eee] text-gray-400 font-mono">{idx + 1}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-mono font-bold text-teal">{l.code}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-bold text-gray-800">
                            {l.name}
                            {l.description && <span className="block text-[10px] text-gray-400 font-normal">{l.description}</span>}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee]">{l.category}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-right font-medium text-gray-800">
                            ₹{(l.allocatedBudget ?? l.budget ?? 0).toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-right font-bold text-red-600">
                            ₹{l.totalSpent.toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-right font-bold text-emerald-700">
                            ₹{l.remainingBalance.toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-center">
                            <span
                              className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${l.status === "Active"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : "bg-gray-100 text-gray-600 border border-gray-300"
                                }`}
                            >
                              {l.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center space-x-1 whitespace-nowrap">
                            <button
                              type="button"
                              title={t("View Ledger Passbook")}
                              onClick={() => handleOpenPassbook(l)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors cursor-pointer border border-blue-200"
                            >
                              <Icon name="fa-eye" />
                            </button>
                            <button
                              type="button"
                              title={t("Edit Ledger")}
                              onClick={() => handleOpenEditLedger(l)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer border border-amber-200"
                            >
                              <Icon name="fa-pencil" />
                            </button>
                            <button
                              type="button"
                              title={t("Delete Ledger")}
                              onClick={() => handleOpenDeleteLedger(l)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded transition-colors cursor-pointer border border-rose-200"
                            >
                              <Icon name="fa-trash-o" />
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
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: RECORD / EDIT EXPENSE (FIRST: VENDOR SELECT, THEN HEAD, THEN PAY)   */}
      {/* ========================================================================= */}
      <Modal
        isOpen={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title={editingExpenseId ? t("Edit Expense Voucher") : t("Record New Expense Voucher")}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveExpense} className="space-y-4 text-xs p-1">
          {/* STEP 1: SELECT VENDOR */}
          <div className="bg-teal/5 border border-teal/30 p-3 rounded-lg">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-teal flex items-center gap-1.5 uppercase tracking-wide">
                <Icon name="fa-truck" />
                <span>{t("Step 1: Select Vendor / Payee")} <span className="text-red-500">*</span></span>
              </label>
              <button
                type="button"
                onClick={handleOpenAddVendor}
                className="text-[11px] text-teal font-extrabold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Icon name="fa-plus-circle" /> {t("+ Register New Vendor")}
              </button>
            </div>

            <Select
              value={expenseForm.vendorId}
              onChange={(e) => {
                const selectedVndId = e.target.value;
                const vnd = vendors.find((v) => v.id === selectedVndId);
                if (vnd) {
                  setExpenseForm({
                    ...expenseForm,
                    vendorId: vnd.id,
                    vendorName: vnd.companyName,
                    paidTo: vnd.companyName,
                  });
                } else {
                  setExpenseForm({
                    ...expenseForm,
                    vendorId: "",
                    vendorName: "",
                    paidTo: "",
                  });
                }
              }}
            >
              <option value="">{t("-- Select Registered Vendor --")}</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id} disabled={v.status === "Inactive"}>
                  {v.companyName} ({v.vendorCode}) - {v.category} {v.status === "Inactive" ? "[Inactive]" : ""}
                </option>
              ))}
            </Select>

            {/* Custom Payee input if not a registered vendor */}
            <div className="mt-2 pt-2 border-t border-teal/20">
              <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                {t("Payee / Beneficiary Name")} <span className="text-red-500">*</span>
              </label>
              <Input
                value={expenseForm.paidTo}
                onChange={(e) => setExpenseForm({ ...expenseForm, paidTo: e.target.value })}
                placeholder={t("e.g. ABC Stationery Mart, Suresh Sharma")}
                required
              />
              <span className="text-[10px] text-gray-400">
                {t("Auto-filled from selected vendor, or enter custom direct payee.")}
              </span>
            </div>
          </div>

          {/* STEP 2: SELECT EXPENSE LEDGER HEAD */}
          <div className="bg-purple-50/40 border border-purple-200 p-3 rounded-lg">
            <label className="block text-xs font-bold text-purple-900 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
              <Icon name="fa-book" />
              <span>{t("Step 2: Select Expense Ledger Head")} <span className="text-red-500">*</span></span>
            </label>
            <Select
              requiredField
              value={expenseForm.ledgerId}
              onChange={(e) => setExpenseForm({ ...expenseForm, ledgerId: e.target.value })}
            >
              <option value="" disabled>
                {t("-- Select Ledger Head --")}
              </option>
              {ledgers.map((l) => (
                <option key={l.id} value={l.id} disabled={l.status === "Inactive"}>
                  {l.code} - {l.name} ({l.category})
                </option>
              ))}
            </Select>
          </div>

          {/* STEP 3: DETAILS */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Expense Title / Particulars")} <span className="text-red-500">*</span>
              </label>
              <Input
                value={expenseForm.title}
                onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                placeholder={t("e.g. Stationery paper bundles, Science lab chemicals")}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                  {t("Expense Date")} <span className="text-red-500">*</span>
                </label>
                <Input
                  type="date"
                  value={expenseForm.date}
                  onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                  {t("Amount")} (₹) <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={expenseForm.amount || ""}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                  {t("Payment Mode")}
                </label>
                <Select
                  value={expenseForm.paymentMethod}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      paymentMethod: e.target.value as any,
                    })
                  }
                >
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                  <option value="Credit/Debit Card">Credit/Debit Card</option>
                </Select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                  {t("Cheque / Txn / Ref #")}
                </label>
                <Input
                  value={expenseForm.referenceNo}
                  onChange={(e) => setExpenseForm({ ...expenseForm, referenceNo: e.target.value })}
                  placeholder="e.g. UTR-987654321"
                />
              </div>
            </div>

            {/* Approval Status */}
            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Principal / Admin Approval")}
              </label>
              {isAdminOrPrincipal ? (
                <Select
                  value={expenseForm.approvalStatus}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      approvalStatus: e.target.value as any,
                    })
                  }
                >
                  <option value="Approved">{t("Approved (Sanctioned)")}</option>
                  <option value="Paid">{t("Approved & Paid immediately")}</option>
                  <option value="Pending Approval">{t("Pending Approval")}</option>
                </Select>
              ) : (
                <div className="p-2 bg-amber-50 border border-amber-200 rounded text-amber-800 text-[11px] font-semibold flex items-center gap-1.5">
                  <Icon name="fa-clock-o" />
                  <span>{t("Recorded vouchers are submitted for Principal / Admin approval before payment.")}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Remarks / Notes")}
              </label>
              <Input
                value={expenseForm.note}
                onChange={(e) => setExpenseForm({ ...expenseForm, note: e.target.value })}
                placeholder={t("Optional purpose or bill reference")}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setExpenseModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={actionLoading}
              className="bg-[#1ab394] hover:bg-[#18a689] text-white font-bold"
            >
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : <Icon name="fa-check mr-1" />}
              <span>{editingExpenseId ? t("Update Voucher") : t("Record & Save Voucher")}</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT VENDOR                                                  */}
      {/* ========================================================================= */}
      <Modal
        isOpen={vendorModalOpen}
        onClose={() => setVendorModalOpen(false)}
        title={editingVendorId ? t("Edit Vendor Profile") : t("Register New Vendor / Supplier")}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveVendor} className="space-y-3.5 text-xs p-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Company / Firm Name")} <span className="text-red-500">*</span>
              </label>
              <Input
                value={vendorForm.companyName}
                onChange={(e) => setVendorForm({ ...vendorForm, companyName: e.target.value })}
                placeholder="e.g. Apex Stationery & Publishing"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Contact Person Name")} <span className="text-red-500">*</span>
              </label>
              <Input
                value={vendorForm.contactPerson}
                onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                placeholder="e.g. Rajesh Gupta"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Phone Number")} <span className="text-red-500">*</span>
              </label>
              <Input
                value={vendorForm.phone}
                onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Email Address")}
              </label>
              <Input
                type="email"
                value={vendorForm.email}
                onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                placeholder="sales@apexstationery.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Supply Category")}
              </label>
              <Select
                value={vendorForm.category}
                onChange={(e) => setVendorForm({ ...vendorForm, category: e.target.value })}
              >
                {VENDOR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Status")}
              </label>
              <Select
                value={vendorForm.status}
                onChange={(e) => setVendorForm({ ...vendorForm, status: e.target.value as any })}
              >
                <option value="Active">{t("Active")}</option>
                <option value="Inactive">{t("Inactive")}</option>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("GSTIN Number")}
              </label>
              <Input
                value={vendorForm.gstNo}
                onChange={(e) => setVendorForm({ ...vendorForm, gstNo: e.target.value.toUpperCase() })}
                placeholder="07AAAAA0000A1Z5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("PAN Number")}
              </label>
              <Input
                value={vendorForm.panNo}
                onChange={(e) => setVendorForm({ ...vendorForm, panNo: e.target.value.toUpperCase() })}
                placeholder="ABCDE1234F"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Office / Shop Address")}
              </label>
              <Input
                value={vendorForm.address}
                onChange={(e) => setVendorForm({ ...vendorForm, address: e.target.value })}
                placeholder="e.g. Shop 12, Main Market, Delhi"
              />
            </div>
          </div>

          {/* Bank Account Details */}
          <div className="bg-gray-50 border border-[#e1e1e1] rounded-lg p-3">
            <h4 className="text-xs font-bold text-gray-700 uppercase mb-2 flex items-center gap-1.5">
              <Icon name="fa-university text-teal" />
              <span>{t("Bank & Payment Disbursement Details")}</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#676a6c] mb-1">{t("Bank Name")}</label>
                <Input
                  value={vendorForm.bankName}
                  onChange={(e) => setVendorForm({ ...vendorForm, bankName: e.target.value })}
                  placeholder="e.g. State Bank of India"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#676a6c] mb-1">{t("Account Number")}</label>
                <Input
                  value={vendorForm.accountNo}
                  onChange={(e) => setVendorForm({ ...vendorForm, accountNo: e.target.value })}
                  placeholder="e.g. 123456789012"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#676a6c] mb-1">{t("IFSC Code")}</label>
                <Input
                  value={vendorForm.ifscCode}
                  onChange={(e) => setVendorForm({ ...vendorForm, ifscCode: e.target.value.toUpperCase() })}
                  placeholder="SBIN0001234"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#676a6c] mb-1">{t("Branch Name")}</label>
                <Input
                  value={vendorForm.branch}
                  onChange={(e) => setVendorForm({ ...vendorForm, branch: e.target.value })}
                  placeholder="e.g. Connaught Place Branch"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setVendorModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={actionLoading}
              className="bg-[#1ab394] hover:bg-[#18a689] text-white font-bold"
            >
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : <Icon name="fa-save mr-1" />}
              <span>{editingVendorId ? t("Update Vendor") : t("Register Vendor")}</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: SINGLE LEDGER (CREATE / EDIT)                                      */}
      {/* ========================================================================= */}
      <Modal
        isOpen={singleLedgerModalOpen}
        onClose={() => setSingleLedgerModalOpen(false)}
        title={editingLedgerId ? t("Edit Expense Ledger") : t("Create New Expense Ledger")}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveLedger} className="space-y-3.5 text-xs">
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
                onChange={(e) => setLedgerForm({ ...ledgerForm, status: e.target.value as any })}
              >
                <option value="Active">{t("Active")}</option>
                <option value="Inactive">{t("Inactive")}</option>
              </Select>
            </div>
          </div>

          <div>
            <Input
              label={t("Ledger Head Name")}
              requiredField
              value={ledgerForm.name}
              onChange={(e) => setLedgerForm({ ...ledgerForm, name: e.target.value })}
              placeholder="e.g. Science Lab Supplies"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Select
                label={t("Category")}
                requiredField
                value={ledgerForm.category}
                onChange={(e) => setLedgerForm({ ...ledgerForm, category: e.target.value as any })}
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
            <Input
              label={t("Description")}
              value={ledgerForm.description}
              onChange={(e) => setLedgerForm({ ...ledgerForm, description: e.target.value })}
              placeholder="Optional description"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setSingleLedgerModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button variant="primary" type="submit" disabled={actionLoading}>
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : null}
              <span>{editingLedgerId ? t("Update Ledger") : t("Save Ledger")}</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: VIEW LEDGER PASSBOOK (STATEMENT & TRANSACTIONS)                    */}
      {/* ========================================================================= */}
      <Modal
        isOpen={passbookModalOpen}
        onClose={() => setPassbookModalOpen(false)}
        title={t("Ledger Passbook Statement")}
        maxWidthClass="max-w-4xl"
      >
        {passbookLoading || !statementData ? (
          PageSkeletonInline ? <PageSkeletonInline rows={5} columns={5} hasAvatar={false} /> : null
        ) : (
          <div className="space-y-4 text-xs">
            <div className="bg-[#fcfcfc] p-4 rounded border border-[#e1e1e1]">
              <div className="flex items-center justify-between border-b border-[#eee] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-gray-100 text-teal font-bold border border-[#ddd]">
                      {statementData.ledger.code}
                    </span>
                    <h3 className="text-base font-bold text-[#333] m-0">{statementData.ledger.name}</h3>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 m-0">
                    {t("Category:")} {statementData.ledger.category}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-center">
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

            <div className="flex justify-end pt-2 border-t border-[#eee]">
              <Button variant="secondary" onClick={() => setPassbookModalOpen(false)}>
                {t("Close Passbook")}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: REJECT REMARKS MODAL                                               */}
      {/* ========================================================================= */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title={t("Reject Expense Voucher")}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-3.5 text-xs p-1">
          <p className="text-gray-600">
            {t("Please provide a reason or remarks for rejecting this expense voucher:")}
          </p>
          <Input
            value={rejectionRemarks}
            onChange={(e) => setRejectionRemarks(e.target.value)}
            placeholder={t("e.g. Invoice document missing, amount mismatch with quotation")}
            required
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setRejectModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button
              variant="danger"
              disabled={actionLoading}
              onClick={handleConfirmReject}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : null}
              <span>{t("Confirm Rejection")}</span>
            </Button>
          </div>
        </div>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: DELETE LEDGER                                                      */}
      {/* ========================================================================= */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={t("Delete Expense Ledger")}
        maxWidthClass="max-w-md"
      >
        {ledgerToDelete && (
          <div className="space-y-3.5 text-xs">
            <p>
              {t("Are you sure you want to delete ledger")} <strong>{ledgerToDelete.name}</strong>?
            </p>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
              <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
                {t("Cancel")}
              </Button>
              <Button variant="danger" disabled={actionLoading} onClick={handleConfirmDeleteLedger}>
                {t("Confirm Delete")}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ========================================================================= */}
      {/* OFFICIAL LIVE PRINTABLE EXPENSE VOUCHER PREVIEW MODAL                     */}
      {/* ========================================================================= */}
      <ExpenseVoucherModal
        isOpen={viewModalOpen}
        onClose={() => {
          setViewModalOpen(false);
          setViewingExpense(null);
        }}
        voucher={viewingExpense}
        onEdit={(v) => handleOpenEditExpense(v)}
      />
    </DashboardLayout>
  );
}

export const AccountExpensePage = withPageLoader(AccountExpensePageBase, {
  skeleton: "table",
  titleKey: "School Expense & Vendor Management",
  iconName: "fa-money",
  hasAvatar: false,
  columns: 7,
  displayName: "AccountExpensePage",
});
