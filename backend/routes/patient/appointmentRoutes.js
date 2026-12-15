
import express from "express";

import {
    fetchPatientAppointments,
    bookAppointment,
    cancelPatientAppointment,
    reschedulePatientAppointment
} from "../../controllers/patient/appointmentController.js";

import { verifyToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL PATIENT APPOINTMENTS
router.get(
    "/",
    verifyToken,
    fetchPatientAppointments
);

// BOOK APPOINTMENT
router.post(
    "/",
    verifyToken,
    bookAppointment
);

// CANCEL APPOINTMENT
router.put(
    "/:appointmentId/cancel",
    verifyToken,
    cancelPatientAppointment
);

// RESCHEDULE APPOINTMENT
router.put(
    "/:appointmentId/reschedule",
    verifyToken,
    reschedulePatientAppointment
);

export default router;
