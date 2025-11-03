import express from "express";
import { requireSignin } from "../middlewares/authMiddleware.js";
import { reportController } from "../controllers/reportController.js";

const router = express.Router();

router.post("/add-report/:id", requireSignin, reportController);

export default router;
