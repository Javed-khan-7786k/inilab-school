import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    voucherNo: {
      type: String,
      required: [true, "Voucher number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    ledgerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExpenseLedger",
      required: [true, "Ledger is required"],
      index: true,
    },
    ledgerName: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Expense title is required"],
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
      enum: ["Cash", "Cheque", "Bank Transfer", "UPI", "Credit/Debit Card"],
      default: "Cash",
    },
    referenceNo: {
      type: String,
      trim: true,
      default: "",
    },
    paidTo: {
      type: String,
      required: [true, "Payee / Vendor name is required"],
      trim: true,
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

expenseSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  return obj;
};

const Expense = mongoose.model("Expense", expenseSchema);
export default Expense;
