import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";
import { dataService } from "../../services/dataService";
import { useLanguage } from "../../context/LanguageContext";
import { authService } from "../../services/authService";
import type { FeeHeadItem, ClassRateItem, ClassItem } from "../../types";

export function AccountFeeTypesPage() {
  const { t } = useLanguage();
  const userRole = (authService.getUserRole() || "admin").toLowerCase();
  const isAdmin = userRole === "admin" || userRole === "administrator" || userRole === "superadmin";

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"heads" | "rates">("heads");

  // Fee Structure Data from MongoDB
  const [structureName, setStructureName] = useState("Standard School Fee Structure");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [feeHeads, setFeeHeads] = useState<FeeHeadItem[]>([]);
  const [classRates, setClassRates] = useState<ClassRateItem[]>([]);
  const [classList, setClassList] = useState<ClassItem[]>([]);

  // Form for New Fee Head
  const [newHeadName, setNewHeadName] = useState("");
  const [newHeadTerm, setNewHeadTerm] = useState<"Monthly" | "Annually" | "Halfyearly" | "Quarterly" | "Onetime">("Monthly");
  const [newHeadAmount, setNewHeadAmount] = useState(0);
  const [newHeadDesc, setNewHeadDesc] = useState("");
  const [newHeadIsTuition, setNewHeadIsTuition] = useState(false);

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
      alert(t("Access Restricted: Only Administrator users can save or update the school Fee Structure."));
      return;
    }
    try {
      await dataService.updateFeeStructure({
        name: structureName,
        academicYear,
        feeHeads,
        classRates,
        isActive: true,
      });
      alert(t("Fee Structure & Rates updated successfully in MongoDB!"));
      fetchStructure();
    } catch (err: any) {
      alert(t("Error saving fee structure: ") + (err.message || err));
    }
  };

  // Add new Fee Head
  const handleAddFeeHead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      alert(t("Access Restricted: Only Administrator users can add fee heads."));
      return;
    }
    if (!newHeadName.trim()) {
      alert(t("Fee head name is required"));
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
  };

  const handleRemoveFeeHead = (index: number) => {
    if (!isAdmin) {
      alert(t("Access Restricted: Only Administrator users can remove fee heads."));
      return;
    }
    if (window.confirm(t("Remove this Fee Head?"))) {
      setFeeHeads(feeHeads.filter((_, idx) => idx !== index));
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

  return (
    <DashboardLayout>
      <PageHeaderBar titleKey="Fee Structure & Fee Types Setup" iconName="fa-cogs" breadcrumbLabel="Fee Setup" />

      <div className="p-5 bg-bodyBg space-y-6">
        {/* Module Setup Status & Admin Permission Banner */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-[4px] p-4 flex items-start gap-3 shadow-xs">
          <div className="p-2 bg-blue-600 text-white rounded-lg shrink-0 mt-0.5">
            <Icon name="fa-info-circle" className="text-lg" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-blue-950 m-0 uppercase tracking-wide">
                Account / Fee types Module
              </h3>
              <span className="bg-blue-200 text-blue-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                Active Setup & Design
              </span>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${isAdmin ? "bg-green-100 text-green-800 border border-green-300" : "bg-amber-100 text-amber-800 border border-amber-300"}`}>
                <Icon name={isAdmin ? "fa-shield" : "fa-lock"} className="mr-1" />
                {isAdmin ? "Admin Setup Rights Granted" : "Read-Only (Admin Restricted)"}
              </span>
            </div>
            <p className="text-xs text-blue-850 m-0 mt-1 leading-relaxed">
              This menu item and module is currently under active setup and design. Specific field requirements, database integrations, and workflow features will be enabled soon.
            </p>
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
          <div>
            <h2 className="text-[18px] font-bold text-[#444] m-0">
              {t("Fee Structure Configuration")}
            </h2>
            <p className="text-xs text-gray-500 m-0 mt-1">
              {t("Set up master fee heads, payment frequencies, and class tuition rates stored directly in MongoDB.")}
            </p>
          </div>

          {isAdmin ? (
            <Button variant="success" onClick={handleSaveStructure} className="inline-flex items-center gap-2">
              <Icon name="fa-save" /> {t("Save Fee Structure to DB")}
            </Button>
          ) : (
            <span className="text-xs font-bold text-gray-400 italic px-3 py-1 bg-gray-100 rounded border border-gray-200">
              <Icon name="fa-lock" className="mr-1" /> Admin Only (Save Disabled)
            </span>
          )}
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-[#ddd] bg-white rounded-t px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("heads")}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "heads"
                ? "border-teal text-teal font-bold"
                : "border-transparent text-gray-600 hover:text-dark"
            }`}
          >
            <Icon name="fa-list" className="mr-1.5" /> {t("Fee Types / Fee Heads")} ({feeHeads.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rates")}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "rates"
                ? "border-teal text-teal font-bold"
                : "border-transparent text-gray-600 hover:text-dark"
            }`}
          >
            <Icon name="fa-graduation-cap" className="mr-1.5" /> {t("Class Tuition Rates Setup")}
          </button>
        </div>

        {loading ? (
          <div className="bg-white p-12 text-center rounded border border-[#e1e1e1]">
            <Spinner size="lg" />
          </div>
        ) : activeTab === "heads" ? (
          /* TAB 1: FEE HEADS SETUP */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add Fee Head Form */}
            <div className="bg-white p-5 rounded-[3px] border border-[#e1e1e1] shadow-sm">
              <h3 className="text-sm font-bold text-[#444] pb-2 mb-4 border-b border-[#eee]">
                {t("Add New Fee Head")}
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
                    placeholder="Optional details..."
                    value={newHeadDesc}
                    onChange={(e) => setNewHeadDesc(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="isTuition"
                    checked={newHeadIsTuition}
                    onChange={(e) => setNewHeadIsTuition(e.target.checked)}
                    className="rounded border-gray-300 text-teal focus:ring-teal"
                  />
                  <label htmlFor="isTuition" className="text-xs font-semibold text-gray-700 cursor-pointer">
                    {t("Is Main Tuition Fee")}
                  </label>
                </div>

                <Button type="submit" variant="primary" className="w-full inline-flex items-center justify-center gap-2">
                  <Icon name="fa-plus" /> {t("Add Fee Head")}
                </Button>
              </form>
            </div>

            {/* Fee Heads List Table */}
            <div className="lg:col-span-2 bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden">
              <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-4">
                <h3 className="text-sm font-bold text-[#444] m-0">
                  {t("Configured Fee Heads")}
                </h3>
              </div>

              {feeHeads.length === 0 ? (
                <div className="p-8 text-center text-gray-500 italic">
                  {t("No fee heads configured yet. Add your first fee head on the left.")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                        <th className="px-4 py-3 border-r border-[#eee]">#</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Head Name")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Term")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Default Amount")}</th>
                        <th className="px-4 py-3 border-r border-[#eee]">{t("Type")}</th>
                        <th className="px-4 py-3 text-center">{t("Action")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {feeHeads.map((fh, idx) => (
                        <tr key={idx} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                          <td className="px-4 py-3 border-r border-[#eee]">{idx + 1}</td>
                          <td className="px-4 py-3 border-r border-[#eee] font-bold text-teal">
                            {fh.headName}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee]">
                            <span className="inline-block bg-blue-50 text-blue-800 text-xs px-2 py-0.5 rounded font-semibold">
                              {fh.term}
                            </span>
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] font-bold text-dark">
                            ₹{fh.defaultAmount}
                          </td>
                          <td className="px-4 py-3 border-r border-[#eee] text-xs">
                            {fh.isTuition ? (
                              <span className="text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded">
                                Main Tuition
                              </span>
                            ) : (
                              <span className="text-gray-600">Standard Fee</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveFeeHead(idx)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                              title={t("Delete Fee Head")}
                            >
                              <Icon name="fa-trash" />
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
        ) : (
          /* TAB 2: CLASS TUITION RATES SETUP */
          <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#eee] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#444] m-0">
                  {t("Class-wise Tuition Rates Matrix")}
                </h3>
                <p className="text-xs text-gray-500 m-0 mt-0.5">
                  {t("Specify the monthly tuition amount charged for each class grade in your school.")}
                </p>
              </div>

              <Button variant="success" onClick={handleSaveStructure} className="inline-flex items-center gap-2">
                <Icon name="fa-save" /> {t("Save Rates to DB")}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-2">
              {classList.map((cls) => {
                const rateObj = classRates.find((cr) => cr.className.toLowerCase() === cls.name.toLowerCase());
                const currentAmount = rateObj ? rateObj.tuitionAmount : 1000;
                return (
                  <div key={cls.id} className="p-4 border border-gray-200 rounded-lg bg-gray-50 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-teal">{cls.name}</span>
                      <span className="text-[11px] text-gray-500 font-semibold">{t("Monthly Tuition")}</span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500 font-bold">₹</span>
                      <input
                        type="number"
                        value={currentAmount}
                        onChange={(e) => handleRateChange(cls.name, Number(e.target.value))}
                        className="w-full pl-7 pr-3 py-1.5 border border-gray-300 rounded text-sm font-bold text-dark focus:outline-none focus:ring-1 focus:ring-teal"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
