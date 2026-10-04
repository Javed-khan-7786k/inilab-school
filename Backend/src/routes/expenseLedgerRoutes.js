import express from "express";
import {
  getLedgers,
  getLedgerById,
  createLedger,
  createBulkLedgers,
  updateLedger,
  deleteLedger,
  getLedgerStatement,
} from "../controllers/expenseLedgerController.js";
import auth, { requireRoles } from "../middleware/auth.js";

const router = express.Router();

// Enforce auth and role protection for Admin and Accountant
router.use(auth, requireRoles("Admin", "Accountant"));

// Bulk ledger creation endpoint
router.post("/bulk", createBulkLedgers);

// Passbook / Statement
router.get("/:id/statement", getLedgerStatement);

// Base ledger endpoints
router.route("/").get(getLedgers).post(createLedger);
router.route("/:id").get(getLedgerById).put(updateLedger).delete(deleteLedger);

export default router;
