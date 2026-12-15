
import db from "../../config/db.js";

// Get all reminders of logged-in patient
export const getPatientReminders = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            mr.reminder_id,
            mr.medicine_name,
            mr.dosage,
            mr.frequency,
            mr.reminder_time,
            mr.start_date,
            mr.end_date,
            mr.instructions,
            mr.is_active,
            mr.created_at,
            mr.updated_at
        FROM medicine_reminders mr
        INNER JOIN patients p
            ON mr.patient_id = p.patient_id
        WHERE p.user_id = ?
        ORDER BY mr.is_active DESC, mr.reminder_time ASC`,
        [userId]
    );

    return rows;
};


// Add a new medicine reminder
export const createReminder = async (userId, reminderData) => {
    const {
        medicine_name,
        dosage,
        frequency,
        reminder_time,
        start_date,
        end_date,
        instructions
    } = reminderData;

    const [result] = await db.execute(
        `INSERT INTO medicine_reminders
        (
            patient_id,
            medicine_name,
            dosage,
            frequency,
            reminder_time,
            start_date,
            end_date,
            instructions
        )
        SELECT
            patient_id, ?, ?, ?, ?, ?, ?, ?
        FROM patients
        WHERE user_id = ?`,
        [
            medicine_name,
            dosage || null,
            frequency || null,
            reminder_time || null,
            start_date || null,
            end_date || null,
            instructions || null,
            userId
        ]
    );

    if (result.affectedRows === 0) {
        throw new Error("PATIENT_NOT_FOUND");
    }

    return result.insertId;
};


// Update an existing reminder
export const updateReminder = async (
    reminderId,
    userId,
    reminderData
) => {
    const {
        medicine_name,
        dosage,
        frequency,
        reminder_time,
        start_date,
        end_date,
        instructions
    } = reminderData;

    const [result] = await db.execute(
        `UPDATE medicine_reminders mr
         INNER JOIN patients p
            ON mr.patient_id = p.patient_id
         SET
            mr.medicine_name = ?,
            mr.dosage = ?,
            mr.frequency = ?,
            mr.reminder_time = ?,
            mr.start_date = ?,
            mr.end_date = ?,
            mr.instructions = ?
         WHERE mr.reminder_id = ?
         AND p.user_id = ?`,
        [
            medicine_name,
            dosage || null,
            frequency || null,
            reminder_time || null,
            start_date || null,
            end_date || null,
            instructions || null,
            reminderId,
            userId
        ]
    );

    return result.affectedRows;
};


// Activate / deactivate reminder
export const updateReminderStatus = async (
    reminderId,
    userId,
    isActive
) => {
    const [result] = await db.execute(
        `UPDATE medicine_reminders mr
         INNER JOIN patients p
            ON mr.patient_id = p.patient_id
         SET mr.is_active = ?
         WHERE mr.reminder_id = ?
         AND p.user_id = ?`,
        [isActive, reminderId, userId]
    );

    return result.affectedRows;
};


// Delete reminder
export const deleteReminder = async (reminderId, userId) => {
    const [result] = await db.execute(
        `DELETE mr
         FROM medicine_reminders mr
         INNER JOIN patients p
            ON mr.patient_id = p.patient_id
         WHERE mr.reminder_id = ?
         AND p.user_id = ?`,
        [reminderId, userId]
    );

    return result.affectedRows;
};
