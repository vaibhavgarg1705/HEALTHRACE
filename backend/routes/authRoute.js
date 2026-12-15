import express from "express";
import { registerUser, loginUser } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { getProfile } from "../controllers/userController.js";
import { authorizeRole } from "../middleware/roleMiddleware.js";
import { getPatientProfile } from "../controllers/patient/patientController.js";
import { getDoctorDashboard } from "../controllers/patient/doctorController.js";

const router = express.Router();
// registration api 
router.post("/register", registerUser);
// login api
router.post("/login", loginUser);
// protected api
router.get("/profile", verifyToken, getProfile);
// patient dashboard 
router.get("/patient-dashboard", verifyToken, authorizeRole("patient"), getPatientProfile);
// doctor dashboard
router.get("/doctor-dashboard", verifyToken, authorizeRole("doctor"), getDoctorDashboard);
export default router;