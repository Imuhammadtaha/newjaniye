import express from "express";
import { mainContentController } from "../controllers/mainContentController.js";

const router = express.Router();

router.get("/get-content", mainContentController);

export default router;
