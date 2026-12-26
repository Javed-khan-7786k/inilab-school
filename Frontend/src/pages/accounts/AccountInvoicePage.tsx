import React, { useEffect, useState } from "react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { PageHeaderBar } from "../../components/common/PageHeaderBar";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Modal } from "../../components/ui/Modal";
import { dataService } from "../../services/dataService";
import { withPageLoader, type WithPageLoaderInjectedProps } from "../../hoc";
import { useLanguage } from "../../context/LanguageContext";
import { useAlert } from "../../context/AlertContext";
import type { FeeReceipt, FeeReceiptItem, ClassItem } from "../../types";

function AccountInvoicePageBase({ PageSkeletonInline }: WithPageLoaderInjectedProps) {
  const { t } = useLanguage();
  const { showToast, showAlert, showConfirm } = useAlert();
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState<FeeReceipt[]>([]);
  const [classList, setClassList] = useState<ClassItem[]>([]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("");

  // Modals state
  const [selectedReceipt, setSelectedReceipt] = useState<FeeReceipt | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Edit Form State
  const [editForm, setEditForm] = useState<{
    id: string;
    items: FeeReceiptItem[];
    subTotal: number;
    discount: number;
    fine: number;
    totalPaid: number;
    balanceDue: number;
    paymentStatus: "Paid" | "Partially Paid" | "Unpaid" | "Overdue" | "Refunded";
    paymentMode: "Cash" | "UPI / Online" | "Cheque" | "Bank Transfer" | "Card";
    transactionId: string;
    remarks: string;
    paymentDate: string;
    studentPhone: string;
    parentPhone: string;
  }>({
    id: "",
    items: [],
    subTotal: 0,
    discount: 0,
    fine: 0,
    totalPaid: 0,
    balanceDue: 0,
    paymentStatus: "Paid",
    paymentMode: "Cash",
    transactionId: "",
    remarks: "",
    paymentDate: "",
    studentPhone: "",
    parentPhone: "",
  });

  const fetchReceipts = async () => {
    setLoading(true);
    try {
      const [data, classes] = await Promise.all([
        dataService.getFeeReceipts(),
        dataService.getClasses().catch(() => []),
      ]);
      setReceipts(data);
      setClassList(classes);
    } catch (err) {
      console.error("Failed to load receipts from MongoDB", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipts();
  }, []);

  const handleOpenViewModal = async (rcp: FeeReceipt) => {
    try {
      const full = await dataService.getFeeReceiptById(rcp.id);
      setSelectedReceipt(full);
    } catch {
      setSelectedReceipt(rcp);
    }
    setViewModalOpen(true);
  };

  const handleOpenEditModal = (rcp: FeeReceipt) => {
    setSelectedReceipt(rcp);
    setEditForm({
      id: rcp.id,
      items: rcp.items ? [...rcp.items] : [],
      subTotal: rcp.subTotal || 0,
      discount: rcp.discount || 0,
      fine: rcp.fine || 0,
      totalPaid: rcp.totalPaid || 0,
      balanceDue: rcp.balanceDue || 0,
      paymentStatus: rcp.paymentStatus || (rcp.balanceDue <= 0 ? "Paid" : "Partially Paid"),
      paymentMode: rcp.paymentMode || "Cash",
      transactionId: rcp.transactionId || "",
      remarks: rcp.remarks || "",
      paymentDate: rcp.paymentDate ? new Date(rcp.paymentDate).toISOString().split("T")[0] : "",
      studentPhone: rcp.studentPhone || "",
      parentPhone: rcp.parentPhone || "",
    });
    setEditModalOpen(true);
  };

  const handleSaveReceiptEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.id) return;
    try {
      const updated = await dataService.updateFeeReceipt(editForm.id, {
        items: editForm.items,
        subTotal: Number(editForm.subTotal),
        discount: Number(editForm.discount),
        fine: Number(editForm.fine),
        totalPaid: Number(editForm.totalPaid),
        balanceDue: Number(editForm.balanceDue),
        paymentStatus: editForm.paymentStatus,
        paymentMode: editForm.paymentMode,
        transactionId: editForm.transactionId,
        remarks: editForm.remarks,
        paymentDate: editForm.paymentDate,
        studentPhone: editForm.studentPhone,
        parentPhone: editForm.parentPhone,
      });

      showToast(t("Receipt updated successfully in MongoDB!"), "success");
      setEditModalOpen(false);
      fetchReceipts();
      if (selectedReceipt && selectedReceipt.id === updated.id) {
        setSelectedReceipt(updated);
      }
    } catch (err: any) {
      showToast(t("Error updating receipt: ") + (err.message || err), "error");
    }
  };

  const handleDeleteReceipt = async (id: string) => {
    const confirmed = await showConfirm({
      title: t("Delete Receipt"),
      message: t("Are you sure you want to delete this receipt? This will adjust student ledger balance."),
      confirmText: t("Delete Receipt"),
      variant: "danger",
    });
    if (confirmed) {
      try {
        await dataService.deleteFeeReceipt(id);
        showToast(t("Receipt deleted successfully!"), "success");
        fetchReceipts();
      } catch (err: any) {
        showToast(t("Error deleting receipt: ") + (err.message || err), "error");
      }
    }
  };

  // WhatsApp Share Helper
  const handleShareWhatsApp = (rcp: FeeReceipt) => {
    const rawPhone = rcp.parentPhone || rcp.studentPhone || "";
    let cleanPhone = rawPhone.replace(/[^\d]/g, "");
    
    // Add country code 91 if not present and length is 10
    if (cleanPhone.length === 10) {
      cleanPhone = "91" + cleanPhone;
    }

    const itemsSummary = (rcp.items || [])
      .map((it) => `• ${it.headName} (${it.term}): ₹${it.amount}`)
      .join("\n");

    const message = `*FEE PAYMENT RECEIPT - ${rcp.schoolName || "INILAB SCHOOL"}*
----------------------------------------
*Receipt No:* ${rcp.receiptNo}
*Date:* ${new Date(rcp.paymentDate).toLocaleDateString()}

*Student Details:*
Name: ${rcp.studentName}
Class: ${rcp.className} (${rcp.sectionName})
Roll No: ${rcp.roll}
Father's Name: ${rcp.fatherName || "N/A"}

*Fee Breakdown:*
${itemsSummary}

----------------------------------------
*Subtotal:* ₹${rcp.subTotal}
*Discount:* ₹${rcp.discount}
*Fine:* ₹${rcp.fine}
*Total Paid:* ₹${rcp.totalPaid}
*Balance Due:* ₹${rcp.balanceDue}
*Payment Status:* *${rcp.paymentStatus || (rcp.balanceDue <= 0 ? "PAID" : "PARTIALLY PAID")}* (${rcp.paymentMode})
*Remarks:* ${rcp.remarks || "Thank you!"}
----------------------------------------
Thank you for your payment!`;

    const encoded = encodeURIComponent(message);
    const waUrl = cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;

    window.open(waUrl, "_blank");
  };

  const handlePrint = () => {
    window.print();
  };

  // Helper to automatically compute balance due & payment status
  const computeStatusAndBalance = (
    subTotal: number,
    totalPaid: number,
    discount: number,
    fine: number
  ) => {
    const netPayable = Math.max(0, subTotal - discount + fine);
    const balanceDue = Math.max(0, netPayable - totalPaid);
    let paymentStatus: "Paid" | "Partially Paid" | "Unpaid" = "Unpaid";

    if (balanceDue <= 0 && totalPaid > 0) {
      paymentStatus = "Paid";
    } else if (totalPaid > 0 && balanceDue > 0) {
      paymentStatus = "Partially Paid";
    } else {
      paymentStatus = "Unpaid";
    }

    return { balanceDue, paymentStatus };
  };

  // Items manipulation inside Edit Modal
  const handleEditItemChange = (index: number, field: keyof FeeReceiptItem, value: any) => {
    const newItems = [...editForm.items];
    newItems[index] = { ...newItems[index], [field]: value };
    const newSubTotal = newItems.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const { balanceDue, paymentStatus } = computeStatusAndBalance(newSubTotal, Number(editForm.totalPaid), Number(editForm.discount), Number(editForm.fine));
    setEditForm({
      ...editForm,
      items: newItems,
      subTotal: newSubTotal,
      balanceDue,
      paymentStatus,
    });
  };

  const handleAddEditItem = () => {
    const newItems = [...editForm.items, { headName: "Fee Item", term: "Monthly", period: "", amount: 0 }];
    const newSubTotal = newItems.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const { balanceDue, paymentStatus } = computeStatusAndBalance(newSubTotal, Number(editForm.totalPaid), Number(editForm.discount), Number(editForm.fine));
    setEditForm({
      ...editForm,
      items: newItems,
      subTotal: newSubTotal,
      balanceDue,
      paymentStatus,
    });
  };

  const handleRemoveEditItem = (index: number) => {
    const newItems = editForm.items.filter((_, idx) => idx !== index);
    const newSubTotal = newItems.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const { balanceDue, paymentStatus } = computeStatusAndBalance(newSubTotal, Number(editForm.totalPaid), Number(editForm.discount), Number(editForm.fine));
    setEditForm({
      ...editForm,
      items: newItems,
      subTotal: newSubTotal,
      balanceDue,
      paymentStatus,
    });
  };

  // Filtered receipts
  const filteredReceipts = receipts.filter((r) => {
    const matchSearch =
      !searchTerm ||
      r.receiptNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.roll.includes(searchTerm);
    const matchClass = !selectedClass || r.className.toLowerCase() === selectedClass.toLowerCase();
    const matchMode = !selectedPaymentMode || r.paymentMode.toLowerCase() === selectedPaymentMode.toLowerCase();
    return matchSearch && matchClass && matchMode;
  });

  return (
    <DashboardLayout>
      <PageHeaderBar titleKey="Fee Receipts & Invoices" iconName="fa-file-text" breadcrumbLabel="Invoices" />

      <div className="p-5 bg-bodyBg space-y-6">
        {/* Filter & Action Bar */}
        <div className="bg-white p-5 rounded-[3px] border border-[#e1e1e1] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="w-full sm:w-64">
              <Input
                placeholder={`${t("Search by Receipt No, Student, Roll...")}`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="w-full sm:w-44">
              <Select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                <option value="">{t("All Classes")}</option>
                {classList.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="w-full sm:w-44">
              <Select value={selectedPaymentMode} onChange={(e) => setSelectedPaymentMode(e.target.value)}>
                <option value="">{t("All Payment Modes")}</option>
                <option value="Cash">Cash</option>
                <option value="UPI / Online">UPI / Online</option>
                <option value="Cheque">Cheque</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
              </Select>
            </div>
          </div>

          <div>
            <Button
              variant="primary"
              onClick={() => (window.location.href = "/dashboard/account/global-payment")}
              className="inline-flex items-center gap-2"
            >
              <Icon name="fa-plus" /> {t("Collect New Fee")}
            </Button>
          </div>
        </div>

        {/* Receipts Table */}
        <div className="bg-white rounded-[3px] border border-[#e1e1e1] shadow-sm overflow-hidden print:hidden">
          <div className="bg-[#fcfcfc] border-b border-[#e1e1e1] px-5 py-4 flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-[#444] m-0">
              {t("Receipts List")} ({filteredReceipts.length})
            </h3>
          </div>

          {loading ? (
            PageSkeletonInline ? <PageSkeletonInline rows={8} columns={7} hasAvatar={false} /> : null
          ) : filteredReceipts.length === 0 ? (
            <div className="p-12 text-center text-gray-500 italic">
              {t("No fee receipts found in MongoDB database.")}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#f9f9f9] border-b border-[#e1e1e1] text-[#444] font-semibold">
                    <th className="px-4 py-3 border-r border-[#eee]">#</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Receipt No")}</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Student Name")}</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Class (Sec)")}</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Date")}</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Total Paid")}</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Due")}</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Status")}</th>
                    <th className="px-4 py-3 border-r border-[#eee]">{t("Mode")}</th>
                    <th className="px-4 py-3 text-center">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceipts.map((rcp, idx) => {
                    const status = rcp.paymentStatus || (rcp.balanceDue <= 0 ? "Paid" : "Partially Paid");
                    return (
                      <tr key={rcp.id} className="border-b border-[#eee] hover:bg-[#fcfcfc]">
                        <td className="px-4 py-3 border-r border-[#eee]">{idx + 1}</td>
                        <td className="px-4 py-3 border-r border-[#eee] font-bold text-teal">
                          {rcp.receiptNo}
                        </td>
                        <td className="px-4 py-3 border-r border-[#eee] font-medium text-[#333]">
                          {rcp.studentName} <span className="text-xs text-gray-400">({rcp.roll})</span>
                        </td>
                        <td className="px-4 py-3 border-r border-[#eee]">
                          {rcp.className} ({rcp.sectionName || "A"})
                        </td>
                        <td className="px-4 py-3 border-r border-[#eee] text-gray-600">
                          {new Date(rcp.paymentDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 border-r border-[#eee] font-bold text-green-700">
                          ₹{rcp.totalPaid}
                        </td>
                        <td className="px-4 py-3 border-r border-[#eee] font-semibold text-red-600">
                          ₹{rcp.balanceDue}
                        </td>
                        <td className="px-4 py-3 border-r border-[#eee]">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${
                              status === "Paid"
                                ? "bg-green-100 text-green-800"
                                : status === "Partially Paid"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-4 py-3 border-r border-[#eee] text-xs text-gray-600">
                          {rcp.paymentMode}
                        </td>
                        <td className="px-4 py-3 text-center space-x-1 whitespace-nowrap">
                          {/* View & Print */}
                          <button
                            type="button"
                            title={t("View & Print Receipt")}
                            onClick={() => handleOpenViewModal(rcp)}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded transition-colors"
                          >
                            <Icon name="fa-eye" className="text-sm" />
                          </button>

                          {/* Edit Receipt */}
                          <button
                            type="button"
                            title={t("Edit Receipt")}
                            onClick={() => handleOpenEditModal(rcp)}
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded transition-colors"
                          >
                            <Icon name="fa-pencil" className="text-sm" />
                          </button>

                          {/* Share WhatsApp */}
                          <button
                            type="button"
                            title={t("Share on WhatsApp")}
                            onClick={() => handleShareWhatsApp(rcp)}
                            className="p-1.5 bg-green-50 hover:bg-green-100 text-green-700 rounded transition-colors"
                          >
                            <Icon name="fa-whatsapp" className="text-sm" />
                          </button>

                          {/* Delete Receipt */}
                          <button
                            type="button"
                            title={t("Delete Receipt")}
                            onClick={() => handleDeleteReceipt(rcp.id)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded transition-colors"
                          >
                            <Icon name="fa-trash" className="text-sm" />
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

      {/* VIEW & PRINT RECEIPT MODAL */}
      <Modal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        title={t("Fee Receipt Details")}
        maxWidthClass="max-w-4xl"
      >
        {selectedReceipt && (
          <div className="space-y-6">
            {/* Action Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 print:hidden">
              <div className="flex items-center gap-2">
                <Button variant="success" onClick={handlePrint} className="inline-flex items-center gap-2">
                  <Icon name="fa-print" /> {t("Print Receipt")}
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleShareWhatsApp(selectedReceipt)}
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  <Icon name="fa-whatsapp" /> {t("Share on WhatsApp")}
                </Button>
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  setViewModalOpen(false);
                  handleOpenEditModal(selectedReceipt);
                }}
                className="inline-flex items-center gap-2"
              >
                <Icon name="fa-pencil" /> {t("Edit This Receipt")}
              </Button>
            </div>

            {/* Printable Receipt Card */}
            <div className="bg-white border-2 border-gray-800 p-6 rounded shadow-none text-dark relative">
              {/* Payment Status Stamp */}
              <div className="absolute top-6 right-6 transform rotate-12 pointer-events-none">
                <div
                  className={`border-4 rounded-lg px-4 py-1.5 text-center font-black text-xl tracking-widest uppercase opacity-85 shadow-sm ${
                    (selectedReceipt.paymentStatus || (selectedReceipt.balanceDue <= 0 ? "Paid" : "Partially Paid")) === "Paid"
                      ? "border-green-600 text-green-700 bg-green-50"
                      : (selectedReceipt.paymentStatus || "Partially Paid") === "Partially Paid"
                      ? "border-amber-600 text-amber-700 bg-amber-50"
                      : "border-red-600 text-red-700 bg-red-50"
                  }`}
                >
                  {selectedReceipt.paymentStatus || (selectedReceipt.balanceDue <= 0 ? "PAID" : "PARTIALLY PAID")}
                </div>
              </div>

              {/* School Header */}
              <div className="text-center pb-4 mb-4 border-b-2 border-gray-800">
                <h1 className="text-2xl font-black text-teal tracking-wide uppercase m-0">
                  {selectedReceipt.schoolName || "INILAB SCHOOL ERP"}
                </h1>
                <p className="text-xs text-gray-600 m-0.5">
                  {selectedReceipt.schoolAddress || "Central Campus, School Road, Education Hub"}
                </p>
                <p className="text-xs text-gray-500 font-semibold m-0">
                  Affiliation: {selectedReceipt.affiliationBoard || "CBSE Board"} | Reg No: {selectedReceipt.registrationNo || "REG-998877"}
                </p>
                <div className="inline-block bg-teal text-white text-xs font-bold px-3 py-0.5 rounded uppercase mt-2">
                  FEE PAYMENT RECEIPT
                </div>
              </div>

              {/* Receipt Info & Student Details */}
              <div className="grid grid-cols-2 gap-4 text-xs mb-6 bg-gray-50 p-4 rounded border border-gray-200">
                <div>
                  <p className="m-0 text-gray-500 font-bold">{t("Receipt No")}:</p>
                  <p className="m-0 font-bold text-sm text-teal">{selectedReceipt.receiptNo}</p>
                  <p className="mt-2 m-0 text-gray-500 font-bold">{t("Student Name")}:</p>
                  <p className="m-0 font-bold text-sm text-dark">{selectedReceipt.studentName}</p>
                  <p className="mt-2 m-0 text-gray-500 font-bold">{t("Father's Name")}:</p>
                  <p className="m-0 font-medium">{selectedReceipt.fatherName || "N/A"}</p>
                </div>
                <div>
                  <p className="m-0 text-gray-500 font-bold">{t("Payment Date")}:</p>
                  <p className="m-0 font-bold">{new Date(selectedReceipt.paymentDate).toLocaleDateString()}</p>
                  <p className="mt-2 m-0 text-gray-500 font-bold">{t("Class & Section")}:</p>
                  <p className="m-0 font-bold">{selectedReceipt.className} ({selectedReceipt.sectionName || "A"}) | Roll: {selectedReceipt.roll}</p>
                  <p className="mt-2 m-0 text-gray-500 font-bold">{t("Contact / WhatsApp")}:</p>
                  <p className="m-0 font-medium">{selectedReceipt.parentPhone || selectedReceipt.studentPhone || "N/A"}</p>
                </div>
              </div>

              {/* Items Breakdown Table */}
              <div className="mb-6">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-100 border-b border-gray-300 font-bold text-gray-700">
                      <th className="p-2 border border-gray-300 w-10">#</th>
                      <th className="p-2 border border-gray-300">{t("Fee Particulars / Head")}</th>
                      <th className="p-2 border border-gray-300">{t("Term")}</th>
                      <th className="p-2 border border-gray-300">{t("Period")}</th>
                      <th className="p-2 border border-gray-300 text-right">{t("Amount (₹)")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedReceipt.items || []).map((it, iIdx) => (
                      <tr key={iIdx} className="border-b border-gray-200">
                        <td className="p-2 border border-gray-300">{iIdx + 1}</td>
                        <td className="p-2 border border-gray-300 font-semibold">{it.headName}</td>
                        <td className="p-2 border border-gray-300">{it.term}</td>
                        <td className="p-2 border border-gray-300">{it.period || "-"}</td>
                        <td className="p-2 border border-gray-300 text-right font-medium">₹{it.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Calculation Summary */}
              <div className="flex justify-end mb-6 text-xs">
                <div className="w-64 space-y-1.5 border border-gray-300 p-3 rounded bg-gray-50">
                  <div className="flex justify-between text-gray-600">
                    <span>{t("Subtotal")}:</span>
                    <span className="font-semibold">₹{selectedReceipt.subTotal}</span>
                  </div>
                  <div className="flex justify-between text-green-700">
                    <span>{t("Discount")}:</span>
                    <span className="font-semibold">- ₹{selectedReceipt.discount}</span>
                  </div>
                  <div className="flex justify-between text-amber-700">
                    <span>{t("Fine / Penalty")}:</span>
                    <span className="font-semibold">+ ₹{selectedReceipt.fine}</span>
                  </div>
                  <div className="border-t border-gray-300 pt-1.5 flex justify-between font-bold text-sm text-dark">
                    <span>{t("Total Paid")}:</span>
                    <span className="text-green-700">₹{selectedReceipt.totalPaid}</span>
                  </div>
                  <div className="flex justify-between font-bold text-xs text-red-600">
                    <span>{t("Balance Due")}:</span>
                    <span>₹{selectedReceipt.balanceDue}</span>
                  </div>
                </div>
              </div>

              {/* Mode & Remarks */}
              <div className="text-xs text-gray-600 mb-8 border-t border-dashed border-gray-400 pt-3">
                <p className="m-0 font-medium">
                  <span className="font-bold">{t("Payment Mode")}:</span> {selectedReceipt.paymentMode} {selectedReceipt.transactionId ? `(Txn ID: ${selectedReceipt.transactionId})` : ""}
                </p>
                {selectedReceipt.remarks && (
                  <p className="m-0.5 italic">
                    <span className="font-bold">{t("Remarks")}:</span> {selectedReceipt.remarks}
                  </p>
                )}
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs text-gray-700">
                <div>
                  <div className="h-10"></div>
                  <p className="border-t border-gray-400 pt-1 font-semibold">{t("Student / Parent Signature")}</p>
                </div>
                <div>
                  <div className="h-10 font-bold text-teal text-[10px] flex items-center justify-center">
                    [AUTHORIZED STAMP]
                  </div>
                  <p className="border-t border-gray-400 pt-1 font-semibold">{t("Accounts Officer / Principal")}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* EDIT RECEIPT MODAL */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={t("Modify Generated Fee Receipt")}
        maxWidthClass="max-w-4xl"
      >
        <form onSubmit={handleSaveReceiptEdit} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Input
                label={t("Payment Date")}
                type="date"
                value={editForm.paymentDate}
                onChange={(e) => setEditForm({ ...editForm, paymentDate: e.target.value })}
              />
            </div>
            <div>
              <Select
                label={t("Payment Status")}
                value={editForm.paymentStatus}
                onChange={(e: any) => setEditForm({ ...editForm, paymentStatus: e.target.value })}
              >
                <option value="Paid">{t("Paid")}</option>
                <option value="Partially Paid">{t("Partially Paid")}</option>
                <option value="Unpaid">{t("Unpaid")}</option>
                <option value="Overdue">{t("Overdue")}</option>
                <option value="Refunded">{t("Refunded")}</option>
              </Select>
            </div>
            <div>
              <Select
                label={t("Payment Mode")}
                value={editForm.paymentMode}
                onChange={(e: any) => setEditForm({ ...editForm, paymentMode: e.target.value })}
              >
                <option value="Cash">Cash</option>
                <option value="UPI / Online">UPI / Online</option>
                <option value="Cheque">Cheque</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
              </Select>
            </div>
          </div>

          {/* Fee Items List */}
          <div className="border border-gray-200 rounded p-3 bg-gray-50 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <span className="font-bold text-gray-700">{t("Fee Items Breakdown")}</span>
              <Button type="button" variant="primary" size="sm" onClick={handleAddEditItem}>
                <Icon name="fa-plus" /> {t("Add Item")}
              </Button>
            </div>
            {editForm.items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-4">
                  <Input
                    placeholder="Head Name"
                    value={it.headName}
                    onChange={(e) => handleEditItemChange(idx, "headName", e.target.value)}
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    placeholder="Term"
                    value={it.term}
                    onChange={(e) => handleEditItemChange(idx, "term", e.target.value)}
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    type="number"
                    placeholder="Amount"
                    value={it.amount}
                    onChange={(e) => handleEditItemChange(idx, "amount", Number(e.target.value))}
                  />
                </div>
                <div className="col-span-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleRemoveEditItem(idx)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Icon name="fa-trash" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Financial Amounts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <Input
                label={t("Subtotal (₹)")}
                type="number"
                value={editForm.subTotal}
                onChange={(e) => {
                  const sub = Number(e.target.value);
                  const { balanceDue, paymentStatus } = computeStatusAndBalance(sub, editForm.totalPaid, editForm.discount, editForm.fine);
                  setEditForm({ ...editForm, subTotal: sub, balanceDue, paymentStatus });
                }}
              />
            </div>
            <div>
              <Input
                label={t("Discount (₹)")}
                type="number"
                value={editForm.discount}
                onChange={(e) => {
                  const disc = Number(e.target.value);
                  const { balanceDue, paymentStatus } = computeStatusAndBalance(editForm.subTotal, editForm.totalPaid, disc, editForm.fine);
                  setEditForm({ ...editForm, discount: disc, balanceDue, paymentStatus });
                }}
              />
            </div>
            <div>
              <Input
                label={t("Fine (₹)")}
                type="number"
                value={editForm.fine}
                onChange={(e) => {
                  const fn = Number(e.target.value);
                  const { balanceDue, paymentStatus } = computeStatusAndBalance(editForm.subTotal, editForm.totalPaid, editForm.discount, fn);
                  setEditForm({ ...editForm, fine: fn, balanceDue, paymentStatus });
                }}
              />
            </div>
            <div>
              <Input
                label={t("Total Paid (₹)")}
                type="number"
                value={editForm.totalPaid}
                onChange={(e) => {
                  const paid = Number(e.target.value);
                  const { balanceDue, paymentStatus } = computeStatusAndBalance(editForm.subTotal, paid, editForm.discount, editForm.fine);
                  setEditForm({ ...editForm, totalPaid: paid, balanceDue, paymentStatus });
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Input
                label={t("Balance Due (₹)")}
                type="number"
                value={editForm.balanceDue}
                onChange={(e) => {
                  const bal = Number(e.target.value);
                  const status: "Paid" | "Partially Paid" | "Unpaid" = bal <= 0 && editForm.totalPaid > 0 ? "Paid" : editForm.totalPaid > 0 ? "Partially Paid" : "Unpaid";
                  setEditForm({ ...editForm, balanceDue: bal, paymentStatus: status });
                }}
              />
            </div>
            <div>
              <Input
                label={t("Transaction / Reference ID")}
                value={editForm.transactionId}
                onChange={(e) => setEditForm({ ...editForm, transactionId: e.target.value })}
              />
            </div>
            <div>
              <Input
                label={t("Parent / Student WhatsApp Phone")}
                value={editForm.parentPhone || editForm.studentPhone}
                onChange={(e) => setEditForm({ ...editForm, parentPhone: e.target.value, studentPhone: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Input
              label={t("Remarks / Notes")}
              value={editForm.remarks}
              onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-gray-200">
            <Button type="button" variant="secondary" onClick={() => setEditModalOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button type="submit" variant="success" className="inline-flex items-center gap-2">
              <Icon name="fa-save" /> {t("Save Modifications to DB")}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}

export const AccountInvoicePage = withPageLoader(AccountInvoicePageBase, {
  skeleton: "table",
  titleKey: "Invoice / Receipts",
  iconName: "fa-file-text",
  hasAvatar: false,
  columns: 7,
  displayName: "AccountInvoicePage",
});
