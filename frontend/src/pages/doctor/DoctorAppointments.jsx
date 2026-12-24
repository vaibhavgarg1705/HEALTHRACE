
import React, { useEffect, useMemo, useState } from "react";

import {
    CalendarDays,
    Clock,
    Users,
    Search,
    RefreshCw,
    Mail,
    Phone,
    Hash,
    Check,
    X,
    Eye,
    CheckCircle,
    XCircle,
    Loader2,
    AlertCircle,
    ClipboardList
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    // COMMON DARK MODE STYLES
    const cardStyle =
        "rounded-2xl border border-blue-50 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm transition-colors duration-300";

    const mutedStyle = "text-gray-500 dark:text-slate-400";

    const inputStyle =
        "w-full rounded-xl border border-gray-100 dark:border-slate-600 bg-[#f5faff] dark:bg-slate-900 py-3 px-4 text-sm text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900";

    // FETCH APPOINTMENTS
    const fetchAppointments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/doctor-panel/appointments");

            setAppointments(
                response.data.appointments ??
                response.data.data ??
                []
            );

        } catch (err) {
            console.error("Fetch Appointments Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load appointments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    // GET APPOINTMENT DATE AND TIME
    const getAppointmentDateTime = (appointment) => {
        if (!appointment?.appointment_date || !appointment?.appointment_time) {
            return null;
        }

        const dateValue = String(appointment.appointment_date).slice(0, 10);
        const timeValue = String(appointment.appointment_time).slice(0, 8);

        const [year, month, day] = dateValue.split("-").map(Number);
        const [hours, minutes, seconds = 0] = timeValue.split(":").map(Number);

        const date = new Date(
            year,
            month - 1,
            day,
            hours,
            minutes,
            seconds
        );

        return Number.isNaN(date.getTime()) ? null : date;
    };

    // CHECK WHETHER APPOINTMENT TIME HAS PASSED
    const isAppointmentTimePassed = (appointment) => {
        const appointmentDateTime = getAppointmentDateTime(appointment);

        return appointmentDateTime
            ? new Date() >= appointmentDateTime
            : false;
    };

    // CHECK SAME DAY
    const isSameDay = (date1, date2) => {
        return (
            date1.getFullYear() === date2.getFullYear() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getDate() === date2.getDate()
        );
    };

    // CHECK PREVIOUS APPOINTMENT DAY
    const isPreviousDay = (date) => {
        const now = new Date();

        const appointmentDay = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        );

        const today = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );

        return appointmentDay < today;
    };

    // CHECK UPCOMING APPOINTMENT DAY
    const isUpcomingDay = (date) => {
        const now = new Date();

        const appointmentDay = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        );

        const today = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );

        return appointmentDay > today;
    };

    // UPDATE APPOINTMENT STATUS
    const handleStatusUpdate = async (appointmentId, status) => {
        console.log("ACCEPT CLICKED:", appointmentId, status);
        const messages = {
            confirmed: "Accept this appointment?",
            cancelled: "Are you sure you want to reject/cancel this appointment?",
            completed: "Mark this appointment as completed?"
        };

        // FRONTEND TIME VALIDATION
        if (status === "completed") {
            const appointment = appointments.find(
                (a) => a.appointment_id === appointmentId
            );

            if (!appointment || !isAppointmentTimePassed(appointment)) {
                window.alert(
                    "You can complete this appointment only after its scheduled date and time."
                );
                return;
            }
        }

        if (!window.confirm(messages[status])) return;

        try {
            setUpdatingId(appointmentId);

            await api.patch(
                `/doctor-panel/appointments/${appointmentId}/status`,
                { status }
            );

            await fetchAppointments();

            setSelectedAppointment((current) => {
                if (!current || current.appointment_id !== appointmentId) {
                    return current;
                }

                return {
                    ...current,
                    appointment_status: status
                };
            });

        } catch (err) {
            console.error("Update Appointment Error:", err);

            window.alert(
                err.response?.data?.message ||
                "Unable to update appointment status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // DATE FORMAT
    const formatDate = (date) => {
        if (!date) return "Not available";

        const value = String(date).slice(0, 10);
        const parts = value.split("-");

        if (parts.length === 3) {
            const parsedDate = new Date(
                Number(parts[0]),
                Number(parts[1]) - 1,
                Number(parts[2])
            );

            if (Number.isNaN(parsedDate.getTime())) {
                return "Not available";
            }

            return parsedDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
        }

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // TIME FORMAT
    const formatTime = (time) => {
        if (!time) return "Not available";

        const value = String(time);
        const [hours, minutes] = value.split(":");

        if (hours === undefined || minutes === undefined) {
            return value;
        }

        const date = new Date();
        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    // INITIALS
    const getInitials = (name = "") => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase();
    };

    // STATUS STYLE
    const getStatusStyle = (status) => {
        const styles = {
            pending:
                "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
            confirmed:
                "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
            cancelled:
                "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
            completed:
                "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
        };

        return styles[status] ||
            "bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300";
    };

    // FILTER COUNTS
    const counts = useMemo(() => ({
        all: appointments.length,

        pending: appointments.filter(
            (a) => a.appointment_status === "pending"
        ).length,

        confirmed: appointments.filter(
            (a) => a.appointment_status === "confirmed"
        ).length,

        completed: appointments.filter(
            (a) => a.appointment_status === "completed"
        ).length,

        cancelled: appointments.filter(
            (a) => a.appointment_status === "cancelled"
        ).length
    }), [appointments]);

    // APPOINTMENT CATEGORY COUNTS
    const appointmentCounts = useMemo(() => {
        const now = new Date();

        return {
            today: appointments.filter((a) => {
                const date = getAppointmentDateTime(a);
                return date && isSameDay(date, now);
            }).length,

            previous: appointments.filter((a) => {
                const date = getAppointmentDateTime(a);
                return date && isPreviousDay(date);
            }).length,

            upcoming: appointments.filter((a) => {
                const date = getAppointmentDateTime(a);
                return date && isUpcomingDay(date);
            }).length,

            completed: counts.completed
        };
    }, [appointments, counts.completed]);

    // SEARCH + FILTER
    const filteredAppointments = useMemo(() => {
        const value = search.toLowerCase().trim();

        return appointments.filter((appointment) => {
            const matchesFilter =
                activeFilter === "all" ||
                appointment.appointment_status === activeFilter;

            const matchesSearch = [
                appointment.patient_name,
                appointment.health_id,
                appointment.patient_email,
                appointment.patient_phone,
                appointment.reason,
                appointment.appointment_id
            ].some((field) =>
                String(field || "").toLowerCase().includes(value)
            );

            return matchesFilter && matchesSearch;
        });
    }, [appointments, search, activeFilter]);

    const filters = [
        { key: "all", label: "All" },
        { key: "pending", label: "Pending" },
        { key: "confirmed", label: "Confirmed" },
        { key: "completed", label: "Completed" },
        { key: "cancelled", label: "Cancelled" }
    ];

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* PAGE HEADER */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[#092b65] dark:text-slate-100">
                            Appointments
                        </h1>

                        <p className={`mt-1 text-sm ${mutedStyle}`}>
                            Manage patient appointments and consultation schedules.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchAppointments}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                        <RefreshCw
                            size={18}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* SUMMARY CARDS */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <SummaryCard
                        title="Today's Appointments"
                        value={appointmentCounts.today}
                        icon={<CalendarDays size={24} />}
                        color="blue"
                    />

                    <SummaryCard
                        title="Previous Appointments"
                        value={appointmentCounts.previous}
                        icon={<Clock size={24} />}
                        color="purple"
                    />

                    <SummaryCard
                        title="Upcoming Appointments"
                        value={appointmentCounts.upcoming}
                        icon={<CalendarDays size={24} />}
                        color="yellow"
                    />

                    <SummaryCard
                        title="Completed Appointments"
                        value={appointmentCounts.completed}
                        icon={<CheckCircle size={24} />}
                        color="green"
                    />

                </div>

                {/* SEARCH AND FILTERS */}
                <div className={`${cardStyle} space-y-4 p-4`}>
                    <div className="relative">
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search patient name, Health ID, phone or reason..."
                            className={`${inputStyle} pl-11`}
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {filters.map((filter) => (
                            <button
                                key={filter.key}
                                type="button"
                                onClick={() => setActiveFilter(filter.key)}
                                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${activeFilter === filter.key
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "bg-[#f5faff] text-gray-600 hover:bg-blue-50 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                                    }`}
                            >
                                {filter.label}

                                <span className="ml-2 opacity-80">
                                    {counts[filter.key]}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* APPOINTMENT LIST */}
                <div>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                            Patient Appointments
                        </h2>

                        <span className={`text-sm ${mutedStyle}`}>
                            {loading
                                ? "Loading..."
                                : `${filteredAppointments.length} Appointments`
                            }
                        </span>
                    </div>

                    {/* LOADING */}
                    {loading && (
                        <div className={`${cardStyle} flex min-h-64 flex-col items-center justify-center gap-3 p-10`}>
                            <Loader2
                                size={32}
                                className="animate-spin text-blue-600"
                            />

                            <p className={`text-sm ${mutedStyle}`}>
                                Loading appointments...
                            </p>
                        </div>
                    )}

                    {/* ERROR */}
                    {!loading && error && (
                        <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center dark:border-red-900/50 dark:bg-red-950/30">
                            <AlertCircle
                                size={35}
                                className="mx-auto mb-3 text-red-500"
                            />

                            <h3 className="font-semibold text-red-700 dark:text-red-300">
                                Something went wrong
                            </h3>

                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>

                            <button
                                onClick={fetchAppointments}
                                className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* CARDS */}
                    {!loading && !error && (
                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                            {filteredAppointments.map((appointment) => {
                                const status = appointment.appointment_status;

                                const isUpdating =
                                    updatingId === appointment.appointment_id;

                                const canComplete =
                                    isAppointmentTimePassed(appointment);

                                return (
                                    <div
                                        key={appointment.appointment_id}
                                        className={`${cardStyle} p-5 transition hover:border-blue-100 hover:shadow-md dark:hover:border-slate-600`}
                                    >
                                        {/* PATIENT HEADER */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-lg font-bold text-blue-600 dark:bg-blue-900/50 dark:text-blue-300">
                                                    {getInitials(appointment.patient_name)}
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="truncate font-bold text-[#092b65] dark:text-slate-100">
                                                        {appointment.patient_name || "Patient"}
                                                    </h3>

                                                    <p className="mt-1 text-sm text-blue-600 dark:text-blue-400">
                                                        Appointment #{appointment.appointment_id}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(status)}`}>
                                                {status}
                                            </span>
                                        </div>

                                        {/* DATE AND TIME */}
                                        <div className="mt-5 grid grid-cols-2 gap-3">
                                            <div className="rounded-xl bg-[#f5faff] p-3 dark:bg-slate-900">
                                                <div className={`flex items-center gap-2 text-xs ${mutedStyle}`}>
                                                    <CalendarDays size={15} />
                                                    Appointment Date
                                                </div>

                                                <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                    {formatDate(appointment.appointment_date)}
                                                </p>
                                            </div>

                                            <div className="rounded-xl bg-[#f5faff] p-3 dark:bg-slate-900">
                                                <div className={`flex items-center gap-2 text-xs ${mutedStyle}`}>
                                                    <Clock size={15} />
                                                    Appointment Time
                                                </div>

                                                <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                    {formatTime(appointment.appointment_time)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* REASON */}
                                        <div className="mt-3 rounded-xl bg-[#f5faff] p-3 dark:bg-slate-900">
                                            <p className={`text-xs ${mutedStyle}`}>
                                                Appointment Reason
                                            </p>

                                            <p className="mt-1 text-sm font-medium text-[#092b65] dark:text-slate-200">
                                                {appointment.reason || "No reason provided"}
                                            </p>
                                        </div>

                                        {/* ACTIONS */}
                                        <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4 dark:border-slate-700">

                                            <button
                                                type="button"
                                                onClick={() => setSelectedAppointment(appointment)}
                                                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200 px-3 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-950/40"
                                            >
                                                <Eye size={16} />
                                                Details
                                            </button>

                                            {status === "pending" && (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={isUpdating}
                                                        onClick={() => handleStatusUpdate(
                                                            appointment.appointment_id,
                                                            "confirmed"
                                                        )}
                                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        {isUpdating
                                                            ? <Loader2 size={16} className="animate-spin" />
                                                            : <Check size={16} />
                                                        }
                                                        Accept
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={isUpdating}
                                                        onClick={() => handleStatusUpdate(
                                                            appointment.appointment_id,
                                                            "cancelled"
                                                        )}
                                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/70"
                                                    >
                                                        <X size={16} />
                                                        Reject
                                                    </button>
                                                </>
                                            )}

                                            {status === "confirmed" && (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={isUpdating || !canComplete}
                                                        onClick={() => handleStatusUpdate(
                                                            appointment.appointment_id,
                                                            "completed"
                                                        )}
                                                        title={
                                                            !canComplete
                                                                ? "This appointment can only be completed after its scheduled time."
                                                                : "Mark appointment as completed"
                                                        }
                                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {isUpdating
                                                            ? <Loader2 size={16} className="animate-spin" />
                                                            : <CheckCircle size={16} />
                                                        }

                                                        {canComplete ? "Complete" : "Not Yet"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={isUpdating}
                                                        onClick={() => handleStatusUpdate(
                                                            appointment.appointment_id,
                                                            "cancelled"
                                                        )}
                                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950/70"
                                                    >
                                                        <XCircle size={16} />
                                                        Cancel
                                                    </button>
                                                </>
                                            )}
                                        </div>

                                        {/* COMPLETION TIME MESSAGE */}
                                        {status === "confirmed" && !canComplete && (
                                            <p className="mt-3 text-xs text-orange-600 dark:text-orange-400">
                                                <Clock size={13} className="mr-1 inline" />
                                                Complete option will be available after the scheduled appointment time.
                                            </p>
                                        )}
                                    </div>
                                );
                            })}

                            {/* EMPTY STATE */}
                            {filteredAppointments.length === 0 && (
                                <div className={`${cardStyle} p-10 text-center xl:col-span-2`}>
                                    <ClipboardList
                                        size={42}
                                        className="mx-auto mb-3 text-gray-300 dark:text-slate-600"
                                    />

                                    <h3 className="font-semibold text-[#092b65] dark:text-slate-100">
                                        No appointments found
                                    </h3>

                                    <p className={`mt-2 text-sm ${mutedStyle}`}>
                                        {appointments.length === 0
                                            ? "Patient appointments will appear here when they book an appointment with you."
                                            : "Try changing your search or selected status filter."
                                        }
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* APPOINTMENT DETAILS MODAL */}
                {selectedAppointment && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                        onClick={() => setSelectedAppointment(null)}
                    >
                        <div
                            className="w-full max-w-md overflow-hidden rounded-2xl border border-transparent bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* MODAL HEADER */}
                            <div className="flex items-center justify-between bg-[#092b65] px-5 py-4">
                                <div>
                                    <h2 className="text-lg font-bold text-white">
                                        Appointment Details
                                    </h2>

                                    <p className="mt-1 text-xs text-blue-100">
                                        Appointment #{selectedAppointment.appointment_id}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedAppointment(null)}
                                    className="rounded-lg p-2 text-white transition hover:bg-white/10"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* MODAL BODY */}
                            <div className="space-y-5 p-6">
                                <div className="flex flex-col items-center text-center">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100 text-2xl font-bold text-[#092b65] dark:bg-blue-900/50 dark:text-blue-300">
                                        {getInitials(selectedAppointment.patient_name)}
                                    </div>

                                    <h3 className="mt-3 text-xl font-bold text-[#092b65] dark:text-slate-100">
                                        {selectedAppointment.patient_name}
                                    </h3>

                                    <span className={`mt-2 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(selectedAppointment.appointment_status)}`}>
                                        {selectedAppointment.appointment_status}
                                    </span>
                                </div>

                                <div className="space-y-4">
                                    <DetailRow
                                        icon={<Hash size={18} />}
                                        label="Health ID"
                                        value={selectedAppointment.health_id}
                                    />

                                    <DetailRow
                                        icon={<Mail size={18} />}
                                        label="Email"
                                        value={selectedAppointment.patient_email}
                                    />

                                    <DetailRow
                                        icon={<Phone size={18} />}
                                        label="Phone"
                                        value={selectedAppointment.patient_phone}
                                    />

                                    <DetailRow
                                        icon={<CalendarDays size={18} />}
                                        label="Appointment Date"
                                        value={formatDate(selectedAppointment.appointment_date)}
                                    />

                                    <DetailRow
                                        icon={<Clock size={18} />}
                                        label="Appointment Time"
                                        value={formatTime(selectedAppointment.appointment_time)}
                                    />

                                    <DetailRow
                                        icon={<ClipboardList size={18} />}
                                        label="Reason"
                                        value={selectedAppointment.reason}
                                    />

                                    <DetailRow
                                        icon={<ClipboardList size={18} />}
                                        label="Doctor Notes"
                                        value={selectedAppointment.notes}
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedAppointment(null)}
                                    className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DoctorLayout>
    );
}

// SUMMARY CARD COMPONENT
function SummaryCard({ title, value, icon, color }) {
    const colors = {
        blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300",
        yellow: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-300",
        green: "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-300",
        purple: "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-300"
    };

    return (
        <div className="flex items-center gap-4 rounded-2xl border border-blue-50 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800">
            <div className={`rounded-xl p-3 ${colors[color]}`}>
                {icon}
            </div>

            <div>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                    {title}
                </p>

                <h2 className="mt-1 text-2xl font-bold text-[#092b65] dark:text-slate-100">
                    {value}
                </h2>
            </div>
        </div>
    );
}

// DETAIL ROW COMPONENT
function DetailRow({ icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0 text-blue-500 dark:text-blue-400">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-slate-400">
                    {label}
                </p>

                <p className="wrap-break-word font-semibold text-[#092b65] dark:text-slate-100">
                    {value || "Not available"}
                </p>
            </div>
        </div>
    );
}

export default DoctorAppointments;
