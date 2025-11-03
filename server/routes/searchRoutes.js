import express from "express";
import { searchController } from "../controllers/searchController.js";
import { autoCompleteTitlesController } from "../controllers/autocompleteTitlesController.js";

const router = express.Router();

router.post("/search-anything/:keyword", searchController);

router.post("/search-filter/:keyword", autoCompleteTitlesController);
export default router;
