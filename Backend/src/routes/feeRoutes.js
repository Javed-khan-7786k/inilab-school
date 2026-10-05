import express from "express";
import {
  getFees,
  getFeeById,
  getFeeByStudentId,
  createFee,
  updateFee,
  deleteFee,
  getFeeStructure,
  updateFeeStructure,
  searchStudents,
  collectFeeAndGenerateReceipt,
  getReceipts,
  getReceiptById,
  updateReceipt,
  deleteReceipt,
  syncFees,
} from "../controllers/feeController.js";
import auth, { requireRoles } from "../middleware/auth.js";

const router = express.Router();

// Require authentication for all fee endpoints
router.use(auth);

// Specific routes first to prevent conflict with /:id
router.route("/structure")
  .get(getFeeStructure)
  .put(requireRoles("Admin", "Accountant"), updateFeeStructure);

router.get("/search-students", searchStudents);
router.post("/collect", requireRoles("Admin", "Accountant"), collectFeeAndGenerateReceipt);
router.post("/sync", requireRoles("Admin", "Accountant"), syncFees);
router.get("/receipts", getReceipts);
router.route("/receipts/:id")
  .get(getReceiptById)
  .put(requireRoles("Admin", "Accountant"), updateReceipt)
  .delete(requireRoles("Admin", "Accountant"), deleteReceipt);

router.get("/student/:studentId", getFeeByStudentId);

// Base resource routes
router.route("/")
  .get(getFees)
  .post(requireRoles("Admin", "Accountant"), createFee);

router.route("/:id")
  .get(getFeeById)
  .put(requireRoles("Admin", "Accountant"), updateFee)
  .delete(requireRoles("Admin", "Accountant"), deleteFee);

export default router;
