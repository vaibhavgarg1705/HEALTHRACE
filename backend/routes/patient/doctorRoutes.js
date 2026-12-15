import express from "express";

import {
    getDoctorDashboard,
    fetchMyDoctors,
    fetchVerifiedDoctors,
    requestDoctorConnection
} from "../../controllers/patient/doctorController.js";

import { verifyToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// Doctor Dashboard
router.get("/dashboard", verifyToken, getDoctorDashboard);

// Patient's Connected and Pending Doctors
router.get("/my-doctors", verifyToken, fetchMyDoctors);

// Fetch All Verified Doctors + Search
router.get("/verified", verifyToken, fetchVerifiedDoctors);

// Patient Sends Connection Request
router.post(
    "/connect/:doctorId",
    verifyToken,
    requestDoctorConnection
);

export default router;