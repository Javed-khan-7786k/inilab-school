import express from "express";
import {
  getStaffSalaryList,
  updateStaffSalaryStructure,
  generatePayslip,
  batchGeneratePayslips,
  paySalary,
  getAllPayrollPayments,
  getPayslipById,
  deletePayrollPayment,
} from "../controllers/payrollController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.use(auth);

// Staff salary management
router.get("/staff-salary", getStaffSalaryList);
router.put("/salary-structure/:staffId", updateStaffSalaryStructure);

// Payslip generation
router.post("/generate", generatePayslip);
router.post("/batch-generate", batchGeneratePayslips);

// Payments & Disbursement
router.get("/payments", getAllPayrollPayments);
router.post("/payments/:id/pay", paySalary);
router.get("/payments/:id", getPayslipById);
router.delete("/payments/:id", deletePayrollPayment);

export default router;
