import React, { useEffect, useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { loadExcelJS, loadHtml2Canvas, loadJsPdf } from "../../Utils/exportLibs";
import { schoolSettingApi } from "../../services/api/schoolSettingApi";
import { numberToIndianWords } from "../../Utils/numberToWords";
import { useLanguage } from "../../context/LanguageContext";
import type { ExpenseItem } from "../../types";

interface ExpenseVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  voucher: ExpenseItem | null;
  onEdit?: (voucher: ExpenseItem) => void;
}

export const ExpenseVoucherModal: React.FC<ExpenseVoucherModalProps> = ({
  isOpen,
  onClose,
  voucher,
  onEdit,
}) => {
  const { t } = useLanguage();
  const [schoolProfile, setSchoolProfile] = useState<any>(null);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [excelGenerating, setExcelGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      schoolSettingApi
        .getSettings()
        .then((settings) => {
          if (settings?.schoolProfile) {
            setSchoolProfile(settings.schoolProfile);
          }
        })
        .catch((err) => {
          console.error("Failed to load school settings for voucher preview:", err);
        });
    }
  }, [isOpen]);

  if (!voucher) return null;

  const schoolName = schoolProfile?.name || "KanakLabs School";
  const schoolAddress =
    schoolProfile?.address || "123 Knowledge Park, Education Hub, New Delhi";
  const schoolPhone = schoolProfile?.phone || "+91 98765 43210";
  const schoolBoard = schoolProfile?.affiliationBoard || "CBSE Board";
  const schoolReg = schoolProfile?.registrationNo || "REG-998877-CBSE";

  const formattedDate = voucher.date
    ? new Date(voucher.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "N/A";

  const amountInWords = numberToIndianWords(voucher.amount);

  /**
   * Print Voucher:
   * Uses an isolated printing iframe containing exclusively the styled voucher card,
   * guaranteeing exact 1:1 "Same to Same" print output on standard A4 paper without modal artifacts.
   */
  const handlePrint = () => {
    const printElem = document.getElementById("school-expense-voucher-print");
    if (!printElem) {
      window.print();
      return;
    }

    // Clean up any previously attached print iframe
    const oldIframe = document.getElementById("voucher-isolated-print-frame");
    if (oldIframe) {
      oldIframe.remove();
    }

    const iframe = document.createElement("iframe");
    iframe.id = "voucher-isolated-print-frame";
    iframe.style.position = "fixed";
    iframe.style.top = "0";
    iframe.style.left = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    iframe.style.zIndex = "-9999";
    document.body.appendChild(iframe);

    const pri = iframe.contentWindow || (iframe as any).contentDocument;
    const doc = pri.document || pri;

    // Collect all document stylesheets and styles
    const styles = Array.from(
      document.querySelectorAll("link[rel='stylesheet'], style")
    )
      .map((el) => el.outerHTML)
      .join("\n");

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <title>Expense_Voucher_${voucher.voucherNo}</title>
          ${styles}
          <style>
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              box-sizing: border-box;
            }
            @page {
              size: A4 portrait;
              margin: 12mm 10mm;
            }
            body {
              background: #ffffff !important;
              color: #1e293b !important;
              margin: 0 !important;
              padding: 0 !important;
              display: flex;
              justify-content: center;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            }
            #school-expense-voucher-print {
              border: 2px solid #1e293b !important;
              box-shadow: none !important;
              max-width: 680px !important;
              width: 100% !important;
              margin: 0 auto !important;
              padding: 24px 28px !important;
              background: #ffffff !important;
              border-radius: 4px !important;
            }
            .no-print, .print\\:hidden {
              display: none !important;
            }
          </style>
        </head>
        <body>
          <div style="width: 100%; max-width: 680px; margin: 0 auto;">
            ${printElem.outerHTML}
          </div>
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        iframe.remove();
      }, 2000);
    }, 450);
  };

  /**
   * PDF Export:
   * Uses html2canvas to capture the exact rendered voucher element at 2.5x high-res DPI,
   * guaranteeing 100% "Same to Same" fidelity with all colors, stamp, badges, and layout intact.
   */
  const handleDownloadPDF = async () => {
    const element = document.getElementById("school-expense-voucher-print");
    if (!element) return;

    setPdfGenerating(true);
    try {
      const [html2canvas, { jsPDF }] = await Promise.all([
        loadHtml2Canvas(),
        loadJsPdf(),
      ]);
      const canvas = await html2canvas(element, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = 210;
      const pageMargin = 12;
      const contentWidth = pageWidth - pageMargin * 2;
      const contentHeight = (canvas.height * contentWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", pageMargin, 15, contentWidth, contentHeight);
      pdf.save(`Expense_Voucher_${voucher.voucherNo}.pdf`);
    } catch (err) {
      console.error("html2canvas PDF export error, falling back to manual:", err);
      // Fallback manual PDF
      try {
        const { jsPDF } = await loadJsPdf();
        const doc = new jsPDF({ unit: "pt", format: "a4" });
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.setTextColor(30, 58, 138);
        doc.text(schoolName.toUpperCase(), 297.5, 45, { align: "center" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(90);
        doc.text(`${schoolAddress} | Tel: ${schoolPhone}`, 297.5, 60, { align: "center" });
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("EXPENSE DEBIT VOUCHER", 297.5, 90, { align: "center" });
        doc.text(`Voucher No: ${voucher.voucherNo}`, 45, 120);
        doc.text(`Date: ${formattedDate}`, 420, 120);
        doc.text(`Paid To: ${voucher.paidTo}`, 45, 140);
        doc.text(`Amount: INR ${voucher.amount}`, 45, 160);
        doc.save(`Expense_Voucher_${voucher.voucherNo}.pdf`);
      } catch (e) {
        console.error("PDF generation failed completely:", e);
      }
    } finally {
      setPdfGenerating(false);
    }
  };

  /**
   * Excel Export for Single Voucher:
   * Generates a beautifully styled, structured Excel sheet matching this exact voucher slip layout.
   */
  const handleExportExcel = async () => {
    setExcelGenerating(true);
    try {
      const ExcelJS = await loadExcelJS();
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet(`Voucher_${voucher.voucherNo}`);

      worksheet.pageSetup = {
        orientation: "portrait",
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        horizontalCentered: true,
      };

      // Set Column Widths (A to E)
      worksheet.columns = [
        { width: 8 },  // A: # / Margin
        { width: 26 }, // B: Key / Particulars
        { width: 22 }, // C: Value
        { width: 18 }, // D: Key
        { width: 22 }, // E: Amount
      ];

      // Row 2: School Name Header
      worksheet.mergeCells("A2:E2");
      const titleCell = worksheet.getCell("A2");
      titleCell.value = schoolName.toUpperCase();
      titleCell.font = { name: "Segoe UI", size: 16, bold: true, color: { argb: "FF1E3A8A" } };
      titleCell.alignment = { vertical: "middle", horizontal: "center" };
      worksheet.getRow(2).height = 32;

      // Row 3: School Subtitle
      worksheet.mergeCells("A3:E3");
      const subCell = worksheet.getCell("A3");
      subCell.value = `${schoolAddress} | Contact: ${schoolPhone}`;
      subCell.font = { name: "Segoe UI", size: 9, color: { argb: "FF475569" } };
      subCell.alignment = { vertical: "middle", horizontal: "center" };

      // Row 4: Affiliation & Reg
      worksheet.mergeCells("A4:E4");
      const affCell = worksheet.getCell("A4");
      affCell.value = `Affiliation: ${schoolBoard} • Reg No: ${schoolReg}`;
      affCell.font = { name: "Segoe UI", size: 9, color: { argb: "FF64748B" } };
      affCell.alignment = { vertical: "middle", horizontal: "center" };

      // Row 5: Title Ribbon: DEBIT PAYMENT VOUCHER
      worksheet.mergeCells("A5:E5");
      const ribbonCell = worksheet.getCell("A5");
      ribbonCell.value = "DEBIT PAYMENT VOUCHER";
      ribbonCell.font = { name: "Segoe UI", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
      ribbonCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F172A" } };
      ribbonCell.alignment = { vertical: "middle", horizontal: "center" };
      worksheet.getRow(5).height = 24;

      // Row 6: Spacer
      worksheet.getRow(6).height = 8;

      // Row 7: Voucher No & Payment Date
      worksheet.getCell("A7").value = "VOUCHER NO:";
      worksheet.getCell("A7").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF64748B" } };
      worksheet.mergeCells("B7:C7");
      worksheet.getCell("B7").value = voucher.voucherNo;
      worksheet.getCell("B7").font = { name: "Segoe UI", size: 10, bold: true, color: { argb: "FF0D9488" } };

      worksheet.getCell("D7").value = "PAYMENT DATE:";
      worksheet.getCell("D7").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF64748B" } };
      worksheet.getCell("E7").value = formattedDate;
      worksheet.getCell("E7").font = { name: "Segoe UI", size: 10, bold: true, color: { argb: "FF1E293B" } };

      // Row 8: Payment Mode & Ref
      worksheet.getCell("A8").value = "PAYMENT MODE:";
      worksheet.getCell("A8").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF64748B" } };
      worksheet.mergeCells("B8:C8");
      worksheet.getCell("B8").value = voucher.paymentMethod;
      worksheet.getCell("B8").font = { name: "Segoe UI", size: 10, bold: true, color: { argb: "FF1D4ED8" } };

      worksheet.getCell("D8").value = "REF / CHEQUE #:";
      worksheet.getCell("D8").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF64748B" } };
      worksheet.getCell("E8").value = voucher.referenceNo || "N/A";
      worksheet.getCell("E8").font = { name: "Segoe UI", size: 9, color: { argb: "FF475569" } };

      // Row 9: Paid To & Debit Account
      worksheet.getCell("A9").value = "PAID TO:";
      worksheet.getCell("A9").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF64748B" } };
      worksheet.mergeCells("B9:C9");
      worksheet.getCell("B9").value = voucher.paidTo;
      worksheet.getCell("B9").font = { name: "Segoe UI", size: 10, bold: true, color: { argb: "FF0F172A" } };

      worksheet.getCell("D9").value = "DEBIT ACCOUNT:";
      worksheet.getCell("D9").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF64748B" } };
      worksheet.getCell("E9").value = voucher.ledgerName;
      worksheet.getCell("E9").font = { name: "Segoe UI", size: 10, bold: true, color: { argb: "FF0D9488" } };

      for (let r = 7; r <= 9; r++) {
        worksheet.getRow(r).height = 22;
      }

      // Row 10: Spacer
      worksheet.getRow(10).height = 10;

      // Row 11: Table Header
      worksheet.getCell("A11").value = "#";
      worksheet.mergeCells("B11:D11");
      worksheet.getCell("B11").value = "Particulars / Purpose of Expenditure";
      worksheet.getCell("E11").value = "Amount (INR)";

      ["A11", "B11", "C11", "D11", "E11"].forEach((ref) => {
        const cell = worksheet.getCell(ref);
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } };
        cell.font = { name: "Segoe UI", size: 10, bold: true, color: { argb: "FF1E293B" } };
        cell.border = {
          top: { style: "thin", color: { argb: "FF94A3B8" } },
          bottom: { style: "thin", color: { argb: "FF94A3B8" } },
          left: { style: "thin", color: { argb: "FF94A3B8" } },
          right: { style: "thin", color: { argb: "FF94A3B8" } },
        };
      });
      worksheet.getCell("A11").alignment = { horizontal: "center", vertical: "middle" };
      worksheet.getCell("E11").alignment = { horizontal: "right", vertical: "middle" };
      worksheet.getRow(11).height = 24;

      // Row 12: Particulars Row
      worksheet.getCell("A12").value = 1;
      worksheet.getCell("A12").alignment = { horizontal: "center", vertical: "middle" };
      worksheet.mergeCells("B12:D12");
      worksheet.getCell("B12").value = `${voucher.title}${voucher.note ? `\n(Note: ${voucher.note})` : ""}`;
      worksheet.getCell("B12").alignment = { vertical: "middle", wrapText: true };
      worksheet.getCell("E12").value = voucher.amount;
      worksheet.getCell("E12").numFmt = "₹#,##0.00";
      worksheet.getCell("E12").font = { name: "Segoe UI", size: 11, bold: true, color: { argb: "FF0F172A" } };
      worksheet.getCell("E12").alignment = { horizontal: "right", vertical: "middle" };

      ["A12", "B12", "C12", "D12", "E12"].forEach((ref) => {
        worksheet.getCell(ref).border = {
          top: { style: "thin", color: { argb: "FFE2E8F0" } },
          bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
          left: { style: "thin", color: { argb: "FFE2E8F0" } },
          right: { style: "thin", color: { argb: "FFE2E8F0" } },
        };
      });
      worksheet.getRow(12).height = 32;

      // Row 13: Total Debited
      worksheet.mergeCells("A13:D13");
      worksheet.getCell("A13").value = "TOTAL DEBITED:";
      worksheet.getCell("A13").alignment = { horizontal: "right", vertical: "middle" };
      worksheet.getCell("A13").font = { name: "Segoe UI", size: 10, bold: true, color: { argb: "FF475569" } };
      worksheet.getCell("E13").value = voucher.amount;
      worksheet.getCell("E13").numFmt = "₹#,##0.00";
      worksheet.getCell("E13").font = { name: "Segoe UI", size: 12, bold: true, color: { argb: "FFDC2626" } };
      worksheet.getCell("E13").alignment = { horizontal: "right", vertical: "middle" };

      ["A13", "B13", "C13", "D13", "E13"].forEach((ref) => {
        worksheet.getCell(ref).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } };
        worksheet.getCell(ref).border = {
          top: { style: "medium", color: { argb: "FF64748B" } },
          bottom: { style: "medium", color: { argb: "FF64748B" } },
          left: { style: "thin", color: { argb: "FFCBD5E1" } },
          right: { style: "thin", color: { argb: "FFCBD5E1" } },
        };
      });
      worksheet.getRow(13).height = 26;

      // Row 14: Spacer
      worksheet.getRow(14).height = 8;

      // Row 15: Amount in Words Box
      worksheet.mergeCells("A15:E15");
      const wordsCell = worksheet.getCell("A15");
      wordsCell.value = `AMOUNT IN WORDS: ${amountInWords}`;
      wordsCell.font = { name: "Segoe UI", size: 10, italic: true, bold: true, color: { argb: "FF78350F" } };
      wordsCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
      wordsCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
      wordsCell.border = {
        top: { style: "thin", color: { argb: "FFFCD34D" } },
        bottom: { style: "thin", color: { argb: "FFFCD34D" } },
        left: { style: "thin", color: { argb: "FFFCD34D" } },
        right: { style: "thin", color: { argb: "FFFCD34D" } },
      };
      worksheet.getRow(15).height = 24;

      // Row 16: Spacer
      worksheet.getRow(16).height = 14;

      // Row 17 & 18: Signatures
      worksheet.getCell("A17").value = voucher.recordedByName || "Cashier";
      worksheet.getCell("A17").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF334155" } };
      worksheet.getCell("A17").alignment = { horizontal: "center" };

      worksheet.getCell("C17").value = "[APPROVED]";
      worksheet.getCell("C17").font = { name: "Segoe UI", size: 9, bold: true, color: { argb: "FF0D9488" } };
      worksheet.getCell("C17").alignment = { horizontal: "center" };

      worksheet.getCell("A18").value = "Prepared By";
      worksheet.getCell("A18").font = { name: "Segoe UI", size: 8, color: { argb: "FF64748B" } };
      worksheet.getCell("A18").alignment = { horizontal: "center" };
      worksheet.getCell("A18").border = { top: { style: "thin", color: { argb: "FF94A3B8" } } };

      worksheet.getCell("B18").value = "Checked By";
      worksheet.getCell("B18").font = { name: "Segoe UI", size: 8, color: { argb: "FF64748B" } };
      worksheet.getCell("B18").alignment = { horizontal: "center" };
      worksheet.getCell("B18").border = { top: { style: "thin", color: { argb: "FF94A3B8" } } };

      worksheet.getCell("C18").value = "Principal / Sanctioned";
      worksheet.getCell("C18").font = { name: "Segoe UI", size: 8, color: { argb: "FF64748B" } };
      worksheet.getCell("C18").alignment = { horizontal: "center" };
      worksheet.getCell("C18").border = { top: { style: "thin", color: { argb: "FF94A3B8" } } };

      worksheet.mergeCells("D18:E18");
      worksheet.getCell("D18").value = "Receiver's Signature";
      worksheet.getCell("D18").font = { name: "Segoe UI", size: 8, color: { argb: "FF64748B" } };
      worksheet.getCell("D18").alignment = { horizontal: "center" };
      worksheet.getCell("D18").border = { top: { style: "thin", color: { argb: "FF94A3B8" } } };

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `Expense_Voucher_${voucher.voucherNo}.xlsx`;
      link.click();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      console.error("Single voucher excel export error:", err);
    } finally {
      setExcelGenerating(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t("Expense Voucher Details")} — ${voucher.voucherNo}`}
      maxWidthClass="max-w-2xl sm:max-w-3xl w-[96vw] max-h-[94vh] flex flex-col"
    >
      <div className="flex flex-col max-h-[calc(94vh-54px)] overflow-hidden">
        {/* Sticky Action Bar (Top) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-white border-b border-[#e1e1e1] shadow-2xs z-10 print:hidden">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 shadow-xs text-xs"
            >
              <Icon name="fa-print" />
              <span>{t("Print Voucher")}</span>
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={handleDownloadPDF}
              disabled={pdfGenerating}
              className="inline-flex items-center gap-1.5 shadow-xs text-xs"
            >
              <Icon name={pdfGenerating ? "fa-spinner fa-spin" : "fa-file-pdf-o"} />
              <span>{pdfGenerating ? t("Generating...") : t("Download PDF")}</span>
            </Button>
            <Button
              variant="export"
              size="sm"
              onClick={handleExportExcel}
              disabled={excelGenerating}
              className="inline-flex items-center gap-1.5 shadow-xs text-xs !bg-[#107c41] !text-white hover:!bg-[#0b5c30] !border-[#107c41]"
            >
              <Icon name={excelGenerating ? "fa-spinner fa-spin" : "fa-file-excel-o"} />
              <span>{excelGenerating ? t("Exporting...") : t("Excel")}</span>
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            {onEdit && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClose();
                  onEdit(voucher);
                }}
                className="inline-flex items-center gap-1 text-xs"
              >
                <Icon name="fa-pencil" />
                <span>{t("Edit")}</span>
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={onClose} className="text-xs">
              {t("Close")}
            </Button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* AUTO-FIT LIVE PRINTABLE VOUCHER PREVIEW CONTAINER                          */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto p-2 sm:p-4 bg-slate-100/90 flex justify-center items-start">
          <div
            id="school-expense-voucher-print"
            className="bg-white p-4 sm:p-6 rounded-[2px] border-2 border-slate-700 shadow-sm text-slate-800 relative w-full max-w-[650px] mx-auto my-auto"
          >
            {/* Scoped Media Print Style */}
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #school-expense-voucher-print,
                #school-expense-voucher-print * {
                  visibility: visible !important;
                }
                #school-expense-voucher-print {
                  position: fixed !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  max-width: 100% !important;
                  margin: 0 !important;
                  padding: 20px 24px !important;
                  border: 2px solid #1e293b !important;
                  background: white !important;
                  box-shadow: none !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                .print\\:hidden,
                .no-print {
                  display: none !important;
                }
              }
            `}</style>

            {/* Official Status Stamp (Top Right) */}
            <div className="absolute top-3 sm:top-4 right-3 sm:right-4 transform rotate-12 pointer-events-none select-none opacity-90">
              {voucher.approvalStatus === "Paid" ? (
                <div className="border-2 border-emerald-600 text-emerald-700 bg-emerald-50 font-black text-[10px] sm:text-[11px] tracking-wider uppercase px-2.5 py-0.5 rounded shadow-2xs">
                  ✓ PAID & RECORDED
                </div>
              ) : voucher.approvalStatus === "Approved" ? (
                <div className="border-2 border-blue-600 text-blue-700 bg-blue-50 font-black text-[10px] sm:text-[11px] tracking-wider uppercase px-2.5 py-0.5 rounded shadow-2xs">
                  ✓ APPROVED BY PRINCIPAL
                </div>
              ) : voucher.approvalStatus === "Rejected" ? (
                <div className="border-2 border-rose-600 text-rose-700 bg-rose-50 font-black text-[10px] sm:text-[11px] tracking-wider uppercase px-2.5 py-0.5 rounded shadow-2xs">
                  ✗ REJECTED
                </div>
              ) : (
                <div className="border-2 border-amber-600 text-amber-700 bg-amber-50 font-black text-[10px] sm:text-[11px] tracking-wider uppercase px-2.5 py-0.5 rounded shadow-2xs">
                  ⏳ PENDING APPROVAL
                </div>
              )}
            </div>

            {/* School Header */}
            <div className="text-center pb-2.5 mb-2.5 border-b-2 border-slate-800">
              <div className="flex items-center justify-center gap-1.5 mb-0.5">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
                  <Icon name="fa-university" />
                </span>
                <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-wider uppercase m-0">
                  {schoolName}
                </h1>
              </div>
              <p className="text-[11px] text-slate-600 m-0">
                {schoolAddress}
              </p>
              <p className="text-[10px] text-slate-500 font-semibold m-0 mt-0.5">
                Affiliation: {schoolBoard} • Reg No: {schoolReg} • Tel: {schoolPhone}
              </p>
              <div className="inline-block bg-slate-900 text-white text-[10px] font-bold px-3 py-0.5 rounded uppercase tracking-wider mt-1.5 shadow-2xs">
                DEBIT PAYMENT VOUCHER
              </div>
            </div>

            {/* Voucher Metadata Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2 sm:p-2.5 rounded bg-slate-50 border border-slate-200 text-xs mb-2.5">
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase block">
                  {t("Voucher No")}
                </span>
                <span className="font-mono font-bold text-teal text-xs sm:text-sm">
                  {voucher.voucherNo}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase block">
                  {t("Payment Date")}
                </span>
                <span className="font-semibold text-slate-800 text-xs">{formattedDate}</span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase block">
                  {t("Payment Mode")}
                </span>
                <span className="inline-block font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded text-[10px]">
                  {voucher.paymentMethod}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-500 uppercase block">
                  {t("Ref / Cheque #")}
                </span>
                <span className="font-mono text-slate-700 font-semibold text-[11px]">
                  {voucher.referenceNo || "N/A"}
                </span>
              </div>
            </div>

            {/* Payee & Ledger Head Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 sm:p-2.5 bg-white border border-slate-200 rounded mb-2.5 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">
                  {t("Paid To / Vendor")}:
                </span>
                <div className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Icon name="fa-truck" className="text-teal" />
                  <span>{voucher.vendorName || voucher.paidTo}</span>
                </div>
                {voucher.vendorName && voucher.paidTo !== voucher.vendorName && (
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Attn: {voucher.paidTo}
                  </div>
                )}
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">
                  {t("Debit Account (Ledger Head)")}:
                </span>
                <div className="text-xs sm:text-sm font-bold text-teal mt-0.5">
                  {voucher.ledgerName}
                </div>
                {voucher.approvedByName && (
                  <div className="text-[10px] text-blue-600 font-medium mt-0.5">
                    Sanctioned by: {voucher.approvedByName} ({voucher.approvedByRole || "Admin"})
                  </div>
                )}
              </div>
            </div>

            {/* Particulars Table */}
            <div className="border border-slate-300 rounded overflow-x-auto mb-2.5">
              <table className="w-full min-w-[420px] text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <tr>
                    <th className="p-2 border-r border-slate-300 w-8 text-center">#</th>
                    <th className="p-2 border-r border-slate-300">
                      {t("Particulars / Purpose of Expenditure")}
                    </th>
                    <th className="p-2 text-right w-32">{t("Amount (₹)")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 border-r border-slate-300 text-center font-mono">1</td>
                    <td className="p-2 border-r border-slate-300">
                      <div className="font-bold text-slate-900 text-xs sm:text-sm">{voucher.title}</div>
                      {voucher.note && (
                        <div className="text-[10px] text-slate-500 mt-0.5 italic">
                          Note: {voucher.note}
                        </div>
                      )}
                    </td>
                    <td className="p-2 text-right font-bold text-slate-900 text-xs sm:text-sm">
                      ₹{voucher.amount.toLocaleString("en-IN")}
                    </td>
                  </tr>
                </tbody>
                <tfoot className="bg-slate-50 font-bold border-t border-slate-300">
                  <tr>
                    <td colSpan={2} className="p-2 border-r border-slate-300 text-right uppercase text-[10px] text-slate-600">
                      {t("Total Debited")}:
                    </td>
                    <td className="p-2 text-right text-red-600 font-black text-sm">
                      ₹{voucher.amount.toLocaleString("en-IN")}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Amount in Words */}
            <div className="p-2 sm:p-2.5 bg-amber-50 border border-amber-200 rounded text-xs mb-3 text-slate-800">
              <span className="font-bold text-amber-900 uppercase text-[9px] block tracking-wider">
                {t("Amount in Words")}:
              </span>
              <div className="font-bold text-xs sm:text-[13px] text-slate-900 mt-0.5 italic">
                {amountInWords}
              </div>
            </div>

            {/* Audit & Authorization Signatures */}
            <div className="pt-3 border-t-2 border-slate-300 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs text-slate-600">
              <div>
                <div className="h-6 sm:h-7 flex items-end justify-center font-bold text-slate-700 text-[10px]">
                  {voucher.recordedByName || "Admin User"}
                </div>
                <div className="border-t border-slate-400 pt-0.5 font-semibold text-[10px]">
                  {t("Prepared By")}
                </div>
              </div>
              <div>
                <div className="h-6 sm:h-7"></div>
                <div className="border-t border-slate-400 pt-0.5 font-semibold text-[10px]">
                  {t("Checked By")}
                </div>
              </div>
              <div>
                <div className="h-6 sm:h-7 font-bold text-teal text-[10px] flex items-center justify-center">
                  [APPROVED]
                </div>
                <div className="border-t border-slate-400 pt-0.5 font-semibold text-[10px]">
                  {t("Principal / Sanctioned")}
                </div>
              </div>
              <div>
                <div className="h-6 sm:h-7"></div>
                <div className="border-t border-slate-400 pt-0.5 font-semibold text-[10px]">
                  {t("Receiver's Signature")}
                </div>
              </div>
            </div>

            <div className="mt-2.5 pt-1.5 border-t border-slate-200 flex justify-between items-center text-[9px] text-slate-400">
              <span>* This is an official computer-generated school debit voucher.</span>
              <span>Printed: {new Date().toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
