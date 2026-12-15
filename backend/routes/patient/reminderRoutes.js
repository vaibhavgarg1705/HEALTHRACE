
import express from "express";

import {
    fetchPatientReminders,
    addReminder,
    editReminder,
    changeReminderStatus,
    removeReminder
} from "../../controllers/patient/reminderController.js";

import { verifyToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, fetchPatientReminders);

router.post("/", verifyToken, addReminder);

router.put("/:reminderId", verifyToken, editReminder);

router.patch("/:reminderId/status", verifyToken, changeReminderStatus);

router.delete("/:reminderId", verifyToken, removeReminder);

export default router;
