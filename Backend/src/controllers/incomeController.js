import { incomeService } from "../services/incomeService.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getIncomes = asyncHandler(async (req, res) => {
  const result = await incomeService.getAllIncomes(req.query);
  res.status(200).json(new ApiResponse(200, "Income records retrieved successfully", result));
});

export const getIncomeById = asyncHandler(async (req, res) => {
  const income = await incomeService.getIncomeById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Income record retrieved successfully", income));
});

export const createIncome = asyncHandler(async (req, res) => {
  const income = await incomeService.createIncome(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Income receipt recorded successfully", income));
});

export const updateIncome = asyncHandler(async (req, res) => {
  const income = await incomeService.updateIncome(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, "Income receipt updated successfully", income));
});

export const deleteIncome = asyncHandler(async (req, res) => {
  const result = await incomeService.deleteIncome(req.params.id);
  res.status(200).json(new ApiResponse(200, result.message, result));
});
