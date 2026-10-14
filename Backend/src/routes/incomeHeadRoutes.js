import express from "express";
import {
  getIncomeHeads,
  getIncomeHeadById,
  createIncomeHead,
  updateIncomeHead,
  deleteIncomeHead,
} from "../controllers/incomeHeadController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.use(auth);

router.route("/").get(getIncomeHeads).post(createIncomeHead);
router.route("/:id").get(getIncomeHeadById).put(updateIncomeHead).delete(deleteIncomeHead);

export default router;
