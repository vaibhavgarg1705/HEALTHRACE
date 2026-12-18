
import {
    getDoctorIdByUserId,
    getDoctorAppointments,
    getDoctorScheduleEvents,
    getScheduleConflicts,
    createScheduleEvent,
    getScheduleEventById,
    updateScheduleEvent,
    deleteScheduleEvent
} from "../../models/doctor/doctorScheduleModel.js";

const EVENT_TYPES = [
    "personal",
    "meeting",
    "hospital_visit",
    "break",
    "conference",
    "leave",
    "other"
];

const getDoctor = async (req) => {
    const doctor = await getDoctorIdByUserId(req.user.userId);
    return doctor?.doctor_id || null;
};

const isValidDateTime = (value) => {
    if (typeof value !== "string") return false;

    const date = new Date(value.replace(" ", "T"));

    return !Number.isNaN(date.getTime());
};

const isValidEventData = (body) => {
    const {
        title,
        eventType,
        startDateTime,
        endDateTime
    } = body;

    if (!title || !title.trim()) {
        return "Event title is required.";
    }

    if (title.trim().length > 150) {
        return "Event title cannot exceed 150 characters.";
    }

    if (!EVENT_TYPES.includes(eventType || "personal")) {
        return "Invalid event type.";
    }

    if (
        !isValidDateTime(startDateTime) ||
        !isValidDateTime(endDateTime)
    ) {
        return "Valid start and end date/time are required.";
    }

    if (
        new Date(endDateTime.replace(" ", "T")) <=
        new Date(startDateTime.replace(" ", "T"))
    ) {
        return "End time must be after start time.";
    }

    return null;
};


// GET /api/doctor-panel/schedule
export const getMySchedule = async (req, res) => {
    try {
        const doctorId = await getDoctor(req);

        if (!doctorId) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found."
            });
        }

        const { start, end } = req.query;

        if (!isValidDateTime(start) || !isValidDateTime(end)) {
            return res.status(400).json({
                success: false,
                message: "Valid start and end date/time are required."
            });
        }

        if (
            new Date(end.replace(" ", "T")) <=
            new Date(start.replace(" ", "T"))
        ) {
            return res.status(400).json({
                success: false,
                message: "End date must be after start date."
            });
        }

        const [appointments, events] = await Promise.all([
            getDoctorAppointments(doctorId, start, end),
            getDoctorScheduleEvents(doctorId, start, end)
        ]);

        return res.status(200).json({
            success: true,
            appointments,
            events
        });
    } catch (error) {
        console.error("Get schedule error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch schedule."
        });
    }
};


// POST /api/doctor-panel/schedule/events
export const addScheduleEvent = async (req, res) => {
    try {
        const doctorId = await getDoctor(req);

        if (!doctorId) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found."
            });
        }

        const validationError = isValidEventData(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            title,
            description,
            eventType,
            startDateTime,
            endDateTime,
            location,
            isAllDay
        } = req.body;

        const conflicts = await getScheduleConflicts(
            doctorId,
            startDateTime,
            endDateTime
        );

        if (
            conflicts.appointments.length > 0 ||
            conflicts.events.length > 0
        ) {
            return res.status(409).json({
                success: false,
                message: "This event conflicts with your existing schedule.",
                conflicts
            });
        }

        const eventId = await createScheduleEvent({
            doctorId,
            title: title.trim(),
            description,
            eventType: eventType || "personal",
            startDateTime,
            endDateTime,
            location,
            isAllDay
        });

        return res.status(201).json({
            success: true,
            message: "Schedule event created successfully.",
            eventId
        });
    } catch (error) {
        console.error("Add schedule event error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create schedule event."
        });
    }
};


// PUT /api/doctor-panel/schedule/events/:eventId
export const editScheduleEvent = async (req, res) => {
    try {
        const doctorId = await getDoctor(req);

        if (!doctorId) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found."
            });
        }

        const eventId = Number(req.params.eventId);

        if (!Number.isInteger(eventId) || eventId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        const existingEvent = await getScheduleEventById(
            eventId,
            doctorId
        );

        if (!existingEvent) {
            return res.status(404).json({
                success: false,
                message: "Schedule event not found."
            });
        }

        const validationError = isValidEventData(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const {
            title,
            description,
            eventType,
            startDateTime,
            endDateTime,
            location,
            isAllDay
        } = req.body;

        const conflicts = await getScheduleConflicts(
            doctorId,
            startDateTime,
            endDateTime,
            eventId
        );

        if (
            conflicts.appointments.length > 0 ||
            conflicts.events.length > 0
        ) {
            return res.status(409).json({
                success: false,
                message: "Updated event conflicts with your existing schedule.",
                conflicts
            });
        }

        await updateScheduleEvent(eventId, doctorId, {
            title: title.trim(),
            description,
            eventType,
            startDateTime,
            endDateTime,
            location,
            isAllDay
        });

        return res.status(200).json({
            success: true,
            message: "Schedule event updated successfully."
        });
    } catch (error) {
        console.error("Edit schedule event error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update schedule event."
        });
    }
};


// DELETE /api/doctor-panel/schedule/events/:eventId
export const removeScheduleEvent = async (req, res) => {
    try {
        const doctorId = await getDoctor(req);

        if (!doctorId) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found."
            });
        }

        const eventId = Number(req.params.eventId);

        if (!Number.isInteger(eventId) || eventId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID."
            });
        }

        const deleted = await deleteScheduleEvent(
            eventId,
            doctorId
        );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Schedule event not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Schedule event deleted successfully."
        });
    } catch (error) {
        console.error("Delete schedule event error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete schedule event."
        });
    }
};
