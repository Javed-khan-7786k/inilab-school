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
    // Vendor Reference & Details
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: false,
      index: true,
    },
    vendorName: {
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
    // Approval Workflow (Principal / Admin)
    approvalStatus: {
      type: String,
      enum: ["Pending Approval", "Approved", "Rejected", "Paid"],
      default: "Pending Approval",
      index: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    approvedByName: {
      type: String,
      default: "",
    },
    approvedByRole: {
      type: String,
      default: "",
    },
    approvalDate: {
      type: String,
      default: "",
    },
    approvalRemarks: {
      type: String,
      default: "",
    },
    // Source & Link to Payroll
    source: {
      type: String,
      enum: ["Direct", "Salary", "Purchase"],
      default: "Direct",
    },
    payrollId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PayrollPayment",
      required: false,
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
