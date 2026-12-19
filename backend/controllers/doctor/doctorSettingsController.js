
import bcrypt from "bcryptjs";

import {
    getDoctorIdByUserId,
    getDoctorSettings,
    updateDoctorSettings,
    getUserPassword,
    updateUserPassword
} from "../../models/doctor/doctorSettingsModel.js";


// GET SETTINGS
export const fetchDoctorSettings = async (req, res) => {

    try {

        const userId = req.user.userId;

        const doctorId = await getDoctorIdByUserId(userId);

        if (!doctorId) {
            return res.status(404).json({
                success: false,
                message: "Doctor account not found"
            });
        }

        const settings = await getDoctorSettings(doctorId);

        return res.status(200).json({
            success: true,
            settings
        });

    } catch (error) {

        console.error("Fetch Doctor Settings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch settings"
        });

    }
};


// UPDATE SETTINGS
export const saveDoctorSettings = async (req, res) => {

    try {

        const userId = req.user.userId;

        const doctorId = await getDoctorIdByUserId(userId);

        if (!doctorId) {
            return res.status(404).json({
                success: false,
                message: "Doctor account not found"
            });
        }

        const {
            emailNotifications,
            appointmentNotifications,
            patientRequestNotifications,
            scheduleNotifications,
            profileVisibility,
            darkMode
        } = req.body;

        const settings = {
            emailNotifications,
            appointmentNotifications,
            patientRequestNotifications,
            scheduleNotifications,
            profileVisibility,
            darkMode
        };

        // Validate all settings
        for (const [key, value] of Object.entries(settings)) {

            if (typeof value !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: `Invalid value for ${key}`
                });
            }

        }

        await updateDoctorSettings(doctorId, settings);

        const updatedSettings = await getDoctorSettings(doctorId);

        return res.status(200).json({
            success: true,
            message: "Settings saved successfully",
            settings: updatedSettings
        });

    } catch (error) {

        console.error("Save Doctor Settings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save settings"
        });

    }
};


// CHANGE PASSWORD
export const changeDoctorPassword = async (req, res) => {

    try {

        const userId = req.user.userId;

        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password"
            });
        }

        const hashedCurrentPassword = await getUserPassword(userId);

        if (!hashedCurrentPassword) {
            return res.status(404).json({
                success: false,
                message: "User account not found"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            hashedCurrentPassword
        );

        if (!isPasswordCorrect) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        const newHashedPassword = await bcrypt.hash(newPassword, 10);

        await updateUserPassword(userId, newHashedPassword);

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {

        console.error("Change Doctor Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change password"
        });

    }
};
