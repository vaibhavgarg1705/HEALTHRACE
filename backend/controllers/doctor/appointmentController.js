import { getDoctorIdByUserId } from "../../models/doctor/doctorModel.js";

import {
    getDoctorAppointments,
    getAppointmentById,
    updateAppointmentStatus
} from "../../models/doctor/appointmentModel.js";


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
    try {
        const { appointmentId } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "confirmed",
            "cancelled",
            "completed"
        ];

        if (!appointmentId || !Number.isInteger(Number(appointmentId))) {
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
        if (status === "completed" && currentStatus !== "confirmed") {
            return res.status(400).json({
                success: false,
                message: "Only confirmed appointments can be completed."
            });
        }

        // Only confirmed appointments can be cancelled.
        if (status === "cancelled" && currentStatus !== "pending" && currentStatus !== "confirmed") {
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