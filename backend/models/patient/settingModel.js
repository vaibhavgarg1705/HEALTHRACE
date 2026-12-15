
import db from "../../config/db.js";

// Find patient ID using logged-in user ID
const getPatientId = async (userId) => {
    const [rows] = await db.execute(
        "SELECT patient_id FROM patients WHERE user_id = ? LIMIT 1",
        [userId]
    );

    return rows.length ? rows[0].patient_id : null;
};


// Fetch patient settings
export const getPatientSettings = async (userId) => {
    const patientId = await getPatientId(userId);

    if (!patientId) return null;

    // Create default settings for first-time users
    await db.execute(
        "INSERT IGNORE INTO patient_settings (patient_id) VALUES (?)",
        [patientId]
    );

    const [rows] = await db.execute(
        `SELECT
            email_notifications,
            appointment_reminders,
            medicine_reminders,
            sms_notifications,
            profile_visibility,
            dark_mode
         FROM patient_settings
         WHERE patient_id = ?`,
        [patientId]
    );

    const settings = rows[0];

    return {
        emailNotifications: Boolean(settings.email_notifications),
        appointmentReminders: Boolean(settings.appointment_reminders),
        medicineReminders: Boolean(settings.medicine_reminders),
        smsNotifications: Boolean(settings.sms_notifications),
        profileVisibility: Boolean(settings.profile_visibility),
        darkMode: Boolean(settings.dark_mode)
    };
};


// Update patient settings
export const updatePatientSettings = async (userId, settings) => {
    const patientId = await getPatientId(userId);

    if (!patientId) return null;

    const {
        emailNotifications,
        appointmentReminders,
        medicineReminders,
        smsNotifications,
        profileVisibility,
        darkMode
    } = settings;

    await db.execute(
        `INSERT INTO patient_settings (
            patient_id,
            email_notifications,
            appointment_reminders,
            medicine_reminders,
            sms_notifications,
            profile_visibility,
            dark_mode
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            email_notifications = VALUES(email_notifications),
            appointment_reminders = VALUES(appointment_reminders),
            medicine_reminders = VALUES(medicine_reminders),
            sms_notifications = VALUES(sms_notifications),
            profile_visibility = VALUES(profile_visibility),
            dark_mode = VALUES(dark_mode)`,
        [
            patientId,
            emailNotifications,
            appointmentReminders,
            medicineReminders,
            smsNotifications,
            profileVisibility,
            darkMode
        ]
    );

    return await getPatientSettings(userId);
};


// Get user's existing password hash
export const getUserPassword = async (userId) => {
    const [rows] = await db.execute(
        "SELECT password FROM users WHERE user_id = ? LIMIT 1",
        [userId]
    );

    return rows.length ? rows[0].password : null;
};


// Update user's password hash
export const updateUserPassword = async (userId, hashedPassword) => {
    const [result] = await db.execute(
        "UPDATE users SET password = ? WHERE user_id = ?",
        [hashedPassword, userId]
    );

    return result.affectedRows > 0;
};
