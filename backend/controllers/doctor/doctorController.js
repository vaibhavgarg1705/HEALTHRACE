
import {
    getDoctorIdByUserId,
    getDashboardStats,
    getMyPatients as fetchPatients,
    getDoctorAppointments as fetchAppointments,
    getConnectionRequests as fetchRequests,
    updateConnectionRequestStatus,
    updateDoctorAppointmentStatus,
    searchDoctorData as searchDoctorDataModel
} from "../../models/doctor/doctorModel.js";
import { createNotification } from "../../models/doctor/doctorNotificationModel.js";

// Get Doctor ID
const getLoggedInDoctorId = async (req, res) => {
    const doctor = await getDoctorIdByUserId(req.user.userId);

    if (!doctor) {
        res.status(404).json({
            success: false,
            message: "Doctor profile not found."
        });
        return null;
    }

    return doctor.doctor_id;
};

// Doctor Dashboard
export const getDoctorDashboard = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const stats = await getDashboardStats(doctorId);

        return res.status(200).json({
            success: true,
            message: "Doctor dashboard fetched successfully.",
            data: stats
        });

    } catch (error) {
        console.error("Doctor Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch doctor dashboard."
        });
    }
};

// Get My Patients
export const getMyPatients = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const patients = await fetchPatients(doctorId);

        return res.status(200).json({
            success: true,
            data: patients
        });

    } catch (error) {
        console.error("Get Patients Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch patients."
        });
    }
};

// Get Doctor Appointments
export const getDoctorAppointments = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const appointments = await fetchAppointments(doctorId);

        return res.status(200).json({
            success: true,
            data: appointments
        });

    } catch (error) {
        console.error("Get Appointments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch appointments."
        });
    }
};

// Get Connection Requests
export const getConnectionRequests = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const requests = await fetchRequests(doctorId);

        return res.status(200).json({
            success: true,
            data: requests
        });

    } catch (error) {
        console.error("Get Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch connection requests."
        });
    }
};
// Accept Connection Request
export const acceptConnectionRequest = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const { id } = req.params;

        const result = await updateConnectionRequestStatus(
            id,
            doctorId,
            "accepted"
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Pending connection request not found."
            });
        }

        // Notify patient
        await createNotification({
            userId: result.patientUserId,
            title: "Doctor Connection Accepted",
            message: `Dr. ${result.doctorName} has accepted your connection request.`,
            notificationType: "general"
        });

        return res.status(200).json({
            success: true,
            message: "Patient connection request accepted."
        });

    } catch (error) {
        console.error("Accept Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to accept request."
        });
    }
};

// Reject Connection Request
export const rejectConnectionRequest = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const { id } = req.params;

        const result = await updateConnectionRequestStatus(
            id,
            doctorId,
            "rejected"
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Pending connection request not found."
            });
        }

        // Notify patient
        await createNotification({
            userId: result.patientUserId,
            title: "Doctor Connection Request Update",
            message: `Dr. ${result.doctorName} has declined your connection request.`,
            notificationType: "general"
        });

        return res.status(200).json({
            success: true,
            message: "Patient connection request rejected."
        });

    } catch (error) {
        console.error("Reject Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject request."
        });
    }
};


// ACCEPT APPOINTMENT
export const acceptDoctorAppointment = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID"
            });
        }

        const updated = await updateDoctorAppointmentStatus(
            Number(id),
            doctorId,
            "confirmed"
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Pending appointment not found"
            });
        }

        // Notify patient
        await createNotification({
            userId: updated.patientUserId,
            title: "Appointment Confirmed",
            message: `Dr. ${updated.doctorName} has confirmed your appointment.`,
            notificationType: "appointment"
        });

        return res.status(200).json({
            success: true,
            message: "Appointment accepted and patient notified."
        });

    } catch (error) {
        console.error("Accept Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to accept appointment"
        });
    }
};


// REJECT APPOINTMENT
export const rejectDoctorAppointment = async (req, res) => {
    try {
        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID"
            });
        }

        const updated = await updateDoctorAppointmentStatus(
            Number(id),
            doctorId,
            "cancelled"
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Pending appointment not found"
            });
        }

        // Notify patient
        await createNotification({
            userId: updated.patientUserId,
            title: "Appointment Rejected",
            message: `Dr. ${updated.doctorName} has rejected your appointment.`,
            notificationType: "appointment"
        });

        return res.status(200).json({
            success: true,
            message: "Appointment rejected and patient notified."
        });

    } catch (error) {
        console.error("Reject Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject appointment"
        });
    }
};



// Global Search
export const searchDoctorData = async (req, res) => {
    try {
        const { q } = req.query;

        // Validate search query
        if (!q || !q.trim()) {
            return res.status(400).json({
                success: false,
                message: "Search query is required."
            });
        }

        if (q.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Enter at least 2 characters."
            });
        }

        const doctorId = await getLoggedInDoctorId(req, res);
        if (!doctorId) return;

        const results = await searchDoctorDataModel(
            doctorId,
            q.trim()
        );

        return res.status(200).json({
            success: true,
            message: "Search results fetched successfully.",
            data: results
        });

    } catch (error) {
        console.error("Doctor Global Search Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to search doctor data."
        });
    }
};
