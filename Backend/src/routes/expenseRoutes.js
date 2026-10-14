import express from "express";
import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  approveExpense,
  rejectExpense,
  markExpensePaid,
} from "../controllers/expenseController.js";
import auth, { requireRoles } from "../middleware/auth.js";

const router = express.Router();

// Enforce auth
router.use(auth);

router.route("/").get(getExpenses).post(createExpense);
router.route("/:id").get(getExpenseById).put(updateExpense).delete(deleteExpense);

// Approval & Payment workflow
router.patch("/:id/approve", approveExpense);
router.patch("/:id/reject", rejectExpense);
router.patch("/:id/pay", markExpensePaid);

export default router;
