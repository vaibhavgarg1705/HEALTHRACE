
import express from "express";

import {
    fetchPatientSettings,
    savePatientSettings,
    changePatientPassword
} from "../../controllers/patient/settingController.js";

import { verifyToken } from "../../middleware/authMiddleware.js";
import { authorizeRole } from "../../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require patient authentication
router.use(verifyToken, authorizeRole("patient"));

// Fetch settings
router.get("/settings", fetchPatientSettings);

// Update settings
router.put("/settings", savePatientSettings);

// Change password
router.put("/change-password", changePatientPassword);

export default router;
