// GET PATIENT'S CONNECTED AND PENDING DOCTORS
import db from "../../config/db.js";
export const getMyDoctors = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            dp.connection_id,
            dp.connection_status,
            dp.requested_at,
            dp.updated_at,

            d.doctor_id,
            d.specialization,
            d.qualification,
            d.experience_years,
            d.hospital_name,
            d.verification_status,

            u.user_id,
            u.full_name AS doctor_name,
            u.email AS doctor_email,
            u.phone AS doctor_phone

        FROM doctor_patient dp

        INNER JOIN patients p
            ON dp.patient_id = p.patient_id

        INNER JOIN doctors d
            ON dp.doctor_id = d.doctor_id

        INNER JOIN users u
            ON d.user_id = u.user_id

        WHERE p.user_id = ?
        AND dp.connection_status IN ('accepted', 'pending')
        AND d.verification_status = 'verified'

        ORDER BY dp.requested_at DESC`,
        [userId]
    );

    return rows;
};




export const getVerifiedDoctors = async (search = "") => {
    const searchValue = `%${search}%`;

    const [rows] = await db.execute(
        `SELECT
            d.doctor_id,
            d.specialization,
            d.qualification,
            d.experience_years,
            d.hospital_name,
            u.full_name AS doctor_name
        FROM doctors d
        INNER JOIN users u ON d.user_id = u.user_id
        WHERE d.verification_status = 'verified'
        AND (
            u.full_name LIKE ?
            OR d.specialization LIKE ?
            OR CAST(d.doctor_id AS CHAR) LIKE ?
        )
        ORDER BY u.full_name ASC`,
        [searchValue, searchValue, searchValue]
    );

    return rows;
};


// CONNECT PATIENT WITH DOCTOR
export const connectWithDoctor = async (userId, doctorId) => {

    // Find patient profile and name
    const [patients] = await db.execute(
        `SELECT
            p.patient_id,
            u.full_name AS patient_name
         FROM patients p
         INNER JOIN users u ON p.user_id = u.user_id
         WHERE p.user_id = ?
         LIMIT 1`,
        [userId]
    );

    if (patients.length === 0) {
        throw new Error("Patient profile not found");
    }

    // Find verified doctor and doctor's user ID
    const [doctors] = await db.execute(
        `SELECT
            doctor_id,
            user_id
         FROM doctors
         WHERE doctor_id = ?
         AND verification_status = 'verified'
         LIMIT 1`,
        [doctorId]
    );

    if (doctors.length === 0) {
        throw new Error("Verified doctor not found");
    }

    // Create connection request
    const [result] = await db.execute(
        `INSERT INTO doctor_patient
        (patient_id, doctor_id, connection_status)
        VALUES (?, ?, 'pending')`,
        [patients[0].patient_id, doctorId]
    );

    return {
        connectionId: result.insertId,
        doctorUserId: doctors[0].user_id,
        patientName: patients[0].patient_name
    };
};
