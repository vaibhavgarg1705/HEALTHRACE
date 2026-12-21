import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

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
    const [searchParams, setSearchParams] = useSearchParams();
    const patientIdFilter = searchParams.get("patientId");
    const recordIdFilter = searchParams.get("recordId");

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

    // Global search se aaye patient ko tab select karo jab patient list load ho jaye.
    useEffect(() => {
        if (!patientIdFilter || loadingPatients) return;

        const matchedPatient = patients.find(
            (patient) => String(patient.patient_id) === String(patientIdFilter)
        );

        if (matchedPatient) {
            setSelectedPatient(String(matchedPatient.patient_id));
            setActiveType("all");
        } else {
            setSelectedPatient("");
            setRecords([]);
            setError("The patient from global search was not found in your connected patients.");
        }
    }, [patients, patientIdFilter, loadingPatients]);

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

        return patients.filter((patient) => {
            const matchesPatientId =
                !patientIdFilter ||
                String(patient.patient_id) === String(patientIdFilter);

            const matchesSearch =
                !value ||
                `${patient.full_name || ""} ${patient.health_id || ""}`
                    .toLowerCase()
                    .includes(value);

            return matchesPatientId && matchesSearch;
        });
    }, [patients, search, patientIdFilter]);

    const filteredRecords = useMemo(() => {
        return records.filter((record) => {
            const matchesRecordId =
                !recordIdFilter ||
                String(record.record_id) === String(recordIdFilter);

            const matchesType =
                activeType === "all" || record.record_type === activeType;

            return matchesRecordId && matchesType;
        });
    }, [records, activeType, recordIdFilter]);

    const recordsWithFiles = records.filter(
        (record) => Boolean(record.file_path)
    ).length;

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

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
            lab_report: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
            scan: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
            diagnosis: "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
            prescription: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
            other: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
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

    const clearUrlFilters = () => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete("patientId");
        nextParams.delete("recordId");
        setSearchParams(nextParams);
    };

    const handleSearchChange = (value) => {
        setSearch(value);
        setSelectedPatient("");
        setRecords([]);
        setActiveType("all");
        setError("");

        if (patientIdFilter || recordIdFilter) {
            clearUrlFilters();
        }
    };

    const handlePatientSelect = (patientId) => {
        setSelectedPatient(String(patientId));
        setActiveType("all");
        setError("");

        const nextParams = new URLSearchParams(searchParams);
        nextParams.set("patientId", String(patientId));
        nextParams.delete("recordId");
        setSearchParams(nextParams);
    };

    const clearSearch = () => {
        setSearch("");
        setSelectedPatient("");
        setRecords([]);
        setActiveType("all");
        setError("");
        clearUrlFilters();
    };

    const clearPatientSelection = () => {
        setSelectedPatient("");
        setRecords([]);
        setActiveType("all");
        setError("");
        clearUrlFilters();
    };

    const filters = [
        { key: "all", label: "All Records" },
        { key: "lab_report", label: "Lab Reports" },
        { key: "scan", label: "Scans" },
        { key: "diagnosis", label: "Diagnosis" },
        { key: "prescription", label: "Prescriptions" },
        { key: "other", label: "Other" }
    ];

    const cardStyle = "rounded-2xl border border-blue-50 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm transition-colors duration-300";

    const headingStyle = "font-bold text-[#092b65] dark:text-slate-100";

    const mutedStyle = "text-gray-500 dark:text-slate-400";

    const inputStyle = "w-full rounded-xl border border-gray-100 dark:border-slate-600 bg-[#f5faff] dark:bg-slate-900 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900";

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* PAGE HEADER */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[#092b65] dark:text-white">
                            Medical Records
                        </h1>

                        <p className={`mt-1 text-sm ${mutedStyle}`}>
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
                    <div className="flex items-center justify-between rounded-xl border border-red-100 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-600 dark:text-red-300">
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            className="rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* GLOBAL SEARCH FILTER */}
                {(patientIdFilter || recordIdFilter) && (
                    <div className="flex flex-col gap-3 rounded-xl border border-blue-100 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                                Global search filter is active
                            </p>
                            <p className="mt-1 text-xs text-blue-700 dark:text-blue-300">
                                {recordIdFilter
                                    ? `Showing medical record #${recordIdFilter}`
                                    : `Showing patient #${patientIdFilter} and their medical records`}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={clearPatientSelection}
                            className="w-fit rounded-lg bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 transition hover:bg-blue-100 dark:hover:bg-slate-700"
                        >
                            Clear filter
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
                <div className={`${cardStyle} space-y-4 p-5`}>
                    <div>
                        <h2 className={headingStyle}>
                            Find Patient
                        </h2>

                        <p className={`mt-1 text-sm ${mutedStyle}`}>
                            Search by patient name or Health ID to access medical records.
                        </p>
                    </div>

                    <div className="relative">
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                        />

                        <input
                            value={search}
                            onChange={(e) =>
                                handleSearchChange(e.target.value)
                            }
                            placeholder="Search patient name or Health ID..."
                            className={`${inputStyle} pl-11 pr-11`}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-white"
                            >
                                <X size={17} />
                            </button>
                        )}
                    </div>

                    {loadingPatients ? (
                        <div className={`flex items-center justify-center gap-2 py-6 text-sm ${mutedStyle}`}>
                            <Loader2
                                size={19}
                                className="animate-spin text-blue-600"
                            />
                            Loading patients...
                        </div>
                    ) : filteredPatients.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-200 dark:border-slate-700 py-8 text-center">
                            <UserRound
                                size={32}
                                className="mx-auto mb-2 text-gray-300 dark:text-slate-600"
                            />

                            <p className="font-semibold text-gray-600 dark:text-slate-300">
                                {patients.length === 0
                                    ? "No connected patients"
                                    : "No patients found"}
                            </p>

                            <p className={`mt-1 text-xs ${mutedStyle}`}>
                                {patients.length === 0
                                    ? "Connected patients will appear here."
                                    : "Try another name or Health ID."}
                            </p>
                        </div>
                    ) : (
                        <div>
                            <div className="mb-3 flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500">
                                    Patients ({filteredPatients.length})
                                </p>

                                {selectedPatient && (
                                    <button
                                        type="button"
                                        onClick={clearPatientSelection}
                                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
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
                                                ? "border-blue-300 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/50 shadow-sm"
                                                : "border-gray-100 dark:border-slate-700 bg-[#f9fbff] dark:bg-slate-900 hover:border-blue-200 hover:bg-blue-50/50 dark:hover:bg-slate-700"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950 text-[#092b65] dark:text-blue-300">
                                                    <UserRound size={20} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-bold text-[#092b65] dark:text-slate-100">
                                                        {patient.full_name}
                                                    </p>

                                                    <p className={`mt-1 truncate text-xs ${mutedStyle}`}>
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
                    <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white dark:bg-slate-800 text-blue-600">
                                <UserRound size={23} />
                            </div>

                            <div>
                                <p className="font-bold text-[#092b65] dark:text-slate-100">
                                    {selectedPatientData.full_name}
                                </p>

                                <p className={`mt-1 text-xs ${mutedStyle}`}>
                                    Health ID: {selectedPatientData.health_id || "N/A"}
                                </p>
                            </div>
                        </div>

                        <span className="w-fit rounded-full bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                            {records.length} Records
                        </span>
                    </div>
                )}

                {/* RECORD HISTORY */}
                <div className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className={`text-lg ${headingStyle}`}>
                                Patient Medical History
                            </h2>

                            <p className={`mt-1 text-sm ${mutedStyle}`}>
                                {selectedPatient
                                    ? "Medical reports and documents uploaded by this patient."
                                    : "Select a patient to view their medical history."}
                            </p>
                        </div>

                        {selectedPatient && (
                            <span className={`text-sm ${mutedStyle}`}>
                                {filteredRecords.length} Records
                            </span>
                        )}
                    </div>

                    {/* RECORD TYPE FILTERS */}
                    {selectedPatient && records.length > 0 && (
                        <div className={`${cardStyle} flex flex-wrap gap-2 p-4`}>
                            {filters.map((filter) => (
                                <button
                                    key={filter.key}
                                    type="button"
                                    onClick={() => setActiveType(filter.key)}
                                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${activeType === filter.key
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "bg-[#f5faff] dark:bg-slate-700 text-gray-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-600"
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
                        <div className={`${cardStyle} py-20 text-center`}>
                            <FolderOpen
                                size={42}
                                className="mx-auto mb-3 text-gray-300 dark:text-slate-600"
                            />

                            <h3 className={headingStyle}>
                                Search and Select a Patient
                            </h3>

                            <p className={`mx-auto mt-2 max-w-md px-4 text-sm ${mutedStyle}`}>
                                Select a connected patient above to view their medical records and uploaded files.
                            </p>
                        </div>
                    ) : loadingRecords ? (
                        <div className={`${cardStyle} flex min-h-64 flex-col items-center justify-center gap-3 p-10`}>
                            <Loader2
                                size={30}
                                className="animate-spin text-blue-600"
                            />

                            <p className={`text-sm ${mutedStyle}`}>
                                Loading medical records...
                            </p>
                        </div>
                    ) : filteredRecords.length === 0 ? (
                        <div className={`${cardStyle} py-16 text-center`}>
                            <FolderOpen
                                size={42}
                                className="mx-auto mb-3 text-gray-300 dark:text-slate-600"
                            />

                            <h3 className="font-semibold text-[#092b65] dark:text-slate-100">
                                {records.length === 0
                                    ? "No medical records found"
                                    : "No records in this category"}
                            </h3>

                            <p className={`mt-2 text-sm ${mutedStyle}`}>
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
                                    className={`${cardStyle} p-5 transition hover:border-blue-100 dark:hover:border-slate-600 hover:shadow-md ${recordIdFilter && String(record.record_id) === String(recordIdFilter)
                                        ? "border-2 border-blue-500 dark:border-blue-400 ring-2 ring-blue-100 dark:ring-blue-900"
                                        : ""
                                        }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300">
                                                {record.record_type === "scan" ? (
                                                    <FileImage size={22} />
                                                ) : record.record_type === "diagnosis" ? (
                                                    <Activity size={22} />
                                                ) : (
                                                    <FileText size={22} />
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="wrap-break-word font-bold text-[#092b65] dark:text-slate-100">
                                                    {record.record_title || "Untitled Record"}
                                                </h3>

                                                {recordIdFilter && String(record.record_id) === String(recordIdFilter) && (
                                                    <span className="mt-1 inline-flex rounded-full bg-blue-100 dark:bg-blue-950 px-2 py-1 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                                                        Global search result
                                                    </span>
                                                )}

                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getTypeStyle(record.record_type)}`}
                                                    >
                                                        {(record.record_type || "other").replace("_", " ")}
                                                    </span>

                                                    <span className={`flex items-center gap-1 text-xs ${mutedStyle}`}>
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
                                        <div className="mt-4 rounded-xl bg-[#f5faff] dark:bg-slate-900 p-4">
                                            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                                                DESCRIPTION
                                            </p>

                                            <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-slate-300">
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
        blue: "bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300",
        purple: "bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300",
        green: "bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-300"
    };

    return (
        <div className="flex items-center gap-4 rounded-2xl border border-blue-50 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm transition-colors duration-300">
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

export default DocMedicalRecords;