import express from "express";
import { verifyToken } from "../../middleware/authMiddleware.js";
import { getPatientProfile, updatePatientProfile, getPatientMedicalRecordsCount, getPatientDoctorsCount, getPatientAppointmentsCount, getPatientMedicationsCount, getPatientTodayReminders, getPatientAppointmentAttendance } from "../../controllers/patient/patientController.js";
import { fetchMyDoctors } from "../../controllers/patient/doctorController.js";

const router = express.Router();

// Get patient profile
router.get("/profile", verifyToken, getPatientProfile);

// Update patient profile
router.put("/profile", verifyToken, updatePatientProfile);

router.get("/medical-records/count", verifyToken, getPatientMedicalRecordsCount);

router.get("/doctors/count", verifyToken, getPatientDoctorsCount);

router.get("/appointments/count", verifyToken, getPatientAppointmentsCount);

router.get("/medications/count", verifyToken, getPatientMedicationsCount);

// TODAY'S REMINDERS
router.get("/today-reminders", verifyToken, getPatientTodayReminders);

router.get("/appointment-attendance", verifyToken, getPatientAppointmentAttendance);

router.get("/my-doctors", verifyToken, fetchMyDoctors);

export default router;