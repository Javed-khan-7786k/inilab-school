import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import ExpenseLedger from "../models/ExpenseLedger.js";
import Vendor from "../models/Vendor.js";
import ApiError from "../utils/ApiError.js";

// Helper to generate sequential voucher number
const generateVoucherNumber = async () => {
  const currentYear = new Date().getFullYear();
  const count = await Expense.countDocuments();
  const nextNum = (count + 1).toString().padStart(4, "0");
  return `EXP-${currentYear}-${nextNum}`;
};

export const expenseService = {
  // Get all expenses with filtering
  async getAllExpenses(query = {}) {
    const filter = {};

    if (query.ledgerId && query.ledgerId !== "All") {
      if (mongoose.Types.ObjectId.isValid(query.ledgerId)) {
        filter.ledgerId = query.ledgerId;
      }
    }

    if (query.vendorId && query.vendorId !== "All") {
      if (mongoose.Types.ObjectId.isValid(query.vendorId)) {
        filter.vendorId = query.vendorId;
      }
    }

    if (query.approvalStatus && query.approvalStatus !== "All") {
      filter.approvalStatus = query.approvalStatus;
    }

    if (query.source && query.source !== "All") {
      filter.source = query.source;
    }

    if (query.paymentMethod && query.paymentMethod !== "All") {
      filter.paymentMethod = query.paymentMethod;
    }

    if (query.startDate && query.endDate) {
      filter.date = { $gte: query.startDate, $lte: query.endDate };
    } else if (query.startDate) {
      filter.date = { $gte: query.startDate };
    } else if (query.endDate) {
      filter.date = { $lte: query.endDate };
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { voucherNo: searchRegex },
        { title: searchRegex },
        { paidTo: searchRegex },
        { vendorName: searchRegex },
        { referenceNo: searchRegex },
        { ledgerName: searchRegex },
        { note: searchRegex },
      ];
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();

    const totalAmount = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const pendingAmount = expenses
      .filter((e) => e.approvalStatus === "Pending Approval")
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const approvedAmount = expenses
      .filter((e) => e.approvalStatus === "Approved" || e.approvalStatus === "Paid")
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return {
      expenses: expenses.map((e) => ({ ...e, id: e._id.toString() })),
      summary: {
        totalCount: expenses.length,
        totalAmount,
        pendingAmount,
        approvedAmount,
      },
    };
  },

  // Get single expense
  async getExpenseById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid expense ID format");
    }
    const expense = await Expense.findById(id).lean();
    if (!expense) {
      throw ApiError.notFound("Expense record not found");
    }
    return { ...expense, id: expense._id.toString() };
  },

  // Create new expense voucher with Vendor & Approval support
  async createExpense(data, user) {
    const {
      ledgerId,
      vendorId,
      title,
      date,
      amount,
      paymentMethod,
      referenceNo,
      receiptFile,
      note,
    } = data;

    if (!ledgerId) {
      throw ApiError.badRequest("Ledger / Expense Head selection is required");
    }
    if (!mongoose.Types.ObjectId.isValid(ledgerId)) {
      throw ApiError.badRequest("Invalid ledger ID format");
    }
    if (!title || !title.trim()) {
      throw ApiError.badRequest("Expense title is required");
    }
    if (!date) {
      throw ApiError.badRequest("Expense date is required");
    }
    if (amount === undefined || amount === null || Number(amount) < 0) {
      throw ApiError.badRequest("A valid non-negative amount is required");
    }

    // Verify ledger exists and is active
    const ledger = await ExpenseLedger.findById(ledgerId);
    if (!ledger) {
      throw ApiError.notFound("Selected expense ledger does not exist");
    }
    if (ledger.status === "Inactive") {
      throw ApiError.badRequest(
        `Cannot record expense under inactive ledger '${ledger.name}'. Please activate it first.`
      );
    }

    // Resolve Vendor information if provided
    let vendorName = data.vendorName || "";
    let paidTo = data.paidTo ? data.paidTo.trim() : "";

    if (vendorId && mongoose.Types.ObjectId.isValid(vendorId)) {
      const vendor = await Vendor.findById(vendorId);
      if (vendor) {
        vendorName = vendor.companyName;
        if (!paidTo) {
          paidTo = vendor.companyName;
        }
      }
    }

    if (!paidTo) {
      throw ApiError.badRequest("Payee / Vendor name is required");
    }

    // Approval status handling:
    // If user is Admin or Principal, they can set Approved or Paid directly.
    // Otherwise it defaults to "Pending Approval".
    const userRole = (user?.role || "Staff").toLowerCase();
    const canAutoApprove = userRole === "admin" || userRole === "principal";

    let approvalStatus = data.approvalStatus || (canAutoApprove ? "Approved" : "Pending Approval");
    let approvedBy = null;
    let approvedByName = "";
    let approvedByRole = "";
    let approvalDate = "";

    if (approvalStatus === "Approved" || approvalStatus === "Paid") {
      approvedBy = user?._id || null;
      approvedByName = user?.name || "Admin";
      approvedByRole = user?.role || "Admin";
      approvalDate = new Date().toISOString().split("T")[0];
    }

    // Generate or use unique voucher number
    let voucherNo = data.voucherNo ? data.voucherNo.trim().toUpperCase() : null;
    if (voucherNo) {
      const existing = await Expense.findOne({ voucherNo });
      if (existing) {
        throw ApiError.badRequest(`Voucher number '${voucherNo}' already exists`);
      }
    } else {
      voucherNo = await generateVoucherNumber();
      while (await Expense.findOne({ voucherNo })) {
        const rand = Math.floor(1000 + Math.random() * 9000);
        voucherNo = `EXP-${new Date().getFullYear()}-${rand}`;
      }
    }

    const expense = new Expense({
      voucherNo,
      ledgerId: ledger._id,
      ledgerName: ledger.name,
      vendorId: vendorId && mongoose.Types.ObjectId.isValid(vendorId) ? vendorId : null,
      vendorName,
      title: title.trim(),
      date,
      amount: Number(amount),
      paymentMethod: paymentMethod || "Cash",
      referenceNo: referenceNo ? referenceNo.trim() : "",
      paidTo,
      receiptFile: receiptFile || "",
      note: note ? note.trim() : "",
      approvalStatus,
      approvedBy,
      approvedByName,
      approvedByRole,
      approvalDate,
      approvalRemarks: data.approvalRemarks || "",
      source: data.source || "Direct",
      payrollId: data.payrollId || null,
      recordedBy: user?._id,
      recordedByName: user?.name || "Admin",
      recordedByRole: user?.role || "Admin",
    });

    await expense.save();
    return expense;
  },

  // Update expense voucher
  async updateExpense(id, data, user) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid expense ID format");
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw ApiError.notFound("Expense record not found");
    }

    const {
      ledgerId,
      vendorId,
      title,
      date,
      amount,
      paymentMethod,
      referenceNo,
      paidTo,
      receiptFile,
      note,
      approvalStatus,
      approvalRemarks,
    } = data;

    if (ledgerId && ledgerId !== String(expense.ledgerId)) {
      if (!mongoose.Types.ObjectId.isValid(ledgerId)) {
        throw ApiError.badRequest("Invalid ledger ID");
      }
      const newLedger = await ExpenseLedger.findById(ledgerId);
      if (!newLedger) {
        throw ApiError.notFound("Selected expense ledger does not exist");
      }
      expense.ledgerId = newLedger._id;
      expense.ledgerName = newLedger.name;
    }

    if (vendorId !== undefined) {
      if (vendorId && mongoose.Types.ObjectId.isValid(vendorId)) {
        const vendor = await Vendor.findById(vendorId);
        if (vendor) {
          expense.vendorId = vendor._id;
          expense.vendorName = vendor.companyName;
        }
      } else {
        expense.vendorId = null;
        expense.vendorName = "";
      }
    }

    if (title) expense.title = title.trim();
    if (date) expense.date = date;
    if (amount !== undefined) {
      if (Number(amount) < 0) {
        throw ApiError.badRequest("Amount cannot be negative");
      }
      expense.amount = Number(amount);
    }
    if (paymentMethod) expense.paymentMethod = paymentMethod;
    if (referenceNo !== undefined) expense.referenceNo = referenceNo.trim();
    if (paidTo) expense.paidTo = paidTo.trim();
    if (receiptFile !== undefined) expense.receiptFile = receiptFile;
    if (note !== undefined) expense.note = note.trim();

    // Approval status change
    if (approvalStatus && approvalStatus !== expense.approvalStatus) {
      expense.approvalStatus = approvalStatus;
      if (approvalStatus === "Approved" || approvalStatus === "Paid") {
        expense.approvedBy = user?._id || expense.approvedBy;
        expense.approvedByName = user?.name || expense.approvedByName || "Admin";
        expense.approvedByRole = user?.role || expense.approvedByRole || "Admin";
        expense.approvalDate = new Date().toISOString().split("T")[0];
      }
    }
    if (approvalRemarks !== undefined) expense.approvalRemarks = approvalRemarks;

    await expense.save();
    return expense;
  },

  // Approve expense (Principal / Admin)
  async approveExpense(id, user, remarks = "") {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid expense ID format");
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw ApiError.notFound("Expense record not found");
    }

    expense.approvalStatus = "Approved";
    expense.approvedBy = user?._id;
    expense.approvedByName = user?.name || "Principal / Admin";
    expense.approvedByRole = user?.role || "Admin";
    expense.approvalDate = new Date().toISOString().split("T")[0];
    if (remarks) expense.approvalRemarks = remarks;

    await expense.save();
    return expense;
  },

  // Reject expense (Principal / Admin)
  async rejectExpense(id, user, remarks = "") {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid expense ID format");
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw ApiError.notFound("Expense record not found");
    }

    expense.approvalStatus = "Rejected";
    expense.approvedBy = user?._id;
    expense.approvedByName = user?.name || "Principal / Admin";
    expense.approvedByRole = user?.role || "Admin";
    expense.approvalDate = new Date().toISOString().split("T")[0];
    expense.approvalRemarks = remarks || "Rejected by Administrator";

    await expense.save();
    return expense;
  },

  // Mark as Paid
  async markExpensePaid(id, user, paymentDetails = {}) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid expense ID format");
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw ApiError.notFound("Expense record not found");
    }

    expense.approvalStatus = "Paid";
    if (paymentDetails.paymentMethod) expense.paymentMethod = paymentDetails.paymentMethod;
    if (paymentDetails.referenceNo) expense.referenceNo = paymentDetails.referenceNo;
    if (paymentDetails.date) expense.date = paymentDetails.date;
    if (paymentDetails.note) expense.note = paymentDetails.note;

    if (!expense.approvedBy) {
      expense.approvedBy = user?._id;
      expense.approvedByName = user?.name || "Admin";
      expense.approvedByRole = user?.role || "Admin";
      expense.approvalDate = new Date().toISOString().split("T")[0];
    }

    await expense.save();
    return expense;
  },

  // Delete expense voucher
  async deleteExpense(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid expense ID format");
    }

    const expense = await Expense.findByIdAndDelete(id);
    if (!expense) {
      throw ApiError.notFound("Expense record not found");
    }

    return { id, message: `Voucher '${expense.voucherNo}' deleted successfully` };
  },
};
