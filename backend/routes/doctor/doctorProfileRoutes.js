
import express from "express";

import {
    getDoctorProfile,
    updateDoctorProfileDetails
} from "../../controllers/doctor/doctorProfileController.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

// DOCTOR AUTHENTICATION
router.use(verifyToken, authorizeRole("doctor"));

// GET PROFILE
router.get("/", getDoctorProfile);

// UPDATE PROFILE
router.put("/", updateDoctorProfileDetails);

export default router;
