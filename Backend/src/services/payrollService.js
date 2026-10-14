import mongoose from "mongoose";
import PayrollPayment from "../models/PayrollPayment.js";
import Teacher from "../models/Teacher.js";
import User from "../models/User.js";
import Expense from "../models/Expense.js";
import ExpenseLedger from "../models/ExpenseLedger.js";
import ApiError from "../utils/ApiError.js";

// Helper to calculate full salary breakdown
export const calculateSalaryBreakdown = (structure = {}) => {
  const basic = Math.max(0, Number(structure.basicSalary) || 0);
  const taPercent = Math.max(0, Number(structure.taPercent) || 0);
  const daPercent = Math.max(0, Number(structure.daPercent) || 0);
  const perfPercent = Math.max(0, Number(structure.performanceAllowancePercent) || 0);
  const admissionCommission = Math.max(0, Number(structure.admissionCommission) || 0);

  const ppfPercent = Math.max(0, Number(structure.ppfPercent) || 0);
  const taxDeduction = Math.max(0, Number(structure.taxDeduction) || 0);
  const incrementPercent = Math.max(0, Number(structure.incrementPercent) || 0);

  const taAmount = Math.round((basic * taPercent) / 100);
  const daAmount = Math.round((basic * daPercent) / 100);
  const performanceAllowanceAmount = Math.round((basic * perfPercent) / 100);

  const totalEarnings = basic + taAmount + daAmount + performanceAllowanceAmount + admissionCommission;

  const ppfAmount = Math.round((basic * ppfPercent) / 100);
  const totalDeductions = ppfAmount + taxDeduction;

  const netSalary = Math.max(0, totalEarnings - totalDeductions);
  const projectedIncrement = Math.round((basic * incrementPercent) / 100);

  return {
    basicSalary: basic,
    taPercent,
    taAmount,
    daPercent,
    daAmount,
    performanceAllowancePercent: perfPercent,
    performanceAllowanceAmount,
    admissionCommission,
    totalEarnings,
    ppfPercent,
    ppfAmount,
    taxDeduction,
    totalDeductions,
    netSalary,
    incrementPercent,
    projectedIncrement,
  };
};

// Helper to generate sequential payslip number
const generatePayslipNumber = async (month, year) => {
  const count = await PayrollPayment.countDocuments({ year });
  const nextNum = (count + 1).toString().padStart(4, "0");
  const monthCode = month.substring(0, 3).toUpperCase();
  return `PAY-${year}-${monthCode}-${nextNum}`;
};

// Helper to get or create Staff Salaries & Payroll Ledger
const getOrCreatePayrollLedger = async () => {
  let ledger = await ExpenseLedger.findOne({
    $or: [{ code: "LEDG-PAYROLL" }, { name: "Staff Salaries & Payroll" }, { name: "Teacher & Staff Salary" }],
  });

  if (!ledger) {
    ledger = new ExpenseLedger({
      code: "LEDG-PAYROLL",
      name: "Staff Salaries & Payroll",
      category: "Operational",
      budget: 1000000,
      description: "Automatic ledger for monthly staff salary disbursements and payroll expenses",
      status: "Active",
    });
    await ledger.save();
  }
  return ledger;
};

