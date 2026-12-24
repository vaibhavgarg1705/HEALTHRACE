
import {
    getPatientAppointments,
    createAppointment,
    cancelAppointment,
    rescheduleAppointment
} from "../../models/patient/appointmentModel.js";

import { createNotification } from "../../models/doctor/doctorNotificationModel.js";


// VALIDATE DATE FORMAT AND ACTUAL DATE
const isValidDate = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    if (Number.isNaN(parsedDate.getTime())) {
        return false;
    }

    return parsedDate.toISOString().slice(0, 10) === date;
};


// CHECK WHETHER DATE IS TODAY OR FUTURE
const isFutureOrToday = (date) => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    const todayString = `${year}-${month}-${day}`;

    return date >= todayString;
};


// VALIDATE TIME
const isValidTime = (time) => {
    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(time || "")) {
        return false;
    }

    const [hours, minutes, seconds = "00"] = time.split(":");

    return (
        Number(hours) >= 0 &&
        Number(hours) <= 23 &&
        Number(minutes) >= 0 &&
        Number(minutes) <= 59 &&
        Number(seconds) >= 0 &&
        Number(seconds) <= 59
    );
};


// GET ALL PATIENT APPOINTMENTS
export const fetchPatientAppointments = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access appointments"
            });
        }

        const appointments = await getPatientAppointments(
            req.user.userId
        );

        return res.status(200).json({
            success: true,
            message: "Appointments fetched successfully",
            totalAppointments: appointments.length,
            appointments
        });

    } catch (error) {
        console.error("Fetch Appointments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// BOOK APPOINTMENT
export const bookAppointment = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can book appointments"
            });
        }

        const { doctorId, date, time, reason } = req.body;

        if (!doctorId || !date || !time) {
            return res.status(400).json({
                success: false,
                message: "Doctor, date and time are required"
            });
        }

        if (
            !Number.isInteger(Number(doctorId)) ||
            Number(doctorId) <= 0 ||
            !isValidDate(date) ||
            !isFutureOrToday(date) ||
            !isValidTime(time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid doctor, future date and time"
            });
        }

        const appointment = await createAppointment(
            req.user.userId,
            doctorId,
            date,
            time,
            reason
        );

        // Notify doctor about new appointment
        await createNotification({
            userId: appointment.doctorUserId,
            title: "New Appointment Request",
            message: `${appointment.patientName} has booked an appointment for ${date} at ${time}.`,
            notificationType: "appointment"
        });

        return res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            appointmentId: appointment.appointmentId
        });

    } catch (error) {
        if (error.message === "PATIENT_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Patient profile not found"
            });
        }

        if (error.message === "DOCTOR_NOT_AVAILABLE") {
            return res.status(404).json({
                success: false,
                message: "Doctor not found or not verified"
            });
        }

        console.error("Book Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// CANCEL APPOINTMENT
export const cancelPatientAppointment = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can cancel appointments"
            });
        }

        const { appointmentId } = req.params;

        if (
            !Number.isInteger(Number(appointmentId)) ||
            Number(appointmentId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID"
            });
        }

        const affectedRows = await cancelAppointment(
            appointmentId,
            req.user.userId
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found or cannot be cancelled"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully"
        });

    } catch (error) {
        console.error("Cancel Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// RESCHEDULE APPOINTMENT
export const reschedulePatientAppointment = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can reschedule appointments"
            });
        }

        const { appointmentId } = req.params;
        const { date, time } = req.body;

        // VALIDATE APPOINTMENT ID
        if (
            !Number.isInteger(Number(appointmentId)) ||
            Number(appointmentId) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID"
            });
        }

        // VALIDATE NEW DATE AND TIME
        if (
            !isValidDate(date) ||
            !isFutureOrToday(date) ||
            !isValidTime(time)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid future date and time"
            });
        }

        const affectedRows = await rescheduleAppointment(
            appointmentId,
            req.user.userId,
            date,
            time
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found or cannot be rescheduled"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Appointment rescheduled successfully"
        });

    } catch (error) {
        console.error("Reschedule Appointment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
