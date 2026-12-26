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
import type { IncomeItem, IncomeHead, IncomesResponse } from "../../types";
import { numberToIndianWords } from "../../Utils/numberToWords";
import {
  type ExportColumn,
  exportExcelWithImages,
  exportPdfWithImages,
  handleExportCsv,
  handleCopyToClipboard,
} from "../../Utils/exportService";

const INCOME_CATEGORIES = [
  "Academic & Tuition",
  "Admission & Registration",
  "Transport & Bus",
  "Hostel & Boarding",
  "Donations & Charities",
  "Grants & Aid",
  "Sales & Merchandise",
  "Rent & Lease",
  "Events & Sponsorship",
  "Fines & Penalties",
  "Interest & Banking",
  "Miscellaneous",
];

function AccountIncomePageBase({ PageSkeletonInline }: WithPageLoaderInjectedProps) {
  const { t } = useLanguage();
  const { showToast } = useAlert();

  const userRole = (authService.getUserRole() || "Admin").toLowerCase();
  const isAuthorized =
    userRole === "admin" || userRole === "administrator" || userRole === "principal" || userRole === "accountant";

  // Active view tab: "incomes" | "heads"
  const [activeTab, setActiveTab] = useState<"incomes" | "heads">("incomes");

  // Loading states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Data states
  const [incomes, setIncomes] = useState<IncomeItem[]>([]);
  const [heads, setHeads] = useState<IncomeHead[]>([]);
  const [totalExpenseAmount, setTotalExpenseAmount] = useState(0);

  // Filter states: Incomes
  const [incomeSearch, setIncomeSearch] = useState("");
  const [incomeHeadFilter, setIncomeHeadFilter] = useState("All");
  const [incomePaymentMethodFilter, setIncomePaymentMethodFilter] = useState("All");
  const [incomeStartDate, setIncomeStartDate] = useState("");
  const [incomeEndDate, setIncomeEndDate] = useState("");

  // Filter states: Heads
  const [headSearch, setHeadSearch] = useState("");
  const [headCategoryFilter, setHeadCategoryFilter] = useState("All");
  const [headStatusFilter, setHeadStatusFilter] = useState("All");

  // Export & View Modal states
  const [exportLoading, setExportLoading] = useState(false);
  const [viewingIncome, setViewingIncome] = useState<IncomeItem | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  // Modal 1: Record / Edit Income Receipt
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [incomeForm, setIncomeForm] = useState<{
    incomeHeadId: string;
    title: string;
    date: string;
    amount: number;
    paymentMethod: "Cash" | "Cheque" | "Bank Transfer" | "UPI" | "Credit/Debit Card" | "Demand Draft";
    referenceNo: string;
    receivedFrom: string;
    payerPhone: string;
    note: string;
  }>({
    incomeHeadId: "",
    title: "",
    date: new Date().toISOString().split("T")[0],
    amount: 0,
    paymentMethod: "Cash",
    referenceNo: "",
    receivedFrom: "",
    payerPhone: "",
    note: "",
  });

  // Modal 2: Add / Edit Income Head
  const [headModalOpen, setHeadModalOpen] = useState(false);
  const [editingHeadId, setEditingHeadId] = useState<string | null>(null);
  const [headForm, setHeadForm] = useState<{
    name: string;
    code: string;
    category: string;
    description: string;
    status: "Active" | "Inactive";
  }>({
    name: "",
    code: "",
    category: "Academic & Tuition",
    description: "",
    status: "Active",
  });

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [incomesRes, headsRes, expensesRes] = await Promise.all([
        dataService.getIncomes(),
        dataService.getIncomeHeads(),
        dataService.getExpenses(),
      ]);

      if (incomesRes) {
        setIncomes(incomesRes.incomes || []);
      }
      if (headsRes) {
        setHeads(headsRes.heads || []);
      }
      if (expensesRes) {
        setTotalExpenseAmount(expensesRes.summary?.totalAmount || 0);
      }
    } catch (err: any) {
      console.error("Error fetching income data:", err);
      showToast(t("Error loading income data: ") + (err.response?.data?.message || err.message), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered Incomes
  const filteredIncomes = useMemo(() => {
    return incomes.filter((inc) => {
      const matchSearch =
        !incomeSearch ||
        inc.title.toLowerCase().includes(incomeSearch.toLowerCase()) ||
        inc.receiptNo.toLowerCase().includes(incomeSearch.toLowerCase()) ||
        inc.receivedFrom.toLowerCase().includes(incomeSearch.toLowerCase()) ||
        (inc.payerPhone && inc.payerPhone.includes(incomeSearch)) ||
        inc.incomeHeadName.toLowerCase().includes(incomeSearch.toLowerCase());

      const matchHead = incomeHeadFilter === "All" || String(inc.incomeHeadId) === incomeHeadFilter;
      const matchMethod = incomePaymentMethodFilter === "All" || inc.paymentMethod === incomePaymentMethodFilter;

      const incDate = inc.date ? inc.date.split("T")[0] : "";
      const matchStartDate = !incomeStartDate || incDate >= incomeStartDate;
      const matchEndDate = !incomeEndDate || incDate <= incomeEndDate;

      return matchSearch && matchHead && matchMethod && matchStartDate && matchEndDate;
    });
  }, [incomes, incomeSearch, incomeHeadFilter, incomePaymentMethodFilter, incomeStartDate, incomeEndDate]);

  // Filtered Heads
  const filteredHeads = useMemo(() => {
    return heads.filter((h) => {
      const matchSearch =
        !headSearch ||
        h.name.toLowerCase().includes(headSearch.toLowerCase()) ||
        h.code.toLowerCase().includes(headSearch.toLowerCase()) ||
        (h.description && h.description.toLowerCase().includes(headSearch.toLowerCase()));

      const matchCategory = headCategoryFilter === "All" || h.category === headCategoryFilter;
      const matchStatus = headStatusFilter === "All" || h.status === headStatusFilter;

      return matchSearch && matchCategory && matchStatus;
    });
  }, [heads, headSearch, headCategoryFilter, headStatusFilter]);

  // Summary statistics
  const summary = useMemo(() => {
    const totalAllTime = incomes.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const thisMonthStr = new Date().toISOString().slice(0, 7); // YYYY-MM
    const totalThisMonth = incomes
      .filter((item) => (item.date || "").startsWith(thisMonthStr))
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const netCashFlow = totalAllTime - totalExpenseAmount;

    return {
      totalCount: incomes.length,
      totalAllTime,
      totalThisMonth,
      netCashFlow,
    };
  }, [incomes, totalExpenseAmount]);

  const filteredTotalAmount = useMemo(() => {
    return filteredIncomes.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [filteredIncomes]);

  // Date range presets helper
  const setQuickDateRange = (preset: "today" | "thisMonth" | "clear") => {
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    if (preset === "today") {
      setIncomeStartDate(todayStr);
      setIncomeEndDate(todayStr);
    } else if (preset === "thisMonth") {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
      setIncomeStartDate(firstDay);
      setIncomeEndDate(todayStr);
    } else {
      setIncomeStartDate("");
      setIncomeEndDate("");
    }
  };

  // Export Incomes
  const exportColumns: ExportColumn[] = [
    { header: "Receipt No", accessorKey: "receiptNo" },
    { header: "Date", accessorKey: "date" },
    { header: "Received From (Payer)", accessorKey: "receivedFrom" },
    { header: "Income Head", accessorKey: "incomeHeadName" },
    { header: "Particulars / Title", accessorKey: "title" },
    { header: "Payment Mode", accessorKey: "paymentMethod" },
    { header: "Amount (₹)", accessorKey: "amount" },
    { header: "Reference No", accessorKey: "referenceNo" },
  ];

  const handleExportIncomes = async (format: "excel" | "pdf" | "csv" | "copy") => {
    if (filteredIncomes.length === 0) {
      showToast(t("No income receipts available to export"), "warning");
      return;
    }

    const filename = "School_Income_Receipts_Report";
    const preparedData = filteredIncomes.map((inc, idx) => ({
      sno: idx + 1,
      receiptNo: inc.receiptNo,
      date: inc.date ? inc.date.split("T")[0] : "-",
      receivedFrom: inc.receivedFrom,
      incomeHeadName: inc.incomeHeadName,
      title: inc.title,
      paymentMethod: inc.paymentMethod,
      amount: inc.amount,
      referenceNo: inc.referenceNo || "-",
    }));

    setExportLoading(true);
    try {
      if (format === "excel") await exportExcelWithImages(preparedData, exportColumns, filename);
      else if (format === "pdf") await exportPdfWithImages(preparedData, exportColumns, filename);
      else if (format === "csv") handleExportCsv(preparedData, exportColumns, filename);
      else {
        handleCopyToClipboard(preparedData, exportColumns);
        showToast(t("Copied to clipboard!"), "success");
      }
    } catch (err: any) {
      showToast(t("Export failed: ") + err.message, "error");
    } finally {
      setExportLoading(false);
    }
  };

  // Handlers for Income Receipts
  const handleOpenRecordIncome = (preselectedHeadId?: string) => {
    setEditingIncomeId(null);
    setIncomeForm({
      incomeHeadId: preselectedHeadId || (heads.length > 0 ? heads[0].id : ""),
      title: "",
      date: new Date().toISOString().split("T")[0],
      amount: 0,
      paymentMethod: "Cash",
      referenceNo: "",
      receivedFrom: "",
      payerPhone: "",
      note: "",
    });
    setIncomeModalOpen(true);
  };

  const handleOpenEditIncome = (income: IncomeItem) => {
    setEditingIncomeId(income.id);
    setIncomeForm({
      incomeHeadId: income.incomeHeadId,
      title: income.title,
      date: income.date,
      amount: income.amount,
      paymentMethod: income.paymentMethod,
      referenceNo: income.referenceNo || "",
      receivedFrom: income.receivedFrom,
      payerPhone: income.payerPhone || "",
      note: income.note || "",
    });
    setIncomeModalOpen(true);
  };

  const handleSaveIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomeForm.incomeHeadId) {
      showToast(t("Please select an Income Head"), "warning");
      return;
    }
    if (!incomeForm.receivedFrom.trim()) {
      showToast(t("Received From (Payer name) is required"), "warning");
      return;
    }
    if (!incomeForm.title.trim()) {
      showToast(t("Income Title is required"), "warning");
      return;
    }
    if (!incomeForm.amount || incomeForm.amount <= 0) {
      showToast(t("Please enter a valid amount greater than 0"), "warning");
      return;
    }

    setActionLoading(true);
    try {
      if (editingIncomeId) {
        await dataService.updateIncome(editingIncomeId, incomeForm);
        showToast(t("Income receipt updated successfully!"), "success");
      } else {
        await dataService.createIncome(incomeForm);
        showToast(t("Income receipt recorded successfully!"), "success");
      }
      setIncomeModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving income"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteIncome = async (income: IncomeItem) => {
    if (!window.confirm(t(`Are you sure you want to delete receipt #${income.receiptNo}?`))) return;
    setActionLoading(true);
    try {
      await dataService.deleteIncome(income.id);
      showToast(t("Income receipt deleted successfully!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error deleting income"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Handlers for Income Heads
  const handleOpenAddHead = () => {
    setEditingHeadId(null);
    setHeadForm({
      name: "",
      code: "",
      category: "Academic & Tuition",
      description: "",
      status: "Active",
    });
    setHeadModalOpen(true);
  };

  const handleOpenEditHead = (head: IncomeHead) => {
    setEditingHeadId(head.id);
    setHeadForm({
      name: head.name,
      code: head.code,
      category: head.category,
      description: head.description || "",
      status: head.status,
    });
    setHeadModalOpen(true);
  };

  const handleSaveHead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headForm.name.trim() || !headForm.code.trim()) {
      showToast(t("Head Name and Code are required"), "warning");
      return;
    }

    setActionLoading(true);
    try {
      if (editingHeadId) {
        await dataService.updateIncomeHead(editingHeadId, headForm);
        showToast(t("Income head updated successfully!"), "success");
      } else {
        await dataService.createIncomeHead(headForm);
        showToast(t("Income head created successfully!"), "success");
      }
      setHeadModalOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error saving head"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteHead = async (head: IncomeHead) => {
    if (!window.confirm(t(`Are you sure you want to delete income head '${head.name}'?`))) return;
    setActionLoading(true);
    try {
      await dataService.deleteIncomeHead(head.id);
      showToast(t("Income head deleted successfully!"), "success");
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || t("Error deleting head"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="bg-white rounded-[4px] shadow-[0_1px_1px_rgba(0,0,0,.1)] border border-[#e7eaec] overflow-hidden">
        {/* Header Section using PageHeaderBar */}
        <PageHeaderBar
          titleKey="School Income & Revenue Management"
          iconName="fa-plus-circle"
          breadcrumbLabel="Account Income"
        />

        {/* Main Content Area */}
        <div className="p-[15px] space-y-4">
          {/* Top Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded">
                <Icon name="fa-money" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Total Income (Month)")}</span>
                <strong className="text-lg font-bold text-emerald-700">₹{summary.totalThisMonth.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded">
                <Icon name="fa-line-chart" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Total Income (All-Time)")}</span>
                <strong className="text-lg font-bold text-blue-800">₹{summary.totalAllTime.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded">
                <Icon name="fa-file-text-o" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Receipts Issued")}</span>
                <strong className="text-lg font-bold text-[#333]">{summary.totalCount} {t("Receipts")}</strong>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-[3px] border border-[#e7eaec] shadow-2xs flex items-center gap-3">
              <div className="p-2.5 bg-teal/10 text-teal rounded">
                <Icon name="fa-balance-scale" className="text-lg" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#676a6c] block">{t("Net School Cash Flow")}</span>
                <strong
                  className={`text-lg font-bold ${summary.netCashFlow >= 0 ? "text-emerald-700" : "text-rose-600"
                    }`}
                >
                  ₹{summary.netCashFlow.toLocaleString("en-IN")}
                </strong>
              </div>
            </div>
          </div>

          {/* Table Container Card matching GenericTablePage */}
          <div className="border border-[#e7eaec] rounded-[3px] overflow-hidden bg-white">
            {/* Tab Header Strip matching GenericTablePage */}
            <div className="bg-[#f5f5f5] border-b border-[#e7eaec] px-4 py-2 flex flex-wrap gap-2 select-none">
              <button
                type="button"
                onClick={() => setActiveTab("incomes")}
                className={`px-4 py-1.5 text-[13px] rounded-t font-bold transition-all cursor-pointer flex items-center gap-2 select-none -mb-[9px] ${activeTab === "incomes"
                    ? "bg-white border border-[#e7eaec] border-b-white text-dark shadow-2xs"
                    : "text-[#676a6c] hover:text-dark hover:bg-gray-100"
                  }`}
              >
                <Icon name="fa-file-text-o" />
                <span>{t("Income Receipts")}</span>
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                  {incomes.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("heads")}
                className={`px-4 py-1.5 text-[13px] rounded-t font-bold transition-all cursor-pointer flex items-center gap-2 select-none -mb-[9px] ${activeTab === "heads"
                    ? "bg-white border border-[#e7eaec] border-b-white text-dark shadow-2xs"
                    : "text-[#676a6c] hover:text-dark hover:bg-gray-100"
                  }`}
              >
                <Icon name="fa-list-alt" />
                <span>{t("Income Heads / Categories")}</span>
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-blue-800 font-bold">
                  {heads.length}
                </span>
              </button>
            </div>

        {/* TAB 1: INCOME RECEIPTS */}
        {activeTab === "incomes" && (
          <div className="p-4 space-y-4">
            <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-sm space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1">
                  <div className="w-full sm:w-64">
                    <Input
                      placeholder={t("Search receipt #, payer, title...")}
                      value={incomeSearch}
                      onChange={(e) => setIncomeSearch(e.target.value)}
                    />
                  </div>

                  <div className="w-full sm:w-56">
                    <Select
                      value={incomeHeadFilter}
                      onChange={(e) => setIncomeHeadFilter(e.target.value)}
                    >
                      <option value="All">{t("All Income Heads")}</option>
                      {heads.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="w-full sm:w-44">
                    <Select
                      value={incomePaymentMethodFilter}
                      onChange={(e) => setIncomePaymentMethodFilter(e.target.value)}
                    >
                      <option value="All">{t("All Modes")}</option>
                      <option value="Cash">Cash</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="UPI">UPI</option>
                      <option value="Credit/Debit Card">Card</option>
                      <option value="Demand Draft">Demand Draft</option>
                    </Select>
                  </div>
                </div>

                <div>
                  <Button
                    variant="primary"
                    onClick={() => handleOpenRecordIncome()}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#1ab394] hover:bg-[#18a689] text-white font-bold"
                  >
                    <Icon name="fa-plus" /> {t("Record Income Receipt")}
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
                    value={incomeStartDate}
                    onChange={(e) => setIncomeStartDate(e.target.value)}
                    className="px-2 py-1 text-xs border border-[#dfe6e9] rounded bg-white"
                  />
                  <span className="text-xs text-gray-400">to</span>
                  <input
                    type="date"
                    value={incomeEndDate}
                    onChange={(e) => setIncomeEndDate(e.target.value)}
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
                  {(incomeStartDate || incomeEndDate) && (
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
                      onClick={() => handleExportIncomes("excel")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-[#f0f9f4] border-r border-[#d2d6de] text-emerald-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-file-excel-o" /> <span>{t("Excel")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportIncomes("pdf")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-[#fef2f2] border-r border-[#d2d6de] text-rose-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-file-pdf-o" /> <span>{t("PDF")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportIncomes("csv")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-gray-100 border-r border-[#d2d6de] text-gray-700 font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-file-text-o" /> <span>{t("CSV")}</span>
                    </button>
                    <button
                      type="button"
                      disabled={exportLoading}
                      onClick={() => handleExportIncomes("copy")}
                      className="px-2.5 py-1.5 bg-[#fcfcfc] hover:bg-gray-100 text-gray-700 font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Icon name="fa-copy" /> <span>{t("Copy")}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Incomes Data Table */}
            <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-[#444] m-0 flex items-center gap-2">
                  <span>{t("Income Receipts List")}</span>
                  <span className="text-xs font-normal text-gray-500">
                    ({filteredIncomes.length} {t("receipts")})
                  </span>
                </h3>

                {filteredIncomes.length > 0 && (
                  <div className="text-xs text-gray-600 font-medium bg-white px-3 py-1 rounded border border-[#e1e1e1]">
                    {t("Filtered Total")}:{" "}
                    <strong className="text-emerald-700 font-bold">
                      ₹{filteredTotalAmount.toLocaleString("en-IN")}
                    </strong>
                  </div>
                )}
              </div>

              {loading ? (
                PageSkeletonInline ? <PageSkeletonInline rows={8} columns={7} hasAvatar={false} /> : null
              ) : filteredIncomes.length === 0 ? (
                <div className="p-12 text-center text-gray-500 italic">
                  {t("No income receipts recorded yet. Click '+ Record Income Receipt' to add revenue.")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-3 py-2.5 border-r border-[#eee]">#</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Receipt #")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Date")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Received From (Payer)")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Income Head")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Particulars / Title")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Payment Mode")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-right">{t("Amount (₹)")}</th>
                        <th className="px-3 py-2.5 text-center">{t("Actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredIncomes.map((inc, idx) => (
                        <tr key={inc.id} className="border-b border-[#eee] hover:bg-[#fcfcfc] transition-colors">
                          <td className="px-3 py-2.5 border-r border-[#eee] text-gray-400 font-mono text-xs">
                            {idx + 1}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-mono font-bold text-emerald-700 text-xs">
                            {inc.receiptNo}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-gray-600 text-xs">
                            {inc.date}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-bold text-gray-900">
                            {inc.receivedFrom}
                            {inc.payerPhone && (
                              <span className="block text-[11px] text-gray-400 font-normal">
                                Tel: {inc.payerPhone}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee]">
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-semibold text-xs border border-blue-200">
                              {inc.incomeHeadName}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-[#333]">
                            <div className="font-medium">{inc.title}</div>
                            {inc.note && (
                              <div className="text-[11px] text-gray-400 line-clamp-1">{inc.note}</div>
                            )}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-xs text-gray-600">
                            <span className="font-semibold text-gray-700">{inc.paymentMethod}</span>
                            {inc.referenceNo && (
                              <span className="block text-[11px] text-gray-400 font-mono">
                                Ref: {inc.referenceNo}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-right font-black text-emerald-700 text-sm">
                            ₹{inc.amount.toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-2.5 text-center space-x-1 whitespace-nowrap">
                            <button
                              type="button"
                              title={t("View & Print Receipt")}
                              onClick={() => {
                                setViewingIncome(inc);
                                setViewModalOpen(true);
                              }}
                              className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors cursor-pointer border border-blue-200"
                            >
                              <Icon name="fa-eye" className="text-xs" />
                            </button>
                            <button
                              type="button"
                              title={t("Edit Receipt")}
                              onClick={() => handleOpenEditIncome(inc)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer border border-amber-200"
                            >
                              <Icon name="fa-pencil" className="text-xs" />
                            </button>
                            <button
                              type="button"
                              title={t("Delete Receipt")}
                              onClick={() => handleDeleteIncome(inc)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded transition-colors cursor-pointer border border-rose-200"
                            >
                              <Icon name="fa-trash-o" className="text-xs" />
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

        {/* TAB 2: INCOME HEADS */}
        {activeTab === "heads" && (
          <div className="p-4 space-y-4">
            <div className="bg-white p-4 rounded-[3px] border border-[#e1e1e1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="w-full sm:w-64">
                  <Input
                    placeholder={t("Search heads by code, name...")}
                    value={headSearch}
                    onChange={(e) => setHeadSearch(e.target.value)}
                  />
                </div>
                <div className="w-full sm:w-56">
                  <Select
                    value={headCategoryFilter}
                    onChange={(e) => setHeadCategoryFilter(e.target.value)}
                  >
                    <option value="All">{t("All Categories")}</option>
                    {INCOME_CATEGORIES.map((c) => (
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
                  onClick={handleOpenAddHead}
                  className="inline-flex items-center gap-1.5 bg-[#1ab394] hover:bg-[#18a689] text-white font-bold text-xs"
                >
                  <Icon name="fa-plus" /> {t("New Income Head")}
                </Button>
              </div>
            </div>

            {/* Heads Table */}
            <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#444] m-0 flex items-center gap-2">
                  <Icon name="fa-list-alt text-teal" />
                  <span>{t("Income Heads & Revenue Accounts")}</span>
                </h3>
              </div>

              {filteredHeads.length === 0 ? (
                <div className="p-12 text-center text-gray-500 italic">{t("No income heads found.")}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-3 py-2.5 border-r border-[#eee]">#</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Code")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Income Head Name")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Category")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee]">{t("Description")}</th>
                        <th className="px-3 py-2.5 border-r border-[#eee] text-center">{t("Status")}</th>
                        <th className="px-3 py-2.5 text-center">{t("Actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredHeads.map((h, idx) => (
                        <tr key={h.id} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                          <td className="px-3 py-2.5 border-r border-[#eee] text-gray-400 font-mono">{idx + 1}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-mono font-bold text-teal">{h.code}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] font-bold text-gray-800">{h.name}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee]">{h.category}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-gray-500">{h.description || "-"}</td>
                          <td className="px-3 py-2.5 border-r border-[#eee] text-center">
                            <span
                              className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${h.status === "Active"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : "bg-gray-100 text-gray-600 border border-gray-300"
                                }`}
                            >
                              {h.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center space-x-1 whitespace-nowrap">
                            <button
                              type="button"
                              title={t("Record Income under this head")}
                              onClick={() => handleOpenRecordIncome(h.id)}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded transition-colors cursor-pointer border border-emerald-200"
                            >
                              <Icon name="fa-plus" />
                            </button>
                            <button
                              type="button"
                              title={t("Edit Head")}
                              onClick={() => handleOpenEditHead(h)}
                              className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors cursor-pointer border border-amber-200"
                            >
                              <Icon name="fa-pencil" />
                            </button>
                            <button
                              type="button"
                              title={t("Delete Head")}
                              onClick={() => handleDeleteHead(h)}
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
      {/* MODAL 1: RECORD / EDIT INCOME RECEIPT                                      */}
      {/* ========================================================================= */}
      <Modal
        isOpen={incomeModalOpen}
        onClose={() => setIncomeModalOpen(false)}
        title={editingIncomeId ? t("Edit Income Receipt") : t("Record New Income Receipt")}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveIncome} className="space-y-3.5 text-xs p-1">
          <div>
            <label className="block text-xs font-semibold text-[#676a6c] mb-1">
              {t("Income Head / Category")} <span className="text-red-500">*</span>
            </label>
            <Select
              requiredField
              value={incomeForm.incomeHeadId}
              onChange={(e) => setIncomeForm({ ...incomeForm, incomeHeadId: e.target.value })}
            >
              <option value="" disabled>
                {t("-- Select Income Head --")}
              </option>
              {heads.map((h) => (
                <option key={h.id} value={h.id} disabled={h.status === "Inactive"}>
                  {h.code} - {h.name} ({h.category})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Received From (Payer)")} <span className="text-red-500">*</span>
              </label>
              <Input
                value={incomeForm.receivedFrom}
                onChange={(e) => setIncomeForm({ ...incomeForm, receivedFrom: e.target.value })}
                placeholder="e.g. Ramesh Patel, Trust Name"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Payer Phone / Contact")}
              </label>
              <Input
                value={incomeForm.payerPhone}
                onChange={(e) => setIncomeForm({ ...incomeForm, payerPhone: e.target.value })}
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#676a6c] mb-1">
              {t("Title / Particulars")} <span className="text-red-500">*</span>
            </label>
            <Input
              value={incomeForm.title}
              onChange={(e) => setIncomeForm({ ...incomeForm, title: e.target.value })}
              placeholder="e.g. Annual Sports Sponsorship / Canteen Monthly Rent"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Receipt Date")} <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={incomeForm.date}
                onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Amount Received (₹)")} <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                min="1"
                step="1"
                value={incomeForm.amount || ""}
                onChange={(e) => setIncomeForm({ ...incomeForm, amount: Number(e.target.value) })}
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
                value={incomeForm.paymentMethod}
                onChange={(e) =>
                  setIncomeForm({
                    ...incomeForm,
                    paymentMethod: e.target.value as any,
                  })
                }
              >
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="UPI">UPI</option>
                <option value="Credit/Debit Card">Credit/Debit Card</option>
                <option value="Demand Draft">Demand Draft</option>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#676a6c] mb-1">
                {t("Cheque / Txn / Ref #")}
              </label>
              <Input
                value={incomeForm.referenceNo}
                onChange={(e) => setIncomeForm({ ...incomeForm, referenceNo: e.target.value })}
                placeholder="Optional Reference No."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#676a6c] mb-1">
              {t("Remarks / Notes")}
            </label>
            <Input
              value={incomeForm.note}
              onChange={(e) => setIncomeForm({ ...incomeForm, note: e.target.value })}
              placeholder="Optional notes"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setIncomeModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={actionLoading}
              className="bg-[#1ab394] hover:bg-[#18a689] text-white font-bold"
            >
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : <Icon name="fa-check mr-1" />}
              <span>{editingIncomeId ? t("Update Receipt") : t("Issue Receipt")}</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 2: ADD / EDIT INCOME HEAD                                           */}
      {/* ========================================================================= */}
      <Modal
        isOpen={headModalOpen}
        onClose={() => setHeadModalOpen(false)}
        title={editingHeadId ? t("Edit Income Head") : t("Create New Income Head")}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveHead} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Input
                label={t("Head Code")}
                requiredField
                value={headForm.code}
                onChange={(e) => setHeadForm({ ...headForm, code: e.target.value.toUpperCase() })}
                placeholder="INC-FEST"
              />
            </div>
            <div>
              <Select
                label={t("Status")}
                value={headForm.status}
                onChange={(e) => setHeadForm({ ...headForm, status: e.target.value as any })}
              >
                <option value="Active">{t("Active")}</option>
                <option value="Inactive">{t("Inactive")}</option>
              </Select>
            </div>
          </div>

          <div>
            <Input
              label={t("Head Name")}
              requiredField
              value={headForm.name}
              onChange={(e) => setHeadForm({ ...headForm, name: e.target.value })}
              placeholder="e.g. Science Exhibition Registration"
            />
          </div>

          <div>
            <Select
              label={t("Category")}
              requiredField
              value={headForm.category}
              onChange={(e) => setHeadForm({ ...headForm, category: e.target.value })}
            >
              {INCOME_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Input
              label={t("Description")}
              value={headForm.description}
              onChange={(e) => setHeadForm({ ...headForm, description: e.target.value })}
              placeholder="Optional notes"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#eee]">
            <Button variant="secondary" onClick={() => setHeadModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button variant="primary" type="submit" disabled={actionLoading}>
              {actionLoading ? <Icon name="fa-spinner" className="fa-spin mr-1" /> : null}
              <span>{editingHeadId ? t("Update Head") : t("Save Head")}</span>
            </Button>
          </div>
        </form>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 3: OFFICIAL LIVE PRINTABLE INCOME RECEIPT SLIP                      */}
      {/* ========================================================================= */}
      {viewingIncome && (
        <Modal
          isOpen={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title={`${t("Income Receipt")} — ${viewingIncome.receiptNo}`}
          maxWidthClass="max-w-2xl"
        >
          <div className="space-y-4 text-xs">
            <div className="flex justify-end gap-2 print:hidden pb-2 border-b border-[#eee]">
              <Button variant="primary" onClick={() => window.print()} className="inline-flex items-center gap-1.5 text-xs">
                <Icon name="fa-print" /> <span>{t("Print Receipt")}</span>
              </Button>
              <Button variant="secondary" onClick={() => setViewModalOpen(false)} className="text-xs">
                {t("Close")}
              </Button>
            </div>

            <div className="bg-white p-6 border-2 border-slate-700 rounded text-slate-800 relative">
              {/* Receipt Stamp */}
              <div className="absolute top-4 right-4 transform rotate-12 pointer-events-none select-none opacity-85">
                <div className="border-2 border-emerald-600 text-emerald-700 bg-emerald-50 font-black text-[11px] tracking-wider uppercase px-2.5 py-0.5 rounded shadow-2xs">
                  ✓ PAYMENT RECEIVED
                </div>
              </div>

              {/* Header */}
              <div className="text-center pb-3 border-b-2 border-slate-800 mb-3">
                <h2 className="text-xl font-black text-slate-900 tracking-wider uppercase m-0">
                  KanakLabs International School
                </h2>
                <p className="text-[11px] text-slate-600 m-0">
                  Main Educational Campus • Affiliation: CBSE Board • Tel: +91 98765 43210
                </p>
                <div className="inline-block bg-emerald-800 text-white font-bold px-3 py-0.5 rounded text-[10px] uppercase tracking-wider mt-1.5">
                  OFFICIAL CASH / REVENUE CREDIT RECEIPT
                </div>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded mb-3 text-xs">
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Receipt No")}</span>
                  <span className="font-mono font-bold text-emerald-700">{viewingIncome.receiptNo}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Receipt Date")}</span>
                  <span className="font-semibold text-slate-800">{viewingIncome.date}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Payment Mode")}</span>
                  <span className="font-semibold text-blue-700">{viewingIncome.paymentMethod}</span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Ref / Txn #")}</span>
                  <span className="font-mono text-slate-700">{viewingIncome.referenceNo || "N/A"}</span>
                </div>
              </div>

              {/* Payer and Account Head */}
              <div className="grid grid-cols-2 gap-2 p-2.5 bg-white border border-slate-200 rounded mb-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">
                    {t("Received With Thanks From")}:
                  </span>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{viewingIncome.receivedFrom}</div>
                  {viewingIncome.payerPhone && (
                    <div className="text-[10px] text-slate-500">Tel: {viewingIncome.payerPhone}</div>
                  )}
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">
                    {t("Credit Account (Income Head)")}:
                  </span>
                  <div className="text-sm font-bold text-emerald-700 mt-0.5">{viewingIncome.incomeHeadName}</div>
                </div>
              </div>

              {/* Particulars */}
              <div className="border border-slate-300 rounded overflow-hidden mb-3">
                <table className="w-full text-xs">
                  <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                    <tr>
                      <th className="p-2 border-r border-slate-300 w-8 text-center">#</th>
                      <th className="p-2 border-r border-slate-300">{t("Particulars of Revenue / Description")}</th>
                      <th className="p-2 text-right w-32">{t("Amount (₹)")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="p-2 border-r border-slate-300 text-center font-mono">1</td>
                      <td className="p-2 border-r border-slate-300">
                        <div className="font-bold text-slate-900">{viewingIncome.title}</div>
                        {viewingIncome.note && <div className="text-[10px] text-slate-500 italic">Note: {viewingIncome.note}</div>}
                      </td>
                      <td className="p-2 text-right font-bold text-slate-900">
                        ₹{viewingIncome.amount?.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-300">
                    <tr>
                      <td colSpan={2} className="p-2 text-right uppercase text-[10px] text-slate-600">
                        {t("Total Amount Credited")}:
                      </td>
                      <td className="p-2 text-right text-emerald-700 font-black text-sm">
                        ₹{viewingIncome.amount?.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Amount in Words */}
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-xs mb-3 text-slate-800">
                <span className="font-bold text-amber-900 uppercase text-[9px] block tracking-wider">
                  {t("Amount in Words")}:
                </span>
                <div className="font-bold text-xs text-slate-900 mt-0.5 italic">
                  {numberToIndianWords(viewingIncome.amount || 0)}
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-6 border-t border-slate-300 grid grid-cols-1 xs:grid-cols-3 gap-4 text-center text-xs text-slate-600">
                <div>
                  <div className="border-t border-slate-400 pt-1 font-semibold text-[10px]">{t("Cashier / Received By")}</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 pt-1 font-semibold text-[10px]">{t("Accounts Officer")}</div>
                </div>
                <div>
                  <div className="border-t border-slate-400 pt-1 font-semibold text-[10px]">{t("Depositor Signature")}</div>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}

export const AccountIncomePage = withPageLoader(AccountIncomePageBase, {
  skeleton: "table",
  titleKey: "Income Management",
  iconName: "fa-plus-square",
  hasAvatar: false,
  columns: 7,
  displayName: "AccountIncomePage",
});
