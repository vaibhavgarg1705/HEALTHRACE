
import express from "express";

import {
    fetchPrescriptionPatients,
    fetchPrescriptions,
    fetchPrescriptionDetails,
    addPrescription
} from "../../controllers/doctor/prescriptionController.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, authorizeRole("doctor"));

router.get("/patients", fetchPrescriptionPatients);

router.get("/", fetchPrescriptions);

router.get("/:prescriptionId", fetchPrescriptionDetails);

router.post("/", addPrescription);

export default router;
