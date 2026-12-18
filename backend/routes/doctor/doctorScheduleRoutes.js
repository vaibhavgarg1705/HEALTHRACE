
import express from "express";

import {
    getMySchedule,
    addScheduleEvent,
    editScheduleEvent,
    removeScheduleEvent
} from "../../controllers/doctor/doctorScheduleController.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, authorizeRole("doctor"));

router.get("/", getMySchedule);

router.post("/events", addScheduleEvent);

router.put("/events/:eventId", editScheduleEvent);

router.delete("/events/:eventId", removeScheduleEvent);

export default router;
