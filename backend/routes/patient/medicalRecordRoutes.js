
import express from "express";

import {
    fetchMedicalRecords,
    uploadMedicalRecord,
    viewMedicalRecord,
    removeMedicalRecord
} from "../../controllers/patient/medicalRecordController.js";

import { verifyToken } from "../../middleware/authMiddleware.js";
import upload from "../../middleware/uploadMiddleware.js";

const router = express.Router();


// GET ALL MEDICAL RECORDS
router.get("/", verifyToken, fetchMedicalRecords);


// UPLOAD MEDICAL RECORD
router.post(
    "/",
    verifyToken,
    upload.single("file"),
    uploadMedicalRecord
);


// VIEW / PREVIEW MEDICAL RECORD
router.get(
    "/:id/view",
    verifyToken,
    viewMedicalRecord
);


// DELETE MEDICAL RECORD
router.delete(
    "/:id",
    verifyToken,
    removeMedicalRecord
);

export default router;
