import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema(
  {
    vendorCode: {
      type: String,
      required: [true, "Vendor code is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    companyName: {
      type: String,
      required: [true, "Company / Firm name is required"],
      trim: true,
    },
    contactPerson: {
      type: String,
      required: [true, "Contact person name is required"],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Stationery & Books",
        "Uniform & Dress",
        "Hardware & IT Equipment",
        "Electrical & Maintenance",
        "Civil & Infrastructure",
        "Transport & Fleet Fuel",
        "Science Lab Supplies",
        "Sports & Physical Edu",
        "Catering & Canteen",
        "Event & Decoration",
        "Security & Sanitation",
        "General Supplier",
        "Other",
      ],
      default: "General Supplier",
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    gstNo: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    panNo: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    bankDetails: {
      bankName: { type: String, trim: true, default: "" },
      accountNo: { type: String, trim: true, default: "" },
      ifscCode: { type: String, trim: true, uppercase: true, default: "" },
      branch: { type: String, trim: true, default: "" },
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    createdByName: {
      type: String,
      default: "Admin",
    },
  },
  { timestamps: true }
);

vendorSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  return obj;
};

const Vendor = mongoose.model("Vendor", vendorSchema);
export default Vendor;
