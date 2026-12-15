
import db from "../../config/db.js";

// FETCH PATIENT PROFILE
export const findPatientByUserId = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            u.user_id,
            u.full_name,
            u.email,
            u.phone,
            p.patient_id,
            p.health_id,
            p.date_of_birth,
            p.gender,
            p.blood_group,
            p.address,
            p.emergency_contact,
            p.created_at
        FROM users u
        INNER JOIN patients p
            ON u.user_id = p.user_id
        WHERE u.user_id = ?`,
        [userId]
    );

    return rows[0];
};


// GET ALL MEDICAL RECORDS OF PATIENT
export const getMedicalRecords = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            mr.record_id,
            mr.record_title,
            mr.record_type,
            mr.description,
            mr.file_path,
            mr.record_date,
            mr.created_at
        FROM medical_records mr
        INNER JOIN patients p
            ON mr.patient_id = p.patient_id
        WHERE p.user_id = ?
        ORDER BY mr.record_date DESC, mr.created_at DESC`,
        [userId]
    );

    return rows;
};


// UPLOAD MEDICAL RECORD
export const createMedicalRecord = async (userId, recordData) => {
    const [result] = await db.execute(
        `INSERT INTO medical_records
        (
            patient_id,
            record_title,
            record_type,
            description,
            file_path,
            record_date
        )
        SELECT
            patient_id, ?, ?, ?, ?, ?
        FROM patients
        WHERE user_id = ?`,
        [
            recordData.title,
            recordData.type,
            recordData.description,
            recordData.filePath,
            recordData.recordDate,
            userId
        ]
    );

    if (result.affectedRows === 0) {
        throw new Error("Patient profile not found");
    }

    return result.insertId;
};


// GET SINGLE MEDICAL RECORD
// Only return a record belonging to the logged-in patient
export const getMedicalRecordById = async (userId, recordId) => {
    const [rows] = await db.execute(
        `SELECT
            mr.record_id,
            mr.record_title,
            mr.record_type,
            mr.description,
            mr.file_path,
            mr.record_date,
            mr.created_at
        FROM medical_records mr
        INNER JOIN patients p
            ON mr.patient_id = p.patient_id
        WHERE mr.record_id = ?
          AND p.user_id = ?
        LIMIT 1`,
        [recordId, userId]
    );

    return rows[0];
};


// DELETE MEDICAL RECORD
// Ownership is checked in the DELETE query itself
export const deleteMedicalRecord = async (userId, recordId) => {
    const [result] = await db.execute(
        `DELETE mr
        FROM medical_records mr
        INNER JOIN patients p
            ON mr.patient_id = p.patient_id
        WHERE mr.record_id = ?
          AND p.user_id = ?`,
        [recordId, userId]
    );

    return result.affectedRows > 0;
};
