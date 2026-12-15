
import {getUserNotifications,getUnreadNotificationCount,markNotificationAsRead} from "../../models/patient/notificationModel.js";

// GET ALL NOTIFICATIONS
export const fetchNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;

        const notifications = await getUserNotifications(userId);

        return res.status(200).json({
            success: true,
            message: "Notifications fetched successfully",
            notifications
        });

    } catch (error) {
        console.error("Fetch Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// GET UNREAD NOTIFICATION COUNT
export const fetchUnreadCount = async (req, res) => {
    try {
        const userId = req.user.userId;

        const unreadCount = await getUnreadNotificationCount(userId);

        return res.status(200).json({
            success: true,
            unreadCount
        });

    } catch (error) {
        console.error("Unread Notification Count Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// MARK NOTIFICATION AS READ
export const readNotification = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { notificationId } = req.params;

        const updated = await markNotificationAsRead(
            notificationId,
            userId
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read"
        });

    } catch (error) {
        console.error("Mark Notification Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
