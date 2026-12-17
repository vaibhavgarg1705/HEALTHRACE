
import db from "../../config/db.js";

export const getConnectedPatients = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT
            p.patient_id,
            u.full_name,
            u.email,
            u.phone,
            p.health_id
         FROM doctor_patient dp
         JOIN patients p ON dp.patient_id = p.patient_id
         JOIN users u ON p.user_id = u.user_id
         WHERE dp.doctor_id = ?
         AND dp.connection_status = 'accepted'
         ORDER BY u.full_name ASC`,
        [doctorId]
    );

    return rows;
};

export const getPatientMedicalRecords = async (doctorId, patientId) => {
    const [rows] = await db.query(
        `SELECT
            mr.record_id,
            mr.patient_id,
            mr.record_title,
            mr.record_type,
            mr.description,
            mr.file_path,
            mr.record_date,
            mr.created_at,
            u.full_name AS patient_name,
            p.health_id
         FROM medical_records mr
         JOIN patients p ON mr.patient_id = p.patient_id
         JOIN users u ON p.user_id = u.user_id
         JOIN doctor_patient dp
            ON dp.patient_id = p.patient_id
         WHERE dp.doctor_id = ?
         AND dp.connection_status = 'accepted'
         AND mr.patient_id = ?
         ORDER BY mr.record_date DESC, mr.created_at DESC`,
        [doctorId, patientId]
    );

    return rows;
};
