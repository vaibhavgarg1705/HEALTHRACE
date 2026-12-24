
import { getDoctorIdByUserId } from "../../models/doctor/doctorModel.js";

import {
    getDoctorAppointments,
    getAppointmentById,
    updateAppointmentStatus
} from "../../models/doctor/appointmentModel.js";

import { createNotification } from "../../models/doctor/doctorNotificationModel.js";


// GET DOCTOR APPOINTMENTS
export const fetchDoctorAppointments = async (req, res) => {
    try {
        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found."
            });
        }

        const appointments = await getDoctorAppointments(
            doctor.doctor_id
        );

        return res.status(200).json({
            success: true,
            appointments
        });

    } catch (error) {
        console.error("Fetch Doctor Appointments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch appointments."
        });
    }
};


// UPDATE APPOINTMENT STATUS
export const changeAppointmentStatus = async (req, res) => {
    console.log("BHAI CONTROLLER HIT HO GAYA!");
    try {
        console.log("CHANGE APPOINTMENT STATUS API CALLED");

        const { appointmentId } = req.params;
        const { status } = req.body;

        console.log("Received:", { appointmentId, status });

        const allowedStatuses = [
            "confirmed",
            "cancelled",
            "completed"
        ];

        if (
            !appointmentId ||
            !Number.isInteger(Number(appointmentId)) ||
            Number(appointmentId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment status."
            });
        }

        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found."
            });
        }

        const appointment = await getAppointmentById(
            appointmentId,
            doctor.doctor_id
        );

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found."
            });
        }

        console.log("Appointment fetched:", appointment);

        const currentStatus = appointment.appointment_status;

        // Only pending appointments can be accepted or rejected.
        if (
            ["confirmed", "cancelled"].includes(status) &&
            currentStatus !== "pending"
        ) {
            return res.status(400).json({
                success: false,
                message: "Only pending appointments can be accepted or rejected."
            });
        }

        // Only confirmed appointments can be completed.
        if (
            status === "completed" &&
            currentStatus !== "confirmed"
        ) {
            return res.status(400).json({
                success: false,
                message: "Only confirmed appointments can be completed."
            });
        }

        // Only confirmed or pending appointments can be cancelled.
        if (
            status === "cancelled" &&
            !["pending", "confirmed"].includes(currentStatus)
        ) {
            return res.status(400).json({
                success: false,
                message: "This appointment cannot be cancelled."
            });
        }

        const updated = await updateAppointmentStatus(
            appointmentId,
            doctor.doctor_id,
            status
        );

        if (!updated) {
            return res.status(400).json({
                success: false,
                message: "Appointment status could not be updated."
            });
        }

        console.log("Appointment status updated:", status);

        // SEND NOTIFICATION TO PATIENT
        if (status === "confirmed" || status === "cancelled") {

            console.log("Appointment notification details:", {
                patientUserId: appointment.patient_user_id,
                doctorName: appointment.doctor_name,
                status
            });

            const notificationId = await createNotification({
                userId: appointment.patient_user_id,
                title: status === "confirmed"
                    ? "Appointment Confirmed"
                    : "Appointment Rejected",

                message: status === "confirmed"
                    ? `Dr. ${appointment.doctor_name} has confirmed your appointment.`
                    : `Dr. ${appointment.doctor_name} has rejected your appointment.`,

                notificationType: "appointment"
            });

            console.log("Notification created:", notificationId);
        }

        return res.status(200).json({
            success: true,
            message: `Appointment ${status} successfully.`,
            status
        });

    } catch (error) {
        console.error("Update Appointment Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update appointment status."
        });
    }
};
