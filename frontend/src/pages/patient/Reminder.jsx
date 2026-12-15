
import React, { useState, useEffect, useCallback } from "react";
import PatientLayout from "../../layout/PatientLayout";
import api from "../../services/api";

import {
    Bell, Plus, Pill, Clock, CalendarDays,
    Trash2, Search, X, BellRing, Edit,
    Power, Loader2
} from "lucide-react";

const emptyForm = {
    medicine_name: "",
    dosage: "",
    frequency: "Once daily",
    reminder_time: "",
    start_date: "",
    end_date: "",
    instructions: ""
};

const fields = [
    { name: "medicine_name", label: "Medicine Name", placeholder: "Enter medicine name", required: true },
    { name: "dosage", label: "Dosage", placeholder: "e.g. 500 mg" },
    { name: "frequency", label: "Frequency", type: "select" },
    { name: "reminder_time", label: "Reminder Time", type: "time" },
    { name: "start_date", label: "Start Date", type: "date" },
    { name: "end_date", label: "End Date", type: "date" }
];

function Reminders() {
    const token = localStorage.getItem("token");
    const config = {
        headers: { Authorization: `Bearer ${token}` }
    };

    const [reminders, setReminders] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // SHARED DARK MODE STYLES
    const panelStyle =
        "bg-white dark:bg-slate-900 border border-blue-50 dark:border-slate-700 rounded-2xl shadow-sm transition-colors duration-300";

    const headingStyle =
        "text-[#092b65] dark:text-slate-100";

    const mutedStyle =
        "text-gray-500 dark:text-slate-400";

    const inputClass =
        "w-full p-3 bg-[#f5faff] dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl outline-none focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 text-sm";

    // FETCH REMINDERS
    const fetchReminders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const { data } = await api.get("/reminders", config);
            setReminders(data.reminders || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load reminders");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchReminders();
    }, [fetchReminders]);

    // OPEN ADD / EDIT FORM
    const openForm = (reminder = null) => {
        setEditingId(reminder?.reminder_id || null);

        setForm(reminder ? {
            medicine_name: reminder.medicine_name || "",
            dosage: reminder.dosage || "",
            frequency: reminder.frequency || "Once daily",
            reminder_time: reminder.reminder_time?.slice(0, 5) || "",
            start_date: reminder.start_date?.slice(0, 10) || "",
            end_date: reminder.end_date?.slice(0, 10) || "",
            instructions: reminder.instructions || ""
        } : emptyForm);

        setShowForm(true);
    };

    const closeForm = () => {
        if (saving) return;
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    // ADD / UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.start_date && form.end_date && form.end_date < form.start_date) {
            return alert("End date cannot be before start date");
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                medicine_name: form.medicine_name.trim(),
                reminder_time: form.reminder_time || null,
                start_date: form.start_date || null,
                end_date: form.end_date || null
            };

            const response = editingId
                ? await api.put(`/reminders/${editingId}`, payload, config)
                : await api.post("/reminders", payload, config);

            alert(response.data.message);
            closeForm();
            await fetchReminders();

        } catch (err) {
            alert(err.response?.data?.message || "Unable to save reminder");
        } finally {
            setSaving(false);
        }
    };

    // TOGGLE ACTIVE STATUS
    const toggleReminder = async (reminder) => {
        try {
            await api.patch(
                `/reminders/${reminder.reminder_id}/status`,
                { is_active: Number(!reminder.is_active) },
                config
            );
            await fetchReminders();
        } catch (err) {
            alert(err.response?.data?.message || "Unable to update status");
        }
    };

    // DELETE
    const deleteReminder = async (id) => {
        if (!window.confirm("Delete this reminder?")) return;

        try {
            await api.delete(`/reminders/${id}`, config);
            await fetchReminders();
        } catch (err) {
            alert(err.response?.data?.message || "Unable to delete reminder");
        }
    };

    // FILTER
    const filtered = reminders.filter((r) => {
        const active = Number(r.is_active) === 1;

        return (
            r.medicine_name.toLowerCase().includes(search.toLowerCase()) &&
            (filter === "All" ||
                (filter === "Active" && active) ||
                (filter === "Inactive" && !active))
        );
    });

    const activeCount = reminders.filter(r => Number(r.is_active) === 1).length;

    const formatTime = (time) => {
        if (!time) return "Not set";
        const [h, m] = time.split(":");
        const date = new Date();
        date.setHours(+h, +m);
        return date.toLocaleTimeString("en-US", {
            hour: "2-digit", minute: "2-digit"
        });
    };

    const formatDate = (date) => date
        ? new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN")
        : "Not set";

    // SUMMARY CARD DATA
    const summaryCards = [
        {
            title: "Total Reminders",
            value: reminders.length,
            icon: Bell,
            iconStyle: "bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300"
        },
        {
            title: "Active",
            value: activeCount,
            icon: Power,
            iconStyle: "bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-300"
        },
        {
            title: "Inactive",
            value: reminders.length - activeCount,
            icon: BellRing,
            iconStyle: "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300"
        }
    ];

    return (
        <PatientLayout>
            <div className="space-y-6">

                {/* HEADER */}
                <div className="flex flex-col sm:flex-row sm:justify-between gap-4">
                    <div>
                        <h1 className={`text-2xl font-bold ${headingStyle}`}>
                            Medication Reminders
                        </h1>
                        <p className={`text-sm mt-1 ${mutedStyle}`}>
                            Stay consistent with your medicines and daily health routine
                        </p>
                    </div>

                    <button
                        onClick={() => openForm()}
                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                    >
                        <Plus size={18} /> Add Reminder
                    </button>
                </div>

                {/* SUMMARY */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {summaryCards.map((item) => (
                        <div
                            key={item.title}
                            className={`${panelStyle} p-5 flex items-center gap-4`}
                        >
                            <div className={`p-3 rounded-xl ${item.iconStyle}`}>
                                <item.icon size={24} />
                            </div>
                            <div>
                                <p className={`text-sm ${mutedStyle}`}>
                                    {item.title}
                                </p>
                                <h2 className={`text-2xl font-bold ${headingStyle}`}>
                                    {item.value}
                                </h2>
                            </div>
                        </div>
                    ))}
                </div>

                {/* BANNER */}
                <div className="bg-linear-to-r from-blue-600 to-blue-500 dark:from-blue-800 dark:to-indigo-900 rounded-2xl p-6 text-white flex justify-between items-center">
                    <div>
                        <div className="flex gap-2 items-center mb-2">
                            <BellRing size={20} />
                            <span className="text-sm font-semibold text-blue-100">
                                HEALTH ROUTINE
                            </span>
                        </div>
                        <h2 className="text-xl font-bold">
                            Small steps, healthier days!
                        </h2>
                        <p className="text-sm text-blue-100 mt-1">
                            Keep track of your medications and stay on schedule.
                        </p>
                    </div>
                    <Pill size={55} className="text-blue-200 hidden sm:block" />
                </div>

                {/* SEARCH + FILTER */}
                <div className={`${panelStyle} p-4 flex flex-col md:flex-row gap-4`}>
                    <div className="relative flex-1">
                        <Search
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                            size={19}
                        />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search medicine..."
                            className={`${inputClass} pl-11`}
                        />
                    </div>

                    <div className="flex gap-2">
                        {["All", "Active", "Inactive"].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${filter === f
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700"
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* REMINDER LIST */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className={`text-lg font-bold ${headingStyle}`}>
                            Your Medication Schedule
                        </h2>
                        <span className={`text-sm ${mutedStyle}`}>
                            {filtered.length} Reminders
                        </span>
                    </div>

                    {loading ? (
                        <div className={`${panelStyle} text-center p-10`}>
                            <Loader2
                                className="animate-spin mx-auto text-blue-600 dark:text-blue-400"
                                size={30}
                            />
                            <p className={`text-sm mt-2 ${mutedStyle}`}>
                                Loading reminders...
                            </p>
                        </div>
                    ) : error ? (
                        <div className={`${panelStyle} p-10 text-center`}>
                            <p className="text-red-500 dark:text-red-400">
                                {error}
                            </p>
                            <button
                                onClick={fetchReminders}
                                className="mt-3 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className={`${panelStyle} p-10 text-center`}>
                            <Bell
                                size={35}
                                className="mx-auto text-gray-300 dark:text-slate-600 mb-3"
                            />
                            <h3 className={`font-semibold ${headingStyle}`}>
                                No reminders found
                            </h3>
                            <p className={`text-sm mt-1 ${mutedStyle}`}>
                                Add a reminder or change your search.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            {filtered.map((r) => {
                                const active = Number(r.is_active) === 1;

                                return (
                                    <div
                                        key={r.reminder_id}
                                        className={`${panelStyle} p-5 hover:shadow-md dark:hover:shadow-slate-950/50`}
                                    >

                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-300 rounded-xl flex items-center justify-center">
                                                    <Pill size={23} />
                                                </div>
                                                <div>
                                                    <h3 className={`font-bold ${headingStyle}`}>
                                                        {r.medicine_name}
                                                    </h3>
                                                    <p className={`text-sm ${mutedStyle}`}>
                                                        {r.dosage || "Dosage not specified"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => openForm(r)}
                                                    className="p-2 text-gray-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400"
                                                >
                                                    <Edit size={17} />
                                                </button>
                                                <button
                                                    onClick={() => deleteReminder(r.reminder_id)}
                                                    className="p-2 text-gray-400 dark:text-slate-500 hover:text-red-500"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 mt-5">
                                            {[
                                                { label: "Reminder Time", value: formatTime(r.reminder_time), icon: Clock },
                                                { label: "Frequency", value: r.frequency || "Not set", icon: CalendarDays },
                                                { label: "Start Date", value: formatDate(r.start_date) },
                                                { label: "End Date", value: formatDate(r.end_date) }
                                            ].map((item) => (
                                                <div
                                                    key={item.label}
                                                    className="bg-[#f5faff] dark:bg-slate-800 rounded-xl p-3"
                                                >
                                                    <p className={`text-xs flex items-center gap-2 ${mutedStyle}`}>
                                                        {item.icon && <item.icon size={15} />}
                                                        {item.label}
                                                    </p>
                                                    <p className={`text-sm font-semibold mt-1 ${headingStyle}`}>
                                                        {item.value}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>

                                        {r.instructions && (
                                            <p className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl text-sm text-gray-600 dark:text-slate-300">
                                                {r.instructions}
                                            </p>
                                        )}

                                        <div className="flex justify-between items-center mt-5 pt-4 border-t border-gray-100 dark:border-slate-700">
                                            <span
                                                className={`text-xs font-semibold px-3 py-1.5 rounded-full ${active
                                                        ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                                                        : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300"
                                                    }`}
                                            >
                                                {active ? "Active" : "Inactive"}
                                            </span>

                                            <button
                                                onClick={() => toggleReminder(r)}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${active
                                                        ? "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950"
                                                        : "bg-blue-600 hover:bg-blue-700 text-white"
                                                    }`}
                                            >
                                                <Power size={16} />
                                                {active ? "Deactivate" : "Activate"}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* ADD / EDIT MODAL */}
                {showForm && (
                    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">

                        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">

                            <div className="sticky top-0 bg-white dark:bg-slate-900 p-5 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                                <h2 className={`font-bold text-lg ${headingStyle}`}>
                                    {editingId ? "Edit Reminder" : "Add New Reminder"}
                                </h2>
                                <button
                                    onClick={closeForm}
                                    disabled={saving}
                                    className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                            >
                                {fields.map((field) => (
                                    <div key={field.name}>
                                        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-2">
                                            {field.label}
                                        </label>

                                        {field.type === "select" ? (
                                            <select
                                                name={field.name}
                                                value={form[field.name]}
                                                onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                                                className={inputClass}
                                            >
                                                {["Once daily", "Twice daily", "Three times daily", "Four times daily", "Weekly", "As needed"].map((v) => (
                                                    <option key={v} value={v} className="bg-white dark:bg-slate-800">
                                                        {v}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                type={field.type || "text"}
                                                name={field.name}
                                                required={field.required}
                                                placeholder={field.placeholder}
                                                value={form[field.name]}
                                                min={field.name === "end_date" ? form.start_date : undefined}
                                                onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                                                className={inputClass}
                                            />
                                        )}
                                    </div>
                                ))}

                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-2">
                                        Instructions
                                    </label>
                                    <textarea
                                        name="instructions"
                                        rows="3"
                                        value={form.instructions}
                                        onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                                        placeholder="e.g. Take after food"
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={closeForm}
                                        disabled={saving}
                                        className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60 flex items-center gap-2"
                                    >
                                        {saving && <Loader2 size={16} className="animate-spin" />}
                                        {saving ? "Saving..." : editingId ? "Update Reminder" : "Save Reminder"}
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

export default Reminders;
