import mongoose from "mongoose";

const payrollPaymentSchema = new mongoose.Schema(
  {
    payslipNo: {
      type: String,
      required: [true, "Payslip number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Staff ID is required"],
      index: true,
    },
    staffType: {
      type: String,
      enum: ["teacher", "user"],
      default: "teacher",
    },
    staffName: {
      type: String,
      required: [true, "Staff name is required"],
      trim: true,
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      trim: true,
    },
    designation: {
      type: String,
      trim: true,
      default: "",
    },
    month: {
      type: String,
      required: [true, "Month is required"],
      trim: true,
    },
    year: {
      type: String,
      required: [true, "Year is required"],
      trim: true,
    },
    // Salary Structure Snapshot
    basicSalary: {
      type: Number,
      required: true,
      default: 0,
    },
    taPercent: {
      type: Number,
      default: 0,
    },
    taAmount: {
      type: Number,
      default: 0,
    },
    daPercent: {
      type: Number,
      default: 0,
    },
    daAmount: {
      type: Number,
      default: 0,
    },
    performanceAllowancePercent: {
      type: Number,
      default: 0,
    },
    performanceAllowanceAmount: {
      type: Number,
      default: 0,
    },
    admissionCommission: {
      type: Number,
      default: 0,
    },
    totalEarnings: {
      type: Number,
      required: true,
      default: 0,
    },
    ppfPercent: {
      type: Number,
      default: 0,
    },
    ppfAmount: {
      type: Number,
      default: 0,
    },
    taxDeduction: {
      type: Number,
      default: 0,
    },
    totalDeductions: {
      type: Number,
      required: true,
      default: 0,
    },
    netSalary: {
      type: Number,
      required: true,
      default: 0,
    },
    incrementPercent: {
      type: Number,
      default: 0,
    },
    projectedIncrement: {
      type: Number,
      default: 0,
    },
    // Payment Status & Execution
    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Paid", "Pending"],
      default: "Unpaid",
      index: true,
    },
    paymentDate: {
      type: String,
      default: "",
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Cheque", "Bank Transfer", "UPI", ""],
      default: "Bank Transfer",
    },
    transactionReference: {
      type: String,
      trim: true,
      default: "",
    },
    paymentRemarks: {
      type: String,
      trim: true,
      default: "",
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    paidByName: {
      type: String,
      default: "",
    },
    // Automatic Expense Integration
    expenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Expense",
      default: null,
    },
    expenseVoucherNo: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Virtual for id
payrollPaymentSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id.toString();
  return obj;
};

// Composite index to prevent duplicate monthly slip for same staff
payrollPaymentSchema.index({ staffId: 1, month: 1, year: 1 }, { unique: true });

const PayrollPayment = mongoose.model("PayrollPayment", payrollPaymentSchema);
export default PayrollPayment;
