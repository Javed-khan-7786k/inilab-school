import mongoose from "mongoose";
import ExpenseLedger from "../models/ExpenseLedger.js";
import Expense from "../models/Expense.js";
import ApiError from "../utils/ApiError.js";

export const expenseLedgerService = {
  // Get all ledgers with dynamic spent calculation & stats
  async getAllLedgersWithStats(query = {}) {
    const filter = {};
    if (query.category && query.category !== "All") {
      filter.category = query.category;
    }
    if (query.status && query.status !== "All") {
      filter.status = query.status;
    }
    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { name: searchRegex },
        { code: searchRegex },
        { description: searchRegex },
      ];
    }

    const ledgers = await ExpenseLedger.find(filter).sort({ createdAt: -1 }).lean();

    // Aggregate expenses per ledger
    const expenseAgg = await Expense.aggregate([
      {
        $group: {
          _id: "$ledgerId",
          totalSpent: { $sum: "$amount" },
          transactionCount: { $sum: 1 },
          lastExpenseDate: { $max: "$date" },
        },
      },
    ]);

    const expenseMap = new Map();
    expenseAgg.forEach((agg) => {
      expenseMap.set(String(agg._id), agg);
    });

    let overallBudget = 0;
    let overallSpent = 0;

    const enrichedLedgers = ledgers.map((l) => {
      const stats = expenseMap.get(String(l._id)) || {
        totalSpent: 0,
        transactionCount: 0,
        lastExpenseDate: null,
      };

      const budget = Number(l.budget) || 0;
      const totalSpent = Number(stats.totalSpent) || 0;
      const remainingBalance = budget - totalSpent;
      const utilization = budget > 0 ? Math.min(100, Math.round((totalSpent / budget) * 100)) : 0;

      overallBudget += budget;
      overallSpent += totalSpent;

      return {
        ...l,
        id: l._id,
        totalSpent,
        remainingBalance,
        utilization,
        transactionCount: stats.transactionCount,
        lastExpenseDate: stats.lastExpenseDate,
      };
    });

    return {
      ledgers: enrichedLedgers,
      summary: {
        totalLedgers: enrichedLedgers.length,
        totalBudget: overallBudget,
        totalSpent: overallSpent,
        totalRemainingBalance: overallBudget - overallSpent,
      },
    };
  },

  // Get single ledger details + stats
  async getLedgerById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid ledger ID format");
    }
    const ledger = await ExpenseLedger.findById(id).lean();
    if (!ledger) {
      throw ApiError.notFound("Expense ledger not found");
    }

    const expenses = await Expense.find({ ledgerId: id }).sort({ date: -1 }).lean();
    const totalSpent = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const budget = Number(ledger.budget) || 0;

    return {
      ...ledger,
      id: ledger._id,
      totalSpent,
      remainingBalance: budget - totalSpent,
      utilization: budget > 0 ? Math.min(100, Math.round((totalSpent / budget) * 100)) : 0,
      transactionCount: expenses.length,
      transactions: expenses.map((e) => ({ ...e, id: e._id })),
    };
  },

  // Create single ledger
  async createLedger(data, user) {
    const { name, code, category, budget, description, status } = data;

    if (!name || !name.trim()) {
      throw ApiError.badRequest("Ledger name is required");
    }
    if (!code || !code.trim()) {
      throw ApiError.badRequest("Ledger code is required");
    }

    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();

    // Check duplicate name or code
    const existing = await ExpenseLedger.findOne({
      $or: [{ name: cleanName }, { code: cleanCode }],
    });
    if (existing) {
      if (existing.code === cleanCode) {
        throw ApiError.badRequest(`Ledger code '${cleanCode}' is already in use`);
      }
      throw ApiError.badRequest(`Ledger name '${cleanName}' already exists`);
    }

    const ledger = new ExpenseLedger({
      name: cleanName,
      code: cleanCode,
      category: category || "Operational",
      budget: Number(budget) || 0,
      description: description ? description.trim() : "",
      status: status || "Active",
      createdBy: user?._id,
      createdByName: user?.name || "System",
      createdByRole: user?.role || "Admin",
    });

    await ledger.save();
    return ledger;
  },

  // Create multiple ledgers at once (Bulk)
  async createBulkLedgers(ledgersArray, user) {
    if (!Array.isArray(ledgersArray) || ledgersArray.length === 0) {
      throw ApiError.badRequest("An array of ledgers is required for bulk creation");
    }

    const errors = [];
    const validLedgers = [];
    const seenCodes = new Set();
    const seenNames = new Set();

    // Pre-check for duplicate codes/names in the incoming payload
    for (let i = 0; i < ledgersArray.length; i++) {
      const item = ledgersArray[i];
      const rowNum = i + 1;

      if (!item.name || !item.name.trim()) {
        errors.push(`Row ${rowNum}: Ledger name is required`);
        continue;
      }
      if (!item.code || !item.code.trim()) {
        errors.push(`Row ${rowNum}: Ledger code is required`);
        continue;
      }

      const cleanCode = item.code.trim().toUpperCase();
      const cleanName = item.name.trim();

      if (seenCodes.has(cleanCode)) {
        errors.push(`Row ${rowNum}: Duplicate code '${cleanCode}' in submission list`);
        continue;
      }
      if (seenNames.has(cleanName.toLowerCase())) {
        errors.push(`Row ${rowNum}: Duplicate name '${cleanName}' in submission list`);
        continue;
      }

      seenCodes.add(cleanCode);
      seenNames.add(cleanName.toLowerCase());

      validLedgers.push({
        name: cleanName,
        code: cleanCode,
        category: item.category || "Operational",
        budget: Number(item.budget) || 0,
        description: item.description ? item.description.trim() : "",
        status: item.status || "Active",
        createdBy: user?._id,
        createdByName: user?.name || "System",
        createdByRole: user?.role || "Admin",
      });
    }

    if (errors.length > 0) {
      throw ApiError.badRequest(`Validation errors in bulk list:\n${errors.join("; ")}`);
    }

    // Check database collisions
    const codesList = validLedgers.map((l) => l.code);
    const namesList = validLedgers.map((l) => l.name);

    const existingCollisions = await ExpenseLedger.find({
      $or: [{ code: { $in: codesList } }, { name: { $in: namesList } }],
    });

    if (existingCollisions.length > 0) {
      const existingCodes = existingCollisions.map((c) => c.code);
      const existingNames = existingCollisions.map((c) => c.name);
      throw ApiError.badRequest(
        `Conflicts found with existing ledgers in system: Codes [${existingCodes.join(
          ", "
        )}], Names [${existingNames.join(", ")}]`
      );
    }

    const created = await ExpenseLedger.insertMany(validLedgers);
    return {
      count: created.length,
      ledgers: created,
    };
  },

  // Update / edit ledger
  async updateLedger(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid ledger ID format");
    }

    const ledger = await ExpenseLedger.findById(id);
    if (!ledger) {
      throw ApiError.notFound("Expense ledger not found");
    }

    const { name, code, category, budget, description, status } = data;

    if (name && name.trim() !== ledger.name) {
      const cleanName = name.trim();
      const existingName = await ExpenseLedger.findOne({
        name: cleanName,
        _id: { $ne: id },
      });
      if (existingName) {
        throw ApiError.badRequest(`Ledger name '${cleanName}' is already taken`);
      }
      ledger.name = cleanName;

      // Also update ledgerName in existing expense vouchers for data consistency
      await Expense.updateMany({ ledgerId: id }, { ledgerName: cleanName });
    }

    if (code && code.trim().toUpperCase() !== ledger.code) {
      const cleanCode = code.trim().toUpperCase();
      const existingCode = await ExpenseLedger.findOne({
        code: cleanCode,
        _id: { $ne: id },
      });
      if (existingCode) {
        throw ApiError.badRequest(`Ledger code '${cleanCode}' is already taken`);
      }
      ledger.code = cleanCode;
    }

    if (category) ledger.category = category;
    if (budget !== undefined) ledger.budget = Number(budget) || 0;
    if (description !== undefined) ledger.description = description.trim();
    if (status) ledger.status = status;

    await ledger.save();
    return ledger;
  },

  // Delete ledger with Strict Accounting Protection
  async deleteLedger(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid ledger ID format");
    }

    const ledger = await ExpenseLedger.findById(id);
    if (!ledger) {
      throw ApiError.notFound("Expense ledger not found");
    }

    // Strict Accounting Protection: check if expenses exist
    const expenseCount = await Expense.countDocuments({ ledgerId: id });
    if (expenseCount > 0) {
      throw ApiError.badRequest(
        `Accounting Protection: Cannot delete ledger '${ledger.name}' because it contains ${expenseCount} recorded expense vouchers. Please reassign or remove these transactions first to maintain financial records.`
      );
    }

    await ExpenseLedger.findByIdAndDelete(id);
    return { id, message: `Ledger '${ledger.name}' successfully deleted` };
  },

  // Get full statement / passbook
  async getLedgerStatement(id, query = {}) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid ledger ID format");
    }

    const ledger = await ExpenseLedger.findById(id).lean();
    if (!ledger) {
      throw ApiError.notFound("Expense ledger not found");
    }

    const filter = { ledgerId: id };
    if (query.startDate && query.endDate) {
      filter.date = { $gte: query.startDate, $lte: query.endDate };
    }

    const transactions = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();

    const totalSpent = transactions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const budget = Number(ledger.budget) || 0;
    const remainingBalance = budget - totalSpent;
    const utilization = budget > 0 ? Math.min(100, Math.round((totalSpent / budget) * 100)) : 0;

    return {
      ledger: {
        ...ledger,
        id: ledger._id,
        totalSpent,
        remainingBalance,
        utilization,
        transactionCount: transactions.length,
      },
      transactions: transactions.map((t) => ({ ...t, id: t._id })),
      summary: {
        allocatedBudget: budget,
        totalDebited: totalSpent,
        closingBalance: remainingBalance,
        totalTransactions: transactions.length,
      },
    };
  },
};
