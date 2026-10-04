import { expenseLedgerService } from "../services/expenseLedgerService.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const getLedgers = asyncHandler(async (req, res) => {
  const result = await expenseLedgerService.getAllLedgersWithStats(req.query);
  res.status(200).json(new ApiResponse(200, "Expense ledgers retrieved successfully", result));
});

export const getLedgerById = asyncHandler(async (req, res) => {
  const ledger = await expenseLedgerService.getLedgerById(req.params.id);
  res.status(200).json(new ApiResponse(200, "Ledger retrieved successfully", ledger));
});

export const createLedger = asyncHandler(async (req, res) => {
  const ledger = await expenseLedgerService.createLedger(req.body, req.user);
  res.status(201).json(new ApiResponse(201, "Expense ledger created successfully", ledger));
});

export const createBulkLedgers = asyncHandler(async (req, res) => {
  const ledgersPayload = req.body.ledgers || req.body;
  const result = await expenseLedgerService.createBulkLedgers(ledgersPayload, req.user);
  res.status(201).json(new ApiResponse(201, `${result.count} Expense ledgers created successfully`, result));
});

export const updateLedger = asyncHandler(async (req, res) => {
  const ledger = await expenseLedgerService.updateLedger(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, "Expense ledger updated successfully", ledger));
});

export const deleteLedger = asyncHandler(async (req, res) => {
  const result = await expenseLedgerService.deleteLedger(req.params.id);
  res.status(200).json(new ApiResponse(200, result.message, result));
});

export const getLedgerStatement = asyncHandler(async (req, res) => {
  const statement = await expenseLedgerService.getLedgerStatement(req.params.id, req.query);
  res.status(200).json(new ApiResponse(200, "Ledger passbook statement retrieved successfully", statement));
});
