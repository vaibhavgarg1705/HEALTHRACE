
import React, { useEffect, useMemo, useState } from "react";

import {
    FileText,
    Search,
    RefreshCw,
    CalendarDays,
    UserRound,
    Download,
    FolderOpen,
    FileImage,
    Activity,
    X,
    Users,
    ClipboardList,
    Loader2
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

function DocMedicalRecords() {
    const [patients, setPatients] = useState([]);
    const [records, setRecords] = useState([]);

    const [selectedPatient, setSelectedPatient] = useState("");
    const [search, setSearch] = useState("");

    const [loadingPatients, setLoadingPatients] = useState(true);
    const [loadingRecords, setLoadingRecords] = useState(false);

    const [activeType, setActiveType] = useState("all");
    const [error, setError] = useState("");

    const fetchPatients = async () => {
        try {
            setLoadingPatients(true);
            setError("");

            const res = await api.get(
                "/doctor-panel/medical-records/patients"
            );

            setPatients(res.data.patients || []);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to load connected patients."
            );
        } finally {
            setLoadingPatients(false);
        }
    };

    const fetchRecords = async (patientId) => {
        if (!patientId) {
            setRecords([]);
            return;
        }

        try {
            setLoadingRecords(true);
            setError("");

            const res = await api.get(
                `/doctor-panel/medical-records/patient/${patientId}`
            );

            setRecords(res.data.records || []);
        } catch (err) {
            console.error(err);
            setRecords([]);
            setError(
                err.response?.data?.message ||
                "Unable to load medical records."
            );
        } finally {
            setLoadingRecords(false);
        }
    };

    const handleRefresh = async () => {
        if (selectedPatient) {
            await fetchRecords(selectedPatient);
        } else {
            await fetchPatients();
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    useEffect(() => {
        if (selectedPatient) {
            fetchRecords(selectedPatient);
        } else {
            setRecords([]);
        }
    }, [selectedPatient]);

    const selectedPatientData = patients.find(
        (patient) =>
            String(patient.patient_id) === String(selectedPatient)
    );

    const filteredPatients = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) return patients;

        return patients.filter((patient) =>
            `${patient.full_name || ""} ${patient.health_id || ""}`
                .toLowerCase()
                .includes(value)
        );
    }, [patients, search]);

    const filteredRecords = useMemo(() => {
        if (activeType === "all") return records;

        return records.filter(
            (record) => record.record_type === activeType
        );
    }, [records, activeType]);

    const recordsWithFiles = records.filter(
        (record) => Boolean(record.file_path)
    ).length;

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        // SQL DATE ko timezone shift ke bina format karo.
        const value = String(date).slice(0, 10);
        const parsedDate = new Date(`${value}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getTypeStyle = (type) => {
        const styles = {
            lab_report: "bg-blue-100 text-blue-700",
            scan: "bg-purple-100 text-purple-700",
            diagnosis: "bg-yellow-100 text-yellow-700",
            prescription: "bg-green-100 text-green-700",
            other: "bg-gray-100 text-gray-700"
        };

        return styles[type] || styles.other;
    };

    const getFileUrl = (filePath) => {
        if (!filePath) return null;

        if (/^https?:\/\//i.test(filePath)) {
            return filePath;
        }

        return `http://localhost:5000/${filePath.replace(/^\/+/, "")}`;
    };

    const handleSearchChange = (value) => {
        setSearch(value);
        setSelectedPatient("");
        setRecords([]);
        setActiveType("all");
        setError("");
    };

    const handlePatientSelect = (patientId) => {
        setSelectedPatient(String(patientId));
        setActiveType("all");
        setError("");
    };

    const clearSearch = () => {
        setSearch("");
        setSelectedPatient("");
        setRecords([]);
        setActiveType("all");
        setError("");
    };

    const filters = [
        { key: "all", label: "All Records" },
        { key: "lab_report", label: "Lab Reports" },
        { key: "scan", label: "Scans" },
        { key: "diagnosis", label: "Diagnosis" },
        { key: "prescription", label: "Prescriptions" },
        { key: "other", label: "Other" }
    ];

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* PAGE HEADER */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[#092b65]">
                            Medical Records
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Search patients and view their medical history and reports.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loadingPatients || loadingRecords}
                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                        <RefreshCw
                            size={18}
                            className={
                                loadingPatients || loadingRecords
                                    ? "animate-spin"
                                    : ""
                            }
                        />
                        Refresh
                    </button>
                </div>

                {/* ERROR */}
                {error && (
                    <div className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            className="rounded-lg p-1 hover:bg-red-100"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* SUMMARY CARDS */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <SummaryCard
                        title="Connected Patients"
                        value={patients.length}
                        icon={<Users size={24} />}
                        color="blue"
                    />

                    <SummaryCard
                        title="Total Medical Records"
                        value={records.length}
                        icon={<ClipboardList size={24} />}
                        color="purple"
                    />

                    <SummaryCard
                        title="Available Files"
                        value={recordsWithFiles}
                        icon={<FileText size={24} />}
                        color="green"
                    />
                </div>

                {/* SEARCH AND PATIENT SELECTION */}
                <div className="space-y-4 rounded-2xl border border-blue-50 bg-white p-5 shadow-sm">
                    <div>
                        <h2 className="font-bold text-[#092b65]">
                            Find Patient
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Search by patient name or Health ID to access medical records.
                        </p>
                    </div>

                    <div className="relative">
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            value={search}
                            onChange={(e) =>
                                handleSearchChange(e.target.value)
                            }
                            placeholder="Search patient name or Health ID..."
                            className="w-full rounded-xl border border-gray-100 bg-[#f5faff] py-3 pl-11 pr-11 text-sm outline-none transition focus:border-blue-200 focus:ring-2 focus:ring-blue-100"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                            >
                                <X size={17} />
                            </button>
                        )}
                    </div>

                    {loadingPatients ? (
                        <div className="flex items-center justify-center gap-2 py-6 text-sm text-gray-500">
                            <Loader2
                                size={19}
                                className="animate-spin text-blue-600"
                            />
                            Loading patients...
                        </div>
                    ) : filteredPatients.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-200 py-8 text-center">
                            <UserRound
                                size={32}
                                className="mx-auto mb-2 text-gray-300"
                            />

                            <p className="font-semibold text-gray-600">
                                {patients.length === 0
                                    ? "No connected patients"
                                    : "No patients found"}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                {patients.length === 0
                                    ? "Connected patients will appear here."
                                    : "Try another name or Health ID."}
                            </p>
                        </div>
                    ) : (
                        <div>
                            <div className="mb-3 flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                    Patients ({filteredPatients.length})
                                </p>

                                {selectedPatient && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                                    >
                                        Clear selection
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredPatients.map((patient) => {
                                    const isSelected =
                                        selectedPatient ===
                                        String(patient.patient_id);

                                    return (
                                        <button
                                            key={patient.patient_id}
                                            type="button"
                                            onClick={() =>
                                                handlePatientSelect(
                                                    patient.patient_id
                                                )
                                            }
                                            className={`rounded-xl border p-4 text-left transition ${isSelected
                                                    ? "border-blue-300 bg-blue-50 shadow-sm"
                                                    : "border-gray-100 bg-[#f9fbff] hover:border-blue-200 hover:bg-blue-50/50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#092b65]">
                                                    <UserRound size={20} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-bold text-[#092b65]">
                                                        {patient.full_name}
                                                    </p>

                                                    <p className="mt-1 truncate text-xs text-gray-500">
                                                        {patient.health_id || "Health ID unavailable"}
                                                    </p>
                                                </div>

                                                {isSelected && (
                                                    <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-bold text-white">
                                                        Selected
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* SELECTED PATIENT */}
                {selectedPatientData && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600">
                                <UserRound size={23} />
                            </div>

                            <div>
                                <p className="font-bold text-[#092b65]">
                                    {selectedPatientData.full_name}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    Health ID: {selectedPatientData.health_id || "N/A"}
                                </p>
                            </div>
                        </div>

                        <span className="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-blue-700">
                            {records.length} Records
                        </span>
                    </div>
                )}

                {/* RECORD HISTORY */}
                <div className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#092b65]">
                                Patient Medical History
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {selectedPatient
                                    ? "Medical reports and documents uploaded by this patient."
                                    : "Select a patient to view their medical history."}
                            </p>
                        </div>

                        {selectedPatient && (
                            <span className="text-sm text-gray-500">
                                {filteredRecords.length} Records
                            </span>
                        )}
                    </div>

                    {/* RECORD TYPE FILTERS */}
                    {selectedPatient && records.length > 0 && (
                        <div className="flex flex-wrap gap-2 rounded-2xl border border-blue-50 bg-white p-4 shadow-sm">
                            {filters.map((filter) => (
                                <button
                                    key={filter.key}
                                    type="button"
                                    onClick={() => setActiveType(filter.key)}
                                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${activeType === filter.key
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : "bg-[#f5faff] text-gray-600 hover:bg-blue-50"
                                        }`}
                                >
                                    {filter.label}
                                    {filter.key === "all" && (
                                        <span className="ml-2 opacity-80">
                                            {records.length}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {!selectedPatient ? (
                        <div className="rounded-2xl border border-blue-50 bg-white py-20 text-center shadow-sm">
                            <FolderOpen
                                size={42}
                                className="mx-auto mb-3 text-gray-300"
                            />

                            <h3 className="font-semibold text-[#092b65]">
                                Search and Select a Patient
                            </h3>

                            <p className="mx-auto mt-2 max-w-md px-4 text-sm text-gray-500">
                                Select a connected patient above to view their medical records and uploaded files.
                            </p>
                        </div>
                    ) : loadingRecords ? (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-blue-50 bg-white p-10">
                            <Loader2
                                size={30}
                                className="animate-spin text-blue-600"
                            />

                            <p className="text-sm text-gray-500">
                                Loading medical records...
                            </p>
                        </div>
                    ) : filteredRecords.length === 0 ? (
                        <div className="rounded-2xl border border-blue-50 bg-white py-16 text-center shadow-sm">
                            <FolderOpen
                                size={42}
                                className="mx-auto mb-3 text-gray-300"
                            />

                            <h3 className="font-semibold text-[#092b65]">
                                {records.length === 0
                                    ? "No medical records found"
                                    : "No records in this category"}
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {records.length === 0
                                    ? "This patient has not uploaded any medical records yet."
                                    : "Try selecting another record category."}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                            {filteredRecords.map((record) => (
                                <div
                                    key={record.record_id}
                                    className="rounded-2xl border border-blue-50 bg-white p-5 shadow-sm transition hover:border-blue-100 hover:shadow-md"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                                                {record.record_type === "scan" ? (
                                                    <FileImage size={22} />
                                                ) : record.record_type === "diagnosis" ? (
                                                    <Activity size={22} />
                                                ) : (
                                                    <FileText size={22} />
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="wrap-break-word font-bold text-[#092b65]">
                                                    {record.record_title || "Untitled Record"}
                                                </h3>

                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getTypeStyle(record.record_type)}`}
                                                    >
                                                        {(record.record_type || "other").replace("_", " ")}
                                                    </span>

                                                    <span className="flex items-center gap-1 text-xs text-gray-500">
                                                        <CalendarDays size={13} />
                                                        {formatDate(record.record_date)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {record.file_path && (
                                            <a
                                                href={getFileUrl(record.file_path)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                                            >
                                                <Download size={15} />
                                                View File
                                            </a>
                                        )}
                                    </div>

                                    {record.description && (
                                        <div className="mt-4 rounded-xl bg-[#f5faff] p-4">
                                            <p className="text-xs font-semibold text-gray-500">
                                                DESCRIPTION
                                            </p>

                                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                                {record.description}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DoctorLayout>
    );
}

function SummaryCard({ title, value, icon, color }) {
    const colors = {
        blue: "bg-blue-100 text-blue-600",
        purple: "bg-purple-100 text-purple-600",
        green: "bg-green-100 text-green-600"
    };

    return (
        <div className="flex items-center gap-4 rounded-2xl border border-blue-50 bg-white p-5 shadow-sm">
            <div className={`rounded-xl p-3 ${colors[color]}`}>
                {icon}
            </div>

            <div>
                <p className="text-sm text-gray-500">{title}</p>

                <h2 className="mt-1 text-2xl font-bold text-[#092b65]">
                    {value}
                </h2>
            </div>
        </div>
    );
}

export default DocMedicalRecords;
