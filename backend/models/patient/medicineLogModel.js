
import db from "../../config/db.js";

// GET PATIENT MEDICINE LOGS
export const getMedicineLogs = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            ml.log_id,
            ml.reminder_id,
            ml.scheduled_date,
            ml.scheduled_time,
            ml.status,
            ml.taken_at,
            mr.medicine_name,
            mr.dosage
         FROM medicine_logs ml
         INNER JOIN patients p
            ON ml.patient_id = p.patient_id
         INNER JOIN medicine_reminders mr
            ON ml.reminder_id = mr.reminder_id
         WHERE p.user_id = ?
         ORDER BY ml.scheduled_date DESC, ml.scheduled_time DESC`,
        [userId]
    );

    return rows;
};


// UPDATE MEDICINE STATUS
export const updateMedicineStatus = async (
    logId,
    userId,
    status
) => {
    const [result] = await db.execute(
        `UPDATE medicine_logs ml
         INNER JOIN patients p
            ON ml.patient_id = p.patient_id
         SET
            ml.status = ?,
            ml.taken_at = CASE
                WHEN ? = 'taken' THEN CURRENT_TIMESTAMP
                ELSE NULL
            END
         WHERE ml.log_id = ?
         AND p.user_id = ?`,
        [status, status, logId, userId]
    );

    return result.affectedRows;
};


// GET MEDICINE ADHERENCE
export const getMedicineAdherence = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            COUNT(*) AS totalDoses,
            SUM(
                CASE
                    WHEN ml.status = 'taken' THEN 1
                    ELSE 0
                END
            ) AS takenDoses
         FROM medicine_logs ml
         INNER JOIN patients p
            ON ml.patient_id = p.patient_id
         WHERE p.user_id = ?
         AND ml.scheduled_date <= CURDATE()`,
        [userId]
    );

    const total = Number(rows[0].totalDoses) || 0;
    const taken = Number(rows[0].takenDoses) || 0;

    const adherence = total === 0
        ? 0
        : Math.round((taken / total) * 100);

    return {
        totalDoses: total,
        takenDoses: taken,
        adherence
    };
};
