
import db from "../../config/db.js";

export const getConnectedPatients = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT
            p.patient_id,
            p.health_id,
            u.full_name,
            u.email,
            u.phone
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

export const getDoctorPrescriptions = async (doctorId) => {
    const [rows] = await db.query(
        `SELECT
            pr.prescription_id,
            pr.patient_id,
            pr.doctor_id,
            pr.diagnosis,
            pr.symptoms,
            pr.notes,
            pr.prescription_date,
            pr.follow_up_date,
            pr.created_at,
            u.full_name AS patient_name,
            p.health_id,
            (
                SELECT COUNT(*)
                FROM prescription_medicines pm
                WHERE pm.prescription_id = pr.prescription_id
            ) AS medicine_count
         FROM prescriptions pr
         JOIN patients p ON pr.patient_id = p.patient_id
         JOIN users u ON p.user_id = u.user_id
         WHERE pr.doctor_id = ?
         ORDER BY pr.prescription_date DESC, pr.created_at DESC`,
        [doctorId]
    );

    return rows;
};

export const getPrescriptionDetails = async (prescriptionId, doctorId) => {
    const [rows] = await db.query(
        `SELECT
            pr.*,
            u.full_name AS patient_name,
            p.health_id
         FROM prescriptions pr
         JOIN patients p ON pr.patient_id = p.patient_id
         JOIN users u ON p.user_id = u.user_id
         WHERE pr.prescription_id = ?
         AND pr.doctor_id = ?`,
        [prescriptionId, doctorId]
    );

    if (rows.length === 0) {
        return null;
    }

    const [medicines] = await db.query(
        `SELECT
            medicine_id,
            medicine_name,
            dosage,
            frequency,
            duration,
            instructions
         FROM prescription_medicines
         WHERE prescription_id = ?
         ORDER BY medicine_id ASC`,
        [prescriptionId]
    );

    return {
        ...rows[0],
        medicines
    };
};

export const createPrescription = async (doctorId, data) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Verify that the patient is connected to this doctor.
        const [patientRows] = await connection.query(
            `SELECT patient_id
             FROM doctor_patient
             WHERE doctor_id = ?
             AND patient_id = ?
             AND connection_status = 'accepted'`,
            [doctorId, data.patient_id]
        );

        if (patientRows.length === 0) {
            const error = new Error(
                "You are not connected to this patient."
            );
            error.statusCode = 403;
            throw error;
        }

        const [prescriptionResult] = await connection.query(
            `INSERT INTO prescriptions
                (patient_id, doctor_id, diagnosis, symptoms, notes,
                 prescription_date, follow_up_date)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                data.patient_id,
                doctorId,
                data.diagnosis,
                data.symptoms || null,
                data.notes || null,
                data.prescription_date,
                data.follow_up_date || null
            ]
        );

        const prescriptionId = prescriptionResult.insertId;

        for (const medicine of data.medicines) {
            await connection.query(
                `INSERT INTO prescription_medicines
                    (prescription_id, medicine_name, dosage,
                     frequency, duration, instructions)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    prescriptionId,
                    medicine.medicine_name,
                    medicine.dosage || null,
                    medicine.frequency || null,
                    medicine.duration || null,
                    medicine.instructions || null
                ]
            );
        }

        await connection.commit();

        return prescriptionId;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};
