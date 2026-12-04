import express from "express";
import { getPublicPlans, getPublicSummary } from "../controllers/farm.controller.js";

const router = express.Router();

router.get("/plans", getPublicPlans);
router.get("/summary", getPublicSummary);

export default router;
