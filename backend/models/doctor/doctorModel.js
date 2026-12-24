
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
    // Get patient details before updating request
    const [rows] = await db.execute(
        `SELECT
            p.user_id AS patient_user_id,
            u.full_name AS doctor_name
         FROM doctor_patient dp
         JOIN patients p ON dp.patient_id = p.patient_id
         JOIN doctors d ON dp.doctor_id = d.doctor_id
         JOIN users u ON d.user_id = u.user_id
         WHERE dp.connection_id = ?
         AND dp.doctor_id = ?
         AND dp.connection_status = 'pending'`,
        [connectionId, doctorId]
    );

    if (rows.length === 0) {
        return null;
    }

    // Update connection status
    const [result] = await db.execute(
        `UPDATE doctor_patient
         SET connection_status = ?
         WHERE connection_id = ?
         AND doctor_id = ?
         AND connection_status = 'pending'`,
        [status, connectionId, doctorId]
    );

    if (!result.affectedRows) {
        return null;
    }

    return {
        patientUserId: rows[0].patient_user_id,
        doctorName: rows[0].doctor_name
    };
};


// ACCEPT / REJECT APPOINTMENT
export const updateDoctorAppointmentStatus = async (
    appointmentId,
    doctorId,
    status
) => {
    // Get patient and doctor details before updating
    const [rows] = await db.execute(
        `SELECT
            p.user_id AS patient_user_id,
            du.full_name AS doctor_name
         FROM appointments a
         JOIN patients p ON a.patient_id = p.patient_id
         JOIN doctors d ON a.doctor_id = d.doctor_id
         JOIN users du ON d.user_id = du.user_id
         WHERE a.appointment_id = ?
         AND a.doctor_id = ?
         AND a.appointment_status = 'pending'`,
        [appointmentId, doctorId]
    );

    if (rows.length === 0) {
        return null;
    }

    // Update appointment status
    const [result] = await db.execute(
        `UPDATE appointments
         SET appointment_status = ?
         WHERE appointment_id = ?
         AND doctor_id = ?
         AND appointment_status = 'pending'`,
        [status, appointmentId, doctorId]
    );

    if (!result.affectedRows) {
        return null;
    }

    return {
        patientUserId: rows[0].patient_user_id,
        doctorName: rows[0].doctor_name
    };
};



// Global Search across Doctor Panel
export const searchDoctorData = async (doctorId, searchTerm) => {
    const search = `%${searchTerm.trim()}%`;

    const [patients, records, appointments, prescriptions] =
        await Promise.all([

            // Search connected patients
            db.query(
                `SELECT
                    p.patient_id,
                    p.health_id,
                    u.full_name,
                    u.phone
                 FROM doctor_patient dp
                 JOIN patients p ON dp.patient_id = p.patient_id
                 JOIN users u ON p.user_id = u.user_id
                 WHERE dp.doctor_id = ?
                 AND dp.connection_status = 'accepted'
                 AND (
                    u.full_name LIKE ?
                    OR p.health_id LIKE ?
                    OR u.phone LIKE ?
                 )
                 LIMIT 5`,
                [doctorId, search, search, search]
            ),

            // Search medical records of connected patients
            db.query(
                `SELECT
                    mr.record_id,
                    mr.patient_id,
                    mr.record_title,
                    mr.record_type,
                    mr.record_date,
                    u.full_name AS patient_name
                 FROM medical_records mr
                 JOIN patients p ON mr.patient_id = p.patient_id
                 JOIN users u ON p.user_id = u.user_id
                 JOIN doctor_patient dp ON dp.patient_id = p.patient_id
                 WHERE dp.doctor_id = ?
                 AND dp.connection_status = 'accepted'
                 AND (
                    mr.record_title LIKE ?
                    OR mr.record_type LIKE ?
                    OR u.full_name LIKE ?
                 )
                 LIMIT 5`,
                [doctorId, search, search, search]
            ),

            // Search doctor appointments
            db.query(
                `SELECT
                    a.appointment_id,
                    a.patient_id,
                    DATE_FORMAT(a.appointment_date, '%Y-%m-%d') AS appointment_date,
                    u.full_name AS patient_name
                 FROM appointments a
                 JOIN patients p ON a.patient_id = p.patient_id
                 JOIN users u ON p.user_id = u.user_id
                 WHERE a.doctor_id = ?
                 AND (
                    u.full_name LIKE ?
                    OR DATE_FORMAT(a.appointment_date, '%Y-%m-%d') LIKE ?
                 )
                 LIMIT 5`,
                [doctorId, search, search]
            ),

            // Search prescriptions of connected patients
            db.query(
                `SELECT
                    pr.prescription_id,
                    pr.patient_id,
                    pr.diagnosis,
                    pr.prescription_date,
                    p.health_id,
                    u.full_name AS patient_name
                 FROM prescriptions pr
                 JOIN patients p ON pr.patient_id = p.patient_id
                 JOIN users u ON p.user_id = u.user_id
                 JOIN doctor_patient dp ON dp.patient_id = p.patient_id
                 WHERE pr.doctor_id = ?
                 AND dp.connection_status = 'accepted'
                 AND (
                    u.full_name LIKE ?
                    OR p.health_id LIKE ?
                    OR pr.diagnosis LIKE ?
                 )
                 LIMIT 5`,
                [doctorId, search, search, search]
            )
        ]);

    return {
        patients: patients[0],
        records: records[0],
        appointments: appointments[0],
        prescriptions: prescriptions[0]
    };
};
