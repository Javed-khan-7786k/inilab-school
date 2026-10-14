import mongoose from "mongoose";

const incomeHeadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Income head name is required"],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, "Income head code is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Academic & Tuition",
        "Admission & Registration",
        "Transport & Bus",
        "Hostel & Boarding",
        "Donations & Charities",
        "Grants & Aid",
        "Sales & Merchandise",
        "Rent & Lease",
        "Events & Sponsorship",
        "Fines & Penalties",
        "Interest & Banking",
        "Miscellaneous",
      ],
      default: "Academic & Tuition",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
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

incomeHeadSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  return obj;
};

const IncomeHead = mongoose.model("IncomeHead", incomeHeadSchema);
export default IncomeHead;
