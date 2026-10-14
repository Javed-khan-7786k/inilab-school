import { expenseService } from "../services/expenseService.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getExpenses = asyncHandler(async (req, res) => {
  const result = await expenseService.getAllExpenses(req.query);
  res.status(200).json(new ApiResponse(200, "Expenses retrieved successfully", result));
});

export const getExpenseById = asyncHandler(async (req, res) => {
  const expense = await expenseService.getExpenseById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Expense retrieved successfully", expense));
});

export const createExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.createExpense(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Expense voucher recorded successfully", expense));
});

export const updateExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.updateExpense(req.params.id, req.body, req.user);
  res.status(200).json(new ApiResponse(200, "Expense voucher updated successfully", expense));
});

export const approveExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.approveExpense(req.params.id, req.user, req.body.remarks);
  res.status(200).json(new ApiResponse(200, "Expense voucher approved successfully", expense));
});

export const rejectExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.rejectExpense(req.params.id, req.user, req.body.remarks);
  res.status(200).json(new ApiResponse(200, "Expense voucher rejected", expense));
});

export const markExpensePaid = asyncHandler(async (req, res) => {
  const expense = await expenseService.markExpensePaid(req.params.id, req.user, req.body);
  res.status(200).json(new ApiResponse(200, "Expense voucher marked as paid", expense));
});

export const deleteExpense = asyncHandler(async (req, res) => {
  const result = await expenseService.deleteExpense(req.params.id);
  res.status(200).json(new ApiResponse(200, result.message, result));
});
