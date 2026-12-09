import express from "express";
import { getPublicPlans, getPublicSummary } from "../controllers/farm.controller.js";
import { getPublicDocumentRequirements, listFarmTypes } from "../controllers/application.controller.js";

const router = express.Router();

router.get("/plans", getPublicPlans);
router.get("/summary", getPublicSummary);
router.get("/farm-types", listFarmTypes);
router.get("/document-requirements", getPublicDocumentRequirements);

export default router;
