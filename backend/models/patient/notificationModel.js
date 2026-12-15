
import db from "../../config/db.js";

// Get all notifications of a user
export const getUserNotifications = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            notification_id,
            title,
            message,
            notification_type,
            is_read,
            created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 20`,
        [userId]
    );

    return rows;
};

// Get unread notification count
export const getUnreadNotificationCount = async (userId) => {
    const [rows] = await db.execute(
        `SELECT COUNT(*) AS unreadCount
         FROM notifications
         WHERE user_id = ?
         AND is_read = 0`,
        [userId]
    );

    return rows[0].unreadCount;
};

// Mark a notification as read
export const markNotificationAsRead = async (notificationId, userId) => {
    const [result] = await db.execute(
        `UPDATE notifications
         SET is_read = 1
         WHERE notification_id = ?
         AND user_id = ?`,
        [notificationId, userId]
    );

    return result.affectedRows;
};
