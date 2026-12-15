
import db from "../config/db.js";
import { randomBytes } from "crypto";

// Find user by email
export const findUserByEmail = async (email) => {
    const [rows] = await db.execute(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );

    return rows[0];
};


// Create user and corresponding profile
export const createUser = async (
    name,
    email,
    phone,
    password,
    role,
    profileData = {}
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Insert into users table
        const [userResult] = await connection.execute(
            `INSERT INTO users
            (full_name, email, phone, password, role)
            VALUES (?, ?, ?, ?, ?)`,
            [name, email, phone, password, role]
        );

        const userId = userResult.insertId;

        // Generate patient profile
        if (role === "patient") {
            const healthId =
                "HR" + randomBytes(8).toString("hex").toUpperCase();

            await connection.execute(
                `INSERT INTO patients
                (
                    user_id,
                    health_id,
                    date_of_birth,
                    gender,
                    blood_group,
                    address,
                    emergency_contact
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    healthId,
                    profileData.dateOfBirth,
                    profileData.gender,
                    profileData.bloodGroup,
                    profileData.address,
                    profileData.emergencyContact
                ]
            );
        }

        // Generate doctor profile
        if (role === "doctor") {
            await connection.execute(
                `INSERT INTO doctors
                (user_id, specialization, license_number)
                VALUES (?, ?, ?)`,
                [
                    userId,
                    profileData.specialization,
                    profileData.licenseNumber
                ]
            );
        }

        await connection.commit();

        return {
            insertId: userId
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};


// Find user by ID
export const findUserById = async (userId) => {
    const [rows] = await db.execute(
        "SELECT * FROM users WHERE user_id = ?",
        [userId]
    );

    return rows[0];
};
