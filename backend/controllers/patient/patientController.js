import {
    findPatientByUserId, updatePatientProfile as updatePatient, getMedicalRecordsCount, getMyDoctorsCount
    , getAppointmentsCount, getMedicationsCount, getTodayAppointments, getTodayMedicineReminders, getAppointmentAttendance 
} from "../../models/patient/patientModel.js";
export const getPatientProfile = async (req, res) => {
    try {
        // Check patient role
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        // Get user ID from JWT
        const userId = req.user.userId;

        // Fetch patient from database
        const patient = await findPatientByUserId(userId);

        // Check if patient exists
        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Patient profile fetched successfully",
            patient
        });

    } catch (error) {
        console.error("Get patient profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const updatePatientProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const {
            fullName,
            phone,
            dateOfBirth,
            gender,
            bloodGroup,
            address,
            emergencyContact
        } = req.body;

        if (
            !fullName || !phone || !dateOfBirth ||
            !gender || !bloodGroup || !address ||
            !emergencyContact
        ) {
            return res.status(400).json({
                success: false,
                message: "All profile fields are required"
            });
        }

        await updatePatient(userId, req.body);

        return res.status(200).json({
            success: true,
            message: "Patient profile updated successfully"
        });

    } catch (error) {
        console.error("Update Patient Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
// GET MEDICAL RECORDS COUNT
export const getPatientMedicalRecordsCount = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        const totalRecords = await getMedicalRecordsCount(userId);

        return res.status(200).json({
            success: true,
            message: "Medical records count fetched successfully",
            totalRecords
        });

    } catch (error) {
        console.error("Medical Records Count Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
// get doctor connected count 
export const getPatientDoctorsCount = async (req, res) => {

    try {

        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        const totalDoctors = await getMyDoctorsCount(userId);

        return res.status(200).json({
            success: true,
            message: "Doctors count fetched successfully",
            totalDoctors
        });

    } catch (error) {

        console.error("Doctors Count Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};
// GET TOTAL APPOINTMENTS COUNT
export const getPatientAppointmentsCount = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        const totalAppointments = await getAppointmentsCount(userId);

        return res.status(200).json({
            success: true,
            message: "Appointments count fetched successfully",
            totalAppointments
        });

    } catch (error) {
        console.error("Appointments Count Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// GET PATIENT MEDICATIONS COUNT
export const getPatientMedicationsCount = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        const totalMedications = await getMedicationsCount(userId);

        return res.status(200).json({
            success: true,
            message: "Medications count fetched successfully",
            totalMedications
        });

    } catch (error) {
        console.error("Medications Count Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// GET TODAY'S PATIENT REMINDERS
export const getPatientTodayReminders = async (req, res) => {
    try {

        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        // Fetch Medicine Reminders
        const medicines = await getTodayMedicineReminders(userId);

        // Fetch Today's Appointments
        const appointments = await getTodayAppointments(userId);

        return res.status(200).json({
            success: true,
            message: "Today's reminders fetched successfully",
            medicines,
            appointments
        });

    } catch (error) {

        console.error("Today's Reminders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};


export const getPatientAppointmentAttendance = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        const attendance = await getAppointmentAttendance(userId);

        return res.status(200).json({
            success: true,
            message: "Appointment attendance fetched successfully",
            data: attendance
        });

    } catch (error) {
        console.error("Appointment Attendance Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
