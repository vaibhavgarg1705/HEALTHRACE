
import db from "../../config/db.js";

// Get doctor ID using logged-in user's ID
const getDoctorIdByUserId = async (userId) => {
    const [rows] = await db.execute(
        `SELECT doctor_id
         FROM doctors
         WHERE user_id = ?
         LIMIT 1`,
        [userId]
    );

    return rows[0]?.doctor_id || null;
};

// Get all pending patient requests
export const getPendingRequests = async (userId) => {
    const doctorId = await getDoctorIdByUserId(userId);

    if (!doctorId) {
        throw new Error("Doctor profile not found");
    }

    const [rows] = await db.execute(
        `SELECT
            dp.connection_id,
            dp.patient_id,
            dp.doctor_id,
            dp.connection_status,
            dp.requested_at,

            u.full_name AS patient_name,
            u.email AS patient_email,
            u.phone AS patient_phone,

            p.health_id,
            p.date_of_birth,
            p.gender,
            p.blood_group

         FROM doctor_patient dp

         INNER JOIN patients p
            ON dp.patient_id = p.patient_id

         INNER JOIN users u
            ON p.user_id = u.user_id

         WHERE dp.doctor_id = ?
         AND dp.connection_status = 'pending'

         ORDER BY dp.requested_at DESC`,
        [doctorId]
    );

    return rows;
};

// Update request status: accepted / rejected
export const updateRequestStatus = async (
    userId,
    connectionId,
    status
) => {
    const doctorId = await getDoctorIdByUserId(userId);

    if (!doctorId) {
        throw new Error("Doctor profile not found");
    }

    const [result] = await db.execute(
        `UPDATE doctor_patient
         SET connection_status = ?
         WHERE connection_id = ?
         AND doctor_id = ?
         AND connection_status = 'pending'`,
        [status, connectionId, doctorId]
    );

    return result.affectedRows;
};
