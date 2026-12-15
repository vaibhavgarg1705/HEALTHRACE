import express from "express";

import {fetchNotifications,fetchUnreadCount,readNotification} from "../../controllers/patient/notificationController.js";

import { verifyToken } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, fetchNotifications);

router.get("/unread-count", verifyToken, fetchUnreadCount);

router.put("/:notificationId/read", verifyToken, readNotification);

export default router;
