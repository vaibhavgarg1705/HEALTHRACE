
import bcrypt from "bcryptjs";

import {
    getPatientSettings,
    updatePatientSettings,
    getUserPassword,
    updateUserPassword
} from "../../models/patient/settingModel.js";


// GET SETTINGS
export const fetchPatientSettings = async (req, res) => {
    try {
        const settings = await getPatientSettings(req.user.userId);

        if (!settings) {
            return res.status(404).json({
                success: false,
                message: "Patient profile not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Settings fetched successfully.",
            settings
        });

    } catch (error) {
        console.error("Fetch Settings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch settings."
        });
    }
};


// UPDATE SETTINGS
export const savePatientSettings = async (req, res) => {
    try {
        const {
            emailNotifications,
            appointmentReminders,
            medicineReminders,
            smsNotifications,
            profileVisibility,
            darkMode
        } = req.body;

        const values = [
            emailNotifications,
            appointmentReminders,
            medicineReminders,
            smsNotifications,
            profileVisibility,
            darkMode
        ];

        if (!values.every(value => typeof value === "boolean")) {
            return res.status(400).json({
                success: false,
                message: "All settings must be true or false."
            });
        }

        const settings = await updatePatientSettings(
            req.user.userId,
            {
                emailNotifications,
                appointmentReminders,
                medicineReminders,
                smsNotifications,
                profileVisibility,
                darkMode
            }
        );

        if (!settings) {
            return res.status(404).json({
                success: false,
                message: "Patient profile not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Settings updated successfully.",
            settings
        });

    } catch (error) {
        console.error("Update Settings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update settings."
        });
    }
};


// CHANGE PASSWORD
export const changePatientPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password."
            });
        }

        const userId = req.user.userId;

        const hashedCurrentPassword = await getUserPassword(userId);

        if (!hashedCurrentPassword) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            hashedCurrentPassword
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 12);

        await updateUserPassword(userId, hashedNewPassword);

        return res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });

    } catch (error) {
        console.error("Change Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to change password."
        });
    }
};
