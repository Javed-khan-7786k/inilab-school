import mongoose from "mongoose";

const expenseLedgerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Ledger name is required"],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, "Ledger code is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Operational",
        "Administrative",
        "Academic",
        "Infrastructure & Maintenance",
        "Transport & Fuel",
        "Sports & Activities",
        "Events & Functions",
        "Taxes & Legal",
        "Miscellaneous",
      ],
      default: "Operational",
    },
    budget: {
      type: Number,
      default: 0,
      min: [0, "Budget cannot be negative"],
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
      default: "System",
    },
    createdByRole: {
      type: String,
      default: "Admin",
    },
  },
  { timestamps: true }
);

// Virtual for id
expenseLedgerSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  return obj;
};

const ExpenseLedger = mongoose.model("ExpenseLedger", expenseLedgerSchema);
export default ExpenseLedger;
