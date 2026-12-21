
import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    Users,
    Search,
    RefreshCw,
    UserRound,
    Mail,
    Phone,
    X,
    Eye,
    CalendarDays,
    Hash,
    Loader2,
    AlertCircle,
    UserCheck
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

function MyPatients() {
    const [searchParams] = useSearchParams();
    const globalPatientId = searchParams.get("patientId");

    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedPatient, setSelectedPatient] = useState(null);

    // FETCH CONNECTED PATIENTS
    const fetchPatients = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/doctor-panel/my-patients");

            setPatients(response.data.patients || []);
        } catch (err) {
            console.error("My Patients Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load patients. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    // SEARCH PATIENTS
    const filteredPatients = useMemo(() => {
        const value = search.toLowerCase().trim();

        // No local search and no global search ID
        // Show no patient cards by default
        if (!value && !globalPatientId) {
            return [];
        }

        // LOCAL SEARCH
        if (value) {
            return patients.filter((patient) =>
                [
                    patient.full_name,
                    patient.health_id,
                    patient.email,
                    patient.phone
                ].some((field) =>
                    String(field || "").toLowerCase().includes(value)
                )
            );
        }

        // NAVBAR GLOBAL SEARCH
        return patients.filter(
            (patient) =>
                String(patient.patient_id) === String(globalPatientId)
        );

    }, [patients, search, globalPatientId]);

    // PATIENT INITIALS
    const getInitials = (name = "") => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase();
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "Not available";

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

    // DYNAMIC PATIENT COLORS
    const getPatientColor = (id) => {
        const colors = [
            "bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300",
            "bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300",
            "bg-green-100 text-green-600 dark:bg-green-950/60 dark:text-green-300",
            "bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-300"
        ];

        return colors[(Number(id) || 0) % colors.length];
    };

    const connectedPatients = patients.length;

    const cardStyle =
        "rounded-2xl border border-blue-50 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm transition-colors duration-300";

    const headingStyle =
        "font-bold text-[#092b65] dark:text-slate-100";

    const mutedStyle =
        "text-gray-500 dark:text-slate-400";

    const detailBoxStyle =
        "rounded-xl bg-[#f5faff] dark:bg-slate-800 p-3 transition-colors duration-300";

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* PAGE HEADER */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[#092b65] dark:text-slate-100">
                            My Patients
                        </h1>

                        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                            View and manage all your connected patients.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={fetchPatients}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw
                            size={18}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* SUMMARY CARDS */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {/* TOTAL CONNECTED PATIENTS */}
                    <div className={`${cardStyle} flex items-center gap-4 p-5`}>
                        <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
                            <Users size={25} />
                        </div>

                        <div>
                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                Total Connected Patients
                            </p>

                            <h2 className="mt-1 text-2xl font-bold text-[#092b65] dark:text-slate-100">
                                {loading ? "..." : connectedPatients}
                            </h2>

                            <p className="mt-1 text-xs font-medium text-green-600 dark:text-green-400">
                                Accepted connections
                            </p>
                        </div>
                    </div>

                    {/* MATCHING PATIENTS */}
                    <div className={`${cardStyle} flex items-center gap-4 p-5`}>
                        <div className="rounded-xl bg-purple-100 p-3 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300">
                            <Search size={25} />
                        </div>

                        <div>
                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                Matching Patients
                            </p>

                            <h2 className="mt-1 text-2xl font-bold text-[#092b65] dark:text-slate-100">
                                {loading ? "..." : filteredPatients.length}
                            </h2>

                            <p className="mt-1 text-xs font-medium text-purple-600 dark:text-purple-400">
                                Based on your search
                            </p>
                        </div>
                    </div>
                </div>

                {/* SEARCH SECTION */}
                <div className={`${cardStyle} p-4`}>
                    <div className="relative">
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                        />

                        <input
                            type="text"
                            placeholder="Search by patient name, Health ID, email or phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-gray-100 dark:border-slate-700 bg-[#f5faff] dark:bg-slate-800 py-3 pl-11 pr-4 text-sm text-gray-800 dark:text-slate-100 outline-none transition placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:border-blue-300 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50"
                        />
                    </div>
                </div>

                {/* PATIENT LIST */}
                <div>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                            Your Connected Patients
                        </h2>

                        <span className="text-sm text-gray-500 dark:text-slate-400">
                            {loading
                                ? "Loading..."
                                : `${filteredPatients.length} Patients`
                            }
                        </span>
                    </div>

                    {/* LOADING STATE */}
                    {loading && (
                        <div className={`${cardStyle} flex min-h-64 flex-col items-center justify-center gap-3 p-10`}>
                            <Loader2
                                size={32}
                                className="animate-spin text-blue-600 dark:text-blue-400"
                            />

                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                Loading your patients...
                            </p>
                        </div>
                    )}

                    {/* ERROR STATE */}
                    {!loading && error && (
                        <div className="rounded-2xl border border-red-100 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-8 text-center">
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
                                onClick={fetchPatients}
                                className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* PATIENT CARDS */}
                    {!loading && !error && (
                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                            {filteredPatients.map((patient) => (
                                <div
                                    key={patient.patient_id}
                                    className={`${cardStyle} p-5 transition hover:border-blue-100 dark:hover:border-slate-600 hover:shadow-md`}
                                >
                                    {/* PATIENT INFORMATION */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div
                                                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${getPatientColor(patient.patient_id)}`}
                                            >
                                                {getInitials(patient.full_name)}
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="truncate font-bold text-[#092b65] dark:text-slate-100">
                                                    {patient.full_name}
                                                </h3>

                                                <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                                                    Patient ID: #{patient.patient_id}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-100 dark:bg-green-950/50 px-3 py-1.5 text-xs font-semibold text-green-700 dark:text-green-400">
                                            <UserCheck size={14} />
                                            Connected
                                        </span>
                                    </div>

                                    {/* CONNECTION INFORMATION */}
                                    <div className="mt-5 flex items-center justify-between gap-3">
                                        <span className="text-xs text-gray-500 dark:text-slate-400">
                                            HealthRace Patient
                                        </span>

                                        <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                                            Active Connection
                                        </span>
                                    </div>

                                    {/* PATIENT DETAILS */}
                                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                        {/* HEALTH ID */}
                                        <div className={detailBoxStyle}>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                                                <Hash size={15} />
                                                Health ID
                                            </div>

                                            <p className="mt-1 break-all text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                {patient.health_id || "Not available"}
                                            </p>
                                        </div>

                                        {/* CONNECTION DATE */}
                                        <div className={detailBoxStyle}>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                                                <CalendarDays size={15} />
                                                Connection
                                            </div>

                                            <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                {formatDate(
                                                    patient.updated_at ||
                                                    patient.requested_at
                                                )}
                                            </p>
                                        </div>

                                        {/* EMAIL */}
                                        <div className={detailBoxStyle}>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                                                <Mail size={15} />
                                                Email Address
                                            </div>

                                            <p className="mt-1 break-all text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                {patient.email || "Not available"}
                                            </p>
                                        </div>

                                        {/* PHONE */}
                                        <div className={detailBoxStyle}>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                                                <Phone size={15} />
                                                Phone Number
                                            </div>

                                            <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                {patient.phone || "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* CARD ACTIONS */}
                                    <div className="mt-5 flex gap-3 border-t border-gray-100 dark:border-slate-700 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedPatient(patient)}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 dark:border-blue-800 py-2.5 text-sm font-semibold text-blue-600 dark:text-blue-400 transition hover:bg-blue-50 dark:hover:bg-blue-950/40"
                                        >
                                            <Eye size={16} />
                                            View Profile
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {/* EMPTY STATE */}
                            {filteredPatients.length === 0 && (
                                <div className={`${cardStyle} p-10 text-center xl:col-span-2`}>
                                    <UserRound
                                        size={40}
                                        className="mx-auto mb-3 text-gray-300 dark:text-slate-600"
                                    />

                                    <h3 className="font-semibold text-[#092b65] dark:text-slate-100">
                                        {!search.trim() && !globalPatientId
                                            ? "Search for a Patient"
                                            : patients.length === 0
                                                ? "No connected patients yet"
                                                : "No matching patients found"
                                        }
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
                                        {!search.trim() && !globalPatientId
                                            ? "Search by patient name, Health ID, email or phone to view patient details."
                                            : patients.length === 0
                                                ? "Patients whose connection requests you accept will appear here."
                                                : "Try searching with another name, Health ID or phone number."
                                        }
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* PATIENT PROFILE MODAL */}
                {selectedPatient && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
                        onClick={() => setSelectedPatient(null)}
                    >
                        <div
                            className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* MODAL HEADER */}
                            <div className="flex items-center justify-between bg-[#092b65] px-5 py-4">
                                <div>
                                    <h2 className="text-lg font-bold text-white">
                                        Patient Profile
                                    </h2>

                                    <p className="mt-1 text-xs text-blue-100">
                                        Connected patient information
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedPatient(null)}
                                    className="rounded-lg p-2 text-white transition hover:bg-white/10"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* MODAL BODY */}
                            <div className="p-6">
                                {/* PATIENT PROFILE */}
                                <div className="mb-6 flex flex-col items-center text-center">
                                    <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-2xl font-bold text-[#092b65] dark:text-blue-300">
                                        {getInitials(selectedPatient.full_name)}
                                    </div>

                                    <h3 className="text-xl font-bold text-[#092b65] dark:text-slate-100">
                                        {selectedPatient.full_name}
                                    </h3>

                                    <span className="mt-2 rounded-full bg-green-100 dark:bg-green-950/50 px-3 py-1 text-xs font-semibold text-green-700 dark:text-green-400">
                                        Connected Patient
                                    </span>
                                </div>

                                {/* PROFILE DETAILS */}
                                <div className="space-y-4">

                                    <div className="flex items-start gap-3">
                                        <Hash
                                            size={19}
                                            className="mt-0.5 shrink-0 text-blue-500 dark:text-blue-400"
                                        />

                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-slate-400">
                                                Health ID
                                            </p>

                                            <p className="break-all font-semibold text-[#092b65] dark:text-slate-100">
                                                {selectedPatient.health_id || "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <UserRound
                                            size={19}
                                            className="mt-0.5 shrink-0 text-blue-500 dark:text-blue-400"
                                        />

                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-slate-400">
                                                Patient ID
                                            </p>

                                            <p className="font-semibold text-[#092b65] dark:text-slate-100">
                                                #{selectedPatient.patient_id}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <Mail
                                            size={19}
                                            className="mt-0.5 shrink-0 text-blue-500 dark:text-blue-400"
                                        />

                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-500 dark:text-slate-400">
                                                Email Address
                                            </p>

                                            <p className="break-all font-semibold text-[#092b65] dark:text-slate-100">
                                                {selectedPatient.email || "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <Phone
                                            size={19}
                                            className="mt-0.5 shrink-0 text-blue-500 dark:text-blue-400"
                                        />

                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-slate-400">
                                                Phone Number
                                            </p>

                                            <p className="font-semibold text-[#092b65] dark:text-slate-100">
                                                {selectedPatient.phone || "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <CalendarDays
                                            size={19}
                                            className="mt-0.5 shrink-0 text-blue-500 dark:text-blue-400"
                                        />

                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-slate-400">
                                                Connection Date
                                            </p>

                                            <p className="font-semibold text-[#092b65] dark:text-slate-100">
                                                {formatDate(
                                                    selectedPatient.updated_at ||
                                                    selectedPatient.requested_at
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* CLOSE BUTTON */}
                                <button
                                    type="button"
                                    onClick={() => setSelectedPatient(null)}
                                    className="mt-7 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                                >
                                    Close Profile
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DoctorLayout>
    );
}

export default MyPatients;
