
import db from "../../config/db.js";

// Fetch patient profile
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


// Update patient profile
export const updatePatientProfile = async (userId, profileData) => {
    const {
        fullName,
        phone,
        dateOfBirth,
        gender,
        bloodGroup,
        address,
        emergencyContact
    } = profileData;

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Update users table
        await connection.execute(
            `UPDATE users
             SET full_name = ?, phone = ?
             WHERE user_id = ?`,
            [fullName, phone, userId]
        );

        // Update patients table
        await connection.execute(
            `UPDATE patients
             SET date_of_birth = ?,
                 gender = ?,
                 blood_group = ?,
                 address = ?,
                 emergency_contact = ?
             WHERE user_id = ?`,
            [
                dateOfBirth,
                gender,
                bloodGroup,
                address,
                emergencyContact,
                userId
            ]
        );

        await connection.commit();

        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};

// Get total medical records count 
export const getMedicalRecordsCount = async (userId) => {
    const [rows] = await db.execute(
        `SELECT COUNT(m.record_id) AS totalRecords
         FROM patients p
         LEFT JOIN medical_records m
            ON p.patient_id = m.patient_id
         WHERE p.user_id = ?`,
        [userId]
    );

    return rows[0].totalRecords;
};

// Get total doctor connected
export const getMyDoctorsCount = async (userId) => {

    const [rows] = await db.execute(
        `SELECT COUNT(*) AS totalDoctors
         FROM doctor_patient dp
         INNER JOIN patients p
            ON dp.patient_id = p.patient_id
         WHERE p.user_id = ?
         AND dp.connection_status = 'accepted'`,
        [userId]
    );

    return rows[0].totalDoctors;
};

// GET TOTAL APPOINTMENTS COUNT
export const getAppointmentsCount = async (userId) => {

    const [rows] = await db.execute(
        `SELECT COUNT(a.appointment_id) AS totalAppointments
         FROM appointments a
         INNER JOIN patients p
            ON a.patient_id = p.patient_id
         WHERE p.user_id = ?
         AND a.appointment_status != 'cancelled'`,
        [userId]
    );

    return rows[0].totalAppointments;
};

// GET TOTAL ACTIVE MEDICATIONS COUNT
export const getMedicationsCount = async (userId) => {

    const [rows] = await db.execute(
        `SELECT COUNT(mr.reminder_id) AS totalMedications
         FROM medicine_reminders mr
         INNER JOIN patients p
            ON mr.patient_id = p.patient_id
         WHERE p.user_id = ?
         AND mr.is_active = 1`,
        [userId]
    );

    return rows[0].totalMedications;
};

// GET TODAY'S MEDICINE REMINDERS
export const getTodayMedicineReminders = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            mr.reminder_id,
            mr.medicine_name,
            mr.dosage,
            mr.frequency,
            mr.reminder_time,
            mr.instructions
         FROM medicine_reminders mr
         INNER JOIN patients p
            ON mr.patient_id = p.patient_id
         WHERE p.user_id = ?
         AND mr.is_active = 1
         AND (mr.start_date IS NULL OR mr.start_date <= CURDATE())
         AND (mr.end_date IS NULL OR mr.end_date >= CURDATE())
         ORDER BY mr.reminder_time ASC`,
        [userId]
    );

    return rows;
};

// GET TODAY'S APPOINTMENTS
export const getTodayAppointments = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            a.reason,
            a.appointment_status,
            u.full_name AS doctor_name,
            d.specialization
         FROM appointments a
         INNER JOIN patients p
            ON a.patient_id = p.patient_id
         INNER JOIN doctors d
            ON a.doctor_id = d.doctor_id
         INNER JOIN users u
            ON d.user_id = u.user_id
         WHERE p.user_id = ?
         AND a.appointment_date = CURDATE()
         AND a.appointment_status IN ('pending', 'confirmed')
         ORDER BY a.appointment_time ASC`,
        [userId]
    );

    return rows;
};

export const getAppointmentAttendance = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            COUNT(*) AS totalAppointments,
            SUM(
                CASE
                    WHEN a.appointment_status = 'completed'
                    THEN 1
                    ELSE 0
                END
            ) AS completedAppointments
         FROM appointments a
         INNER JOIN patients p
            ON a.patient_id = p.patient_id
         WHERE p.user_id = ?
         AND a.appointment_status != 'cancelled'`,
        [userId]
    );

    const total = Number(rows[0].totalAppointments) || 0;
    const completed = Number(rows[0].completedAppointments) || 0;

    const attendance = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    return {
        totalAppointments: total,
        completedAppointments: completed,
        attendance
    };
};

