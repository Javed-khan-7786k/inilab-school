/* eslint-disable @typescript-eslint/no-explicit-any */
import type ExcelJS from "exceljs";
import type { jsPDF as JsPDFType } from "jspdf";
import type { UserOptions } from "jspdf-autotable";

type AutoTableFn = (doc: JsPDFType, options: UserOptions) => void;

let excelJsPromise: Promise<typeof ExcelJS> | null = null;
let jsPdfPromise: Promise<{ jsPDF: typeof JsPDFType; autoTable: AutoTableFn }> | null = null;
let pdfLibPromise: Promise<typeof import("pdf-lib")> | null = null;
let html2CanvasPromise: Promise<typeof import("html2canvas").default> | null = null;

/** Lazy-loads ExcelJS once and caches the module for subsequent exports. */
export function loadExcelJS(): Promise<typeof ExcelJS> {
  if (!excelJsPromise) {
    excelJsPromise = import("exceljs")
      .then((m) => m.default)
      .catch((err) => {
        excelJsPromise = null;
        throw err;
      });
  }
  return excelJsPromise;
}

/** Lazy-loads jsPDF + jspdf-autotable once and caches both for subsequent exports. */
export function loadJsPdf(): Promise<{ jsPDF: typeof JsPDFType; autoTable: AutoTableFn }> {
  if (!jsPdfPromise) {
    jsPdfPromise = Promise.all([import("jspdf"), import("jspdf-autotable")])
      .then(([jspdfMod, autoTableMod]) => {
        const autoTable: AutoTableFn =
          (autoTableMod as any).default ||
          (autoTableMod as any).autoTable ||
          (autoTableMod as any);
        return {
          jsPDF: jspdfMod.jsPDF,
          autoTable,
        };
      })
      .catch((err) => {
        jsPdfPromise = null;
        throw err;
      });
  }
  return jsPdfPromise;
}

/** Lazy-loads pdf-lib once and caches the module for template PDF exports. */
export function loadPdfLib(): Promise<typeof import("pdf-lib")> {
  if (!pdfLibPromise) {
    pdfLibPromise = import("pdf-lib").catch((err) => {
      pdfLibPromise = null;
      throw err;
    });
  }
  return pdfLibPromise;
}

/** Lazy-loads html2canvas once and caches the module for voucher/DOM captures. */
export function loadHtml2Canvas(): Promise<typeof import("html2canvas").default> {
  if (!html2CanvasPromise) {
    html2CanvasPromise = import("html2canvas")
      .then((m) => m.default)
      .catch((err) => {
        html2CanvasPromise = null;
        throw err;
      });
  }
  return html2CanvasPromise;
}
