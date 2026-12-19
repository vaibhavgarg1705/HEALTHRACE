
import {
    getDoctorProfileByUserId,
    updateDoctorProfile
} from "../../models/doctor/doctorProfileModel.js";


// GET DOCTOR PROFILE
export const getDoctorProfile = async (req, res) => {

    try {

        const userId = req.user.userId;

        const doctor = await getDoctorProfileByUserId(userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            doctor
        });

    } catch (error) {

        console.error("Get Doctor Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch doctor profile"
        });

    }
};


// UPDATE DOCTOR PROFILE
export const updateDoctorProfileDetails = async (req, res) => {

    try {

        const userId = req.user.userId;

        const {
            fullName,
            phone,
            specialization,
            qualification,
            experienceYears,
            hospitalName
        } = req.body;

        // BASIC VALIDATION
        if (
            fullName !== undefined &&
            (typeof fullName !== "string" || !fullName.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name cannot be empty"
            });
        }

        if (
            specialization !== undefined &&
            (typeof specialization !== "string" || !specialization.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Specialization cannot be empty"
            });
        }

        if (
            phone !== undefined &&
            typeof phone !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number"
            });
        }

        if (
            experienceYears !== undefined &&
            (
                !Number.isInteger(Number(experienceYears)) ||
                Number(experienceYears) < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Experience years must be a valid non-negative number"
            });
        }

        // UPDATE PROFILE
        const updatedDoctor = await updateDoctorProfile(userId, {
            fullName: fullName?.trim(),
            phone: phone?.trim(),
            specialization: specialization?.trim(),
            qualification: qualification?.trim(),
            experienceYears: experienceYears !== undefined
                ? Number(experienceYears)
                : undefined,
            hospitalName: hospitalName?.trim()
        });

        if (!updatedDoctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Doctor profile updated successfully",
            doctor: updatedDoctor
        });

    } catch (error) {

        console.error("Update Doctor Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update doctor profile"
        });

    }
};
