
import React, { useState } from "react";
import { X, CalendarDays, Clock, CheckCircle2 } from "lucide-react";
import api from "../../services/api.js";

function Reschedule({ appointment, onClose, onSuccess }) {
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const today = new Date();
    const minDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const handleReschedule = async (e) => {
        e.preventDefault();
        setError("");

        if (!date || !time) {
            setError("Please select both date and time.");
            return;
        }

        try {
            setLoading(true);

            await api.put(
                `/appointments/${appointment.appointment_id}/reschedule`,
                { date, time },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Appointment rescheduled successfully!");
            onSuccess();
            onClose();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reschedule appointment. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!appointment) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            Reschedule Appointment
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Choose a new date and time
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="mb-5 rounded-xl bg-blue-50 p-4">
                    <p className="font-semibold text-gray-800">
                        Dr. {appointment.doctor_name}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                        {appointment.specialization}
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                        Current appointment:{" "}
                        {new Date(appointment.appointment_date).toLocaleDateString()}
                    </p>
                </div>

                <form onSubmit={handleReschedule} className="space-y-4">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            New Appointment Date
                        </label>

                        <div className="relative">
                            <CalendarDays
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="date"
                                min={minDate}
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            New Appointment Time
                        </label>

                        <div className="relative">
                            <Clock
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 rounded-lg border border-gray-300 py-3 font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Updating..." : "Confirm"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Reschedule;
