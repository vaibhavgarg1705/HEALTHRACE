import express from "express";

import {
    fetchDoctorAppointments,
    changeAppointmentStatus
} from "../../controllers/doctor/appointmentController.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

// All routes are accessible only to logged-in doctors.
router.use(verifyToken, authorizeRole("doctor"));

// GET /api/doctor-panel/appointments
router.get("/", fetchDoctorAppointments);

// PATCH /api/doctor-panel/appointments/:appointmentId/status
router.patch("/:appointmentId/status", changeAppointmentStatus);

export default router;