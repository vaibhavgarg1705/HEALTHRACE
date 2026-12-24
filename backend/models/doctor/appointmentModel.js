import db from "../../config/db.js";

// GET ALL APPOINTMENTS FOR LOGGED-IN DOCTOR
export const getDoctorAppointments = async (doctorId) => {
    const [rows] = await db.execute(
        `SELECT
            a.appointment_id,
            a.patient_id,
            a.doctor_id,
            DATE_FORMAT(a.appointment_date, '%Y-%m-%d') AS appointment_date,
            a.appointment_time,
            a.reason,
            a.appointment_status,
            a.notes,
            a.created_at,
            u.full_name AS patient_name,
            u.email AS patient_email,
            u.phone AS patient_phone,
            p.health_id
        FROM appointments a
        JOIN patients p ON a.patient_id = p.patient_id
        JOIN users u ON p.user_id = u.user_id
        WHERE a.doctor_id = ?
        ORDER BY
            CASE
                WHEN a.appointment_status = 'pending' THEN 1
                WHEN a.appointment_status = 'confirmed' THEN 2
                WHEN a.appointment_status = 'completed' THEN 3
                ELSE 4
            END,
            a.appointment_date ASC,
            a.appointment_time ASC`,
        [doctorId]
    );

    return rows;
};

// GET SINGLE APPOINTMENT WITH PATIENT AND DOCTOR DETAILS
export const getAppointmentById = async (appointmentId, doctorId) => {
    const [rows] = await db.execute(
        `SELECT
            a.appointment_id,
            a.doctor_id,
            a.patient_id,
            a.appointment_status,
            p.user_id AS patient_user_id,
            pu.full_name AS patient_name,
            du.full_name AS doctor_name
        FROM appointments a
        JOIN patients p ON a.patient_id = p.patient_id
        JOIN users pu ON p.user_id = pu.user_id
        JOIN doctors d ON a.doctor_id = d.doctor_id
        JOIN users du ON d.user_id = du.user_id
        WHERE a.appointment_id = ?
        AND a.doctor_id = ?
        LIMIT 1`,
        [appointmentId, doctorId]
    );

    return rows[0] || null;
};


// UPDATE APPOINTMENT STATUS
export const updateAppointmentStatus = async (
    appointmentId,
    doctorId,
    status
) => {
    const [result] = await db.execute(
        `UPDATE appointments
         SET appointment_status = ?
         WHERE appointment_id = ?
         AND doctor_id = ?`,
        [status, appointmentId, doctorId]
    );

    return result.affectedRows > 0;
};