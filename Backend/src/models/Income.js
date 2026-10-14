import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema(
  {
    receiptNo: {
      type: String,
      required: [true, "Receipt number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    incomeHeadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IncomeHead",
      required: [true, "Income head is required"],
      index: true,
    },
    incomeHeadName: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Income title is required"],
      trim: true,
    },
    date: {
      type: String,
      required: [true, "Date is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Cheque", "Bank Transfer", "UPI", "Credit/Debit Card", "Demand Draft"],
      default: "Cash",
    },
    referenceNo: {
      type: String,
      trim: true,
      default: "",
    },
    receivedFrom: {
      type: String,
      required: [true, "Received from (Payer name) is required"],
      trim: true,
    },
    payerPhone: {
      type: String,
      trim: true,
      default: "",
    },
    receiptFile: {
      type: String,
      default: "",
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    recordedByName: {
      type: String,
      default: "Admin",
    },
    recordedByRole: {
      type: String,
      default: "Admin",
    },
  },
  { timestamps: true }
);

incomeSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  return obj;
};

const Income = mongoose.model("Income", incomeSchema);
export default Income;
