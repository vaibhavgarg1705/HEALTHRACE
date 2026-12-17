
import express from "express";

import {
    fetchMedicalRecordPatients,
    fetchPatientMedicalRecords
} from "../../controllers/doctor/docmedicalrecordcontroller.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, authorizeRole("doctor"));

router.get("/patients", fetchMedicalRecordPatients);

router.get("/patient/:patientId", fetchPatientMedicalRecords);

export default router;
