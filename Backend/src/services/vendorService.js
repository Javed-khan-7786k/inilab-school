import mongoose from "mongoose";
import Vendor from "../models/Vendor.js";
import ApiError from "../utils/ApiError.js";

// Helper to generate sequential vendor code
const generateVendorCode = async () => {
  const currentYear = new Date().getFullYear();
  const count = await Vendor.countDocuments();
  const nextNum = (count + 1).toString().padStart(4, "0");
  return `VND-${currentYear}-${nextNum}`;
};

export const vendorService = {
  // Get all vendors with filtering
  async getAllVendors(query = {}) {
    const filter = {};

    if (query.status && query.status !== "All") {
      filter.status = query.status;
    }

    if (query.category && query.category !== "All") {
      filter.category = query.category;
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { vendorCode: searchRegex },
        { companyName: searchRegex },
        { contactPerson: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { gstNo: searchRegex },
        { panNo: searchRegex },
      ];
    }

    const vendors = await Vendor.find(filter).sort({ createdAt: -1 }).lean();

    return {
      vendors: vendors.map((v) => ({ ...v, id: v._id.toString() })),
      total: vendors.length,
    };
  },

  // Get single vendor by ID
  async getVendorById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid vendor ID format");
    }
    const vendor = await Vendor.findById(id).lean();
    if (!vendor) {
      throw ApiError.notFound("Vendor record not found");
    }
    return { ...vendor, id: vendor._id.toString() };
  },

  // Create new vendor
  async createVendor(data, user) {
    const { companyName, contactPerson, phone } = data;

    if (!companyName || !companyName.trim()) {
      throw ApiError.badRequest("Company / Firm name is required");
    }
    if (!contactPerson || !contactPerson.trim()) {
      throw ApiError.badRequest("Contact person name is required");
    }
    if (!phone || !phone.trim()) {
      throw ApiError.badRequest("Phone number is required");
    }

    let vendorCode = data.vendorCode ? data.vendorCode.trim().toUpperCase() : null;
    if (vendorCode) {
      const existing = await Vendor.findOne({ vendorCode });
      if (existing) {
        throw ApiError.badRequest(`Vendor code '${vendorCode}' already exists`);
      }
    } else {
      vendorCode = await generateVendorCode();
      while (await Vendor.findOne({ vendorCode })) {
        const rand = Math.floor(1000 + Math.random() * 9000);
        vendorCode = `VND-${new Date().getFullYear()}-${rand}`;
      }
    }

    const vendor = new Vendor({
      vendorCode,
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: data.email ? data.email.trim().toLowerCase() : "",
      category: data.category || "General Supplier",
      address: data.address ? data.address.trim() : "",
      gstNo: data.gstNo ? data.gstNo.trim().toUpperCase() : "",
      panNo: data.panNo ? data.panNo.trim().toUpperCase() : "",
      bankDetails: {
        bankName: data.bankDetails?.bankName || "",
        accountNo: data.bankDetails?.accountNo || "",
        ifscCode: data.bankDetails?.ifscCode ? data.bankDetails.ifscCode.toUpperCase() : "",
        branch: data.bankDetails?.branch || "",
      },
      status: data.status || "Active",
      notes: data.notes ? data.notes.trim() : "",
      createdBy: user?._id,
      createdByName: user?.name || "Admin",
    });

    await vendor.save();
    return vendor;
  },

  // Update vendor
  async updateVendor(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid vendor ID format");
    }

    const vendor = await Vendor.findById(id);
    if (!vendor) {
      throw ApiError.notFound("Vendor record not found");
    }

    if (data.companyName) vendor.companyName = data.companyName.trim();
    if (data.contactPerson) vendor.contactPerson = data.contactPerson.trim();
    if (data.phone) vendor.phone = data.phone.trim();
    if (data.email !== undefined) vendor.email = data.email.trim().toLowerCase();
    if (data.category) vendor.category = data.category;
    if (data.address !== undefined) vendor.address = data.address.trim();
    if (data.gstNo !== undefined) vendor.gstNo = data.gstNo.trim().toUpperCase();
    if (data.panNo !== undefined) vendor.panNo = data.panNo.trim().toUpperCase();
    if (data.status) vendor.status = data.status;
    if (data.notes !== undefined) vendor.notes = data.notes.trim();

    if (data.bankDetails) {
      vendor.bankDetails = {
        bankName: data.bankDetails.bankName ?? vendor.bankDetails?.bankName ?? "",
        accountNo: data.bankDetails.accountNo ?? vendor.bankDetails?.accountNo ?? "",
        ifscCode: (data.bankDetails.ifscCode ?? vendor.bankDetails?.ifscCode ?? "").toUpperCase(),
        branch: data.bankDetails.branch ?? vendor.bankDetails?.branch ?? "",
      };
    }

    await vendor.save();
    return vendor;
  },

  // Delete vendor
  async deleteVendor(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid vendor ID format");
    }

    const vendor = await Vendor.findByIdAndDelete(id);
    if (!vendor) {
      throw ApiError.notFound("Vendor record not found");
    }

    return { id, message: `Vendor '${vendor.companyName}' deleted successfully` };
  },
};
export default vendorService;
