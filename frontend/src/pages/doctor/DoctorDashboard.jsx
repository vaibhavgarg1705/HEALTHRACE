
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Users,
    CalendarDays,
    UserPlus,
    Check,
    X,
    Clock,
    Stethoscope,
    Bell,
    HeartPulse,
    ClipboardList,
    Activity,
    ArrowRight
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

// GREETING
const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    if (hour >= 17 && hour < 21) return "Good Evening";

    return "Good Night";
};

// FORMAT DATE
const formatDate = (date) => {
    if (!date) return "N/A";

    const datePart = String(date).split("T")[0];
    const [year, month, day] = datePart.split("-");

    if (!year || !month || !day) return date;

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

// FORMAT TIME
const formatTime = (time) => {
    if (!time) return "Time not set";

    const [hours, minutes] = String(time).split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
};

// GET INITIAL
const getInitial = (name) => {
    return name
        ?.replace(/^Dr\.?\s*/i, "")
        ?.trim()
        ?.charAt(0)
        ?.toUpperCase() || "?";
};

// GET DATE KEY
const getDateKey = (date) => {
    const d = new Date(date);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

function DoctorDashboard() {

    // LOGGED-IN DOCTOR
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const doctorName = (
        user.name || user.full_name || "Doctor"
    ).replace(/^Dr\.\s*/i, "");

    // STATES
    const [stats, setStats] = useState({
        totalPatients: 0,
        upcomingAppointments: 0,
        pendingRequests: 0
    });

    const [requests, setRequests] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [todayAppointments, setTodayAppointments] = useState([]);
    const [appointmentRequests, setAppointmentRequests] = useState([]);
    const [completedAppointments, setCompletedAppointments] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [processingId, setProcessingId] = useState(null);
    const [processingAppointmentId, setProcessingAppointmentId] = useState(null);

    const greeting = getGreeting();

    // FETCH DASHBOARD DATA
    const fetchDashboardData = async () => {

        try {
            setLoading(true);
            setError("");

            const [
                dashboardRes,
                requestsRes,
                appointmentsRes
            ] = await Promise.all([
                api.get("/doctor-panel/dashboard"),
                api.get("/doctor-panel/requests"),
                api.get("/doctor-panel/appointments")
            ]);

            const dashboardData = dashboardRes.data.data || {};
            const requestData = requestsRes.data.data || [];
            const appointmentData = appointmentsRes.data.appointments || appointmentsRes.data.data || [];

            setStats({
                totalPatients: dashboardData.totalPatients || 0,
                upcomingAppointments: dashboardData.upcomingAppointments || 0,
                pendingRequests: dashboardData.pendingRequests || 0
            });

            setRequests(requestData);

            // COMPLETED APPOINTMENTS
            const completed = appointmentData.filter(
                (appointment) =>
                    appointment.appointment_status === "completed"
            );

            setCompletedAppointments(completed.length);

            // PENDING APPOINTMENT REQUESTS
            const pendingAppointments = appointmentData
                .filter(
                    (appointment) =>
                        appointment.appointment_status === "pending"
                )
                .sort((a, b) => {
                    const dateA = `${String(a.appointment_date).split("T")[0]}T${a.appointment_time}`;
                    const dateB = `${String(b.appointment_date).split("T")[0]}T${b.appointment_time}`;

                    return dateA.localeCompare(dateB);
                });

            setAppointmentRequests(pendingAppointments);

            // TODAY'S APPOINTMENTS
            const todayKey = getDateKey(new Date());

            const todayData = appointmentData
                .filter((appointment) => {
                    const appointmentDate = String(
                        appointment.appointment_date
                    ).split("T")[0];

                    return (
                        appointmentDate === todayKey &&
                        ["pending", "confirmed"].includes(
                            appointment.appointment_status
                        )
                    );
                })
                .sort((a, b) => {
                    return String(a.appointment_time).localeCompare(
                        String(b.appointment_time)
                    );
                });

            setTodayAppointments(todayData);

            // UPCOMING APPOINTMENTS DATA
            const upcoming = appointmentData
                .filter((appointment) => {
                    const appointmentDate = String(
                        appointment.appointment_date
                    ).split("T")[0];

                    return (
                        appointmentDate >= todayKey &&
                        ["pending", "confirmed"].includes(
                            appointment.appointment_status
                        )
                    );
                })
                .sort((a, b) => {
                    const dateA = `${String(a.appointment_date).split("T")[0]}T${a.appointment_time}`;
                    const dateB = `${String(b.appointment_date).split("T")[0]}T${b.appointment_time}`;

                    return dateA.localeCompare(dateB);
                });

            setAppointments(upcoming.slice(0, 4));

        } catch (err) {
            console.error("Doctor Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // ACCEPT / REJECT CONNECTION REQUEST
    const handleRequest = async (connectionId, action) => {

        try {
            setProcessingId(connectionId);

            await api.put(
                `/doctor-panel/requests/${connectionId}/${action}`
            );

            await fetchDashboardData();

        } catch (err) {
            console.error("Request Action Error:", err);

            alert(
                err.response?.data?.message ||
                `Failed to ${action} request.`
            );

        } finally {
            setProcessingId(null);
        }
    };

    // ACCEPT / REJECT APPOINTMENT
    const handleAppointmentAction = async (appointmentId, action) => {

        try {
            setProcessingAppointmentId(appointmentId);

            await api.put(
                `/doctor-panel/appointments/${appointmentId}/${action}`
            );

            await fetchDashboardData();

        } catch (err) {
            console.error("Appointment Action Error:", err);

            alert(
                err.response?.data?.message ||
                `Failed to ${action} appointment.`
            );

        } finally {
            setProcessingAppointmentId(null);
        }
    };

    // STATISTICS CARDS
    const statCards = [
        {
            title: "Total Patients",
            count: stats.totalPatients,
            icon: Users,
            color: "blue",
            linkText: "View Patients",
            path: "/doctor/patients"
        },
        {
            title: "Upcoming Appointments",
            count: stats.upcomingAppointments,
            icon: CalendarDays,
            color: "purple",
            linkText: "View Appointments",
            path: "/doctor/appointments"
        },
        {
            title: "Pending Requests",
            count: stats.pendingRequests,
            icon: UserPlus,
            color: "orange",
            linkText: "View Requests",
            path: "/doctor/requests"
        },
        {
            title: "Completed Appointments",
            count: completedAppointments,
            icon: Check,
            color: "green",
            linkText: "View Details",
            path: "/doctor/appointments"
        }
    ];

    // CARD COLORS
    const cardStyles = {
        blue: "bg-blue-50 dark:bg-blue-950/40 border-blue-100 dark:border-blue-900/60 text-blue-600 dark:text-blue-400",
        green: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-100 dark:border-emerald-900/60 text-emerald-600 dark:text-emerald-400",
        purple: "bg-violet-50 dark:bg-violet-950/40 border-violet-100 dark:border-violet-900/60 text-violet-600 dark:text-violet-400",
        orange: "bg-orange-50 dark:bg-orange-950/40 border-orange-100 dark:border-orange-900/50 text-orange-600 dark:text-orange-400"
    };

    const panelStyle =
        "rounded-2xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm transition-colors duration-300";

    const headingStyle =
        "text-[#092b65] dark:text-slate-100";

    const mutedStyle =
        "text-slate-500 dark:text-slate-400";

    // PRACTICE COMPLETION
    const totalAppointments =
        completedAppointments + appointments.length;

    const completionPercentage = totalAppointments > 0
        ? Math.round(
            (completedAppointments / totalAppointments) * 100
        )
        : 0;

    return (

        <DoctorLayout requestCount={stats.pendingRequests}>

            <div className="space-y-6">

                {/* WELCOME BANNER */}
                <section className="rounded-2xl bg-linear-to-r from-blue-100 to-blue-200 dark:from-slate-800 dark:to-slate-900 px-7 py-6">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

                        <div>

                            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
                                {greeting} 👋
                            </p>

                            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#092b65] dark:text-white">
                                Welcome back, Dr. {doctorName}!
                            </h1>

                            <p className="mt-2 text-base text-blue-950 dark:text-slate-300">
                                Manage your patients, track appointments and
                                stay updated with your medical practice.
                            </p>

                        </div>

                        <div className="hidden sm:flex h-20 w-20 rounded-2xl bg-white/60 dark:bg-slate-700 items-center justify-center shrink-0">
                            <Stethoscope
                                size={40}
                                className="text-blue-700 dark:text-blue-400"
                            />
                        </div>

                    </div>

                </section>

                {/* ERROR */}
                {error && (

                    <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-900">

                        <p className="text-sm">{error}</p>

                        <button
                            onClick={fetchDashboardData}
                            className="text-sm font-semibold underline"
                        >
                            Retry
                        </button>

                    </div>

                )}

                {/* TODAY'S APPOINTMENTS AND PATIENT REQUESTS */}
                <section className={`${panelStyle} p-5`}>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                        {/* TODAY'S APPOINTMENTS */}
                        <div className="min-w-0">

                            <div className="flex items-center gap-3 mb-4">

                                <div className="rounded-full bg-blue-50 dark:bg-blue-950/60 p-3 shrink-0">
                                    <Bell
                                        size={25}
                                        className="text-blue-600 dark:text-blue-400"
                                    />
                                </div>

                                <div>
                                    <h2 className={`text-xl font-semibold ${headingStyle}`}>
                                        Today's Appointments
                                    </h2>

                                    <p className={`text-sm ${mutedStyle} mt-1`}>
                                        Your scheduled patient visits
                                    </p>
                                </div>

                            </div>

                            {loading ? (

                                <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 p-5 text-sm text-slate-500 dark:text-slate-300">
                                    Loading today's appointments...
                                </div>

                            ) : todayAppointments.length > 0 ? (

                                <div className="space-y-3">

                                    {todayAppointments.map((appointment) => (

                                        <div
                                            key={appointment.appointment_id}
                                            className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 px-4 py-3 flex items-center gap-3"
                                        >

                                            <div className="h-10 w-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shrink-0 font-bold text-blue-700 dark:text-blue-400">
                                                {getInitial(appointment.patient_name)}
                                            </div>

                                            <div className="flex-1 min-w-0">

                                                <h3 className={`text-sm font-semibold ${headingStyle} truncate`}>
                                                    {appointment.patient_name}
                                                </h3>

                                                <p className={`text-xs ${mutedStyle} mt-1 truncate`}>
                                                    {appointment.reason || "General Consultation"}
                                                </p>

                                            </div>

                                            <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                                                {formatTime(appointment.appointment_time)}
                                            </span>

                                        </div>

                                    ))}

                                </div>

                            ) : (

                                <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 p-4 text-sm text-slate-600 dark:text-slate-300">

                                    <CalendarDays
                                        size={22}
                                        className="text-blue-600 dark:text-blue-400 mb-2"
                                    />

                                    No appointments scheduled for today.

                                </div>

                            )}

                        </div>

                        {/* PATIENT REQUESTS */}
                        <div className="min-w-0">

                            <div className="flex items-center gap-3 mb-4">

                                <div className="rounded-full bg-orange-50 dark:bg-orange-950/40 p-3 shrink-0">
                                    <UserPlus
                                        size={25}
                                        className="text-orange-600 dark:text-orange-400"
                                    />
                                </div>

                                <div>
                                    <h2 className={`text-xl font-semibold ${headingStyle}`}>
                                        Patient Requests
                                    </h2>

                                    <p className={`text-sm ${mutedStyle} mt-1`}>
                                        Manage new connection requests
                                    </p>
                                </div>

                            </div>

                            {loading ? (

                                <div className="rounded-xl bg-orange-50 dark:bg-orange-950/30 p-5 text-sm text-slate-500 dark:text-slate-300">
                                    Loading requests...
                                </div>

                            ) : requests.length > 0 ? (

                                <div className="space-y-3">

                                    {requests.slice(0, 3).map((request) => (

                                        <div
                                            key={request.connection_id}
                                            className="rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/50 px-4 py-3 flex items-center gap-3"
                                        >

                                            <div className="h-10 w-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shrink-0 font-bold text-orange-700 dark:text-orange-400">
                                                {getInitial(request.full_name)}
                                            </div>

                                            <div className="flex-1 min-w-0">

                                                <h3 className={`text-sm font-semibold ${headingStyle} truncate`}>
                                                    {request.full_name}
                                                </h3>

                                                <p className={`text-xs ${mutedStyle} mt-1`}>
                                                    Health ID: {request.health_id || "N/A"}
                                                </p>

                                            </div>

                                            <div className="flex gap-2 shrink-0">

                                                <button
                                                    onClick={() => handleRequest(
                                                        request.connection_id,
                                                        "accept"
                                                    )}
                                                    disabled={processingId === request.connection_id}
                                                    title="Accept Request"
                                                    className="h-9 w-9 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 flex items-center justify-center disabled:opacity-50 transition"
                                                >
                                                    {processingId === request.connection_id
                                                        ? <Clock size={17} className="animate-spin" />
                                                        : <Check size={18} />
                                                    }
                                                </button>

                                                <button
                                                    onClick={() => handleRequest(
                                                        request.connection_id,
                                                        "reject"
                                                    )}
                                                    disabled={processingId === request.connection_id}
                                                    title="Reject Request"
                                                    className="h-9 w-9 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 flex items-center justify-center disabled:opacity-50 transition"
                                                >
                                                    <X size={18} />
                                                </button>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            ) : (

                                <div className="rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/50 p-4 text-sm text-slate-600 dark:text-slate-300">

                                    <UserPlus
                                        size={22}
                                        className="text-orange-600 dark:text-orange-400 mb-2"
                                    />

                                    No pending patient requests.

                                </div>

                            )}

                        </div>

                    </div>

                </section>

                {/* APPOINTMENT REQUESTS */}
                <section className={`${panelStyle} p-5`}>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">

                        <div className="flex items-center gap-3">

                            <div className="rounded-full bg-purple-50 dark:bg-purple-950/40 p-3 shrink-0">
                                <CalendarDays
                                    size={23}
                                    className="text-purple-600 dark:text-purple-400"
                                />
                            </div>

                            <div>
                                <h2 className={`text-lg font-semibold ${headingStyle}`}>
                                    Appointment Requests
                                </h2>

                                <p className={`text-sm ${mutedStyle} mt-1`}>
                                    New appointment bookings
                                </p>
                            </div>

                        </div>

                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300 whitespace-nowrap w-fit">
                            {appointmentRequests.length} Pending
                        </span>

                    </div>

                    {loading ? (

                        <div className="rounded-xl bg-purple-50 dark:bg-purple-950/30 p-4 text-sm text-slate-500 dark:text-slate-300">
                            Loading appointment requests...
                        </div>

                    ) : appointmentRequests.length > 0 ? (

                        <div className="space-y-3">

                            {appointmentRequests.map((appointment) => (

                                <div
                                    key={appointment.appointment_id}
                                    className="rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/50 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
                                >

                                    <div className="h-10 w-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shrink-0 font-bold text-purple-700 dark:text-purple-400">
                                        {getInitial(appointment.patient_name)}
                                    </div>

                                    <div className="flex-1 min-w-0">

                                        <h3 className={`text-sm font-semibold ${headingStyle} truncate`}>
                                            {appointment.patient_name}
                                        </h3>

                                        <p className={`text-xs ${mutedStyle} mt-1`}>
                                            {formatDate(appointment.appointment_date)}
                                            {" • "}
                                            {formatTime(appointment.appointment_time)}
                                            {" • "}
                                            {appointment.reason || "General Consultation"}
                                        </p>

                                    </div>

                                    <div className="flex items-center gap-2 sm:ml-auto shrink-0">

                                        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                                            Pending
                                        </span>

                                        <button
                                            onClick={() => handleAppointmentAction(
                                                appointment.appointment_id,
                                                "accept"
                                            )}
                                            disabled={processingAppointmentId !== null}
                                            title="Accept Appointment"
                                            className="h-9 w-9 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 flex items-center justify-center disabled:opacity-50 transition"
                                        >
                                            {processingAppointmentId === appointment.appointment_id
                                                ? <Clock size={17} className="animate-spin" />
                                                : <Check size={18} />
                                            }
                                        </button>

                                        <button
                                            onClick={() => handleAppointmentAction(
                                                appointment.appointment_id,
                                                "reject"
                                            )}
                                            disabled={processingAppointmentId !== null}
                                            title="Reject Appointment"
                                            className="h-9 w-9 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 flex items-center justify-center disabled:opacity-50 transition"
                                        >
                                            <X size={18} />
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    ) : (

                        <div className="rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 p-4 text-sm text-slate-600 dark:text-slate-300 flex items-center gap-3">

                            <Check
                                size={22}
                                className="text-green-600 dark:text-green-400 shrink-0"
                            />

                            No pending appointment requests.

                        </div>

                    )}

                </section>

                {/* STATISTICS CARDS */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">

                    {statCards.map((item) => {

                        const Icon = item.icon;

                        return (

                            <div
                                key={item.title}
                                className={`min-w-0 min-h-41.25 rounded-2xl border p-5 flex flex-col justify-between ${cardStyles[item.color]}`}
                            >

                                {/* CARD CONTENT */}
                                <div className="flex items-center gap-3">

                                    <div className="h-12 w-12 rounded-full bg-white/80 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <Icon size={24} />
                                    </div>

                                    <div className="flex-1 min-w-0">

                                        <h2 className="text-2xl font-bold text-[#092b65] dark:text-white leading-tight">
                                            {loading ? "..." : item.count}
                                        </h2>

                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                                            {item.title}
                                        </p>

                                    </div>

                                </div>

                                {/* NAVIGATION LINK */}
                                <div className="mt-5 pt-3 border-t border-current/10">

                                    <Link
                                        to={item.path}
                                        className="group flex items-center justify-between gap-2 text-xs font-semibold hover:underline"
                                    >
                                        <span>{item.linkText}</span>

                                        <ArrowRight
                                            size={15}
                                            className="transition-transform duration-200 group-hover:translate-x-1"
                                        />
                                    </Link>

                                </div>

                            </div>

                        );

                    })}

                </section>

                {/* BOTTOM SECTIONS */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                    {/* PRACTICE OVERVIEW */}
                    <div className={`${panelStyle} p-5`}>

                        <div className="flex items-center gap-3 mb-5">

                            <div className="rounded-full bg-blue-50 dark:bg-blue-950/60 p-3">
                                <HeartPulse
                                    size={23}
                                    className="text-blue-600 dark:text-blue-400"
                                />
                            </div>

                            <h2 className={`text-lg font-semibold ${headingStyle}`}>
                                Practice Overview
                            </h2>

                        </div>

                        <div className="flex items-center justify-center py-3">

                            <div
                                className="h-36 w-36 rounded-full flex items-center justify-center"
                                style={{
                                    background: `conic-gradient(
                                        #2563eb ${completionPercentage}%,
                                        ${document.documentElement.classList.contains("dark")
                                            ? "#1e293b"
                                            : "#dbeafe"
                                        } ${completionPercentage}%
                                    )`
                                }}
                            >

                                <div className="h-28 w-28 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center">

                                    <span className={`text-2xl font-bold ${headingStyle}`}>
                                        {loading ? "..." : `${completionPercentage}%`}
                                    </span>

                                    <span className={`text-xs ${mutedStyle}`}>
                                        Completed
                                    </span>

                                </div>

                            </div>

                        </div>

                        <div className={`space-y-3 mt-4 text-sm ${headingStyle}`}>

                            <div className="flex justify-between">
                                <span>Connected Patients</span>

                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                    {loading ? "..." : stats.totalPatients}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Completed Appointments</span>

                                <span className="font-semibold text-green-600 dark:text-green-400">
                                    {loading ? "..." : completedAppointments}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Pending Requests</span>

                                <span className="font-semibold text-orange-600 dark:text-orange-400">
                                    {loading ? "..." : stats.pendingRequests}
                                </span>
                            </div>

                        </div>

                    </div>

                    {/* QUICK OVERVIEW */}
                    <div className={`${panelStyle} p-5`}>

                        <div className="flex items-center gap-3 mb-5">

                            <Activity
                                className="text-blue-500"
                                size={24}
                            />

                            <h2 className={`text-lg font-semibold ${headingStyle}`}>
                                Quick Overview
                            </h2>

                        </div>

                        <div className="space-y-3">

                            <Link
                                to="/doctor/patients"
                                className="w-full min-h-12 flex items-center gap-3 rounded-xl border border-blue-100 dark:border-slate-700 px-3 py-3 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                            >

                                <Users
                                    size={21}
                                    className="text-blue-600 dark:text-blue-400 shrink-0"
                                />

                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-semibold ${headingStyle}`}>
                                        Patient Management
                                    </p>

                                    <p className={`text-xs ${mutedStyle} mt-1`}>
                                        {stats.totalPatients} connected patients
                                    </p>
                                </div>

                                <ArrowRight size={16} className={mutedStyle} />

                            </Link>

                            <Link
                                to="/doctor/appointments"
                                className="w-full min-h-12 flex items-center gap-3 rounded-xl border border-blue-100 dark:border-slate-700 px-3 py-3 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                            >

                                <CalendarDays
                                    size={21}
                                    className="text-purple-600 dark:text-purple-400 shrink-0"
                                />

                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-semibold ${headingStyle}`}>
                                        Appointment Management
                                    </p>

                                    <p className={`text-xs ${mutedStyle} mt-1`}>
                                        {stats.upcomingAppointments} upcoming appointments
                                    </p>
                                </div>

                                <ArrowRight size={16} className={mutedStyle} />

                            </Link>

                            <Link
                                to="/doctor/requests"
                                className="w-full min-h-12 flex items-center gap-3 rounded-xl border border-blue-100 dark:border-slate-700 px-3 py-3 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                            >

                                <ClipboardList
                                    size={21}
                                    className="text-orange-600 dark:text-orange-400 shrink-0"
                                />

                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-semibold ${headingStyle}`}>
                                        Connection Requests
                                    </p>

                                    <p className={`text-xs ${mutedStyle} mt-1`}>
                                        {stats.pendingRequests} requests waiting
                                    </p>
                                </div>

                                <ArrowRight size={16} className={mutedStyle} />

                            </Link>

                        </div>

                    </div>

                    {/* PROMO CARD */}
                    <div className="rounded-2xl bg-linear-to-br from-blue-700 to-blue-400 dark:from-blue-950 dark:to-slate-800 text-white p-6 flex flex-col justify-between min-h-57.5">

                        <div>

                            <HeartPulse
                                size={30}
                                className="mb-4"
                            />

                            <h2 className="text-xl font-bold">
                                Your Care,
                                <br />
                                Their Health
                            </h2>

                            <p className="mt-3 text-sm text-blue-50 dark:text-slate-300">
                                Every patient matters. Keep their health journey
                                organized with HealthRace!
                            </p>

                        </div>

                        <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-blue-50">
                            <Stethoscope size={18} />
                            <span>HealthRace Doctor Portal</span>
                        </div>

                    </div>

                </section>

            </div>

        </DoctorLayout>

    );
}

export default DoctorDashboard;
