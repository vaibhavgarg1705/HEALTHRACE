
import db from "../../config/db.js";

// GET DOCTOR ID
export const getDoctorIdByUserId = async (userId) => {

    const [rows] = await db.execute(
        `SELECT doctor_id
         FROM doctors
         WHERE user_id = ?
         LIMIT 1`,
        [userId]
    );

    return rows[0]?.doctor_id || null;
};


// GET SETTINGS
export const getDoctorSettings = async (doctorId) => {

    // STEP 1: Create default settings if they do not exist
    await db.execute(
        `INSERT IGNORE INTO doctor_settings (doctor_id)
         VALUES (?)`,
        [doctorId]
    );

    // STEP 2: Fetch settings
    const [rows] = await db.execute(
        `SELECT
            email_notifications AS emailNotifications,
            appointment_notifications AS appointmentNotifications,
            patient_request_notifications AS patientRequestNotifications,
            schedule_notifications AS scheduleNotifications,
            profile_visibility AS profileVisibility,
            dark_mode AS darkMode
         FROM doctor_settings
         WHERE doctor_id = ?
         LIMIT 1`,
        [doctorId]
    );

    if (!rows[0]) return null;

    return Object.fromEntries(
        Object.entries(rows[0]).map(([key, value]) => [
            key,
            Boolean(value)
        ])
    );
};


// UPDATE SETTINGS
export const updateDoctorSettings = async (doctorId, settings) => {

    const [result] = await db.execute(
        `UPDATE doctor_settings
         SET
            email_notifications = ?,
            appointment_notifications = ?,
            patient_request_notifications = ?,
            schedule_notifications = ?,
            profile_visibility = ?,
            dark_mode = ?
         WHERE doctor_id = ?`,
        [
            settings.emailNotifications,
            settings.appointmentNotifications,
            settings.patientRequestNotifications,
            settings.scheduleNotifications,
            settings.profileVisibility,
            settings.darkMode,
            doctorId
        ]
    );

    return result.affectedRows;
};


// GET CURRENT PASSWORD HASH
export const getUserPassword = async (userId) => {

    const [rows] = await db.execute(
        `SELECT password
         FROM users
         WHERE user_id = ?
         LIMIT 1`,
        [userId]
    );

    return rows[0]?.password || null;
};


// UPDATE PASSWORD
export const updateUserPassword = async (userId, hashedPassword) => {

    const [result] = await db.execute(
        `UPDATE users
         SET password = ?
         WHERE user_id = ?`,
        [hashedPassword, userId]
    );

    return result.affectedRows;
};
