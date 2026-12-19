
import db from "../../config/db.js";

// Get Doctor ID using logged-in User ID
export const getDoctorIdByUserId = async (userId) => {
    const [rows] = await db.query(
        `SELECT doctor_id
         FROM doctors
         WHERE user_id = ?`,
        [userId]
    );

    return rows[0] || null;
};

// Get Doctor Dashboard Statistics
export const getDashboardStats = async (doctorId) => {
    const [[patients]] = await db.query(
        `SELECT COUNT(*) AS totalPatients
         FROM doctor_patient
         WHERE doctor_id = ?
         AND connection_status = 'accepted'`,
        [doctorId]
    );

    const [[appointments]] = await db.query(
        `SELECT COUNT(*) AS upcomingAppointments
         FROM appointments
         WHERE doctor_id = ?
         AND appointment_date >= CURDATE()
         AND appointment_status IN ('pending', 'confirmed')`,
        [doctorId]
    );

    const [[requests]] = await db.query(
        `SELECT COUNT(*) AS pendingRequests
         FROM doctor_patient
         WHERE doctor_id = ?
         AND connection_status = 'pending'`,
        [doctorId]
    );

    return {
        totalPatients: patients.totalPatients,
        upcomingAppointments: appointments.upcomingAppointments,
        pendingRequests: requests.pendingRequests
    };
};

// Get All Connected Patients
export const getMyPatients = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT
            p.patient_id,
            p.health_id,
            u.full_name,
            u.email,
            u.phone,
            dp.requested_at
         FROM doctor_patient dp
         JOIN patients p ON dp.patient_id = p.patient_id
         JOIN users u ON p.user_id = u.user_id
         WHERE dp.doctor_id = ?
         AND dp.connection_status = 'accepted'
         ORDER BY dp.updated_at DESC`,
        [doctorId]
    );

    return rows;
};

// Get Doctor Appointments
export const getDoctorAppointments = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT
            a.appointment_id,
            DATE_FORMAT(a.appointment_date, '%Y-%m-%d') AS appointment_date,
            a.appointment_time,
            a.reason,
            a.appointment_status,
            a.notes,
            p.patient_id,
            u.full_name AS patient_name,
            u.phone AS patient_phone
         FROM appointments a
         JOIN patients p ON a.patient_id = p.patient_id
         JOIN users u ON p.user_id = u.user_id
         WHERE a.doctor_id = ?
         ORDER BY a.appointment_date ASC, a.appointment_time ASC`,
        [doctorId]
    );

    return rows;
};

// Get Pending Connection Requests
export const getConnectionRequests = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT
            dp.connection_id,
            dp.patient_id,
            dp.requested_at,
            p.health_id,
            u.full_name,
            u.email,
            u.phone
         FROM doctor_patient dp
         JOIN patients p ON dp.patient_id = p.patient_id
         JOIN users u ON p.user_id = u.user_id
         WHERE dp.doctor_id = ?
         AND dp.connection_status = 'pending'
         ORDER BY dp.requested_at DESC`,
        [doctorId]
    );

    return rows;
};

// Accept or Reject Connection Request
export const updateConnectionRequestStatus = async (
    connectionId,
    doctorId,
    status
) => {
    const [result] = await db.query(
        `UPDATE doctor_patient
         SET connection_status = ?
         WHERE connection_id = ?
         AND doctor_id = ?
         AND connection_status = 'pending'`,
        [status, connectionId, doctorId]
    );

    return result.affectedRows;
};

// ACCEPT / REJECT APPOINTMENT
export const updateDoctorAppointmentStatus = async (
    appointmentId,
    doctorId,
    status
) => {
    const [result] = await db.execute(
        `UPDATE appointments
         SET appointment_status = ?
         WHERE appointment_id = ?
         AND doctor_id = ?
         AND appointment_status = 'pending'`,
        [status, appointmentId, doctorId]
    );

    return result.affectedRows;
};