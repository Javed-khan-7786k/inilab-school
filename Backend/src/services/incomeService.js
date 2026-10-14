import mongoose from "mongoose";
import Income from "../models/Income.js";
import IncomeHead from "../models/IncomeHead.js";
import ApiError from "../utils/ApiError.js";

// Helper to generate sequential receipt number
const generateReceiptNumber = async () => {
  const currentYear = new Date().getFullYear();
  const count = await Income.countDocuments();
  const nextNum = (count + 1).toString().padStart(4, "0");
  return `INC-${currentYear}-${nextNum}`;
};

export const incomeService = {
  // Get all income records with filtering
  async getAllIncomes(query = {}) {
    const filter = {};

    if (query.incomeHeadId && query.incomeHeadId !== "All") {
      if (mongoose.Types.ObjectId.isValid(query.incomeHeadId)) {
        filter.incomeHeadId = query.incomeHeadId;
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
        { receiptNo: searchRegex },
        { title: searchRegex },
        { receivedFrom: searchRegex },
        { payerPhone: searchRegex },
        { incomeHeadName: searchRegex },
        { referenceNo: searchRegex },
        { note: searchRegex },
      ];
    }

    const incomes = await Income.find(filter).sort({ date: -1, createdAt: -1 }).lean();
    const totalAmount = incomes.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return {
      incomes: incomes.map((inc) => ({ ...inc, id: inc._id.toString() })),
      summary: {
        totalCount: incomes.length,
        totalAmount,
      },
    };
  },

  // Get single income receipt by ID
  async getIncomeById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid Income ID format");
    }
    const income = await Income.findById(id).lean();
    if (!income) throw ApiError.notFound("Income record not found");
    return { ...income, id: income._id.toString() };
  },

  // Create new income receipt
  async createIncome(data, user) {
    const {
      incomeHeadId,
      title,
      date,
      amount,
      paymentMethod,
      referenceNo,
      receivedFrom,
      payerPhone,
      receiptFile,
      note,
    } = data;

    if (!incomeHeadId) throw ApiError.badRequest("Income head selection is required");
    if (!mongoose.Types.ObjectId.isValid(incomeHeadId)) throw ApiError.badRequest("Invalid Income head ID");
    if (!title || !title.trim()) throw ApiError.badRequest("Income title is required");
    if (!date) throw ApiError.badRequest("Income receipt date is required");
    if (amount === undefined || amount === null || Number(amount) < 0) {
      throw ApiError.badRequest("A valid non-negative amount is required");
    }
    if (!receivedFrom || !receivedFrom.trim()) {
      throw ApiError.badRequest("Received from (payer name) is required");
    }

    // Verify active head
    const head = await IncomeHead.findById(incomeHeadId);
    if (!head) throw ApiError.notFound("Selected income head does not exist");
    if (head.status === "Inactive") {
      throw ApiError.badRequest(`Income head '${head.name}' is inactive. Please activate it first.`);
    }

    let receiptNo = data.receiptNo ? data.receiptNo.trim().toUpperCase() : null;
    if (receiptNo) {
      const existing = await Income.findOne({ receiptNo });
      if (existing) throw ApiError.badRequest(`Receipt number '${receiptNo}' already exists`);
    } else {
      receiptNo = await generateReceiptNumber();
      while (await Income.findOne({ receiptNo })) {
        const rand = Math.floor(1000 + Math.random() * 9000);
        receiptNo = `INC-${new Date().getFullYear()}-${rand}`;
      }
    }

    const income = new Income({
      receiptNo,
      incomeHeadId: head._id,
      incomeHeadName: head.name,
      title: title.trim(),
      date,
      amount: Number(amount),
      paymentMethod: paymentMethod || "Cash",
      referenceNo: referenceNo ? referenceNo.trim() : "",
      receivedFrom: receivedFrom.trim(),
      payerPhone: payerPhone ? payerPhone.trim() : "",
      receiptFile: receiptFile || "",
      note: note ? note.trim() : "",
      recordedBy: user?._id,
      recordedByName: user?.name || "Admin",
      recordedByRole: user?.role || "Admin",
    });

    await income.save();
    return income;
  },

  // Update income receipt
  async updateIncome(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid Income ID format");
    }

    const income = await Income.findById(id);
    if (!income) throw ApiError.notFound("Income record not found");

    const {
      incomeHeadId,
      title,
      date,
      amount,
      paymentMethod,
      referenceNo,
      receivedFrom,
      payerPhone,
      receiptFile,
      note,
    } = data;

    if (incomeHeadId && incomeHeadId !== String(income.incomeHeadId)) {
      if (!mongoose.Types.ObjectId.isValid(incomeHeadId)) {
        throw ApiError.badRequest("Invalid income head ID");
      }
      const newHead = await IncomeHead.findById(incomeHeadId);
      if (!newHead) throw ApiError.notFound("Selected income head not found");
      income.incomeHeadId = newHead._id;
      income.incomeHeadName = newHead.name;
    }

    if (title) income.title = title.trim();
    if (date) income.date = date;
    if (amount !== undefined) {
      if (Number(amount) < 0) throw ApiError.badRequest("Amount cannot be negative");
      income.amount = Number(amount);
    }
    if (paymentMethod) income.paymentMethod = paymentMethod;
    if (referenceNo !== undefined) income.referenceNo = referenceNo.trim();
    if (receivedFrom) income.receivedFrom = receivedFrom.trim();
    if (payerPhone !== undefined) income.payerPhone = payerPhone.trim();
    if (receiptFile !== undefined) income.receiptFile = receiptFile;
    if (note !== undefined) income.note = note.trim();

    await income.save();
    return income;
  },

  // Delete income receipt
  async deleteIncome(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid Income ID format");
    }

    const income = await Income.findByIdAndDelete(id);
    if (!income) throw ApiError.notFound("Income record not found");

    return { id, message: `Receipt #${income.receiptNo} deleted successfully` };
  },
};

export default incomeService;
