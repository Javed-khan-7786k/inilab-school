import { vendorService } from "../services/vendorService.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getVendors = asyncHandler(async (req, res) => {
  const result = await vendorService.getAllVendors(req.query);
  res.status(200).json(new ApiResponse(200, "Vendors retrieved successfully", result));
});

export const getVendorById = asyncHandler(async (req, res) => {
  const vendor = await vendorService.getVendorById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Vendor retrieved successfully", vendor));
});

export const createVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.createVendor(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Vendor registered successfully", vendor));
});

export const updateVendor = asyncHandler(async (req, res) => {
  const vendor = await vendorService.updateVendor(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, "Vendor details updated successfully", vendor));
});

export const deleteVendor = asyncHandler(async (req, res) => {
  const result = await vendorService.deleteVendor(req.params.id);
  res.status(200).json(new ApiResponse(200, result.message, result));
});
