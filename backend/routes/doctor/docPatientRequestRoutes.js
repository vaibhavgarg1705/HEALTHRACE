
import express from "express";

import {
    fetchPatientRequests,
    acceptPatientRequest,
    rejectPatientRequest
} from "../../controllers/doctor/docPatientRequestController.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

// All routes require logged-in doctor
router.use(verifyToken);
router.use(authorizeRole("doctor"));

// Get pending patient requests
router.get("/", fetchPatientRequests);

// Accept request
router.patch("/:connectionId/accept", acceptPatientRequest);

// Reject request
router.patch("/:connectionId/reject", rejectPatientRequest);

export default router;
