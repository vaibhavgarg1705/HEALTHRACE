
import express from "express";

import {
    fetchMedicineLogs,
    markMedicineStatus,
    fetchMedicineAdherence
} from "../../controllers/patient/medicineLogController.js";

import { verifyToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, fetchMedicineLogs);

router.get("/adherence", verifyToken, fetchMedicineAdherence);

router.put("/:logId/status", verifyToken, markMedicineStatus);

export default router;
