
import {
    getDoctorNotifications,
    getUnreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteDoctorNotification,
    clearDoctorNotifications
} from "../../models/doctor/doctorNotificationModel.js";

// GET /api/doctor-panel/notifications
export const getNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;

        const notifications = await getDoctorNotifications(userId);
        const unreadCount = await getUnreadCount(userId);

        res.status(200).json({
            success: true,
            notifications,
            unreadCount
        });
    } catch (error) {
        console.error("Get notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch notifications."
        });
    }
};

// GET /api/doctor-panel/notifications/unread-count
export const getNotificationCount = async (req, res) => {
    try {
        const unreadCount = await getUnreadCount(req.user.userId);

        res.status(200).json({
            success: true,
            unreadCount
        });
    } catch (error) {
        console.error("Unread count error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch unread count."
        });
    }
};

// PATCH /api/doctor-panel/notifications/:id/read
export const markAsRead = async (req, res) => {
    try {
        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const affectedRows = await markNotificationRead(
            notificationId,
            req.user.userId
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read."
        });
    } catch (error) {
        console.error("Mark notification read error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update notification."
        });
    }
};

// PATCH /api/doctor-panel/notifications/read-all
export const markAllAsRead = async (req, res) => {
    try {
        await markAllNotificationsRead(req.user.userId);

        res.status(200).json({
            success: true,
            message: "All notifications marked as read."
        });
    } catch (error) {
        console.error("Mark all read error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update notifications."
        });
    }
};

// DELETE /api/doctor-panel/notifications/:id
export const deleteNotification = async (req, res) => {
    try {
        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const affectedRows = await deleteDoctorNotification(
            notificationId,
            req.user.userId
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully."
        });
    } catch (error) {
        console.error("Delete notification error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete notification."
        });
    }
};

// DELETE /api/doctor-panel/notifications
export const clearAllNotifications = async (req, res) => {
    try {
        await clearDoctorNotifications(req.user.userId);

        res.status(200).json({
            success: true,
            message: "All notifications cleared."
        });
    } catch (error) {
        console.error("Clear notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to clear notifications."
        });
    }
};
