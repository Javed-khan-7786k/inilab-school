import express from "express";
import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../controllers/expenseController.js";
import auth, { requireRoles } from "../middleware/auth.js";

const router = express.Router();

// Enforce auth and role protection for Admin and Accountant
router.use(auth, requireRoles("Admin", "Accountant"));

router.route("/").get(getExpenses).post(createExpense);
router.route("/:id").get(getExpenseById).put(updateExpense).delete(deleteExpense);

export default router;
