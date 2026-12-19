
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Plus,
    RefreshCw,
    Clock,
    MapPin,
    UserRound,
    Pencil,
    Trash2,
    X,
    Calendar,
    BriefcaseMedical,
    Coffee,
    Users,
    AlertCircle
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

const EVENT_TYPES = [
    { value: "personal", label: "Personal", icon: Calendar },
    { value: "meeting", label: "Meeting", icon: Users },
    { value: "hospital_visit", label: "Hospital Visit", icon: BriefcaseMedical },
    { value: "break", label: "Break", icon: Coffee },
    { value: "conference", label: "Conference", icon: Users },
    { value: "leave", label: "Leave", icon: CalendarDays },
    { value: "other", label: "Other", icon: Calendar }
];

const pad = (value) => String(value).padStart(2, "0");

const toDateInput = (date) => {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toDateTimeInput = (date) => {
    return `${toDateInput(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const toMySQLDateTime = (value) => {
    return value ? value.replace("T", " ") + ":00" : "";
};

const formatTime = (value) => {
    if (!value) return "";

    const date = new Date(value.replace(" ", "T"));

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
};

const formatDate = (value) => {
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const getRange = (date, view) => {
    const start = new Date(date);
    const end = new Date(date);

    if (view === "day") {
        end.setDate(end.getDate() + 1);
    } else if (view === "week") {
        const day = start.getDay();
        start.setDate(start.getDate() - day);
        end.setTime(start.getTime());
        end.setDate(end.getDate() + 7);
    } else {
        start.setDate(1);
        end.setDate(1);
        end.setMonth(end.getMonth() + 1);
    }

    return {
        start: `${toDateInput(start)} 00:00:00`,
        end: `${toDateInput(end)} 00:00:00`
    };
};

const getEventColor = (type) => {
    const colors = {
        personal: "bg-purple-50 border-purple-300 text-purple-800 dark:bg-purple-950/40 dark:border-purple-800 dark:text-purple-200",
        meeting: "bg-indigo-50 border-indigo-300 text-indigo-800 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-200",
        hospital_visit: "bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200",
        break: "bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200",
        conference: "bg-cyan-50 border-cyan-300 text-cyan-800 dark:bg-cyan-950/40 dark:border-cyan-800 dark:text-cyan-200",
        leave: "bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200",
        other: "bg-slate-100 border-slate-300 text-slate-800 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200"
    };

    return colors[type] || colors.other;
};

function MySchedule() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [view, setView] = useState("day");

    const [appointments, setAppointments] = useState([]);
    const [events, setEvents] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    const [form, setForm] = useState({
        title: "",
        description: "",
        eventType: "personal",
        startDateTime: "",
        endDateTime: "",
        location: "",
        isAllDay: false
    });

    const cardStyle =
        "rounded-2xl border border-blue-50 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm transition-colors duration-300";

    const headingStyle =
        "font-bold text-[#092b65] dark:text-slate-100";

    const mutedStyle =
        "text-slate-500 dark:text-slate-400";

    const inputStyle =
        "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none transition placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50";

    const secondaryButtonStyle =
        "rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-700";

    const range = useMemo(
        () => getRange(selectedDate, view),
        [selectedDate, view]
    );

    const fetchSchedule = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/doctor-panel/schedule", {
                params: {
                    start: range.start,
                    end: range.end
                }
            });

            setAppointments(response.data.appointments || []);
            setEvents(response.data.events || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your schedule."
            );
        } finally {
            setLoading(false);
        }
    }, [range]);

    useEffect(() => {
        fetchSchedule();
    }, [fetchSchedule]);

    const allItems = useMemo(() => {
        const appointmentItems = appointments.map((item) => ({
            ...item,
            itemType: "appointment",
            start: item.start_datetime,
            end: item.end_datetime
        }));

        const eventItems = events.map((item) => ({
            ...item,
            itemType: "event",
            start: item.start_datetime,
            end: item.end_datetime
        }));

        return [...appointmentItems, ...eventItems].sort(
            (a, b) => new Date(a.start) - new Date(b.start)
        );
    }, [appointments, events]);

    const changeDate = (direction) => {
        const next = new Date(selectedDate);

        if (view === "day") {
            next.setDate(next.getDate() + direction);
        } else if (view === "week") {
            next.setDate(next.getDate() + direction * 7);
        } else {
            next.setMonth(next.getMonth() + direction);
        }

        setSelectedDate(next);
    };

    const openAddModal = () => {
        const start = new Date(selectedDate);
        start.setHours(9, 0, 0, 0);

        const end = new Date(start);
        end.setHours(end.getHours() + 1);

        setEditingEvent(null);

        setForm({
            title: "",
            description: "",
            eventType: "personal",
            startDateTime: toDateTimeInput(start),
            endDateTime: toDateTimeInput(end),
            location: "",
            isAllDay: false
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const openEditModal = (event) => {
        setEditingEvent(event);

        setForm({
            title: event.title || "",
            description: event.description || "",
            eventType: event.event_type || "personal",
            startDateTime: event.start_datetime?.replace(" ", "T").slice(0, 16) || "",
            endDateTime: event.end_datetime?.replace(" ", "T").slice(0, 16) || "",
            location: event.location || "",
            isAllDay: Boolean(event.is_all_day)
        });

        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const handleFormChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSaveEvent = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !form.title.trim() ||
            !form.startDateTime ||
            !form.endDateTime
        ) {
            setError("Please fill all required fields.");
            return;
        }

        if (
            new Date(form.endDateTime) <= new Date(form.startDateTime)
        ) {
            setError("End time must be after start time.");
            return;
        }

        const payload = {
            title: form.title.trim(),
            description: form.description,
            eventType: form.eventType,
            startDateTime: toMySQLDateTime(form.startDateTime),
            endDateTime: toMySQLDateTime(form.endDateTime),
            location: form.location,
            isAllDay: form.isAllDay
        };

        try {
            setSaving(true);

            if (editingEvent) {
                await api.put(
                    `/doctor-panel/schedule/events/${editingEvent.event_id}`,
                    payload
                );
            } else {
                await api.post(
                    "/doctor-panel/schedule/events",
                    payload
                );
            }

            setShowModal(false);

            setSuccess(
                editingEvent
                    ? "Event updated successfully."
                    : "Event created successfully."
            );

            await fetchSchedule();
        } catch (err) {
            const data = err.response?.data;

            if (err.response?.status === 409 && data?.conflicts) {
                const appointmentCount =
                    data.conflicts.appointments?.length || 0;

                const eventCount =
                    data.conflicts.events?.length || 0;

                setError(
                    `${data.message} Conflicting appointments: ${appointmentCount}. Other events: ${eventCount}. Resolve these conflicts before saving.`
                );
            } else {
                setError(
                    data?.message || "Unable to save event."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteEvent = async (eventId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this event?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await api.delete(
                `/doctor-panel/schedule/events/${eventId}`
            );

            setSuccess("Event deleted successfully.");

            await fetchSchedule();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete event."
            );
        }
    };

    const heading = useMemo(() => {
        if (view === "month") {
            return selectedDate.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric"
            });
        }

        if (view === "week") {
            const weekStart = new Date(range.start.replace(" ", "T"));
            const weekEnd = new Date(range.end.replace(" ", "T"));

            weekEnd.setDate(weekEnd.getDate() - 1);

            return `${formatDate(toDateInput(weekStart))} - ${formatDate(toDateInput(weekEnd))}`;
        }

        return selectedDate.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }, [selectedDate, view, range]);

    const todayAppointments = appointments.filter(
        (item) => item.appointment_status !== "cancelled"
    );

    const confirmedCount = todayAppointments.filter(
        (item) => item.appointment_status === "confirmed"
    ).length;

    const pendingCount = todayAppointments.filter(
        (item) => item.appointment_status === "pending"
    ).length;

    const eventCount = events.length;

    const renderItem = (item) => {
        if (item.itemType === "appointment") {
            return (
                <div
                    key={`appointment-${item.appointment_id}`}
                    className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 p-4 transition-colors"
                >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-blue-100 dark:bg-blue-900/60 p-2 text-[#092b65] dark:text-blue-300">
                                <UserRound size={20} />
                            </div>

                            <div>
                                <h4 className="font-bold text-[#092b65] dark:text-slate-100">
                                    {item.patient_name || "Patient"}
                                </h4>

                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                    Patient Appointment
                                </p>

                                {item.reason && (
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        {item.reason}
                                    </p>
                                )}
                            </div>
                        </div>

                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.appointment_status === "confirmed"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                    : item.appointment_status === "pending"
                                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                                        : item.appointment_status === "completed"
                                            ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                                            : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            }`}
                        >
                            {item.appointment_status}
                        </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                        <span className="flex items-center gap-1.5">
                            <Clock size={15} />
                            {formatTime(item.start)} - {formatTime(item.end)}
                        </span>

                        <span>
                            {item.duration_minutes || 30} minutes
                        </span>
                    </div>
                </div>
            );
        }

        return (
            <div
                key={`event-${item.event_id}`}
                className={`rounded-xl border p-4 transition-colors ${getEventColor(item.event_type)}`}
            >
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h4 className="font-bold">{item.title}</h4>

                        <p className="mt-1 text-sm capitalize opacity-80">
                            {item.event_type?.replace("_", " ")}
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-lg bg-white/80 dark:bg-slate-800/80 p-2 transition hover:bg-white dark:hover:bg-slate-700"
                            title="Edit event"
                        >
                            <Pencil size={16} />
                        </button>

                        <button
                            type="button"
                            onClick={() => handleDeleteEvent(item.event_id)}
                            className="rounded-lg bg-white/80 dark:bg-slate-800/80 p-2 text-rose-600 dark:text-rose-400 transition hover:bg-white dark:hover:bg-slate-700"
                            title="Delete event"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-sm opacity-80">
                    <span className="flex items-center gap-1.5">
                        <Clock size={15} />
                        {formatTime(item.start)} - {formatTime(item.end)}
                    </span>

                    {item.location && (
                        <span className="flex items-center gap-1.5">
                            <MapPin size={15} />
                            {item.location}
                        </span>
                    )}
                </div>

                {item.description && (
                    <p className="mt-2 text-sm opacity-80">
                        {item.description}
                    </p>
                )}
            </div>
        );
    };

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#092b65] dark:text-slate-100">
                            My Schedule
                        </h1>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Manage your appointments and daily activities.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={fetchSchedule}
                            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold ${secondaryButtonStyle}`}
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            onClick={openAddModal}
                            className="flex items-center gap-2 rounded-xl bg-[#092b65] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-700"
                        >
                            <Plus size={18} />
                            Add Event
                        </button>
                    </div>
                </div>

                {/* ALERTS */}
                {error && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-4 text-sm text-rose-700 dark:text-rose-300">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                        {success}
                    </div>
                )}

                {/* STATS */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className={`${cardStyle} p-5`}>
                        <p className={mutedStyle}>Appointments</p>
                        <h2 className="mt-2 text-3xl font-bold text-[#092b65] dark:text-slate-100">
                            {todayAppointments.length}
                        </h2>
                    </div>

                    <div className={`${cardStyle} p-5`}>
                        <p className={mutedStyle}>Confirmed</p>
                        <h2 className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                            {confirmedCount}
                        </h2>
                    </div>

                    <div className={`${cardStyle} p-5`}>
                        <p className={mutedStyle}>Pending</p>
                        <h2 className="mt-2 text-3xl font-bold text-amber-600 dark:text-amber-400">
                            {pendingCount}
                        </h2>
                    </div>

                    <div className={`${cardStyle} p-5`}>
                        <p className={mutedStyle}>Schedule Events</p>
                        <h2 className="mt-2 text-3xl font-bold text-purple-600 dark:text-purple-400">
                            {eventCount}
                        </h2>
                    </div>
                </div>

                {/* CALENDAR TOOLBAR */}
                <div className={`${cardStyle} p-4`}>
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => changeDate(-1)}
                                className={`p-2 ${secondaryButtonStyle}`}
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <button
                                onClick={() => changeDate(1)}
                                className={`p-2 ${secondaryButtonStyle}`}
                            >
                                <ChevronRight size={18} />
                            </button>

                            <button
                                onClick={() => setSelectedDate(new Date())}
                                className={`px-4 py-2 text-sm font-semibold ${secondaryButtonStyle}`}
                            >
                                Today
                            </button>

                            <h2 className="ml-1 text-base font-bold text-[#092b65] dark:text-slate-100">
                                {heading}
                            </h2>
                        </div>

                        <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                            {["day", "week", "month"].map((item) => (
                                <button
                                    key={item}
                                    onClick={() => setView(item)}
                                    className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                                        view === item
                                            ? "bg-[#092b65] text-white shadow-sm dark:bg-blue-600"
                                            : "text-slate-600 dark:text-slate-300 hover:text-[#092b65] dark:hover:text-white"
                                    }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* SCHEDULE LIST */}
                <div className={`${cardStyle} p-5`}>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                                Schedule Timeline
                            </h2>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Appointments and personal activities
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                                Appointments
                            </span>

                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-purple-500" />
                                Personal Events
                            </span>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-16 text-slate-500 dark:text-slate-400">
                            <RefreshCw className="mr-2 animate-spin" size={20} />
                            Loading schedule...
                        </div>
                    ) : allItems.length === 0 ? (
                        <div className="py-16 text-center">
                            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#092b65] dark:text-blue-300">
                                <CalendarDays size={28} />
                            </div>

                            <h3 className="font-bold text-slate-700 dark:text-slate-200">
                                No schedule found
                            </h3>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                No appointments or events for this period.
                            </p>

                            <button
                                onClick={openAddModal}
                                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#092b65] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-700"
                            >
                                <Plus size={16} />
                                Add Personal Event
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {allItems.map((item) => (
                                <div key={`${item.itemType}-${item.appointment_id || item.event_id}`}>
                                    {view !== "day" && (
                                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                            {formatDate(String(item.start).slice(0, 10))}
                                        </p>
                                    )}

                                    {renderItem(item)}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ADD / EDIT EVENT MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
                    <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl">

                        {/* MODAL HEADER */}
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 p-5">
                            <div>
                                <h2 className="text-xl font-bold text-[#092b65] dark:text-slate-100">
                                    {editingEvent ? "Edit Event" : "Add Schedule Event"}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Add your personal activities to the calendar.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                className="rounded-lg p-2 text-slate-500 dark:text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* MODAL FORM */}
                        <form onSubmit={handleSaveEvent} className="space-y-4 p-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    Event Title *
                                </label>

                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleFormChange}
                                    maxLength={150}
                                    required
                                    placeholder="e.g. Hospital Meeting"
                                    className={inputStyle}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    Event Type *
                                </label>

                                <select
                                    name="eventType"
                                    value={form.eventType}
                                    onChange={handleFormChange}
                                    className={inputStyle}
                                >
                                    {EVENT_TYPES.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                        Start Date & Time *
                                    </label>

                                    <input
                                        type="datetime-local"
                                        name="startDateTime"
                                        value={form.startDateTime}
                                        onChange={handleFormChange}
                                        required
                                        className={inputStyle}
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                        End Date & Time *
                                    </label>

                                    <input
                                        type="datetime-local"
                                        name="endDateTime"
                                        value={form.endDateTime}
                                        onChange={handleFormChange}
                                        required
                                        className={inputStyle}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    Location
                                </label>

                                <input
                                    name="location"
                                    value={form.location}
                                    onChange={handleFormChange}
                                    placeholder="Optional location"
                                    className={inputStyle}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleFormChange}
                                    rows={3}
                                    placeholder="Add event details..."
                                    className={`${inputStyle} resize-none`}
                                />
                            </div>

                            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    name="isAllDay"
                                    checked={form.isAllDay}
                                    onChange={handleFormChange}
                                    className="h-4 w-4 accent-[#092b65]"
                                />
                                All-day event
                            </label>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 dark:border-slate-700 pt-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className={`px-5 py-3 text-sm font-semibold ${secondaryButtonStyle}`}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-[#092b65] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingEvent
                                            ? "Update Event"
                                            : "Save Event"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DoctorLayout>
    );
}

export default MySchedule;
