
import db from "../../config/db.js";

// GET DOCTOR PROFILE
export const getDoctorProfileByUserId = async (userId) => {

    const [rows] = await db.execute(
        `SELECT
            u.user_id,
            u.full_name,
            u.email,
            u.phone,
            d.doctor_id,
            d.specialization,
            d.qualification,
            d.license_number,
            d.experience_years,
            d.hospital_name,
            d.verification_status
        FROM users u
        INNER JOIN doctors d ON u.user_id = d.user_id
        WHERE u.user_id = ?
        LIMIT 1`,
        [userId]
    );

    return rows[0] || null;
};


// UPDATE DOCTOR PROFILE
export const updateDoctorProfile = async (userId, profileData) => {

    const connection = await db.getConnection();

    try {

        await connection.beginTransaction();

        // UPDATE USERS TABLE
        await connection.execute(
            `UPDATE users
             SET
                full_name = COALESCE(?, full_name),
                phone = COALESCE(?, phone)
             WHERE user_id = ?`,
            [
                profileData.fullName ?? null,
                profileData.phone ?? null,
                userId
            ]
        );

        // UPDATE DOCTORS TABLE
        await connection.execute(
            `UPDATE doctors
             SET
                specialization = COALESCE(?, specialization),
                qualification = COALESCE(?, qualification),
                experience_years = COALESCE(?, experience_years),
                hospital_name = COALESCE(?, hospital_name)
             WHERE user_id = ?`,
            [
                profileData.specialization ?? null,
                profileData.qualification ?? null,
                profileData.experienceYears ?? null,
                profileData.hospitalName ?? null,
                userId
            ]
        );

        await connection.commit();

        // RETURN UPDATED PROFILE
        const [rows] = await connection.execute(
            `SELECT
                u.user_id,
                u.full_name,
                u.email,
                u.phone,
                d.doctor_id,
                d.specialization,
                d.qualification,
                d.license_number,
                d.experience_years,
                d.hospital_name,
                d.verification_status
             FROM users u
             INNER JOIN doctors d ON u.user_id = d.user_id
             WHERE u.user_id = ?
             LIMIT 1`,
            [userId]
        );

        return rows[0] || null;

    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();

    }
};
