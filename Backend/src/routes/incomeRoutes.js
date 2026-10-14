import express from "express";
import {
  getIncomes,
  getIncomeById,
  createIncome,
  updateIncome,
  deleteIncome,
} from "../controllers/incomeController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.use(auth);

router.route("/").get(getIncomes).post(createIncome);
router.route("/:id").get(getIncomeById).put(updateIncome).delete(deleteIncome);

export default router;
