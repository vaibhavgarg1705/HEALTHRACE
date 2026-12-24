
import db from "../../config/db.js";

// 1. Get doctor ID using logged-in user's ID
export const getDoctorIdByUserId = async (userId) => {
    const [rows] = await db.query(
        `SELECT doctor_id
         FROM doctors
         WHERE user_id = ?`,
        [userId]
    );

    return rows[0] || null;
};



// 2. Get CONFIRMED appointments within a date/time range
export const getDoctorAppointments = async (
    doctorId,
    startDateTime,
    endDateTime
) => {
    const [rows] = await db.query(
        `SELECT
            a.appointment_id,
            a.patient_id,
            a.doctor_id,
            a.appointment_date,
            a.appointment_time,
            a.duration_minutes,
            a.appointment_status,
            a.reason,
            a.notes,
            u.full_name AS patient_name,
            u.email AS patient_email,
            u.phone AS patient_phone,
            TIMESTAMP(a.appointment_date, a.appointment_time)
                AS start_datetime,
            DATE_ADD(
                TIMESTAMP(a.appointment_date, a.appointment_time),
                INTERVAL a.duration_minutes MINUTE
            ) AS end_datetime

         FROM appointments a

         JOIN patients p
            ON a.patient_id = p.patient_id

         JOIN users u
            ON p.user_id = u.user_id

         WHERE a.doctor_id = ?
           AND a.appointment_status = 'confirmed'
           AND TIMESTAMP(a.appointment_date, a.appointment_time) < ?
           AND DATE_ADD(
                TIMESTAMP(a.appointment_date, a.appointment_time),
                INTERVAL a.duration_minutes MINUTE
           ) > ?

         ORDER BY a.appointment_date, a.appointment_time`,
        [doctorId, endDateTime, startDateTime]
    );

    return rows;
};



// 3. Get personal schedule events within a range
export const getDoctorScheduleEvents = async (
    doctorId,
    startDateTime,
    endDateTime
) => {
    const [rows] = await db.query(
        `SELECT *
         FROM doctor_schedule_events
         WHERE doctor_id = ?
           AND start_datetime < ?
           AND end_datetime > ?
         ORDER BY start_datetime`,
        [doctorId, endDateTime, startDateTime]
    );

    return rows;
};


// 4. Check appointment and event conflicts
export const getScheduleConflicts = async (
    doctorId,
    startDateTime,
    endDateTime,
    excludeEventId = null
) => {
    const [appointments] = await db.query(
        `SELECT
            appointment_id,
            appointment_status,
            appointment_date,
            appointment_time,
            duration_minutes,
            TIMESTAMP(appointment_date, appointment_time)
                AS start_datetime,
            DATE_ADD(
                TIMESTAMP(appointment_date, appointment_time),
                INTERVAL duration_minutes MINUTE
            ) AS end_datetime
         FROM appointments
         WHERE doctor_id = ?
           AND appointment_status IN ('pending', 'confirmed')
           AND TIMESTAMP(appointment_date, appointment_time) < ?
           AND DATE_ADD(
                TIMESTAMP(appointment_date, appointment_time),
                INTERVAL duration_minutes MINUTE
           ) > ?`,
        [doctorId, endDateTime, startDateTime]
    );

    const [events] = await db.query(
        `SELECT event_id, title, event_type,
                start_datetime, end_datetime
         FROM doctor_schedule_events
         WHERE doctor_id = ?
           AND start_datetime < ?
           AND end_datetime > ?
           AND (? IS NULL OR event_id != ?)`,
        [
            doctorId,
            endDateTime,
            startDateTime,
            excludeEventId,
            excludeEventId
        ]
    );

    return { appointments, events };
};


// 5. Create a new schedule event
export const createScheduleEvent = async (eventData) => {
    const {
        doctorId,
        title,
        description,
        eventType,
        startDateTime,
        endDateTime,
        location,
        isAllDay
    } = eventData;

    const [result] = await db.query(
        `INSERT INTO doctor_schedule_events
        (
            doctor_id,
            title,
            description,
            event_type,
            start_datetime,
            end_datetime,
            location,
            is_all_day
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            doctorId,
            title,
            description || null,
            eventType || "personal",
            startDateTime,
            endDateTime,
            location || null,
            isAllDay ? 1 : 0
        ]
    );

    return result.insertId;
};


// 6. Get one event belonging to a doctor
export const getScheduleEventById = async (eventId, doctorId) => {
    const [rows] = await db.query(
        `SELECT *
         FROM doctor_schedule_events
         WHERE event_id = ? AND doctor_id = ?`,
        [eventId, doctorId]
    );

    return rows[0] || null;
};


// 7. Update schedule event
export const updateScheduleEvent = async (
    eventId,
    doctorId,
    eventData
) => {
    const {
        title,
        description,
        eventType,
        startDateTime,
        endDateTime,
        location,
        isAllDay
    } = eventData;

    const [result] = await db.query(
        `UPDATE doctor_schedule_events
         SET
            title = ?,
            description = ?,
            event_type = ?,
            start_datetime = ?,
            end_datetime = ?,
            location = ?,
            is_all_day = ?
         WHERE event_id = ? AND doctor_id = ?`,
        [
            title,
            description || null,
            eventType,
            startDateTime,
            endDateTime,
            location || null,
            isAllDay ? 1 : 0,
            eventId,
            doctorId
        ]
    );

    return result.affectedRows;
};


// 8. Delete schedule event
export const deleteScheduleEvent = async (eventId, doctorId) => {
    const [result] = await db.query(
        `DELETE FROM doctor_schedule_events
         WHERE event_id = ? AND doctor_id = ?`,
        [eventId, doctorId]
    );

    return result.affectedRows;
};
