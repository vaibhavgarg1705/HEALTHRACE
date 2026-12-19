
import React, { useEffect, useMemo, useState } from "react";

import {
    Plus,
    Trash2,
    Search,
    FileText,
    CalendarDays,
    UserRound,
    Pill,
    X,
    Eye,
    RefreshCw,
    ClipboardList,
    Users,
    Loader2
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

const emptyMedicine = {
    medicine_name: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: ""
};

const cardClass =
    "rounded-2xl border border-blue-50 bg-white shadow-sm transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800";

const headingClass =
    "font-bold text-[#092b65] dark:text-slate-100";

const mutedClass =
    "text-gray-500 dark:text-slate-400";

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-[#f9fbff] px-3 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-900";

const labelClass =
    "mb-2 block text-sm font-semibold text-[#092b65] dark:text-slate-200";

function Prescriptions() {
    const [patients, setPatients] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [selectedPrescription, setSelectedPrescription] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        patient_id: "",
        diagnosis: "",
        symptoms: "",
        notes: "",
        prescription_date: new Date().toLocaleDateString("en-CA"),
        follow_up_date: "",
        medicines: [{ ...emptyMedicine }]
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [patientRes, prescriptionRes] = await Promise.all([
                api.get("/doctor-panel/prescriptions/patients"),
                api.get("/doctor-panel/prescriptions")
            ]);

            setPatients(patientRes.data.patients || []);
            setPrescriptions(prescriptionRes.data.prescriptions || []);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to load prescription data."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const updateField = (field, value) => {
        setForm((prev) => ({
            ...prev,
            [field]: value
        }));
    };

    const updateMedicine = (index, field, value) => {
        setForm((prev) => ({
            ...prev,
            medicines: prev.medicines.map((medicine, i) =>
                i === index
                    ? { ...medicine, [field]: value }
                    : medicine
            )
        }));
    };

    const addMedicine = () => {
        setForm((prev) => ({
            ...prev,
            medicines: [...prev.medicines, { ...emptyMedicine }]
        }));
    };

    const removeMedicine = (index) => {
        setForm((prev) => ({
            ...prev,
            medicines: prev.medicines.filter((_, i) => i !== index)
        }));
    };

    const resetForm = () => {
        setForm({
            patient_id: "",
            diagnosis: "",
            symptoms: "",
            notes: "",
            prescription_date: new Date().toLocaleDateString("en-CA"),
            follow_up_date: "",
            medicines: [{ ...emptyMedicine }]
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.patient_id) {
            setError("Please select a patient.");
            return;
        }

        if (!form.diagnosis.trim()) {
            setError("Please enter diagnosis.");
            return;
        }

        const validMedicines = form.medicines.filter(
            (medicine) => medicine.medicine_name.trim()
        );

        if (validMedicines.length === 0) {
            setError("Please add at least one medicine.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                patient_id: Number(form.patient_id),
                medicines: validMedicines
            };

            await api.post("/doctor-panel/prescriptions", payload);

            setSuccess("Prescription created successfully.");

            resetForm();
            setShowForm(false);

            await fetchData();
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to create prescription."
            );
        } finally {
            setSaving(false);
        }
    };

    const openPrescription = async (id) => {
        try {
            setError("");

            const res = await api.get(
                `/doctor-panel/prescriptions/${id}`
            );

            setSelectedPrescription(res.data.prescription);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to load prescription details."
            );
        }
    };

    // Patient-wise prescription filtering.
    // One patient can have multiple prescriptions, so all matches are shown.
    const filteredPrescriptions = useMemo(() => {
        // Latest prescription first
        const sorted = [...prescriptions].sort((a, b) => {
            const dateA = String(a.prescription_date || "").slice(0, 10);
            const dateB = String(b.prescription_date || "").slice(0, 10);

            return dateB.localeCompare(dateA);
        });

        const value = search.toLowerCase().trim();

        // Default: show only the latest prescription
        if (!value) {
            return sorted.slice(0, 1);
        }

        // Search: show all matching prescriptions
        return sorted.filter((item) =>
            item.patient_name?.toLowerCase().includes(value) ||
            item.health_id?.toLowerCase().includes(value) ||
            item.diagnosis?.toLowerCase().includes(value)
        );
    }, [prescriptions, search]);

    const totalMedicines = prescriptions.reduce(
        (total, item) => total + Number(item.medicine_count || 0),
        0
    );

    const formatDate = (date) => {
        if (!date) return "N/A";

        const value = String(date).slice(0, 10);
        const parsedDate = new Date(`${value}T00:00:00`);

        return Number.isNaN(parsedDate.getTime())
            ? "N/A"
            : parsedDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
    };

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* PAGE HEADER */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[#092b65] dark:text-slate-100">
                            Prescriptions
                        </h1>

                        <p className={`mt-1 text-sm ${mutedClass}`}>
                            Create prescriptions and manage your treatment history.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={fetchData}
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                        >
                            <RefreshCw
                                size={18}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setError("");
                                setSuccess("");
                                resetForm();
                                setShowForm(true);
                            }}
                            disabled={patients.length === 0}
                            className="flex items-center justify-center gap-2 rounded-xl bg-[#092b65] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Plus size={18} />
                            New Prescription
                        </button>
                    </div>
                </div>

                {/* ALERTS */}
                {error && (
                    <div className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            className="rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900/40"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {success && (
                    <div className="flex items-center justify-between rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-300">
                        <span>{success}</span>

                        <button
                            type="button"
                            onClick={() => setSuccess("")}
                            className="rounded-lg p-1 hover:bg-green-100 dark:hover:bg-green-900/40"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* SUMMARY CARDS */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <SummaryCard
                        title="Total Prescriptions"
                        value={prescriptions.length}
                        icon={<FileText size={24} />}
                        color="blue"
                    />

                    <SummaryCard
                        title="Connected Patients"
                        value={patients.length}
                        icon={<Users size={24} />}
                        color="green"
                    />

                    <SummaryCard
                        title="Medicines Prescribed"
                        value={totalMedicines}
                        icon={<Pill size={24} />}
                        color="purple"
                    />
                </div>

                {/* SEARCH SECTION */}
                <div className={`${cardClass} space-y-4 p-5`}>
                    <div>
                        <h2 className={headingClass}>
                            Search Prescriptions
                        </h2>

                        <p className={`mt-1 text-sm ${mutedClass}`}>
                            Find prescriptions using patient name, Health ID or diagnosis.
                        </p>
                    </div>

                    <div className="relative">
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                        />

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search patient name, Health ID or diagnosis..."
                            className="w-full rounded-xl border border-gray-100 bg-[#f5faff] py-3 pl-11 pr-11 text-sm text-gray-700 outline-none transition focus:border-blue-200 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-900"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700 dark:text-slate-500 dark:hover:text-white"
                                title="Clear search"
                            >
                                <X size={17} />
                            </button>
                        )}
                    </div>

                    {search.trim() && (
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                            Showing {filteredPrescriptions.length} matching prescription(s).
                        </p>
                    )}
                </div>

                {/* PRESCRIPTION HISTORY */}
                <div>
                    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                                Prescription History
                            </h2>

                            <p className={`mt-1 text-sm ${mutedClass}`}>
                                Previously created prescriptions and treatment details.
                            </p>
                        </div>

                        <span className={`text-sm ${mutedClass}`}>
                            {loading
                                ? "Loading..."
                                : `${filteredPrescriptions.length} Prescriptions`}
                        </span>
                    </div>

                    {loading ? (
                        <div className={`${cardClass} flex min-h-64 flex-col items-center justify-center gap-3 p-10`}>
                            <Loader2
                                size={30}
                                className="animate-spin text-blue-600"
                            />

                            <p className={`text-sm ${mutedClass}`}>
                                Loading prescriptions...
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                            {filteredPrescriptions.map((item) => (
                                <div
                                    key={item.prescription_id}
                                    className={`${cardClass} p-5 transition hover:border-blue-100 hover:shadow-md dark:hover:border-slate-600`}
                                >
                                    {/* PATIENT HEADER */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                                                <UserRound size={24} />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="truncate font-bold text-[#092b65] dark:text-slate-100">
                                                    {item.patient_name || "Patient"}
                                                </h3>

                                                <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">
                                                    Prescription #{item.prescription_id}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="shrink-0 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
                                            Prescribed
                                        </span>
                                    </div>

                                    {/* DIAGNOSIS */}
                                    <div className="mt-5 rounded-xl bg-[#f5faff] p-4 dark:bg-slate-900">
                                        <p className={`text-xs font-semibold ${mutedClass}`}>
                                            DIAGNOSIS
                                        </p>

                                        <p className="mt-1 font-semibold text-[#092b65] dark:text-slate-100">
                                            {item.diagnosis}
                                        </p>
                                    </div>

                                    {/* DETAILS */}
                                    <div className="mt-3 grid grid-cols-2 gap-3">
                                        <div className="rounded-xl bg-[#f5faff] p-3 dark:bg-slate-900">
                                            <div className={`flex items-center gap-2 text-xs ${mutedClass}`}>
                                                <CalendarDays size={14} />
                                                Prescription Date
                                            </div>

                                            <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                {formatDate(item.prescription_date)}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-[#f5faff] p-3 dark:bg-slate-900">
                                            <div className={`flex items-center gap-2 text-xs ${mutedClass}`}>
                                                <Pill size={14} />
                                                Medicines
                                            </div>

                                            <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                                {Number(item.medicine_count || 0)} Medicines
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between gap-3">
                                        <p className={`truncate text-xs ${mutedClass}`}>
                                            Health ID: {item.health_id || "N/A"}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => openPrescription(item.prescription_id)}
                                            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                        >
                                            <Eye size={16} />
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {filteredPrescriptions.length === 0 && (
                                <div className={`${cardClass} py-16 text-center xl:col-span-2`}>
                                    <ClipboardList
                                        size={42}
                                        className="mx-auto mb-3 text-gray-300 dark:text-slate-600"
                                    />

                                    <h3 className="font-semibold text-[#092b65] dark:text-slate-100">
                                        No prescriptions found
                                    </h3>

                                    <p className={`mt-2 text-sm ${mutedClass}`}>
                                        {prescriptions.length === 0
                                            ? "Create your first prescription for a connected patient."
                                            : "Try changing your search."}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* CREATE PRESCRIPTION MODAL */}
                {showForm && (
                    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-3">
                        <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-slate-800">

                            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-[#092b65] p-5 dark:border-slate-700">
                                <div>
                                    <h2 className="text-lg font-bold text-white">
                                        Create Prescription
                                    </h2>

                                    <p className="mt-1 text-xs text-blue-100">
                                        Add patient diagnosis and medicines.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-lg p-2 text-white transition hover:bg-white/10"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="space-y-5 p-5"
                            >
                                <div>
                                    <label className={labelClass}>
                                        Select Patient *
                                    </label>

                                    <select
                                        required
                                        value={form.patient_id}
                                        onChange={(e) =>
                                            updateField("patient_id", e.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Choose connected patient
                                        </option>

                                        {patients.map((patient) => (
                                            <option
                                                key={patient.patient_id}
                                                value={patient.patient_id}
                                            >
                                                {patient.full_name} - {patient.health_id || "No Health ID"}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>
                                            Prescription Date *
                                        </label>

                                        <input
                                            type="date"
                                            required
                                            value={form.prescription_date}
                                            onChange={(e) =>
                                                updateField("prescription_date", e.target.value)
                                            }
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Follow-up Date
                                        </label>

                                        <input
                                            type="date"
                                            min={form.prescription_date}
                                            value={form.follow_up_date}
                                            onChange={(e) =>
                                                updateField("follow_up_date", e.target.value)
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Diagnosis *
                                    </label>

                                    <input
                                        required
                                        value={form.diagnosis}
                                        onChange={(e) =>
                                            updateField("diagnosis", e.target.value)
                                        }
                                        placeholder="Enter diagnosis"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Symptoms
                                    </label>

                                    <textarea
                                        rows="2"
                                        value={form.symptoms}
                                        onChange={(e) =>
                                            updateField("symptoms", e.target.value)
                                        }
                                        placeholder="Describe patient's symptoms..."
                                        className={inputClass}
                                    />
                                </div>

                                {/* MEDICINES */}
                                <div className="rounded-2xl border border-blue-100 bg-[#fbfdff] p-4 dark:border-slate-700 dark:bg-slate-900">
                                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <h3 className="font-bold text-[#092b65] dark:text-slate-100">
                                                Prescribed Medicines
                                            </h3>

                                            <p className={`mt-1 text-xs ${mutedClass}`}>
                                                Add one or more medicines.
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={addMedicine}
                                            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                                        >
                                            <Plus size={15} />
                                            Add Medicine
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        {form.medicines.map((medicine, index) => (
                                            <div
                                                key={index}
                                                className="rounded-xl border border-gray-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
                                            >
                                                <div className="mb-4 flex items-center justify-between">
                                                    <p className="text-sm font-bold text-[#092b65] dark:text-slate-100">
                                                        Medicine {index + 1}
                                                    </p>

                                                    {form.medicines.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => removeMedicine(index)}
                                                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950/40"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                    <div className="sm:col-span-2">
                                                        <label className={labelClass}>
                                                            Medicine Name *
                                                        </label>

                                                        <input
                                                            value={medicine.medicine_name}
                                                            onChange={(e) =>
                                                                updateMedicine(index, "medicine_name", e.target.value)
                                                            }
                                                            placeholder="e.g. Paracetamol"
                                                            className={inputClass}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className={labelClass}>
                                                            Dosage
                                                        </label>

                                                        <input
                                                            value={medicine.dosage}
                                                            onChange={(e) =>
                                                                updateMedicine(index, "dosage", e.target.value)
                                                            }
                                                            placeholder="e.g. 500mg"
                                                            className={inputClass}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className={labelClass}>
                                                            Frequency
                                                        </label>

                                                        <input
                                                            value={medicine.frequency}
                                                            onChange={(e) =>
                                                                updateMedicine(index, "frequency", e.target.value)
                                                            }
                                                            placeholder="e.g. Twice daily"
                                                            className={inputClass}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className={labelClass}>
                                                            Duration
                                                        </label>

                                                        <input
                                                            value={medicine.duration}
                                                            onChange={(e) =>
                                                                updateMedicine(index, "duration", e.target.value)
                                                            }
                                                            placeholder="e.g. 5 days"
                                                            className={inputClass}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className={labelClass}>
                                                            Instructions
                                                        </label>

                                                        <input
                                                            value={medicine.instructions}
                                                            onChange={(e) =>
                                                                updateMedicine(index, "instructions", e.target.value)
                                                            }
                                                            placeholder="e.g. After food"
                                                            className={inputClass}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Doctor's Notes
                                    </label>

                                    <textarea
                                        rows="3"
                                        value={form.notes}
                                        onChange={(e) =>
                                            updateField("notes", e.target.value)
                                        }
                                        placeholder="Additional advice or instructions..."
                                        className={inputClass}
                                    />
                                </div>

                                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 dark:border-slate-700 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <Loader2 size={17} className="animate-spin" />
                                        ) : (
                                            <FileText size={17} />
                                        )}

                                        {saving ? "Saving..." : "Save Prescription"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* PRESCRIPTION DETAILS MODAL */}
                {selectedPrescription && (
                    <div
                        className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 p-3"
                        onClick={() => setSelectedPrescription(null)}
                    >
                        <div
                            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-slate-800"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between bg-[#092b65] p-5">
                                <div>
                                    <h2 className="font-bold text-white">
                                        Prescription Details
                                    </h2>

                                    <p className="mt-1 text-xs text-blue-100">
                                        Prescription #{selectedPrescription.prescription_id}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedPrescription(null)}
                                    className="rounded-lg p-2 text-white transition hover:bg-white/10"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-5 p-5">
                                {/* PATIENT */}
                                <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4 dark:bg-blue-950/40">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600 dark:bg-slate-800 dark:text-blue-300">
                                        <UserRound size={23} />
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                            PATIENT
                                        </p>

                                        <h3 className="mt-1 font-bold text-[#092b65] dark:text-slate-100">
                                            {selectedPrescription.patient_name}
                                        </h3>

                                        <p className={`text-xs ${mutedClass}`}>
                                            Health ID: {selectedPrescription.health_id || "N/A"}
                                        </p>
                                    </div>
                                </div>

                                {/* DATES */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="rounded-xl bg-[#f5faff] p-4 dark:bg-slate-900">
                                        <p className={`text-xs ${mutedClass}`}>
                                            Prescription Date
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                            {formatDate(selectedPrescription.prescription_date)}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-[#f5faff] p-4 dark:bg-slate-900">
                                        <p className={`text-xs ${mutedClass}`}>
                                            Follow-up Date
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-[#092b65] dark:text-slate-100">
                                            {formatDate(selectedPrescription.follow_up_date)}
                                        </p>
                                    </div>
                                </div>

                                {/* DIAGNOSIS */}
                                <div>
                                    <p className={`text-xs font-semibold ${mutedClass}`}>
                                        DIAGNOSIS
                                    </p>

                                    <p className="mt-1 font-semibold text-[#092b65] dark:text-slate-100">
                                        {selectedPrescription.diagnosis}
                                    </p>
                                </div>

                                {selectedPrescription.symptoms && (
                                    <div>
                                        <p className={`text-xs font-semibold ${mutedClass}`}>
                                            SYMPTOMS
                                        </p>

                                        <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-slate-300">
                                            {selectedPrescription.symptoms}
                                        </p>
                                    </div>
                                )}

                                {/* MEDICINES */}
                                <div>
                                    <h3 className="mb-3 flex items-center gap-2 font-bold text-[#092b65] dark:text-slate-100">
                                        <Pill size={19} className="text-blue-600 dark:text-blue-400" />
                                        Prescribed Medicines
                                    </h3>

                                    <div className="space-y-3">
                                        {(selectedPrescription.medicines || []).map(
                                            (medicine) => (
                                                <div
                                                    key={medicine.medicine_id}
                                                    className="rounded-xl border border-blue-50 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                                                            <Pill size={17} />
                                                        </div>

                                                        <h4 className="font-bold text-[#092b65] dark:text-slate-100">
                                                            {medicine.medicine_name}
                                                        </h4>
                                                    </div>

                                                    <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                                                        <DetailItem label="Dosage" value={medicine.dosage} />
                                                        <DetailItem label="Frequency" value={medicine.frequency} />
                                                        <DetailItem label="Duration" value={medicine.duration} />
                                                        <DetailItem label="Instructions" value={medicine.instructions} />
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>

                                {selectedPrescription.notes && (
                                    <div className="rounded-xl bg-[#f5faff] p-4 dark:bg-slate-900">
                                        <p className={`text-xs font-bold ${mutedClass}`}>
                                            DOCTOR'S NOTES
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-gray-700 dark:text-slate-300">
                                            {selectedPrescription.notes}
                                        </p>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setSelectedPrescription(null)}
                                    className="w-full rounded-xl bg-[#092b65] py-3 text-sm font-semibold text-white transition hover:bg-blue-900"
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

function SummaryCard({ title, value, icon, color }) {
    const colors = {
        blue: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
        green: "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-300",
        purple: "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-300"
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

function DetailItem({ label, value }) {
    return (
        <div className="min-w-0">
            <p className="text-xs text-gray-500 dark:text-slate-400">
                {label}
            </p>

            <p className="mt-1 wrap-break-word font-semibold text-[#092b65] dark:text-slate-100">
                {value || "N/A"}
            </p>
        </div>
    );
}

export default Prescriptions;
