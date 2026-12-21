import { getMyDoctors, getVerifiedDoctors, connectWithDoctor } from "../../models/patient/doctorModel.js";
import { createNotification } from "../../models/doctor/doctorNotificationModel.js";
export const getDoctorDashboard = (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Welcome to Doctor Dashboard",
        user: req.user
    });
};

export const fetchMyDoctors = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        const doctors = await getMyDoctors(userId);

        const connectedDoctors = doctors.filter(
            doctor => doctor.connection_status === "accepted"
        );

        const pendingDoctors = doctors.filter(
            doctor => doctor.connection_status === "pending"
        );

        return res.status(200).json({
            success: true,
            message: "My doctors fetched successfully",
            totalDoctors: connectedDoctors.length,
            pendingRequests: pendingDoctors.length,
            doctors
        });

    } catch (error) {
        console.error("Fetch My Doctors Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const fetchVerifiedDoctors = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can search doctors"
            });
        }

        const search = req.query.search || "";

        const doctors = await getVerifiedDoctors(search);

        return res.status(200).json({
            success: true,
            totalDoctors: doctors.length,
            doctors
        });

    } catch (error) {
        console.error("Fetch Verified Doctors Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch doctors"
        });
    }
};
// CONNECT PATIENT WITH DOCTOR
export const requestDoctorConnection = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can connect with doctors"
            });
        }

        const doctorId = Number(req.params.doctorId);

        if (!Number.isInteger(doctorId) || doctorId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor ID"
            });
        }

        // Create connection request
        const connection = await connectWithDoctor(
            req.user.userId,
            doctorId
        );

        // Notify doctor
        await createNotification({
            userId: connection.doctorUserId,
            title: "New Patient Connection Request",
            message: `${connection.patientName} has sent you a connection request.`,
            notificationType: "general"
        });

        return res.status(201).json({
            success: true,
            message: "Doctor connection request sent successfully",
            connectionId: connection.connectionId
        });

    } catch (error) {
        console.error("Doctor Connection Error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Connection request already exists"
            });
        }

        if (
            error.message === "Patient profile not found" ||
            error.message === "Verified doctor not found"
        ) {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to send connection request"
        });
    }
};