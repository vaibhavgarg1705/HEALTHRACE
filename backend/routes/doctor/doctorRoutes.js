
import express from "express";

import {
    searchDoctorData,
    getDoctorDashboard,
    getMyPatients,
    getDoctorAppointments,
    getConnectionRequests,
    acceptConnectionRequest,
    rejectConnectionRequest,
    acceptDoctorAppointment,
    rejectDoctorAppointment
} from "../../controllers/doctor/doctorController.js";

import { verifyToken, authorizeRole } from "../../middleware/authMiddleware.js";

const router = express.Router();

// Doctor-only access
router.use(verifyToken, authorizeRole("doctor"));

// Dashboard
router.get("/dashboard", getDoctorDashboard);

// Patients
router.get("/patients", getMyPatients);

// Appointments
router.get("/appointments", getDoctorAppointments);

// Connection Requests
router.get("/requests", getConnectionRequests);
router.put("/requests/:id/accept", acceptConnectionRequest);
router.put("/requests/:id/reject", rejectConnectionRequest);


// APPOINTMENT APPROVAL
router.put(
    "/appointments/:id/accept",
    acceptDoctorAppointment
);

router.put(
    "/appointments/:id/reject",
    rejectDoctorAppointment
);

// Global Search
router.get("/search", searchDoctorData);

export default router;
