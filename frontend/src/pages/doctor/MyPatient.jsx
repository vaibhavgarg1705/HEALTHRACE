import React, { useEffect, useMemo, useState } from "react";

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

    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedPatient, setSelectedPatient] = useState(null);

    // Fetch connected patients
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

    // Search patients
    const filteredPatients = useMemo(() => {

        const value = search.toLowerCase().trim();

        if (!value) return patients;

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

    }, [patients, search]);

    // Get patient initials
    const getInitials = (name = "") => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase();
    };

    // Format date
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

    return (
        <DoctorLayout>

            <div className="min-h-screen bg-[#f5f8ff] px-4 py-6 sm:px-6 lg:px-8">

                {/* PAGE HEADER */}
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>
                        <p className="mb-1 text-sm font-medium text-blue-600">
                            Doctor Panel / My Patients
                        </p>

                        <h1 className="text-2xl font-bold text-[#092b65] sm:text-3xl">
                            My Patients
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            View and manage all your connected patients.
                        </p>
                    </div>

                    <button
                        onClick={fetchPatients}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-2.5 text-sm font-semibold text-[#092b65] shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                </div>

                {/* STAT CARDS */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                    {/* TOTAL PATIENTS */}
                    <div className="flex min-h-32.5 items-center justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Total Connected Patients
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-[#092b65]">
                                {patients.length}
                            </h2>

                            <p className="mt-1 text-xs text-green-600">
                                Accepted connections
                            </p>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Users size={25} />
                        </div>

                    </div>

                    {/* MATCHING PATIENTS */}
                    <div className="flex min-h-32.5 items-center justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Matching Patients
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-[#092b65]">
                                {filteredPatients.length}
                            </h2>

                            <p className="mt-1 text-xs text-indigo-600">
                                Based on your search
                            </p>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Search size={25} />
                        </div>

                    </div>

                </div>

                {/* PATIENT SECTION */}
                <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">

                    {/* SECTION HEADER */}
                    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="text-lg font-bold text-[#092b65]">
                                Connected Patients
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Patients who have accepted your connection request.
                            </p>
                        </div>

                        {/* SEARCH */}
                        <div className="relative w-full sm:max-w-xs">

                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search patients..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />

                        </div>

                    </div>

                    {/* LOADING */}
                    {loading ? (

                        <div className="flex min-h-64 flex-col items-center justify-center gap-3">

                            <Loader2
                                size={32}
                                className="animate-spin text-blue-600"
                            />

                            <p className="text-sm text-slate-500">
                                Loading your patients...
                            </p>

                        </div>

                    ) : error ? (

                        /* ERROR */
                        <div className="flex min-h-64 flex-col items-center justify-center text-center">

                            <AlertCircle
                                size={35}
                                className="mb-3 text-red-500"
                            />

                            <p className="font-semibold text-slate-700">
                                Something went wrong
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                {error}
                            </p>

                            <button
                                onClick={fetchPatients}
                                className="mt-4 rounded-lg bg-[#092b65] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                            >
                                Try Again
                            </button>

                        </div>

                    ) : filteredPatients.length === 0 ? (

                        /* EMPTY STATE */
                        <div className="flex min-h-64 flex-col items-center justify-center text-center">

                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                                <Users size={30} />
                            </div>

                            <h3 className="font-semibold text-[#092b65]">
                                {search
                                    ? "No matching patients found"
                                    : "No connected patients yet"}
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-slate-500">
                                {search
                                    ? "Try another name, Health ID, email or phone number."
                                    : "Patients whose connection requests you accept will appear here."}
                            </p>

                        </div>

                    ) : (

                        /* PATIENT CARDS */
                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                            {filteredPatients.map((patient) => (

                                <div
                                    key={patient.patient_id}
                                    className="rounded-2xl border border-slate-100 bg-white p-4 transition hover:border-blue-200 hover:shadow-md sm:p-5"
                                >

                                    {/* PATIENT INFO */}
                                    <div className="flex items-start justify-between gap-3">

                                        <div className="flex min-w-0 items-center gap-3">

                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-[#092b65]">
                                                {getInitials(patient.full_name)}
                                            </div>

                                            <div className="min-w-0">

                                                <h3 className="truncate font-bold text-[#092b65]">
                                                    {patient.full_name}
                                                </h3>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    Patient ID: #{patient.patient_id}
                                                </p>

                                            </div>

                                        </div>

                                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                            <UserCheck size={13} />
                                            Connected
                                        </span>

                                    </div>

                                    {/* PATIENT DETAILS */}
                                    <div className="my-4 space-y-3">

                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Hash size={16} className="shrink-0 text-blue-500" />

                                            <span className="font-medium">
                                                Health ID:
                                            </span>

                                            <span className="truncate">
                                                {patient.health_id || "Not available"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Mail size={16} className="shrink-0 text-blue-500" />

                                            <span className="truncate">
                                                {patient.email || "Email not available"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Phone size={16} className="shrink-0 text-blue-500" />

                                            <span>
                                                {patient.phone || "Phone not available"}
                                            </span>
                                        </div>

                                    </div>

                                    {/* CARD FOOTER */}
                                    <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">

                                        <p className="flex items-center gap-2 text-xs text-slate-500">
                                            <CalendarDays size={15} />

                                            Connected: {formatDate(
                                                patient.updated_at ||
                                                patient.requested_at
                                            )}
                                        </p>

                                        <button
                                            onClick={() => setSelectedPatient(patient)}
                                            className="flex items-center justify-center gap-2 rounded-lg bg-[#092b65] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
                                        >
                                            <Eye size={16} />
                                            View Profile
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

                {/* PATIENT PROFILE MODAL */}
                {selectedPatient && (

                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                        onClick={() => setSelectedPatient(null)}
                    >

                        <div
                            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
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
                                    onClick={() => setSelectedPatient(null)}
                                    className="rounded-lg p-2 text-white transition hover:bg-white/10"
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            {/* PROFILE DETAILS */}
                            <div className="p-6">

                                <div className="mb-6 flex flex-col items-center text-center">

                                    <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-[#092b65]">
                                        {getInitials(selectedPatient.full_name)}
                                    </div>

                                    <h3 className="text-xl font-bold text-[#092b65]">
                                        {selectedPatient.full_name}
                                    </h3>

                                    <span className="mt-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                        Connected Patient
                                    </span>

                                </div>

                                <div className="space-y-4">

                                    <div className="flex items-start gap-3">
                                        <Hash className="mt-0.5 text-blue-500" size={19} />

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Health ID
                                            </p>

                                            <p className="font-semibold text-slate-700">
                                                {selectedPatient.health_id || "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <UserRound className="mt-0.5 text-blue-500" size={19} />

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Patient ID
                                            </p>

                                            <p className="font-semibold text-slate-700">
                                                #{selectedPatient.patient_id}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <Mail className="mt-0.5 text-blue-500" size={19} />

                                        <div className="min-w-0">
                                            <p className="text-xs text-slate-500">
                                                Email Address
                                            </p>

                                            <p className="break-all font-semibold text-slate-700">
                                                {selectedPatient.email || "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <Phone className="mt-0.5 text-blue-500" size={19} />

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Phone Number
                                            </p>

                                            <p className="font-semibold text-slate-700">
                                                {selectedPatient.phone || "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <CalendarDays className="mt-0.5 text-blue-500" size={19} />

                                        <div>
                                            <p className="text-xs text-slate-500">
                                                Connection Date
                                            </p>

                                            <p className="font-semibold text-slate-700">
                                                {formatDate(
                                                    selectedPatient.updated_at ||
                                                    selectedPatient.requested_at
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                </div>

                                <button
                                    onClick={() => setSelectedPatient(null)}
                                    className="mt-7 w-full rounded-xl bg-[#092b65] py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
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
