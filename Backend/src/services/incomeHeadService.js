import mongoose from "mongoose";
import IncomeHead from "../models/IncomeHead.js";
import ApiError from "../utils/ApiError.js";

const DEFAULT_INCOME_HEADS = [
  { code: "INC-ACAD", name: "Academic & Tuition Fees", category: "Academic & Tuition", description: "Regular monthly, quarterly, and annual school tuition fees" },
  { code: "INC-ADMN", name: "Admission & Registration Fees", category: "Admission & Registration", description: "New student registration, prospectus, and admission charges" },
  { code: "INC-TRNS", name: "Transport & Bus Charges", category: "Transport & Bus", description: "Monthly school bus, van, and student transit charges" },
  { code: "INC-HSTL", name: "Hostel & Boarding Fees", category: "Hostel & Boarding", description: "Hostel accommodation, mess, and boarding charges" },
  { code: "INC-DONT", name: "Donations & Philanthropic Aid", category: "Donations & Charities", description: "Charitable trusts, alumni contributions, and sponsor donations" },
  { code: "INC-GRNT", name: "Government Education Grants", category: "Grants & Aid", description: "State and national educational grants and subsidies" },
  { code: "INC-BOOK", name: "Uniform & Stationery Sales", category: "Sales & Merchandise", description: "Direct sale of school uniforms, notebooks, ties, and badges" },
  { code: "INC-RENT", name: "Canteen & Campus Stall Rent", category: "Rent & Lease", description: "Monthly lease payments from campus cafeteria and stationery kiosk" },
  { code: "INC-EVNT", name: "Sports & Cultural Event Passes", category: "Events & Sponsorship", description: "Sponsorships, fest passes, and competition entry charges" },
  { code: "INC-FINE", name: "Library & Late Payment Fines", category: "Fines & Penalties", description: "Penalty fees on overdue library books or delayed payments" },
  { code: "INC-MISC", name: "Miscellaneous School Income", category: "Miscellaneous", description: "Other incidental school receipts and scrap sale income" },
];

export const incomeHeadService = {
  // Get all income heads with auto-seed if empty
  async getAllIncomeHeads(query = {}) {
    let count = await IncomeHead.countDocuments();
    if (count === 0) {
      await IncomeHead.insertMany(
        DEFAULT_INCOME_HEADS.map((h) => ({
          ...h,
          status: "Active",
          createdByName: "System Seed",
        }))
      );
    }

    const filter = {};
    if (query.status && query.status !== "All") filter.status = query.status;
    if (query.category && query.category !== "All") filter.category = query.category;

    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), "i");
      filter.$or = [{ name: searchRegex }, { code: searchRegex }, { description: searchRegex }];
    }

    const heads = await IncomeHead.find(filter).sort({ name: 1 }).lean();
    return {
      heads: heads.map((h) => ({ ...h, id: h._id.toString() })),
      total: heads.length,
    };
  },

  async getIncomeHeadById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid Income Head ID format");
    }
    const head = await IncomeHead.findById(id).lean();
    if (!head) throw ApiError.notFound("Income Head not found");
    return { ...head, id: head._id.toString() };
  },

  async createIncomeHead(data, user) {
    const { name, code, category, description, status } = data;

    if (!name || !name.trim()) throw ApiError.badRequest("Income Head name is required");
    if (!code || !code.trim()) throw ApiError.badRequest("Income Head code is required");

    const existingName = await IncomeHead.findOne({ name: name.trim() });
    if (existingName) throw ApiError.badRequest(`Income head '${name}' already exists`);

    const existingCode = await IncomeHead.findOne({ code: code.trim().toUpperCase() });
    if (existingCode) throw ApiError.badRequest(`Income head code '${code}' already exists`);

    const head = new IncomeHead({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      category: category || "Academic & Tuition",
      description: description ? description.trim() : "",
      status: status || "Active",
      createdBy: user?._id,
      createdByName: user?.name || "Admin",
    });

    await head.save();
    return head;
  },

  async updateIncomeHead(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid Income Head ID format");
    }

    const head = await IncomeHead.findById(id);
    if (!head) throw ApiError.notFound("Income Head not found");

    if (data.name && data.name.trim() !== head.name) {
      const existing = await IncomeHead.findOne({ name: data.name.trim() });
      if (existing) throw ApiError.badRequest(`Income head '${data.name}' already exists`);
      head.name = data.name.trim();
    }

    if (data.code && data.code.trim().toUpperCase() !== head.code) {
      const existing = await IncomeHead.findOne({ code: data.code.trim().toUpperCase() });
      if (existing) throw ApiError.badRequest(`Code '${data.code}' already exists`);
      head.code = data.code.trim().toUpperCase();
    }

    if (data.category) head.category = data.category;
    if (data.description !== undefined) head.description = data.description.trim();
    if (data.status) head.status = data.status;

    await head.save();
    return head;
  },

  async deleteIncomeHead(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid Income Head ID format");
    }
    const head = await IncomeHead.findByIdAndDelete(id);
    if (!head) throw ApiError.notFound("Income Head not found");
    return { id, message: `Income head '${head.name}' deleted successfully` };
  },
};

export default incomeHeadService;
