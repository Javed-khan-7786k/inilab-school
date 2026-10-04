import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import ExpenseLedger from "../models/ExpenseLedger.js";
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
        { referenceNo: searchRegex },
        { ledgerName: searchRegex },
        { note: searchRegex },
      ];
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();

    const totalAmount = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return {
      expenses: expenses.map((e) => ({ ...e, id: e._id })),
      summary: {
        totalCount: expenses.length,
        totalAmount,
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
    return { ...expense, id: expense._id };
  },

  // Create new expense voucher
  async createExpense(data, user) {
    const {
      ledgerId,
      title,
      date,
      amount,
      paymentMethod,
      referenceNo,
      paidTo,
      receiptFile,
      note,
    } = data;

    if (!ledgerId) {
      throw ApiError.badRequest("Ledger selection is required");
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
    if (!paidTo || !paidTo.trim()) {
      throw ApiError.badRequest("Payee / Vendor name is required");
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

    // Generate or use unique voucher number
    let voucherNo = data.voucherNo ? data.voucherNo.trim().toUpperCase() : null;
    if (voucherNo) {
      const existing = await Expense.findOne({ voucherNo });
      if (existing) {
        throw ApiError.badRequest(`Voucher number '${voucherNo}' already exists`);
      }
    } else {
      voucherNo = await generateVoucherNumber();
      // Ensure uniqueness in race condition
      while (await Expense.findOne({ voucherNo })) {
        const rand = Math.floor(1000 + Math.random() * 9000);
        voucherNo = `EXP-${new Date().getFullYear()}-${rand}`;
      }
    }

    const expense = new Expense({
      voucherNo,
      ledgerId: ledger._id,
      ledgerName: ledger.name,
      title: title.trim(),
      date,
      amount: Number(amount),
      paymentMethod: paymentMethod || "Cash",
      referenceNo: referenceNo ? referenceNo.trim() : "",
      paidTo: paidTo.trim(),
      receiptFile: receiptFile || "",
      note: note ? note.trim() : "",
      recordedBy: user?._id,
      recordedByName: user?.name || "Admin",
      recordedByRole: user?.role || "Admin",
    });

    await expense.save();
    return expense;
  },

  // Update expense voucher
  async updateExpense(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid expense ID format");
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      throw ApiError.notFound("Expense record not found");
    }

    const {
      ledgerId,
      title,
      date,
      amount,
      paymentMethod,
      referenceNo,
      paidTo,
      receiptFile,
      note,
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