export const payrollService = {
  // Get list of all staff with their configured salary structure and month payslip status
  async getStaffSalaryList(query = {}) {
    const { month = "October", year = new Date().getFullYear().toString(), role, search } = query;

    // Fetch teachers
    const teacherQuery = {};
    if (search) {
      teacherQuery.$or = [
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { designation: new RegExp(search, "i") },
      ];
    }
    const teachers = await Teacher.find(teacherQuery).lean();

    // Fetch users (non-students, non-parents)
    const userQuery = {
      role: { $in: ["Teacher", "Staff", "Accountant", "Librarian", "Receptionist", "Moderator", "Admin"] },
    };
    if (search) {
      userQuery.$or = [
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { role: new RegExp(search, "i") },
      ];
    }
    const users = await User.find(userQuery).select("-password").lean();

    // Fetch all existing payslips for the target month and year
    const existingPayments = await PayrollPayment.find({ month, year }).lean();
    const paymentsMap = new Map();
    existingPayments.forEach((p) => {
      paymentsMap.set(p.staffId.toString(), p);
    });

    const staffList = [];

    // Map Teachers
    teachers.forEach((t) => {
      const breakdown = calculateSalaryBreakdown(t.salaryStructure || {});
      const existingPay = paymentsMap.get(t._id.toString());

      staffList.push({
        id: `teacher-${t._id}`,
        staffId: t._id.toString(),
        staffType: "teacher",
        name: t.name,
        email: t.email || "",
        role: "Teacher",
        designation: t.designation || "Teacher",
        photo: t.photo || "https://demo.eduking.xyz/uploads/images/default.png",
        phone: t.phone || "",
        salaryStructure: breakdown,
        payslip: existingPay
          ? {
              ...existingPay,
              id: existingPay._id.toString(),
            }
          : null,
        payslipStatus: existingPay ? existingPay.paymentStatus : "Not Generated",
      });
    });

    // Map Users (excluding duplicates if any teacher was also a user)
    const teacherIds = new Set(teachers.map((t) => t._id.toString()));
    users.forEach((u) => {
      if (!teacherIds.has(u._id.toString())) {
        const breakdown = calculateSalaryBreakdown(u.salaryStructure || {});
        const existingPay = paymentsMap.get(u._id.toString());

        staffList.push({
          id: `user-${u._id}`,
          staffId: u._id.toString(),
          staffType: "user",
          name: u.name,
          email: u.email || "",
          role: u.role || "Staff",
          designation: u.designation || u.role || "Staff",
          photo: u.photo || "https://demo.eduking.xyz/uploads/images/default.png",
          phone: u.phone || "",
          salaryStructure: breakdown,
          payslip: existingPay
            ? {
                ...existingPay,
                id: existingPay._id.toString(),
              }
            : null,
          payslipStatus: existingPay ? existingPay.paymentStatus : "Not Generated",
        });
      }
    });

    // Filter by role if requested
    let filtered = staffList;
    if (role && role !== "All") {
      filtered = filtered.filter((s) => s.role.toLowerCase() === role.toLowerCase());
    }

    return {
      month,
      year,
      totalStaff: filtered.length,
      staff: filtered,
    };
  },

  // Update staff salary structure (saved on Teacher or User)
  async updateStaffSalaryStructure(staffId, staffType, structureData) {
    if (!mongoose.Types.ObjectId.isValid(staffId)) {
      throw ApiError.badRequest("Invalid staff ID");
    }

    const breakdown = calculateSalaryBreakdown(structureData);

    if (staffType === "teacher") {
      const teacher = await Teacher.findByIdAndUpdate(
        staffId,
        { salaryStructure: breakdown },
        { new: true }
      );
      if (!teacher) throw ApiError.notFound("Teacher not found");
      return { staff: teacher, salaryStructure: breakdown };
    } else {
      const user = await User.findByIdAndUpdate(
        staffId,
        { salaryStructure: breakdown },
        { new: true }
      );
      if (!user) throw ApiError.notFound("User not found");
      return { staff: user, salaryStructure: breakdown };
    }
  },

  // Generate single monthly payslip
  async generatePayslip(data, user) {
    const { staffId, staffType = "teacher", month, year } = data;

    if (!staffId || !mongoose.Types.ObjectId.isValid(staffId)) {
      throw ApiError.badRequest("Valid Staff ID is required");
    }
    if (!month || !year) {
      throw ApiError.badRequest("Month and Year are required");
    }

    // Check staff exists
    let staffDoc = null;
    let staffName = "";
    let role = "";
    let designation = "";

    if (staffType === "teacher") {
      staffDoc = await Teacher.findById(staffId);
      if (!staffDoc) throw ApiError.notFound("Teacher record not found");
      staffName = staffDoc.name;
      role = "Teacher";
      designation = staffDoc.designation || "Teacher";
    } else {
      staffDoc = await User.findById(staffId);
      if (!staffDoc) throw ApiError.notFound("Staff user record not found");
      staffName = staffDoc.name;
      role = staffDoc.role || "Staff";
      designation = staffDoc.designation || staffDoc.role || "Staff";
    }

    // Use passed-in structure or staff's saved structure
    const structureToUse = data.salaryStructure || staffDoc.salaryStructure || {};
    const breakdown = calculateSalaryBreakdown(structureToUse);

    // Check if payslip already exists for this staff in this month/year
    let payment = await PayrollPayment.findOne({ staffId, month, year });

    if (payment) {
      // If already paid, do not re-generate without explicit flag
      if (payment.paymentStatus === "Paid" && !data.forceRegenerate) {
        throw ApiError.badRequest(
          `Salary for ${staffName} for ${month} ${year} has already been paid (Voucher: ${payment.expenseVoucherNo || payment.payslipNo}).`
        );
      }

      // Update snapshot
      Object.assign(payment, breakdown);
      payment.staffName = staffName;
      payment.role = role;
      payment.designation = designation;
      await payment.save();
      return payment;
    }

    const payslipNo = await generatePayslipNumber(month, year);

    payment = new PayrollPayment({
      payslipNo,
      staffId: staffDoc._id,
      staffType,
      staffName,
      role,
      designation,
      month,
      year,
      ...breakdown,
      paymentStatus: "Unpaid",
    });

    await payment.save();
    return payment;
  },

  // Batch generate payslips for all staff for a month
  async batchGeneratePayslips({ month, year, staffIds = [] }, user) {
    if (!month || !year) {
      throw ApiError.badRequest("Month and Year are required");
    }

    const staffResult = await this.getStaffSalaryList({ month, year });
    let targets = staffResult.staff;

    if (staffIds.length > 0) {
      const idSet = new Set(staffIds.map(String));
      targets = targets.filter((s) => idSet.has(s.staffId));
    }

    const generated = [];
    for (const staff of targets) {
      try {
        const payslip = await this.generatePayslip(
          {
            staffId: staff.staffId,
            staffType: staff.staffType,
            month,
            year,
            salaryStructure: staff.salaryStructure,
          },
          user
        );
        generated.push(payslip);
      } catch (err) {
        console.warn(`Skipping payslip for ${staff.name}:`, err.message);
      }
    }

    return {
      message: `Successfully processed ${generated.length} payslips for ${month} ${year}`,
      count: generated.length,
      payslips: generated,
    };
  },

  // Pay Salary & AUTOMATICALLY CREATE AN EXPENSE TRANSACTION
  async paySalary(id, paymentData, user) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid payslip ID format");
    }

    const payment = await PayrollPayment.findById(id);
    if (!payment) {
      throw ApiError.notFound("Payslip record not found");
    }

    const paymentDate = paymentData.paymentDate || new Date().toISOString().split("T")[0];
    const paymentMethod = paymentData.paymentMethod || "Bank Transfer";
    const transactionReference = paymentData.transactionReference || "";
    const paymentRemarks = paymentData.paymentRemarks || "";

    payment.paymentStatus = "Paid";
    payment.paymentDate = paymentDate;
    payment.paymentMethod = paymentMethod;
    payment.transactionReference = transactionReference;
    payment.paymentRemarks = paymentRemarks;
    payment.paidBy = user?._id;
    payment.paidByName = user?.name || "Admin";

    // AUTOMATIC INTEGRATION: Create/Update Expense Voucher
    const payrollLedger = await getOrCreatePayrollLedger();

    let expense = null;
    if (payment.expenseId && mongoose.Types.ObjectId.isValid(payment.expenseId)) {
      expense = await Expense.findById(payment.expenseId);
    }

    if (!expense) {
      // Generate expense voucher number
      const currentYear = new Date().getFullYear();
      const count = await Expense.countDocuments();
      const voucherNo = `EXP-PAY-${currentYear}-${(count + 1).toString().padStart(4, "0")}`;

      expense = new Expense({
        voucherNo,
        ledgerId: payrollLedger._id,
        ledgerName: payrollLedger.name,
        title: `Staff Salary: ${payment.staffName} (${payment.month} ${payment.year})`,
        date: paymentDate,
        amount: payment.netSalary,
        paymentMethod: paymentMethod === "" ? "Bank Transfer" : paymentMethod,
        referenceNo: transactionReference,
        paidTo: payment.staffName,
        approvalStatus: "Paid",
        approvedBy: user?._id,
        approvedByName: user?.name || "Principal / Admin",
        approvedByRole: user?.role || "Admin",
        approvalDate: paymentDate,
        approvalRemarks: `Salary disbursed for ${payment.month} ${payment.year}. Slip #${payment.payslipNo}`,
        source: "Salary",
        payrollId: payment._id,
        note: `Basic: ₹${payment.basicSalary}, Allowances: ₹${payment.totalEarnings - payment.basicSalary}, Deductions: ₹${payment.totalDeductions}, Net: ₹${payment.netSalary}`,
        recordedBy: user?._id,
        recordedByName: user?.name || "Admin",
        recordedByRole: user?.role || "Admin",
      });
      await expense.save();
    } else {
      expense.amount = payment.netSalary;
      expense.paymentMethod = paymentMethod === "" ? "Bank Transfer" : paymentMethod;
      expense.referenceNo = transactionReference;
      expense.date = paymentDate;
      expense.approvalStatus = "Paid";
      await expense.save();
    }

    payment.expenseId = expense._id;
    payment.expenseVoucherNo = expense.voucherNo;

    await payment.save();

    return {
      payment,
      expenseVoucher: {
        id: expense._id.toString(),
        voucherNo: expense.voucherNo,
        amount: expense.amount,
        ledgerName: expense.ledgerName,
      },
    };
  },

  // Get single payslip by ID
  async getPayslipById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid payslip ID format");
    }
    const payment = await PayrollPayment.findById(id).lean();
    if (!payment) {
      throw ApiError.notFound("Payslip not found");
    }
    return { ...payment, id: payment._id.toString() };
  },

  // Get all payment records
  async getAllPayrollPayments(query = {}) {
    const filter = {};
    if (query.month && query.month !== "All") filter.month = query.month;
    if (query.year && query.year !== "All") filter.year = query.year;
    if (query.paymentStatus && query.paymentStatus !== "All") filter.paymentStatus = query.paymentStatus;
    if (query.role && query.role !== "All") filter.role = query.role;

    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { payslipNo: searchRegex },
        { staffName: searchRegex },
        { role: searchRegex },
        { designation: searchRegex },
        { transactionReference: searchRegex },
      ];
    }

    const payments = await PayrollPayment.find(filter).sort({ createdAt: -1 }).lean();

    const totalNetDisbursed = payments
      .filter((p) => p.paymentStatus === "Paid")
      .reduce((sum, p) => sum + (Number(p.netSalary) || 0), 0);

    const totalPending = payments
      .filter((p) => p.paymentStatus === "Unpaid")
      .reduce((sum, p) => sum + (Number(p.netSalary) || 0), 0);

    return {
      payments: payments.map((p) => ({ ...p, id: p._id.toString() })),
      summary: {
        totalCount: payments.length,
        totalNetDisbursed,
        totalPending,
      },
    };
  },

  // Delete payslip
  async deletePayrollPayment(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid payslip ID format");
    }

    const payment = await PayrollPayment.findById(id);
    if (!payment) throw ApiError.notFound("Payslip not found");

    // Also delete linked expense if present
    if (payment.expenseId) {
      await Expense.findByIdAndDelete(payment.expenseId);
    }

    await PayrollPayment.findByIdAndDelete(id);
    return { id, message: `Payslip #${payment.payslipNo} deleted successfully` };
  },
};

export default payrollService;
