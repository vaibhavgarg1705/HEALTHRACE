
import db from "../../config/db.js";

export const getMyPatients = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT
            p.patient_id,
            p.health_id,
            u.full_name,
            u.email,
            u.phone,
            dp.requested_at,
            dp.updated_at
         FROM doctor_patient dp
         JOIN patients p
            ON dp.patient_id = p.patient_id
         JOIN users u
            ON p.user_id = u.user_id
         WHERE dp.doctor_id = ?
         AND dp.connection_status = 'accepted'
         ORDER BY dp.updated_at DESC`,
        [doctorId]
    );

    return rows;
};
