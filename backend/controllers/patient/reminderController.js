
import {
    getPatientReminders,
    createReminder,
    updateReminder,
    updateReminderStatus,
    deleteReminder
} from "../../models/patient/reminderModel.js";


// GET /api/reminders
export const fetchPatientReminders = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access reminders"
            });
        }

        const reminders = await getPatientReminders(req.user.userId);

        return res.status(200).json({
            success: true,
            totalReminders: reminders.length,
            reminders
        });

    } catch (error) {
        console.error("Fetch Reminders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch reminders"
        });
    }
};


// POST /api/reminders
export const addReminder = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can add reminders"
            });
        }

        const {
            medicine_name,
            dosage,
            frequency,
            reminder_time,
            start_date,
            end_date,
            instructions
        } = req.body;

        if (!medicine_name || !medicine_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Medicine name is required"
            });
        }

        if (start_date && end_date && end_date < start_date) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be before start date"
            });
        }

        const reminderId = await createReminder(
            req.user.userId,
            {
                medicine_name: medicine_name.trim(),
                dosage,
                frequency,
                reminder_time,
                start_date,
                end_date,
                instructions
            }
        );

        return res.status(201).json({
            success: true,
            message: "Medicine reminder added successfully",
            reminderId
        });

    } catch (error) {
        console.error("Add Reminder Error:", error);

        if (error.message === "PATIENT_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Patient profile not found"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to add reminder"
        });
    }
};


// PUT /api/reminders/:reminderId
export const editReminder = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can update reminders"
            });
        }

        const reminderId = Number(req.params.reminderId);

        if (!Number.isInteger(reminderId) || reminderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reminder ID"
            });
        }

        const {
            medicine_name,
            dosage,
            frequency,
            reminder_time,
            start_date,
            end_date,
            instructions
        } = req.body;

        if (!medicine_name || !medicine_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Medicine name is required"
            });
        }

        if (start_date && end_date && end_date < start_date) {
            return res.status(400).json({
                success: false,
                message: "End date cannot be before start date"
            });
        }

        const updated = await updateReminder(
            reminderId,
            req.user.userId,
            {
                medicine_name: medicine_name.trim(),
                dosage,
                frequency,
                reminder_time,
                start_date,
                end_date,
                instructions
            }
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Reminder not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Reminder updated successfully"
        });

    } catch (error) {
        console.error("Update Reminder Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update reminder"
        });
    }
};


// PATCH /api/reminders/:reminderId/status
export const changeReminderStatus = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can change reminder status"
            });
        }

        const reminderId = Number(req.params.reminderId);
        const { is_active } = req.body;

        if (!Number.isInteger(reminderId) || reminderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reminder ID"
            });
        }

        if (![0, 1, true, false].includes(is_active)) {
            return res.status(400).json({
                success: false,
                message: "is_active must be 0 or 1"
            });
        }

        const updated = await updateReminderStatus(
            reminderId,
            req.user.userId,
            is_active ? 1 : 0
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Reminder not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Reminder status updated successfully"
        });

    } catch (error) {
        console.error("Change Reminder Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change reminder status"
        });
    }
};


// DELETE /api/reminders/:reminderId
export const removeReminder = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can delete reminders"
            });
        }

        const reminderId = Number(req.params.reminderId);

        if (!Number.isInteger(reminderId) || reminderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reminder ID"
            });
        }

        const deleted = await deleteReminder(
            reminderId,
            req.user.userId
        );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Reminder not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Reminder deleted successfully"
        });

    } catch (error) {
        console.error("Delete Reminder Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete reminder"
        });
    }
};
