
import express from "express";

import {
    getNotifications,
    getNotificationCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
} from "../../controllers/doctor/doctorNotificationController.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, authorizeRole("doctor"));

router.get("/", getNotifications);
router.get("/unread-count", getNotificationCount);

router.patch("/read-all", markAllAsRead);
router.patch("/:id/read", markAsRead);

router.delete("/", clearAllNotifications);
router.delete("/:id", deleteNotification);

export default router;
