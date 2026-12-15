
import bcrypt from "bcryptjs";
import {
    createUser,
    findUserByEmail
} from "../models/userModel.js";

import generateToken from "../utils/generateToken.js";

export const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            password,
            role,

            // Patient details
            dateOfBirth,
            gender,
            bloodGroup,
            address,
            emergencyContact,

            // Doctor details
            specialization,
            licenseNumber
        } = req.body;

        // Basic validation
        if (!name || !email || !phone || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "All basic fields are required"
            });
        }

        if (!["patient", "doctor"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        if (!/^\d{10}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit phone number"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        // Role-specific validation
        if (role === "patient" && !/^\d{10}$/.test(emergencyContact || "")) {
            return res.status(400).json({
                success: false,
                message: "Valid emergency contact is required"
            });
        }

        if (role === "doctor" && (!specialization || !licenseNumber)) {
            return res.status(400).json({
                success: false,
                message: "Specialization and license number are required"
            });
        }

        // Check existing email
        const existingUser = await findUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Prepare profile details
        const profileData = role === "patient"
            ? {
                dateOfBirth: dateOfBirth || null,
                gender: gender || null,
                bloodGroup: bloodGroup || null,
                address: address || null,
                emergencyContact
            }
            : {
                specialization,
                licenseNumber
            };

        // Create user and corresponding profile
        const result = await createUser(
            name.trim(),
            email.trim().toLowerCase(),
            phone,
            hashedPassword,
            role,
            profileData
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            userId: result.insertId
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email or phone number already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await findUserByEmail(email.trim().toLowerCase());

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                userId: user.user_id,
                name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
