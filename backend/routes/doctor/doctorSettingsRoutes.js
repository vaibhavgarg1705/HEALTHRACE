
import express from "express";

import {
    fetchDoctorSettings,
    saveDoctorSettings,
    changeDoctorPassword
} from "../../controllers/doctor/doctorSettingsController.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, authorizeRole("doctor"));

router.get("/", fetchDoctorSettings);

router.put("/", saveDoctorSettings);

router.put("/change-password", changeDoctorPassword);

export default router;
