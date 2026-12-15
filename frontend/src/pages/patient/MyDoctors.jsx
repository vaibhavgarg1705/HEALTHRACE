
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import PatientLayout from "../../layout/PatientLayout";
import FindDoctorModal from "./FindDoctorModal";
import DoctorProfileModal from "./DoctorProfileModal";

import {
    Search,
    UserRound,
    CalendarDays,
    ShieldCheck,
    MoreVertical,
    Plus
} from "lucide-react";

function MyDoctors() {
    const [search, setSearch] = useState("");
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [activeFilter, setActiveFilter] = useState("All");
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pendingRequests, setPendingRequests] = useState(0);
    const [showDoctorModal, setShowDoctorModal] = useState(false);

    // FETCH MY DOCTORS
    const fetchDoctors = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            const response = await api.get("/doctor/my-doctors", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setDoctors(response.data.doctors || []);
            setPendingRequests(response.data.pendingRequests || 0);

        } catch (err) {
            console.error("Fetch doctors error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to fetch doctors"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    // FILTER DOCTORS
    const filteredDoctors = doctors.filter((doctor) => {
        const doctorName = doctor.doctor_name || "";
        const specialization = doctor.specialization || "";
        const doctorId = String(doctor.doctor_id || "");

        const query = search.toLowerCase().trim();

        const matchesSearch =
            doctorName.toLowerCase().includes(query) ||
            specialization.toLowerCase().includes(query) ||
            doctorId.includes(query);

        const status =
            doctor.connection_status === "accepted"
                ? "Connected"
                : "Pending";

        const matchesFilter =
            activeFilter === "All" || status === activeFilter;

        return matchesSearch && matchesFilter;
    });

    // INITIALS
    const getInitials = (name) => {
        return (name || "Doctor")
            .replace(/^Dr\.?\s*/i, "")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0].toUpperCase())
            .join("");
    };

    // COLORS
    const getDoctorColor = (id) => {
        const colors = [
            "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
            "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-300",
            "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-300",
            "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300"
        ];

        return colors[id % colors.length];
    };

    const connectedDoctors = doctors.filter(
        (doctor) => doctor.connection_status === "accepted"
    ).length;

    const panelStyle =
        "bg-white dark:bg-slate-900 border border-blue-50 dark:border-slate-700 rounded-2xl shadow-sm transition-colors duration-300";

    const headingStyle =
        "text-[#092b65] dark:text-slate-100";

    const mutedStyle =
        "text-gray-500 dark:text-slate-400";

    return (
        <PatientLayout>
            <div className="space-y-6">

                {/* PAGE HEADING */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                    <div>
                        <h1 className={`text-2xl font-bold ${headingStyle}`}>
                            My Doctors
                        </h1>

                        <p className={`text-sm mt-1 ${mutedStyle}`}>
                            Manage your connected healthcare professionals
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowDoctorModal(true)}
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
                    >
                        <Plus size={18} />
                        Find a Doctor
                    </button>

                </div>

                {/* SUMMARY CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div className={`${panelStyle} p-5 flex items-center gap-4`}>

                        <div className="p-3 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 rounded-xl">
                            <UserRound size={25} />
                        </div>

                        <div>
                            <p className={`text-sm ${mutedStyle}`}>
                                Connected Doctors
                            </p>

                            <h2 className={`text-2xl font-bold ${headingStyle}`}>
                                {loading ? "..." : connectedDoctors}
                            </h2>
                        </div>

                    </div>

                    <div className={`${panelStyle} p-5 flex items-center gap-4`}>

                        <div className="p-3 bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300 rounded-xl">
                            <CalendarDays size={25} />
                        </div>

                        <div>
                            <p className={`text-sm ${mutedStyle}`}>
                                Pending Requests
                            </p>

                            <h2 className={`text-2xl font-bold ${headingStyle}`}>
                                {loading ? "..." : pendingRequests}
                            </h2>
                        </div>

                    </div>

                </div>

                {/* SEARCH AND FILTERS */}
                <div className={`${panelStyle} p-4`}>

                    <div className="flex flex-col md:flex-row gap-4">

                        <div className="relative flex-1">

                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                                size={19}
                            />

                            <input
                                type="text"
                                placeholder="Search by doctor name, specialty or ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-11 pr-4 py-3 bg-[#f5faff] dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 text-sm"
                            />

                        </div>

                        <div className="flex gap-2">

                            {["All", "Connected", "Pending"].map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setActiveFilter(filter)}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition ${activeFilter === filter
                                            ? "bg-blue-600 text-white"
                                            : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700"
                                        }`}
                                >
                                    {filter}
                                </button>
                            ))}

                        </div>

                    </div>

                </div>

                {/* DOCTORS LIST */}
                <div>

                    <div className="flex items-center justify-between mb-4">

                        <h2 className={`text-lg font-bold ${headingStyle}`}>
                            Your Healthcare Team
                        </h2>

                        <span className={`text-sm ${mutedStyle}`}>
                            {loading
                                ? "Loading..."
                                : `${filteredDoctors.length} Doctors`
                            }
                        </span>

                    </div>

                    {/* LOADING */}
                    {loading && (
                        <div className={`${panelStyle} p-10 text-center text-blue-600 dark:text-blue-400`}>
                            Loading your doctors...
                        </div>
                    )}

                    {/* ERROR */}
                    {!loading && error && (
                        <div className="bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 rounded-2xl p-6 text-center">

                            <p className="text-red-600 dark:text-red-400 text-sm font-medium">
                                {error}
                            </p>

                            <button
                                onClick={fetchDoctors}
                                className="mt-3 text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                            >
                                Try Again
                            </button>

                        </div>
                    )}

                    {/* DOCTORS GRID */}
                    {!loading && !error && (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                            {filteredDoctors.map((doctor) => {

                                const isConnected =
                                    doctor.connection_status === "accepted";

                                const status = isConnected
                                    ? "Connected"
                                    : "Pending";

                                return (
                                    <div
                                        key={doctor.connection_id}
                                        className={`${panelStyle} p-5 hover:shadow-md dark:hover:shadow-slate-950/50`}
                                    >

                                        {/* DOCTOR INFO */}
                                        <div className="flex items-start justify-between">

                                            <div className="flex items-center gap-3">

                                                <div
                                                    className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg ${getDoctorColor(doctor.doctor_id)}`}
                                                >
                                                    {getInitials(doctor.doctor_name)}
                                                </div>

                                                <div>

                                                    <h3 className={`font-bold ${headingStyle}`}>
                                                        {doctor.doctor_name}
                                                    </h3>

                                                    <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                                                        {doctor.specialization || "Specialization not available"}
                                                    </p>

                                                    <p className={`text-xs mt-1 ${mutedStyle}`}>
                                                        {doctor.experience_years
                                                            ? `${doctor.experience_years} years experience`
                                                            : "Experience not available"
                                                        }
                                                    </p>

                                                </div>

                                            </div>

                                            <button
                                                type="button"
                                                className="text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-200"
                                            >
                                                <MoreVertical size={20} />
                                            </button>

                                        </div>

                                        {/* STATUS */}
                                        <div className="flex items-center justify-between mt-5">

                                            <span className={`text-xs ${mutedStyle}`}>
                                                {doctor.hospital_name || "Hospital not specified"}
                                            </span>

                                            <span
                                                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${isConnected
                                                        ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                                                        : "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300"
                                                    }`}
                                            >
                                                {status}
                                            </span>

                                        </div>

                                        {/* DOCTOR DETAILS */}
                                        <div className="grid grid-cols-2 gap-3 mt-5">

                                            <div className="bg-[#f5faff] dark:bg-slate-800 rounded-xl p-3">

                                                <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 text-xs">
                                                    <ShieldCheck size={15} />
                                                    Qualification
                                                </div>

                                                <p className={`font-semibold text-sm mt-1 ${headingStyle}`}>
                                                    {doctor.qualification || "Not provided"}
                                                </p>

                                            </div>

                                            <div className="bg-[#f5faff] dark:bg-slate-800 rounded-xl p-3">

                                                <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 text-xs">
                                                    <CalendarDays size={15} />
                                                    Connection
                                                </div>

                                                <p className={`font-semibold text-sm mt-1 ${headingStyle}`}>
                                                    {isConnected
                                                        ? "Active"
                                                        : "Awaiting approval"
                                                    }
                                                </p>

                                            </div>

                                        </div>

                                        {/* ACTIONS */}
                                        <div className="flex gap-3 mt-5">

                                            <button
                                                onClick={() => setSelectedDoctor(doctor)}
                                                className="flex-1 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-xl py-2.5 text-sm font-semibold transition"
                                            >
                                                View Profile
                                            </button>

                                            <button
                                                disabled={!isConnected}
                                                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-slate-700 disabled:text-gray-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl py-2.5 text-sm font-semibold transition flex items-center justify-center gap-2"
                                            >
                                                <CalendarDays size={16} />
                                                Book Appointment
                                            </button>

                                        </div>

                                    </div>
                                );
                            })}

                            {/* EMPTY STATE */}
                            {filteredDoctors.length === 0 && (
                                <div className="xl:col-span-2 bg-white dark:bg-slate-900 border border-blue-50 dark:border-slate-700 rounded-2xl p-10 text-center">

                                    <UserRound
                                        size={40}
                                        className="mx-auto text-gray-300 dark:text-slate-600 mb-3"
                                    />

                                    <h3 className={`font-semibold ${headingStyle}`}>
                                        {doctors.length === 0
                                            ? "No doctors connected yet"
                                            : "No doctors found"
                                        }
                                    </h3>

                                    <p className={`text-sm mt-2 ${mutedStyle}`}>
                                        {doctors.length === 0
                                            ? "Find a Doctor to send your first connection request."
                                            : "Try changing your search or filter."
                                        }
                                    </p>

                                </div>
                            )}

                        </div>
                    )}

                </div>

                {/* SHARED DOCTOR PROFILE POPUP */}
                <DoctorProfileModal
                    doctor={selectedDoctor}
                    onClose={() => setSelectedDoctor(null)}
                />

                {/* FIND DOCTOR MODAL */}
                <FindDoctorModal
                    isOpen={showDoctorModal}
                    onClose={() => setShowDoctorModal(false)}
                    myDoctors={doctors}
                    onConnectionCreated={fetchDoctors}
                />

            </div>
        </PatientLayout>
    );
}

export default MyDoctors;
