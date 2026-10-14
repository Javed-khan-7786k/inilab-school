import { payrollService } from "../services/payrollService.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getStaffSalaryList = asyncHandler(async (req, res) => {
  const result = await payrollService.getStaffSalaryList(req.query);
  res.status(200).json(new ApiResponse(200, "Staff salary list retrieved successfully", result));
});

export const updateStaffSalaryStructure = asyncHandler(async (req, res) => {
  const { staffId } = req.params;
  const { staffType, salaryStructure } = req.body;
  const result = await payrollService.updateStaffSalaryStructure(staffId, staffType, salaryStructure);
  res.status(200).json(new ApiResponse(200, "Salary structure updated successfully", result));
});

export const generatePayslip = asyncHandler(async (req, res) => {
  const payslip = await payrollService.generatePayslip(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Payslip generated successfully", payslip));
});

export const batchGeneratePayslips = asyncHandler(async (req, res) => {
  const result = await payrollService.batchGeneratePayslips(req.body, req.user);
  res.status(200).json(new ApiResponse(200, result.message, result));
});

export const paySalary = asyncHandler(async (req, res) => {
  const result = await payrollService.paySalary(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Salary disbursed and recorded in Expenses successfully", result));
});

export const getAllPayrollPayments = asyncHandler(async (req, res) => {
  const result = await payrollService.getAllPayrollPayments(req.query);
  res.status(200).json(new ApiResponse(200, "Payroll records retrieved successfully", result));
});

export const getPayslipById = asyncHandler(async (req, res) => {
  const payslip = await payrollService.getPayslipById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Payslip retrieved successfully", payslip));
});

export const deletePayrollPayment = asyncHandler(async (req, res) => {
  const result = await payrollService.deletePayrollPayment(req.params.id);
  res.status(200).json(new ApiResponse(200, result.message, result));
});
