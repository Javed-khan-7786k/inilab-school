import React, { useEffect, useState, useMemo } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { dataService } from "../../services/dataService";
import { withPageLoader, type WithPageLoaderInjectedProps } from "../../hoc";
import { useLanguage } from "../../context/LanguageContext";
import { authService } from "../../services/authService";
import { useAlert } from "../../context/AlertContext";
import type { FeeHeadItem, ClassRateItem, ClassItem } from "../../types";

function AccountFeeTypesPageBase({ PageSkeletonInline }: WithPageLoaderInjectedProps) {
  const { t } = useLanguage();
  const { showToast, showAlert, showConfirm } = useAlert();
  const userRole = (authService.getUserRole() || "admin").toLowerCase();
  const isAdmin = userRole === "admin" || userRole === "administrator" || userRole === "superadmin";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"heads" | "rates">("heads");

  // Fee Structure Data from MongoDB
  const [structureName, setStructureName] = useState("Standard School Fee Structure");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [feeHeads, setFeeHeads] = useState<FeeHeadItem[]>([]);
  const [classRates, setClassRates] = useState<ClassRateItem[]>([]);
  const [classList, setClassList] = useState<ClassItem[]>([]);

  // Search & Filters for Fee Heads
  const [headSearch, setHeadSearch] = useState("");
  const [termFilter, setTermFilter] = useState("");

  // Form for New Fee Head
  const [newHeadName, setNewHeadName] = useState("");
  const [newHeadTerm, setNewHeadTerm] = useState<"Monthly" | "Annually" | "Halfyearly" | "Quarterly" | "Onetime">("Monthly");
  const [newHeadAmount, setNewHeadAmount] = useState<number>(0);
  const [newHeadDesc, setNewHeadDesc] = useState("");
  const [newHeadIsTuition, setNewHeadIsTuition] = useState(false);

  // Inline Head Editing State
  const [editingHeadIndex, setEditingHeadIndex] = useState<number | null>(null);
  const [editingHeadData, setEditingHeadData] = useState<FeeHeadItem | null>(null);

  // Bulk Rate Tool State
  const [bulkAmount, setBulkAmount] = useState<number>(100);

  const fetchStructure = async () => {
    setLoading(true);
    try {
      const [struct, classes] = await Promise.all([
        dataService.getFeeStructure(),
        dataService.getClasses().catch(() => []),
      ]);

      if (struct) {
        setStructureName(struct.name || "Standard School Fee Structure");
        setAcademicYear(struct.academicYear || "2026-2027");
        setFeeHeads(struct.feeHeads || []);
        setClassRates(struct.classRates || []);
      }
      setClassList(classes);

      // If classRates are empty, initialize default class rates from classList
      if ((!struct || !struct.classRates || struct.classRates.length === 0) && classes.length > 0) {
        const initRates = classes.map((c) => ({
          className: c.name,
          tuitionAmount: 1000,
        }));
        setClassRates(initRates);
      }
    } catch (err) {
      console.error("Failed to load fee structure from DB", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStructure();
  }, []);

  const handleSaveStructure = async () => {
    if (!isAdmin) {
      showAlert(t("Access Restricted: Only Administrator users can save or update the school Fee Structure."), "warning");
      return;
    }
    setSaving(true);
    try {
      await dataService.updateFeeStructure({
        name: structureName,
        academicYear,
        feeHeads,
        classRates,
        isActive: true,
      });
      showToast(t("Fee Structure & Rates updated successfully in MongoDB!"), "success");
      fetchStructure();
    } catch (err: any) {
      showToast(t("Error saving fee structure: ") + (err.message || err), "error");
    } finally {
      setSaving(false);
    }
  };

  // Add new Fee Head
  const handleAddFeeHead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      showAlert(t("Access Restricted: Only Administrator users can add fee heads."), "warning");
      return;
    }
    if (!newHeadName.trim()) {
      showToast(t("Fee head name is required"), "warning");
      return;
    }
    const updated = [
      ...feeHeads,
      {
        headName: newHeadName.trim(),
        term: newHeadTerm,
        defaultAmount: Number(newHeadAmount) || 0,
        isTuition: newHeadIsTuition,
        description: newHeadDesc.trim(),
      },
    ];
    setFeeHeads(updated);
    setNewHeadName("");
    setNewHeadAmount(0);
    setNewHeadDesc("");
    setNewHeadIsTuition(false);
    showToast(t("Fee Head added successfully"), "success");
  };

  // Inline Editing Handlers
  const handleStartEditHead = (index: number) => {
    if (!isAdmin) return;
    setEditingHeadIndex(index);
    setEditingHeadData({ ...feeHeads[index] });
  };

  const handleSaveEditHead = (index: number) => {
    if (editingHeadData === null) return;
    const updated = [...feeHeads];
    updated[index] = editingHeadData;
    setFeeHeads(updated);
    setEditingHeadIndex(null);
    setEditingHeadData(null);
    showToast(t("Fee head updated locally. Click 'Save Fee Structure' to persist."), "info");
  };

  const handleRemoveFeeHead = async (index: number) => {
    if (!isAdmin) {
      showAlert(t("Access Restricted: Only Administrator users can remove fee heads."), "warning");
      return;
    }
    const confirmed = await showConfirm({
      title: t("Remove Fee Head"),
      message: t("Are you sure you want to remove this Fee Head?"),
      confirmText: t("Remove"),
      variant: "danger",
    });
    if (confirmed) {
      setFeeHeads(feeHeads.filter((_, idx) => idx !== index));
      showToast(t("Fee head removed"), "info");
    }
  };

  const handleRateChange = (className: string, amount: number) => {
    if (!isAdmin) return;
    const updated = classRates.map((cr) =>
      cr.className.toLowerCase() === className.toLowerCase() ? { ...cr, tuitionAmount: amount } : cr
    );
    // If not found, add it
    if (!updated.some((cr) => cr.className.toLowerCase() === className.toLowerCase())) {
      updated.push({ className, tuitionAmount: amount });
    }
    setClassRates(updated);
  };

  // Bulk Apply Rate Adjustment
  const handleBulkRateAdjust = (mode: "add" | "subtract" | "percent") => {
    if (!isAdmin) {
      showAlert(t("Access Restricted: Only Administrator users can adjust class rates."), "warning");
      return;
    }
    if (!bulkAmount || bulkAmount <= 0) return;

    const updated = classRates.map((cr) => {
      let val = cr.tuitionAmount;
      if (mode === "add") val += bulkAmount;
      else if (mode === "subtract") val = Math.max(0, val - bulkAmount);
      else if (mode === "percent") val = Math.round(val * (1 + bulkAmount / 100));
      return { ...cr, tuitionAmount: val };
    });

    setClassRates(updated);
    showToast(t("Class rates adjusted in matrix"), "info");
  };

  // Filtered Fee Heads
  const filteredFeeHeads = useMemo(() => {
    return feeHeads.filter((fh) => {
      const matchSearch = !headSearch || fh.headName.toLowerCase().includes(headSearch.toLowerCase());
      const matchTerm = !termFilter || fh.term === termFilter;
      return matchSearch && matchTerm;
    });
  }, [feeHeads, headSearch, termFilter]);

  // Statistics
  const totalTuitionHeads = useMemo(() => feeHeads.filter((h) => h.isTuition).length, [feeHeads]);

  return (
    <DashboardLayout>
      <PageHeaderBar titleKey="Fee Structure & Fee Types Setup" iconName="fa-cogs" breadcrumbLabel="Fee Setup" />

      <div className="p-5 bg-bodyBg space-y-6">
        {/* Top Operational Metrics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Icon name="fa-list-alt" className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Total Fee Heads")}</span>
              <strong className="text-lg font-bold text-gray-800">{feeHeads.length} Categories</strong>
            </div>
          </div>

          <div className="bg-white p-4 rounded border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <Icon name="fa-graduation-cap" className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Class Rates Configured")}</span>
              <strong className="text-lg font-bold text-gray-800">{classList.length || classRates.length} Classes</strong>
            </div>
          </div>

          <div className="bg-white p-4 rounded border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <Icon name="fa-calendar" className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Academic Session")}</span>
              <strong className="text-lg font-bold text-gray-800">{academicYear}</strong>
            </div>
          </div>

          <div className="bg-white p-4 rounded border border-[#e1e1e1] shadow-xs flex items-center gap-3">
            <div className={`p-3 rounded-lg ${isAdmin ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
              <Icon name={isAdmin ? "fa-shield" : "fa-lock"} className="text-xl" />
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-500 block">{t("Access Rights")}</span>
              <strong className={`text-xs font-bold ${isAdmin ? "text-green-700" : "text-amber-700"}`}>
                {isAdmin ? "Admin Full Access" : "Read-Only Mode"}
              </strong>
            </div>
          </div>
        </div>

        {!isAdmin && (
          <div className="bg-amber-50 border border-amber-300 rounded p-4 flex items-center gap-3 text-amber-900 text-xs font-semibold">
            <Icon name="fa-exclamation-triangle" className="text-amber-600 text-lg" />
            <div>
              <span className="font-bold">Access Restricted:</span> Only Administrator users can modify or save the school Fee Structure & Class Tuition Rates. You are currently viewing in read-only mode.
            </div>
          </div>
        )}

        {/* Top Header Card */}
        <div className="bg-white p-5 rounded-[3px] border border-[#e1e1e1] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-[18px] font-bold text-[#444] m-0">
                {structureName}
              </h2>
              <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase border border-green-300">
                Live MongoDB Sync
              </span>
            </div>
            <p className="text-xs text-gray-500 m-0">
              {t("Set up master fee heads, payment frequencies, and class tuition rates stored directly in MongoDB.")}
            </p>
          </div>

          {isAdmin ? (
            <Button
              variant="success"
              onClick={handleSaveStructure}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-green-600 hover:bg-green-700 text-white shadow-sm cursor-pointer"
            >
              {saving ? <Icon name="fa-spinner" className="fa-spin" /> : <Icon name="fa-save" />}
              {saving ? t("Saving Changes...") : t("Save Fee Structure to DB")}
            </Button>
          ) : (
            <span className="text-xs font-bold text-gray-400 italic px-3 py-1 bg-gray-100 rounded border border-gray-200">
              <Icon name="fa-lock" className="mr-1" /> Admin Only (Save Disabled)
            </span>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#ddd] bg-white rounded-t px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("heads")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "heads"
                ? "border-teal text-teal font-extrabold bg-blue-50/50 rounded-t"
                : "border-transparent text-gray-600 hover:text-dark"
            }`}
          >
            <Icon name="fa-list" /> {t("Fee Types / Fee Heads Setup")} ({feeHeads.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rates")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "rates"
                ? "border-teal text-teal font-extrabold bg-blue-50/50 rounded-t"
                : "border-transparent text-gray-600 hover:text-dark"
            }`}
          >
            <Icon name="fa-graduation-cap" /> {t("Class Tuition Rates Setup")}
          </button>
        </div>

        {loading ? (
          PageSkeletonInline ? <PageSkeletonInline rows={6} columns={5} hasAvatar={false} /> : null
        ) : activeTab === "heads" ? (
          /* TAB 1: FEE HEADS SETUP */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add Fee Head Form */}
            <div className="bg-white p-5 rounded-[3px] border border-[#e1e1e1] shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#444] pb-2 border-b border-[#eee] flex items-center gap-2 m-0">
                <Icon name="fa-plus-circle" className="text-teal" /> {t("Add New Fee Head")}
              </h3>
              <form onSubmit={handleAddFeeHead} className="space-y-4 text-xs">
                <div>
                  <Input
                    label={t("Fee Head Name")}
                    placeholder="e.g. Exam Fee, Transport Fee, Computer Fee"
                    value={newHeadName}
                    onChange={(e) => setNewHeadName(e.target.value)}
                    requiredField
                  />
                </div>

                <div>
                  <Select
                    label={t("Frequency Term")}
                    value={newHeadTerm}
                    onChange={(e: any) => setNewHeadTerm(e.target.value)}
                  >
                    <option value="Monthly">{t("Monthly")}</option>
                    <option value="Quarterly">{t("Quarterly")}</option>
                    <option value="Halfyearly">{t("Half Yearly")}</option>
                    <option value="Annually">{t("Annually")}</option>
                    <option value="Onetime">{t("One Time / Admission")}</option>
                  </Select>
                </div>

                <div>
                  <Input
                    label={t("Default Amount (₹)")}
                    type="number"
                    value={newHeadAmount}
                    onChange={(e) => setNewHeadAmount(Number(e.target.value))}
                  />
                </div>

                <div>
                  <Input
                    label={t("Description / Notes")}
                    placeholder="Optional category description..."
                    value={newHeadDesc}
                    onChange={(e) => setNewHeadDesc(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2 pt-1 bg-blue-50/50 p-2.5 rounded border border-blue-100">
                  <input
                    type="checkbox"
                    id="isTuition"
                    checked={newHeadIsTuition}
                    onChange={(e) => setNewHeadIsTuition(e.target.checked)}
                    className="rounded border-gray-300 text-teal focus:ring-teal cursor-pointer"
                  />
                  <label htmlFor="isTuition" className="text-xs font-semibold text-gray-800 cursor-pointer">
                    {t("Is Main Tuition Fee Head")}
                  </label>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={!isAdmin}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 font-bold shadow-sm"
                >
                  <Icon name="fa-plus" /> {t("Add Fee Head")}
                </Button>
              </form>
            </div>

            {/* Fee Heads List Table */}
            <div className="lg:col-span-2 bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden flex flex-col">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-[#444] m-0 flex items-center gap-2">
                  <Icon name="fa-list-ul" className="text-teal" /> {t("Configured Fee Heads")}
                  <span className="text-xs text-gray-500 font-normal">({filteredFeeHeads.length} shown)</span>
                </h3>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Input
                    placeholder="Filter by name..."
                    value={headSearch}
                    onChange={(e) => setHeadSearch(e.target.value)}
                    className="text-xs h-8 w-36 sm:w-44"
                  />
                  <Select
                    value={termFilter}
                    onChange={(e) => setTermFilter(e.target.value)}
                    className="text-xs h-8 w-28 sm:w-32"
                  >
                    <option value="">All Terms</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Halfyearly">Halfyearly</option>
                    <option value="Annually">Annually</option>
                    <option value="Onetime">Onetime</option>
                  </Select>
                </div>
              </div>

              {filteredFeeHeads.length === 0 ? (
                <div className="p-8 text-center text-gray-500 italic">
                  {t("No fee heads matching filter. Add your first fee head on the left.")}
                </div>
              ) : (
                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold text-xs">
                        <th className="px-4 py-3 border-r border-[#eee]">#</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Head Name")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Term")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Default Amount")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Type")}</th>
                        <th className="px-4 py-3 text-center">{t("Action")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredFeeHeads.map((fh, idx) => {
                        const isEditing = editingHeadIndex === idx;
                        return (
                          <tr key={idx} className="hover:bg-[#fcfcfc] transition-colors">
                            <td className="px-4 py-3 border-r border-[#eee] text-xs text-gray-500">{idx + 1}</td>
                            <td className="px-4 py-3 border-r border-[#eee] font-bold text-teal">
                              {isEditing ? (
                                <Input
                                  value={editingHeadData?.headName || ""}
                                  onChange={(e) =>
                                    setEditingHeadData(editingHeadData ? { ...editingHeadData, headName: e.target.value } : null)
                                  }
                                  className="h-7 text-xs font-bold"
                                />
                              ) : (
                                <div>
                                  {fh.headName}
                                  {fh.description && (
                                    <span className="block text-[11px] font-normal text-gray-400 truncate max-w-xs">
                                      {fh.description}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 border-r border-[#eee]">
                              {isEditing ? (
                                <Select
                                  value={editingHeadData?.term || "Monthly"}
                                  onChange={(e: any) =>
                                    setEditingHeadData(editingHeadData ? { ...editingHeadData, term: e.target.value } : null)
                                  }
                                  className="h-7 text-xs"
                                >
                                  <option value="Monthly">Monthly</option>
                                  <option value="Quarterly">Quarterly</option>
                                  <option value="Halfyearly">Halfyearly</option>
                                  <option value="Annually">Annually</option>
                                  <option value="Onetime">Onetime</option>
                                </Select>
                              ) : (
                                <span className="inline-block bg-blue-50 text-blue-800 text-[11px] px-2 py-0.5 rounded font-semibold border border-blue-200">
                                  {fh.term}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 border-r border-[#eee] font-bold text-dark">
                              {isEditing ? (
                                <Input
                                  type="number"
                                  value={editingHeadData?.defaultAmount || 0}
                                  onChange={(e) =>
                                    setEditingHeadData(
                                      editingHeadData ? { ...editingHeadData, defaultAmount: Number(e.target.value) } : null
                                    )
                                  }
                                  className="h-7 text-xs font-bold"
                                />
                              ) : (
                                `₹${fh.defaultAmount}`
                              )}
                            </td>
                            <td className="px-4 py-3 border-r border-[#eee] text-xs">
                              {fh.isTuition ? (
                                <span className="text-purple-700 font-bold bg-purple-50 border border-purple-200 px-2 py-0.5 rounded text-[11px]">
                                  Main Tuition
                                </span>
                              ) : (
                                <span className="text-gray-600 bg-gray-50 px-2 py-0.5 rounded border border-gray-200 text-[11px]">
                                  Standard Fee
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center whitespace-nowrap">
                              {isEditing ? (
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditHead(idx)}
                                  className="p-1 text-green-700 hover:bg-green-50 rounded transition-colors mr-1 cursor-pointer"
                                  title="Save Inline Changes"
                                >
                                  <Icon name="fa-check" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleStartEditHead(idx)}
                                  className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors mr-1 cursor-pointer"
                                  title="Edit Fee Head"
                                >
                                  <Icon name="fa-edit" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveFeeHead(idx)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                title={t("Delete Fee Head")}
                              >
                                <Icon name="fa-trash" />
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
        ) : (
          /* TAB 2: CLASS TUITION RATES SETUP */
          <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#eee] pb-4 gap-4">
              <div>
                <h3 className="text-base font-bold text-[#444] m-0 flex items-center gap-2">
                  <Icon name="fa-graduation-cap" className="text-teal" /> {t("Class-wise Tuition Rates Matrix")}
                </h3>
                <p className="text-xs text-gray-500 m-0 mt-0.5">
                  {t("Specify the monthly tuition amount charged for each class grade in your school.")}
                </p>
              </div>

              {/* Bulk Rate Tool */}
              <div className="flex flex-wrap items-center gap-2 bg-gray-50 p-2 rounded border border-gray-200 text-xs">
                <span className="font-semibold text-gray-700">{t("Bulk Adjust")}:</span>
                <Input
                  type="number"
                  value={bulkAmount}
                  onChange={(e) => setBulkAmount(Number(e.target.value))}
                  className="w-20 h-7 text-xs font-bold"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleBulkRateAdjust("add")}
                  className="py-1 px-2 text-xs"
                >
                  +₹ Add
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleBulkRateAdjust("percent")}
                  className="py-1 px-2 text-xs"
                >
                  +% Increase
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {classList.map((cls) => {
                const rateObj = classRates.find((cr) => cr.className.toLowerCase() === cls.name.toLowerCase());
                const currentAmount = rateObj ? rateObj.tuitionAmount : 1000;
                return (
                  <div key={cls.id} className="p-4 border border-gray-200 rounded-lg bg-gray-50/70 hover:bg-white hover:border-teal/50 transition-all shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-teal flex items-center gap-1.5">
                        <Icon name="fa-book" className="text-xs text-gray-400" /> Class {cls.name}
                      </span>
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider bg-gray-200 px-1.5 py-0.5 rounded">
                        {t("Monthly")}
                      </span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500 font-bold">₹</span>
                      <input
                        type="number"
                        disabled={!isAdmin}
                        value={currentAmount}
                        onChange={(e) => handleRateChange(cls.name, Number(e.target.value))}
                        className="w-full pl-7 pr-3 py-1.5 border border-gray-300 rounded text-sm font-bold text-dark focus:outline-none focus:ring-1 focus:ring-teal disabled:bg-gray-100"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-gray-200 flex justify-end">
              {isAdmin && (
                <Button
                  variant="success"
                  onClick={handleSaveStructure}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold bg-green-600 hover:bg-green-700 text-white shadow-sm cursor-pointer"
                >
                  {saving ? <Icon name="fa-spinner" className="fa-spin" /> : <Icon name="fa-save" />}
                  {saving ? t("Saving Rates...") : t("Save Class Rates to DB")}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export const AccountFeeTypesPage = withPageLoader(AccountFeeTypesPageBase, {
  skeleton: "table",
  titleKey: "Fee Types & Rates",
  iconName: "fa-cogs",
  hasAvatar: false,
  columns: 5,
  displayName: "AccountFeeTypesPage",
});

