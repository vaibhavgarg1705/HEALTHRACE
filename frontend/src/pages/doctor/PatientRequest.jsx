
import React, { useEffect, useMemo, useState } from "react";

import {
    Users,
    UserRound,
    Search,
    RefreshCw,
    Check,
    X,
    Clock,
    Mail,
    Phone,
    Hash,
    CalendarDays,
    CheckCircle,
    XCircle,
    Loader2,
    Inbox
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

function PatientRequests() {
    const [requests, setRequests] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch pending requests
    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await api.get(
                "/doctor-panel/patient-requests"
            );

            setRequests(res.data.requests || []);

        } catch (err) {
            console.error("Fetch Patient Requests:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load patient requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    // Search filtering
    const filteredRequests = useMemo(() => {
        const value = search.toLowerCase().trim();

        if (!value) return requests;

        return requests.filter((patient) =>
            [
                patient.patient_name,
                patient.patient_email,
                patient.health_id,
                patient.patient_phone
            ].some((field) =>
                String(field || "").toLowerCase().includes(value)
            )
        );
    }, [requests, search]);

    // Format date safely
    const formatDate = (date) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // Calculate age
    const calculateAge = (dob) => {
        if (!dob) return null;

        const birthDate = new Date(dob);

        if (Number.isNaN(birthDate.getTime())) return null;

        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();

        const monthDifference =
            today.getMonth() - birthDate.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 &&
                today.getDate() < birthDate.getDate())
        ) {
            age--;
        }

        return age >= 0 ? age : null;
    };

    // Accept / Reject request
    const handleRequestAction = async (connectionId, action) => {
        try {
            setActionLoading(`${connectionId}-${action}`);
            setError("");
            setSuccess("");

            await api.patch(
                `/doctor-panel/patient-requests/${connectionId}/${action}`
            );

            setRequests((prev) =>
                prev.filter(
                    (request) =>
                        request.connection_id !== connectionId
                )
            );

            setSuccess(
                action === "accept"
                    ? "Patient request accepted successfully."
                    : "Patient request rejected successfully."
            );

        } catch (err) {
            console.error("Patient Request Action:", err);

            setError(
                err.response?.data?.message ||
                `Unable to ${action} patient request.`
            );

        } finally {
            setActionLoading(null);
        }
    };

    const totalRequests = requests.length;

    const maleCount = requests.filter(
        (item) =>
            String(item.gender || "").toLowerCase() === "male"
    ).length;

    const femaleCount = requests.filter(
        (item) =>
            String(item.gender || "").toLowerCase() === "female"
    ).length;

    const SummaryCard = ({ icon: Icon, title, value, color }) => (
        <div className="rounded-2xl border border-blue-50 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-[#092b65]">
                        {value}
                    </h3>
                </div>

                <div className={`rounded-xl p-3 ${color}`}>
                    <Icon size={23} />
                </div>
            </div>
        </div>
    );

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[#092b65]">
                            Patient Requests
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage patients who want to connect with you.
                        </p>
                    </div>

                    <button
                        onClick={fetchRequests}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#092b65] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        <XCircle size={18} />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                        <CheckCircle size={18} />
                        {success}
                    </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <SummaryCard
                        icon={Users}
                        title="Pending Requests"
                        value={totalRequests}
                        color="bg-blue-50 text-blue-700"
                    />

                    <SummaryCard
                        icon={UserRound}
                        title="Male Patients"
                        value={maleCount}
                        color="bg-indigo-50 text-indigo-700"
                    />

                    <SummaryCard
                        icon={Users}
                        title="Female Patients"
                        value={femaleCount}
                        color="bg-pink-50 text-pink-700"
                    />
                </div>

                {/* Search */}
                <div className="rounded-2xl border border-blue-50 bg-white p-4 shadow-sm">
                    <div className="relative">
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by patient name, email, phone or Health ID..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>
                </div>

                {/* Requests Heading */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-[#092b65]">
                            Connection Requests
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {filteredRequests.length} pending request(s) found
                        </p>
                    </div>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-62.5 flex-col items-center justify-center gap-3 rounded-2xl border border-blue-50 bg-white">
                        <Loader2
                            size={34}
                            className="animate-spin text-[#092b65]"
                        />

                        <p className="text-sm text-slate-500">
                            Loading patient requests...
                        </p>
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="flex min-h-70 flex-col items-center justify-center rounded-2xl border border-blue-50 bg-white px-4 text-center shadow-sm">
                        <div className="mb-4 rounded-full bg-blue-50 p-5">
                            <Inbox
                                size={36}
                                className="text-[#092b65]"
                            />
                        </div>

                        <h3 className="text-lg font-bold text-[#092b65]">
                            {search
                                ? "No matching requests"
                                : "No Pending Requests"}
                        </h3>

                        <p className="mt-2 max-w-md text-sm text-slate-500">
                            {search
                                ? "Try searching with another patient name or Health ID."
                                : "New patient connection requests will appear here."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                        {filteredRequests.map((patient) => {
                            const age = calculateAge(
                                patient.date_of_birth
                            );

                            const isAccepting =
                                actionLoading ===
                                `${patient.connection_id}-accept`;

                            const isRejecting =
                                actionLoading ===
                                `${patient.connection_id}-reject`;

                            const isProcessing =
                                isAccepting || isRejecting;

                            return (
                                <div
                                    key={patient.connection_id}
                                    className="rounded-2xl border border-blue-50 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                >
                                    {/* Patient Header */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#092b65]">
                                                <UserRound size={25} />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="truncate text-base font-bold text-[#092b65]">
                                                    {patient.patient_name}
                                                </h3>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    Patient ID: {patient.patient_id}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                            <Clock size={13} />
                                            Pending
                                        </span>
                                    </div>

                                    {/* Patient Details */}
                                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Mail
                                                size={16}
                                                className="shrink-0 text-blue-600"
                                            />
                                            <span className="break-all">
                                                {patient.patient_email || "Email unavailable"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Phone
                                                size={16}
                                                className="shrink-0 text-blue-600"
                                            />
                                            <span>
                                                {patient.patient_phone || "Phone unavailable"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Hash
                                                size={16}
                                                className="shrink-0 text-blue-600"
                                            />
                                            <span>
                                                {patient.health_id || "Health ID unavailable"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <CalendarDays
                                                size={16}
                                                className="shrink-0 text-blue-600"
                                            />
                                            <span>
                                                {age !== null
                                                    ? `${age} years old`
                                                    : "Age unavailable"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Additional Information */}
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {patient.gender && (
                                            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                                                {patient.gender}
                                            </span>
                                        )}

                                        {patient.blood_group && (
                                            <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
                                                Blood Group: {patient.blood_group}
                                            </span>
                                        )}
                                    </div>

                                    {/* Request Date */}
                                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                                        <CalendarDays size={15} />

                                        Requested on{" "}
                                        {formatDate(patient.requested_at)}
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">

                                        <button
                                            onClick={() =>
                                                handleRequestAction(
                                                    patient.connection_id,
                                                    "accept"
                                                )
                                            }
                                            disabled={isProcessing}
                                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#092b65] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isAccepting ? (
                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Check size={17} />
                                            )}

                                            {isAccepting
                                                ? "Accepting..."
                                                : "Accept Request"}
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleRequestAction(
                                                    patient.connection_id,
                                                    "reject"
                                                )
                                            }
                                            disabled={isProcessing}
                                            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isRejecting ? (
                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <X size={17} />
                                            )}

                                            {isRejecting
                                                ? "Rejecting..."
                                                : "Reject Request"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </DoctorLayout>
    );
}

export default PatientRequests;
