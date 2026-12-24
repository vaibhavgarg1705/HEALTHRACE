import db from "../../config/db.js";

// GET ALL PATIENT APPOINTMENTS
export const getPatientAppointments = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            a.reason,
            a.notes,
            a.appointment_status,
            a.created_at,

            d.doctor_id,
            d.specialization,
            d.hospital_name,

            u.full_name AS doctor_name,
            u.email AS doctor_email,
            u.phone AS doctor_phone

        FROM appointments a

        INNER JOIN patients p
            ON a.patient_id = p.patient_id

        INNER JOIN doctors d
            ON a.doctor_id = d.doctor_id

        INNER JOIN users u
            ON d.user_id = u.user_id

        WHERE p.user_id = ?

        ORDER BY
            a.appointment_date DESC,
            a.appointment_time DESC`,
        [userId]
    );

    return rows;
};

// BOOK APPOINTMENT
export const createAppointment = async (
    userId,
    doctorId,
    date,
    time,
    reason
) => {
    const [patientRows] = await db.execute(
        `SELECT
            p.patient_id,
            u.full_name AS patient_name
         FROM patients p
         JOIN users u ON p.user_id = u.user_id
         WHERE p.user_id = ?`,
        [userId]
    );

    if (!patientRows.length) {
        throw new Error("PATIENT_NOT_FOUND");
    }

    const [doctorRows] = await db.execute(
        `SELECT
            d.doctor_id,
            d.user_id AS doctor_user_id
         FROM doctors d
         WHERE d.doctor_id = ?
         AND d.verification_status = 'verified'`,
        [doctorId]
    );

    if (!doctorRows.length) {
        throw new Error("DOCTOR_NOT_AVAILABLE");
    }

    const [result] = await db.execute(
        `INSERT INTO appointments
        (
            patient_id,
            doctor_id,
            appointment_date,
            appointment_time,
            reason
        )
        VALUES (?, ?, ?, ?, ?)`,
        [
            patientRows[0].patient_id,
            doctorId,
            date,
            time,
            reason || null
        ]
    );

    return {
        appointmentId: result.insertId,
        doctorUserId: doctorRows[0].doctor_user_id,
        patientName: patientRows[0].patient_name
    };
};

// CANCEL APPOINTMENT
export const cancelAppointment = async (
    appointmentId,
    userId
) => {
    const [result] = await db.execute(
        `UPDATE appointments a

         INNER JOIN patients p
            ON a.patient_id = p.patient_id

         SET a.appointment_status = 'cancelled'

         WHERE a.appointment_id = ?
         AND p.user_id = ?
         AND a.appointment_status IN ('pending', 'confirmed')`,
        [appointmentId, userId]
    );

    return result.affectedRows;
};


// RESCHEDULE APPOINTMENT
export const rescheduleAppointment = async (
    appointmentId,
    userId,
    date,
    time
) => {
    const [result] = await db.execute(
        `UPDATE appointments a

         INNER JOIN patients p
            ON a.patient_id = p.patient_id

         SET
            a.appointment_date = ?,
            a.appointment_time = ?,
            a.appointment_status = 'pending'

         WHERE a.appointment_id = ?
         AND p.user_id = ?
         AND a.appointment_status IN ('pending', 'confirmed')
         AND a.appointment_date >= CURDATE()`,
        [
            date,
            time,
            appointmentId,
            userId
        ]
    );

    return result.affectedRows;
};
