
import db from "../../config/db.js";

// Get all notifications of logged-in doctor
export const getDoctorNotifications = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            notification_id,
            user_id,
            title,
            message,
            notification_type,
            is_read,
            created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
    );

    return rows;
};

// Get unread notification count
export const getUnreadCount = async (userId) => {
    const [rows] = await db.execute(
        `SELECT COUNT(*) AS unreadCount
         FROM notifications
         WHERE user_id = ? AND is_read = 0`,
        [userId]
    );

    return Number(rows[0].unreadCount);
};

// Mark one notification as read
export const markNotificationRead = async (notificationId, userId) => {
    const [result] = await db.execute(
        `UPDATE notifications
         SET is_read = 1
         WHERE notification_id = ? AND user_id = ?`,
        [notificationId, userId]
    );

    return result.affectedRows;
};

// Mark all notifications as read
export const markAllNotificationsRead = async (userId) => {
    const [result] = await db.execute(
        `UPDATE notifications
         SET is_read = 1
         WHERE user_id = ? AND is_read = 0`,
        [userId]
    );

    return result.affectedRows;
};

// Delete one notification
export const deleteDoctorNotification = async (
    notificationId,
    userId
) => {
    const [result] = await db.execute(
        `DELETE FROM notifications
         WHERE notification_id = ? AND user_id = ?`,
        [notificationId, userId]
    );

    return result.affectedRows;
};

// Delete all notifications of doctor
export const clearDoctorNotifications = async (userId) => {
    const [result] = await db.execute(
        `DELETE FROM notifications
         WHERE user_id = ?`,
        [userId]
    );

    return result.affectedRows;
};

// Create notification for a user.
// This helper can also be called from appointment/request controllers.
export const createNotification = async ({
    userId,
    title,
    message,
    notificationType = "general"
}) => {
    const allowedTypes = [
        "appointment",
        "reminder",
        "system",
        "general"
    ];

    if (!allowedTypes.includes(notificationType)) {
        throw new Error("Invalid notification type");
    }

    const [result] = await db.execute(
        `INSERT INTO notifications
            (user_id, title, message, notification_type)
         VALUES (?, ?, ?, ?)`,
        [userId, title, message, notificationType]
    );

    return result.insertId;
};
