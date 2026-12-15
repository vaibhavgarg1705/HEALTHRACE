
import React, { useState, useEffect } from "react";
import PatientLayout from "../../layout/PatientLayout";
import api from "../../services/api.js";
import Reschedule from "./Reschedule";

import {
    Search,
    CalendarDays,
    Clock,
    MapPin,
    Plus,
    X,
    CheckCircle2,
    Stethoscope
} from "lucide-react";

function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [activeTab, setActiveTab] = useState("Upcoming");
    const [search, setSearch] = useState("");

    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Booking modal states
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [doctorSearch, setDoctorSearch] = useState("");
    const [doctors, setDoctors] = useState([]);
    const [doctorLoading, setDoctorLoading] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [bookingLoading, setBookingLoading] = useState(false);

    const [bookingData, setBookingData] = useState({
        date: "",
        time: "",
        reason: ""
    });

    const token = localStorage.getItem("token");

    const getToday = () => {
        const date = new Date();

        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    };

    const today = getToday();

    // SHARED DARK MODE STYLES
    const panelStyle =
        "bg-white dark:bg-slate-900 border border-blue-50 dark:border-slate-700 rounded-2xl shadow-sm transition-colors duration-300";

    const headingStyle =
        "text-[#092b65] dark:text-slate-100";

    const mutedStyle =
        "text-gray-500 dark:text-slate-400";

    const inputStyle =
        "w-full border border-gray-200 dark:border-slate-700 bg-[#f5faff] dark:bg-slate-800 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900";

    // FETCH APPOINTMENTS
    const fetchAppointments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/appointments", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setAppointments(response.data.appointments || []);
        } catch (err) {
            console.error("Fetch appointments error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load appointments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    // FETCH VERIFIED DOCTORS
    useEffect(() => {
        if (!showBookingModal) return;

        const fetchDoctors = async () => {
            try {
                setDoctorLoading(true);

                const response = await api.get(
                    `/doctor/verified?search=${encodeURIComponent(doctorSearch)}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setDoctors(response.data.doctors || []);
            } catch (err) {
                console.error("Fetch doctors error:", err);
                setDoctors([]);
            } finally {
                setDoctorLoading(false);
            }
        };

        const timer = setTimeout(fetchDoctors, 300);

        return () => clearTimeout(timer);
    }, [showBookingModal, doctorSearch]);

    // FORMAT DATE
    const formatDate = (dateValue) => {
        if (!dateValue) return "Date not available";

        return new Date(dateValue).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // FORMAT TIME
    const formatTime = (timeValue) => {
        if (!timeValue) return "Time not available";

        const [hours, minutes] = String(timeValue).split(":");
        const date = new Date();

        date.setHours(Number(hours), Number(minutes), 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    // INITIALS
    const getInitials = (name = "") => {
        return name
            .replace(/^Dr\.?\s*/i, "")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0].toUpperCase())
            .join("");
    };

    // STATISTICS
    const upcomingAppointments = appointments.filter((appointment) => {
        const date = String(appointment.appointment_date).slice(0, 10);
        const status = appointment.appointment_status?.toLowerCase();

        return (
            date >= today &&
            ["pending", "confirmed"].includes(status)
        );
    });

    const completedAppointments = appointments.filter(
        (appointment) =>
            appointment.appointment_status?.toLowerCase() === "completed"
    );

    // SEARCH AND FILTER
    const filteredAppointments = appointments.filter((appointment) => {
        const date = String(appointment.appointment_date).slice(0, 10);
        const status = appointment.appointment_status?.toLowerCase();

        const matchesSearch =
            appointment.doctor_name?.toLowerCase().includes(search.toLowerCase()) ||
            appointment.specialization?.toLowerCase().includes(search.toLowerCase());

        const isUpcoming =
            date >= today &&
            ["pending", "confirmed"].includes(status);

        const isPast =
            date < today ||
            ["completed", "cancelled", "canceled"].includes(status);

        if (activeTab === "Upcoming") {
            return matchesSearch && isUpcoming;
        }

        if (activeTab === "Past") {
            return matchesSearch && isPast;
        }

        return matchesSearch;
    });

    // CANCEL APPOINTMENT
    const handleCancelAppointment = async (appointmentId) => {
        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmCancel) return;

        try {
            await api.put(
                `/appointments/${appointmentId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Appointment cancelled successfully!");
            fetchAppointments();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to cancel appointment."
            );
        }
    };

    // BOOK APPOINTMENT
    const handleBookAppointment = async (e) => {
        e.preventDefault();

        if (!selectedDoctor) {
            alert("Please select a doctor.");
            return;
        }

        try {
            setBookingLoading(true);

            await api.post(
                "/appointments",
                {
                    doctorId: selectedDoctor.doctor_id,
                    date: bookingData.date,
                    time: bookingData.time,
                    reason: bookingData.reason
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Appointment booked successfully!");

            setShowBookingModal(false);
            setSelectedDoctor(null);
            setDoctorSearch("");

            setBookingData({
                date: "",
                time: "",
                reason: ""
            });

            fetchAppointments();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to book appointment."
            );
        } finally {
            setBookingLoading(false);
        }
    };

    return (
        <PatientLayout>
            <div className="space-y-6">

                {/* PAGE HEADING */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                    <div>
                        <h1 className={`text-2xl font-bold ${headingStyle}`}>
                            My Appointments
                        </h1>

                        <p className={`text-sm mt-1 ${mutedStyle}`}>
                            Manage your doctor appointments
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowBookingModal(true)}
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
                    >
                        <Plus size={18} />
                        Book Appointment
                    </button>

                </div>

                {/* SUMMARY CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div className={`${panelStyle} p-5 flex items-center gap-4`}>
                        <div className="p-3 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 rounded-xl">
                            <CalendarDays size={25} />
                        </div>

                        <div>
                            <p className={`text-sm ${mutedStyle}`}>
                                Upcoming Appointments
                            </p>

                            <h2 className={`text-2xl font-bold ${headingStyle}`}>
                                {loading ? "..." : upcomingAppointments.length}
                            </h2>
                        </div>
                    </div>

                    <div className={`${panelStyle} p-5 flex items-center gap-4`}>
                        <div className="p-3 bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-300 rounded-xl">
                            <CheckCircle2 size={25} />
                        </div>

                        <div>
                            <p className={`text-sm ${mutedStyle}`}>
                                Completed Appointments
                            </p>

                            <h2 className={`text-2xl font-bold ${headingStyle}`}>
                                {loading ? "..." : completedAppointments.length}
                            </h2>
                        </div>
                    </div>

                </div>

                {/* SEARCH */}
                <div className={`${panelStyle} p-4`}>
                    <div className="relative">
                        <Search
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                            size={19}
                        />

                        <input
                            type="text"
                            placeholder="Search by doctor name or specialization..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={`${inputStyle} pl-11 pr-4 py-3 text-sm`}
                        />
                    </div>
                </div>

                {/* FILTER TABS */}
                <div className="flex gap-2">
                    {["Upcoming", "Past", "All"].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${activeTab === tab
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* APPOINTMENTS LIST */}
                <div>

                    <div className="flex items-center justify-between mb-4">
                        <h2 className={`text-lg font-bold ${headingStyle}`}>
                            Your Appointments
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
                        <div className={`${panelStyle} p-10 text-center text-blue-600 dark:text-blue-400`}>
                            Loading appointments...
                        </div>
                    )}

                    {/* ERROR */}
                    {!loading && error && (
                        <div className="bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 rounded-2xl p-6 text-center">
                            <p className="text-red-600 dark:text-red-400 text-sm font-medium">
                                {error}
                            </p>

                            <button
                                onClick={fetchAppointments}
                                className="mt-3 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* EMPTY STATE */}
                    {!loading && !error && filteredAppointments.length === 0 && (
                        <div className={`${panelStyle} p-10 text-center`}>
                            <CalendarDays
                                size={40}
                                className="mx-auto text-gray-300 dark:text-slate-600 mb-3"
                            />

                            <h3 className={`font-semibold ${headingStyle}`}>
                                No appointments found
                            </h3>

                            <p className={`text-sm mt-2 ${mutedStyle}`}>
                                Your appointments will appear here.
                            </p>
                        </div>
                    )}

                    {/* APPOINTMENT CARDS */}
                    {!loading && !error && filteredAppointments.length > 0 && (
                        <div className="grid grid-cols-1 gap-5">

                            {filteredAppointments.map((appointment) => {
                                const status =
                                    appointment.appointment_status?.toLowerCase();

                                const canManage = [
                                    "pending",
                                    "confirmed"
                                ].includes(status);

                                return (
                                    <div
                                        key={appointment.appointment_id}
                                        className={`${panelStyle} p-5 hover:shadow-md dark:hover:shadow-slate-950/50`}
                                    >

                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

                                            {/* DOCTOR DETAILS */}
                                            <div className="flex items-start gap-4">

                                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 shrink-0">
                                                    {getInitials(appointment.doctor_name)}
                                                </div>

                                                <div>
                                                    <h3 className={`font-bold ${headingStyle}`}>
                                                        {appointment.doctor_name}
                                                    </h3>

                                                    <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                                                        {appointment.specialization || "Specialization not available"}
                                                    </p>

                                                    <div className={`flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm ${mutedStyle}`}>

                                                        <span className="flex items-center gap-2">
                                                            <CalendarDays size={16} />
                                                            {formatDate(appointment.appointment_date)}
                                                        </span>

                                                        <span className="flex items-center gap-2">
                                                            <Clock size={16} />
                                                            {formatTime(appointment.appointment_time)}
                                                        </span>

                                                        {appointment.hospital_name && (
                                                            <span className="flex items-center gap-2">
                                                                <MapPin size={16} />
                                                                {appointment.hospital_name}
                                                            </span>
                                                        )}

                                                    </div>

                                                    {appointment.reason && (
                                                        <p className={`text-sm mt-2 ${mutedStyle}`}>
                                                            Reason: {appointment.reason}
                                                        </p>
                                                    )}
                                                </div>

                                            </div>

                                            {/* STATUS AND ACTIONS */}
                                            <div className="flex flex-col items-start md:items-end gap-3">

                                                <span
                                                    className={`text-xs font-semibold px-3 py-1.5 rounded-full capitalize ${status === "confirmed"
                                                            ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                                                            : status === "completed"
                                                                ? "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                                                                : status === "cancelled" || status === "canceled"
                                                                    ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                                                                    : "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300"
                                                        }`}
                                                >
                                                    {appointment.appointment_status}
                                                </span>

                                                {canManage && (
                                                    <div className="flex gap-2">

                                                        <button
                                                            onClick={() => setSelectedAppointment(appointment)}
                                                            className="border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
                                                        >
                                                            Reschedule
                                                        </button>

                                                        <button
                                                            onClick={() => handleCancelAppointment(appointment.appointment_id)}
                                                            className="border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl px-4 py-2.5 text-sm font-semibold transition"
                                                        >
                                                            Cancel
                                                        </button>

                                                    </div>
                                                )}

                                            </div>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>
                    )}

                </div>

                {/* RESCHEDULE POPUP */}
                {selectedAppointment && (
                    <Reschedule
                        appointment={selectedAppointment}
                        onClose={() => setSelectedAppointment(null)}
                        onSuccess={fetchAppointments}
                    />
                )}

                {/* BOOKING MODAL */}
                {showBookingModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">

                        <div className="my-6 w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-transparent dark:border-slate-700 p-6 shadow-xl transition-colors duration-300">

                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 className={`text-xl font-bold ${headingStyle}`}>
                                        Book Appointment
                                    </h2>

                                    <p className={`mt-1 text-sm ${mutedStyle}`}>
                                        Select a doctor and appointment time
                                    </p>
                                </div>

                                <button
                                    onClick={() => setShowBookingModal(false)}
                                    className="rounded-full p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800"
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            <form onSubmit={handleBookAppointment} className="space-y-4">

                                {/* DOCTOR SEARCH */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                        Search Doctor
                                    </label>

                                    <div className="relative">
                                        <Search
                                            size={18}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                                        />

                                        <input
                                            type="text"
                                            value={doctorSearch}
                                            onChange={(e) => {
                                                setDoctorSearch(e.target.value);
                                                setSelectedDoctor(null);
                                            }}
                                            placeholder="Search doctor or specialization..."
                                            className={`${inputStyle} pl-10 pr-3 py-3 text-sm`}
                                        />
                                    </div>
                                </div>

                                {/* DOCTOR RESULTS */}
                                <div className="max-h-48 space-y-2 overflow-y-auto">

                                    {doctorLoading ? (
                                        <p className={`py-4 text-center text-sm ${mutedStyle}`}>
                                            Searching doctors...
                                        </p>
                                    ) : doctors.length === 0 ? (
                                        <p className={`py-4 text-center text-sm ${mutedStyle}`}>
                                            No verified doctors found.
                                        </p>
                                    ) : (
                                        doctors.map((doctor) => (
                                            <button
                                                type="button"
                                                key={doctor.doctor_id}
                                                onClick={() => setSelectedDoctor(doctor)}
                                                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${selectedDoctor?.doctor_id === doctor.doctor_id
                                                        ? "border-blue-500 bg-blue-50 dark:bg-blue-950/50"
                                                        : "border-blue-50 dark:border-slate-700 hover:bg-[#f5faff] dark:hover:bg-slate-800"
                                                    }`}
                                            >
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300">
                                                    <Stethoscope size={19} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className={`font-semibold ${headingStyle}`}>
                                                        {doctor.full_name || doctor.doctor_name}
                                                    </p>

                                                    <p className={`text-sm ${mutedStyle}`}>
                                                        {doctor.specialization}
                                                    </p>
                                                </div>

                                                {selectedDoctor?.doctor_id === doctor.doctor_id && (
                                                    <CheckCircle2 size={20} className="text-blue-600 dark:text-blue-400" />
                                                )}
                                            </button>
                                        ))
                                    )}

                                </div>

                                {selectedDoctor && (
                                    <p className="rounded-xl bg-green-50 dark:bg-green-950/40 border border-green-100 dark:border-green-900 p-3 text-sm text-green-700 dark:text-green-300">
                                        Selected: {selectedDoctor.full_name || selectedDoctor.doctor_name}
                                    </p>
                                )}

                                {/* DATE */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                        Appointment Date
                                    </label>

                                    <input
                                        type="date"
                                        min={today}
                                        value={bookingData.date}
                                        onChange={(e) =>
                                            setBookingData({
                                                ...bookingData,
                                                date: e.target.value
                                            })
                                        }
                                        required
                                        className={`${inputStyle} p-3`}
                                    />
                                </div>

                                {/* TIME */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                        Appointment Time
                                    </label>

                                    <input
                                        type="time"
                                        value={bookingData.time}
                                        onChange={(e) =>
                                            setBookingData({
                                                ...bookingData,
                                                time: e.target.value
                                            })
                                        }
                                        required
                                        className={`${inputStyle} p-3`}
                                    />
                                </div>

                                {/* REASON */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                        Reason for Visit
                                    </label>

                                    <textarea
                                        rows="3"
                                        value={bookingData.reason}
                                        onChange={(e) =>
                                            setBookingData({
                                                ...bookingData,
                                                reason: e.target.value
                                            })
                                        }
                                        placeholder="Describe your reason for appointment..."
                                        className={`${inputStyle} p-3`}
                                    />
                                </div>

                                {/* ACTIONS */}
                                <div className="flex gap-3 pt-2">

                                    <button
                                        type="button"
                                        onClick={() => setShowBookingModal(false)}
                                        className="flex-1 border border-gray-200 dark:border-slate-700 rounded-xl py-3 text-sm font-semibold text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                                    >
                                        Close
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={bookingLoading || !selectedDoctor}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-slate-700 disabled:text-gray-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-semibold transition"
                                    >
                                        {bookingLoading ? "Booking..." : "Confirm Booking"}
                                    </button>

                                </div>

                            </form>

                        </div>
                    </div>
                )}

            </div>
        </PatientLayout>
    );
}

export default Appointments;
