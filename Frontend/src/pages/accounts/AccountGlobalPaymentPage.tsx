import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Spinner } from "../../components/ui/Spinner";
import { dataService } from "../../services/dataService";
import { withPageLoader, type WithPageLoaderInjectedProps } from "../../hoc";
import { useLanguage } from "../../context/LanguageContext";
import type { StudentFeeSearchResult, FeeReceipt } from "../../types";

function AccountGlobalPaymentPageBase({ PageSkeletonInline }: WithPageLoaderInjectedProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [students, setStudents] = useState<StudentFeeSearchResult[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentFeeSearchResult | null>(null);

  // Fee Collection Form
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [paymentMode, setPaymentMode] = useState<"Cash" | "UPI / Online" | "Cheque" | "Bank Transfer" | "Card">("Cash");
  const [transactionId, setTransactionId] = useState("");
  const [remarks, setRemarks] = useState("");
  const [discount, setDiscount] = useState(0);
  const [fine, setFine] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);

  // Items
  const [items, setItems] = useState<Array<{ headName: string; term: string; period: string; amount: number }>>([
    { headName: "Tuition Fee", term: "Monthly", period: "Current Month", amount: 1000 },
  ]);

  const [collecting, setCollecting] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<FeeReceipt | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearching(true);
    try {
      const results = await dataService.searchFeeStudents(searchQuery);
      setStudents(results);
    } catch (err) {
      console.error("Failed to search students", err);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSelectStudent = (st: StudentFeeSearchResult) => {
    setSelectedStudent(st);
    const initialTuition = st.monthlyTuition || 1000;
    setItems([
      { headName: "Tuition Fee", term: "Monthly", period: new Date().toLocaleString("default", { month: "long", year: "numeric" }), amount: initialTuition },
    ]);
    setPaidAmount(initialTuition);
    setDiscount(0);
    setFine(0);
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);

    const subTotal = updated.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    setPaidAmount(subTotal);
  };

  const handleAddItem = () => {
    setItems([...items, { headName: "Exam Fee", term: "Monthly", period: "", amount: 500 }]);
  };

  const handleRemoveItem = (index: number) => {
    const updated = items.filter((_, idx) => idx !== index);
    setItems(updated);
    const subTotal = updated.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    setPaidAmount(subTotal);
  };

  const subTotal = items.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const handleCollectFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) {
      alert(t("Please select a student first."));
      return;
    }
    if (items.length === 0) {
      alert(t("Please add at least one fee item."));
      return;
    }

    setCollecting(true);
    try {
      const receipt = await dataService.collectFee({
        studentId: selectedStudent.studentId || selectedStudent.id,
        academicYear,
        items,
        subTotal,
        discount: Number(discount) || 0,
        fine: Number(fine) || 0,
        totalPaid: Number(paidAmount) || 0,
        paymentMode,
        transactionId,
        remarks,
        collectedBy: "Admin",
      });

      alert(t("Fee collected successfully! Receipt No: ") + receipt.receiptNo);
      setLastReceipt(receipt);
      // Refresh search
      handleSearch();
    } catch (err: any) {
      alert(t("Error collecting fee: ") + (err.message || err));
    } finally {
      setCollecting(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeaderBar titleKey="Global Fee Collection" iconName="fa-shopping-cart" breadcrumbLabel="Fee Collection" />

      <div className="p-5 bg-bodyBg space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: STUDENT SEARCH & SELECTION */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-5 rounded-[3px] border border-[#e1e1e1] shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#444] m-0 border-b border-[#eee] pb-2">
                {t("Search & Select Student")}
              </h3>

              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="flex-1">
                  <Input
                    placeholder={t("Name, Roll, Class...")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="primary" disabled={searching}>
                  {searching ? <Spinner size="sm" /> : <Icon name="fa-search" />}
                </Button>
              </form>

              {searching ? (
                PageSkeletonInline ? <PageSkeletonInline variant="table" rows={4} columns={3} hasAvatar={false} /> : null
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {students.map((st) => (
                    <div
                      key={st.id}
                      onClick={() => handleSelectStudent(st)}
                      className={`p-3 rounded border cursor-pointer transition-colors flex items-center justify-between ${
                        selectedStudent && selectedStudent.id === st.id
                          ? "border-teal bg-teal/10 shadow-xs"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <div>
                        <p className="font-bold text-sm text-dark m-0">{st.name}</p>
                        <p className="text-xs text-gray-500 m-0">
                          Class: {st.className} ({st.sectionName || "A"}) | Roll: {st.roll}
                        </p>
                        <p className="text-xs text-gray-600 m-0 font-medium">
                          Father: {st.fatherName || "N/A"}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-red-600 block">
                          Due: ₹{st.totalDue}
                        </span>
                        <span className="text-[10px] text-green-700 block">
                          Paid: ₹{st.totalPaid}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: FEE COLLECTION FORM */}
          <div className="lg:col-span-7">
            <div className="bg-white p-5 rounded-[3px] border border-[#e1e1e1] shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#444] m-0 border-b border-[#eee] pb-2 flex items-center justify-between">
                <span>{t("Collect Fee & Generate Receipt")}</span>
                {selectedStudent && (
                  <span className="text-xs text-teal font-bold">
                    Selected: {selectedStudent.name} ({selectedStudent.className})
                  </span>
                )}
              </h3>

              {!selectedStudent ? (
                <div className="p-12 text-center text-gray-500 italic">
                  {t("Please select a student from the left panel to collect fee.")}
                </div>
              ) : (
                <form onSubmit={handleCollectFee} className="space-y-4 text-xs">
                  {/* Fee Items Table */}
                  <div className="border border-gray-200 rounded p-3 bg-gray-50 space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                      <span className="font-bold text-gray-700">{t("Fee Items Breakdown")}</span>
                      <Button type="button" variant="primary" size="sm" onClick={handleAddItem}>
                        <Icon name="fa-plus" /> {t("Add Item")}
                      </Button>
                    </div>

                    {items.map((it, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <div className="col-span-4">
                          <Input
                            placeholder="Head Name"
                            value={it.headName}
                            onChange={(e) => handleItemChange(idx, "headName", e.target.value)}
                          />
                        </div>
                        <div className="col-span-3">
                          <Input
                            placeholder="Term / Period"
                            value={it.period || it.term}
                            onChange={(e) => handleItemChange(idx, "period", e.target.value)}
                          />
                        </div>
                        <div className="col-span-3">
                          <Input
                            type="number"
                            placeholder="Amount"
                            value={it.amount}
                            onChange={(e) => handleItemChange(idx, "amount", Number(e.target.value))}
                          />
                        </div>
                        <div className="col-span-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Icon name="fa-trash" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Calculations */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <Input label={t("Subtotal (₹)")} type="number" value={subTotal} disabled />
                    </div>
                    <div>
                      <Input
                        label={t("Discount (₹)")}
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Input
                        label={t("Fine (₹)")}
                        type="number"
                        value={fine}
                        onChange={(e) => setFine(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Input
                        label={t("Total Paid (₹)")}
                        type="number"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <Select
                        label={t("Payment Mode")}
                        value={paymentMode}
                        onChange={(e: any) => setPaymentMode(e.target.value)}
                      >
                        <option value="Cash">Cash</option>
                        <option value="UPI / Online">UPI / Online</option>
                        <option value="Cheque">Cheque</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Card">Card</option>
                      </Select>
                    </div>

                    <div>
                      <Input
                        label={t("Txn / Ref No")}
                        placeholder="e.g. UPI-998877"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                      />
                    </div>

                    <div>
                      <Input
                        label={t("Academic Year")}
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Input
                      label={t("Remarks / Note")}
                      placeholder="Optional receipt notes..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <Button
                      type="submit"
                      variant="success"
                      disabled={collecting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2"
                    >
                      {collecting ? <Spinner size="sm" /> : <Icon name="fa-check-circle" />}
                      {t("Collect Fee & Generate Receipt")}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export const AccountGlobalPaymentPage = withPageLoader(AccountGlobalPaymentPageBase, {
  skeleton: "form",
  titleKey: "Global Payment",
  iconName: "fa-credit-card",
  displayName: "AccountGlobalPaymentPage",
});
