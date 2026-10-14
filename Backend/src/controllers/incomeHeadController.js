import { incomeHeadService } from "../services/incomeHeadService.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getIncomeHeads = asyncHandler(async (req, res) => {
  const result = await incomeHeadService.getAllIncomeHeads(req.query);
  res.status(200).json(new ApiResponse(200, "Income heads retrieved successfully", result));
});

export const getIncomeHeadById = asyncHandler(async (req, res) => {
  const head = await incomeHeadService.getIncomeHeadById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Income head retrieved successfully", head));
});

export const createIncomeHead = asyncHandler(async (req, res) => {
  const head = await incomeHeadService.createIncomeHead(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Income head created successfully", head));
});

export const updateIncomeHead = asyncHandler(async (req, res) => {
  const head = await incomeHeadService.updateIncomeHead(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, "Income head updated successfully", head));
});

export const deleteIncomeHead = asyncHandler(async (req, res) => {
  const result = await incomeHeadService.deleteIncomeHead(req.params.id);
  res.status(200).json(new ApiResponse(200, result.message, result));
});
