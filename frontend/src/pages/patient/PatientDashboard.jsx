
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

import {
    HeartPulse, FileText, CalendarDays, Pill,
    Stethoscope, Bell, Heart,
    UploadCloud, Zap, ChevronRight, UserRound
} from "lucide-react";

import PatientLayout from "../../layout/PatientLayout";

const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    if (hour >= 17 && hour < 21) return "Good Evening";

    return "Good Night";
};

const formatTime = (time) => {
    if (!time) return "Time not set";

    const [hours, minutes] = String(time).split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
    });
};

function PatientDashboard() {

    const navigate = useNavigate();

    const [patientName, setPatientName] = useState("");
    const [medicalRecordsCount, setMedicalRecordsCount] = useState(0);
    const [myDoctorsCount, setMyDoctorsCount] = useState(0);
    const [appointmentsCount, setAppointmentsCount] = useState(0);
    const [medicationCount, setMedicationCount] = useState(0);

    const [todayMedicines, setTodayMedicines] = useState([]);
    const [todayAppointments, setTodayAppointments] = useState([]);

    const [appointmentAttendance, setAppointmentAttendance] = useState(0);
    const [attendanceLoading, setAttendanceLoading] = useState(true);

    const [medicineAdherence, setMedicineAdherence] = useState(0);
    const [medicineLoading, setMedicineLoading] = useState(true);

    const healthScore = Math.round(
        (medicineAdherence + appointmentAttendance) / 2
    );

    // MEDICINE ADHERENCE
    useEffect(() => {

        const fetchMedicineAdherence = async () => {

            try {
                const response = await api.get("/medicine-logs/adherence");

                setMedicineAdherence(
                    response.data.data.adherence
                );

            } catch (error) {
                console.error("Medicine Adherence Error:", error);
            } finally {
                setMedicineLoading(false);
            }
        };

        fetchMedicineAdherence();

    }, []);

    // APPOINTMENT ATTENDANCE
    useEffect(() => {

        const fetchAppointmentAttendance = async () => {

            try {
                const response = await api.get(
                    "/patient/appointment-attendance"
                );

                setAppointmentAttendance(
                    response.data.data.attendance
                );

            } catch (error) {
                console.error("Appointment Attendance Error:", error);
            } finally {
                setAttendanceLoading(false);
            }
        };

        fetchAppointmentAttendance();

    }, []);

    // DASHBOARD DATA
    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                const profileResponse = await api.get("/patient/profile");

                setPatientName(
                    profileResponse.data.patient.full_name || "Patient"
                );

                const recordsResponse = await api.get(
                    "/patient/medical-records/count"
                );

                setMedicalRecordsCount(
                    recordsResponse.data.totalRecords
                );

                const doctorsResponse = await api.get(
                    "/patient/doctors/count"
                );

                setMyDoctorsCount(
                    doctorsResponse.data.totalDoctors
                );

                const appointmentsResponse = await api.get(
                    "/patient/appointments/count"
                );

                setAppointmentsCount(
                    appointmentsResponse.data.totalAppointments
                );

                const medicationsResponse = await api.get(
                    "/patient/medications/count"
                );

                setMedicationCount(
                    medicationsResponse.data.totalMedications
                );

                const remindersResponse = await api.get(
                    "/patient/today-reminders"
                );

                setTodayMedicines(
                    remindersResponse.data.medicines || []
                );

                setTodayAppointments(
                    remindersResponse.data.appointments || []
                );

            } catch (error) {

                console.error("Dashboard Data Fetch Error:", error);

            }
        };

        fetchDashboardData();

    }, []);

    // STATISTICS
    const stats = [

        {
            title: "Medical Records",
            count: medicalRecordsCount,
            icon: FileText,
            color: "blue",
            action: "View Records",
            path: "/patient/medical-records"
        },

        {
            title: "My Doctors",
            count: myDoctorsCount,
            icon: Stethoscope,
            color: "green",
            action: "View Doctors",
            path: "/patient/mydoctors"
        },

        {
            title: "Appointments",
            count: appointmentsCount,
            icon: CalendarDays,
            color: "purple",
            action: "View Appointments",
            path: "/patient/appointments"
        },

        {
            title: "Medications",
            count: medicationCount,
            icon: Pill,
            color: "orange",
            action: "View Details",
            path: "/patient/reminders"
        }
    ];

    // STATISTICS CARD COLORS
    const cardStyles = {
        blue: "bg-blue-50 dark:bg-blue-950/40 border-blue-100 dark:border-blue-900/60 text-blue-600 dark:text-blue-400",
        green: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-100 dark:border-emerald-900/60 text-emerald-600 dark:text-emerald-400",
        purple: "bg-violet-50 dark:bg-violet-950/40 border-violet-100 dark:border-violet-900/60 text-violet-600 dark:text-violet-400",
        orange: "bg-orange-50 dark:bg-orange-950/40 border-orange-100 dark:border-orange-900/60 text-orange-600 dark:text-orange-400"
    };

    const panelStyle =
        "rounded-2xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm transition-colors duration-300";

    const headingStyle =
        "text-[#092b65] dark:text-slate-100";

    const mutedStyle =
        "text-slate-500 dark:text-slate-400";

    return (

        <PatientLayout>

            <div className="space-y-6">

                {/* WELCOME BANNER */}
                <section className="rounded-2xl bg-linear-to-r from-blue-100 to-blue-200 dark:from-slate-800 dark:to-slate-900 px-7 py-6">

                    <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#092b65] dark:text-white">
                        {getGreeting()}, {patientName || "Patient"}! 👋
                    </h1>

                    <p className="mt-2 text-base text-blue-950 dark:text-slate-300">
                        Take care of your health. You're doing great!
                    </p>

                </section>


                {/* TODAY'S REMINDERS */}
                <section className={`${panelStyle} p-5`}>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">

                        <div className="flex items-center gap-3 mb-4">

                            <div className="rounded-full bg-blue-50 dark:bg-blue-950/60 p-3">
                                <Bell size={27} className="text-blue-600 dark:text-blue-400" />
                            </div>

                            <div>

                                <h2 className={`text-xl font-semibold ${headingStyle}`}>
                                    Today's Reminders
                                </h2>

                                <p className={`text-sm ${mutedStyle} mt-1`}>
                                    Don't forget your medicine and appointment!
                                </p>

                            </div>

                        </div>


                        {/* MEDICINE REMINDERS */}
                        {todayMedicines.length > 0 ? (

                            todayMedicines.map((medicine) => (

                                <div
                                    key={medicine.reminder_id}
                                    className="min-h-19 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 px-4 py-3 flex items-center gap-3"
                                >

                                    <div className="h-10 w-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <Pill size={23} className="text-blue-600 dark:text-blue-400" />
                                    </div>

                                    <div className="flex-1 min-w-0">

                                        <h3 className={`text-sm font-semibold ${headingStyle}`}>
                                            {medicine.medicine_name}
                                        </h3>

                                        <p className={`text-xs ${mutedStyle} mt-1`}>
                                            {medicine.dosage || medicine.instructions || "Medicine reminder"}
                                        </p>

                                    </div>

                                    <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                                        {formatTime(medicine.reminder_time)}
                                    </span>

                                </div>

                            ))

                        ) : (

                            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 p-4 text-sm text-slate-600 dark:text-slate-300">

                                <Pill size={22} className="text-blue-600 dark:text-blue-400 mb-2" />

                                No medicine reminders for today.

                            </div>

                        )}


                        {/* APPOINTMENT REMINDERS */}
                        {todayAppointments.length > 0 ? (

                            todayAppointments.map((appointment) => (

                                <div
                                    key={appointment.appointment_id}
                                    className="min-h-19 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/50 px-4 py-3 flex items-center gap-3"
                                >

                                    <div className="h-10 w-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <CalendarDays size={23} className="text-orange-600 dark:text-orange-400" />
                                    </div>

                                    <div className="flex-1 min-w-0">

                                        <h3 className={`text-sm font-semibold ${headingStyle}`}>
                                            Doctor Appointment
                                        </h3>

                                        <p className={`text-xs ${mutedStyle} mt-1`}>
                                            {appointment.doctor_name} - {appointment.specialization}
                                        </p>

                                    </div>

                                    <span className="text-xs font-semibold text-orange-700 dark:text-orange-400 whitespace-nowrap">
                                        {formatTime(appointment.appointment_time)}
                                    </span>

                                </div>

                            ))

                        ) : (

                            <div className="rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/50 p-4 text-sm text-slate-600 dark:text-slate-300">

                                <CalendarDays size={22} className="text-orange-600 dark:text-orange-400 mb-2" />

                                No appointments scheduled for today.

                            </div>

                        )}

                    </div>

                </section>


                {/* STATISTICS CARDS */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                    {stats.map((item) => {

                        const Icon = item.icon;

                        return (

                            <div
                                key={item.title}
                                className={`min-w-0 min-h-37.5 rounded-2xl border p-4 flex flex-col justify-between ${cardStyles[item.color]}`}
                            >

                                <div className="flex items-center gap-3">

                                    <div className="h-12 w-12 rounded-full bg-white/80 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <Icon size={25} />
                                    </div>

                                    <div className="min-w-0">

                                        <h2 className="text-2xl font-bold text-[#092b65] dark:text-white leading-tight">
                                            {item.count}
                                        </h2>

                                        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                                            {item.title}
                                        </p>

                                    </div>

                                </div>

                                <button
                                    onClick={() => navigate(item.path)}
                                    className="w-fit flex items-center gap-1.5 text-xs font-semibold text-[#092b65] dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition"
                                >

                                    {item.action}

                                    <ChevronRight size={16} />

                                </button>

                            </div>

                        );

                    })}

                </section>


                {/* BOTTOM SECTIONS */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">


                    {/* HEALTH OVERVIEW */}
                    <div className={`${panelStyle} p-5`}>

                        <div className="flex items-center justify-center py-3">

                            <div
                                className="h-36 w-36 rounded-full flex items-center justify-center"
                                style={{
                                    background: `conic-gradient(
                                        #2563eb ${healthScore}%,
                                        ${document.documentElement.classList.contains("dark") ? "#1e293b" : "#dbeafe"} ${healthScore}%
                                    )`
                                }}
                            >

                                <div className="h-28 w-28 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center">

                                    <span className={`text-2xl font-bold ${headingStyle}`}>
                                        {medicineLoading || attendanceLoading
                                            ? "..."
                                            : `${healthScore}%`}
                                    </span>

                                    <span className={`text-xs ${mutedStyle}`}>
                                        Health Score
                                    </span>

                                </div>

                            </div>

                        </div>

                        <div className={`space-y-3 mt-4 text-sm ${headingStyle}`}>

                            <div className="flex justify-between">
                                <span>Medicine Adherence</span>

                                <span className="font-semibold text-green-600 dark:text-green-400">
                                    {medicineLoading ? "..." : `${medicineAdherence}%`}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Appointments Attended</span>

                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                    {attendanceLoading ? "..." : `${appointmentAttendance}%`}
                                </span>
                            </div>

                        </div>

                    </div>


                    {/* QUICK ACCESS */}
                    <div className={`${panelStyle} p-5`}>

                        <div className="flex items-center gap-3 mb-5">

                            <Zap className="text-blue-500" size={24} />

                            <h2 className={`text-lg font-semibold ${headingStyle}`}>
                                Quick Access
                            </h2>

                        </div>

                        {[

                            {
                                name: "Upload Medical Report",
                                icon: UploadCloud,
                                path: "/patient/medical-records"
                            },

                            {
                                name: "Book Appointment",
                                icon: CalendarDays,
                                path: "/patient/appointments"
                            },

                            {
                                name: "Manage Profile",
                                icon: UserRound,
                                path: "/patient/profile"
                            }

                        ].map((item) => {

                            const Icon = item.icon;

                            return (

                                <button
                                    key={item.name}
                                    onClick={() => navigate(item.path)}
                                    className="w-full min-h-12 flex items-center justify-between gap-2 rounded-xl border border-blue-100 dark:border-slate-700 px-3 py-3 mb-3 text-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                                >

                                    <span className={`flex items-center gap-2 font-medium text-left ${headingStyle}`}>

                                        <Icon size={19} className="text-blue-600 dark:text-blue-400 shrink-0" />

                                        {item.name}

                                    </span>

                                    <ChevronRight size={17} className="text-slate-500 dark:text-slate-400 shrink-0" />

                                </button>

                            );

                        })}

                    </div>


                    {/* PROMO CARD */}
                    <div className="rounded-2xl bg-linear-to-br from-blue-700 to-blue-400 dark:from-blue-950 dark:to-slate-800 text-white p-6 flex flex-col justify-between min-h-57.5">

                        <div>

                            <Heart size={28} className="mb-4" />

                            <h2 className="text-xl font-bold">
                                Your Health
                                <br />
                                Our Priority
                            </h2>

                            <p className="mt-3 text-sm text-blue-50 dark:text-slate-300">
                                Stay healthy, stay happy with HealthRace!
                            </p>

                        </div>

                        <button
                            onClick={() => navigate("/")}
                            className="mt-5 w-fit rounded-full bg-white dark:bg-slate-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition"
                        >
                            Learn More →
                        </button>

                    </div>

                </section>

            </div>

        </PatientLayout>

    );

}

export default PatientDashboard;
