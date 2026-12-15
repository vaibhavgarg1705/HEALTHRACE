
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    X,
    Search,
    UserRound,
    MapPin,
    BriefcaseMedical,
    Eye,
    CheckCircle,
    Clock,
    LoaderCircle
} from "lucide-react";

import DoctorProfileModal from "./DoctorProfileModal";

const API_URL = "http://localhost:5000/api";

const FindDoctorModal = ({
    isOpen,
    onClose,
    myDoctors = [],
    onConnectionCreated
}) => {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [connectingId, setConnectingId] = useState(null);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("token");

    // FETCH VERIFIED DOCTORS
    const fetchVerifiedDoctors = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_URL}/doctor/verified`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const doctorList = response.data.doctors || [];

            const updatedDoctors = doctorList.map((doctor) => {
                const existingConnection = myDoctors.find(
                    (item) =>
                        Number(item.doctor_id) === Number(doctor.doctor_id)
                );

                return {
                    ...doctor,
                    connection_status:
                        existingConnection?.connection_status || null
                };
            });

            setDoctors(updatedDoctors);

        } catch (err) {
            console.error("Fetch Verified Doctors Error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load doctors. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchVerifiedDoctors();
        } else {
            setSearch("");
            setSelectedDoctor(null);
            setSuccess("");
            setError("");
        }
    }, [isOpen]);

    // SEARCH BY NAME, SPECIALIZATION OR DOCTOR ID
    const filteredDoctors = doctors.filter((doctor) => {
        const searchValue = search.toLowerCase().trim();

        return (
            doctor.doctor_name?.toLowerCase().includes(searchValue) ||
            doctor.specialization?.toLowerCase().includes(searchValue) ||
            String(doctor.doctor_id).includes(searchValue)
        );
    });

    // CONNECT WITH DOCTOR
    const handleConnect = async (doctorId) => {
        try {
            setConnectingId(doctorId);
            setError("");
            setSuccess("");

            await axios.post(
                `${API_URL}/doctor/connect/${doctorId}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setDoctors((previousDoctors) =>
                previousDoctors.map((doctor) =>
                    Number(doctor.doctor_id) === Number(doctorId)
                        ? {
                            ...doctor,
                            connection_status: "pending"
                        }
                        : doctor
                )
            );

            setSuccess("Connection request sent successfully!");

            if (onConnectionCreated) {
                onConnectionCreated();
            }

        } catch (err) {
            console.error("Connect Doctor Error:", err);

            if (err.response?.status === 409) {
                setError("Connection request already exists.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to send connection request."
                );
            }
        } finally {
            setConnectingId(null);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* FIND DOCTOR MODAL */}
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5">

                <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">

                    {/* HEADER */}
                    <div className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4 transition-colors sm:px-7 dark:border-slate-700 dark:bg-slate-900">

                        <div>
                            <h2 className="text-xl font-bold text-gray-800 sm:text-2xl dark:text-slate-100">
                                Find a Doctor
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Discover and connect with verified doctors.
                            </p>
                        </div>

                        <button
                            onClick={onClose}
                            className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            <X size={23} />
                        </button>

                    </div>

                    {/* SEARCH BAR */}
                    <div className="border-b border-gray-100 px-5 py-4 sm:px-7 dark:border-slate-700">

                        <div className="relative">
                            <Search
                                size={20}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by doctor name, specialization or ID..."
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-800 dark:focus:ring-blue-900"
                            />
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                            <p className="text-sm text-gray-500 dark:text-slate-400">
                                {filteredDoctors.length} doctors found
                            </p>

                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-950/50 dark:text-green-300">
                                Verified Doctors
                            </span>
                        </div>

                    </div>

                    {/* MESSAGES */}
                    {error && (
                        <div className="mx-5 mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-7 dark:bg-red-950/40 dark:text-red-300">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mx-5 mt-3 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700 sm:mx-7 dark:bg-green-950/40 dark:text-green-300">
                            {success}
                        </div>
                    )}

                    {/* DOCTOR LIST */}
                    <div className="flex-1 overflow-y-auto bg-gray-50 p-5 transition-colors sm:p-7 dark:bg-slate-950">

                        {loading ? (
                            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                                <LoaderCircle
                                    size={35}
                                    className="animate-spin text-blue-600"
                                />
                                <p className="text-sm text-gray-500 dark:text-slate-400">
                                    Loading verified doctors...
                                </p>
                            </div>
                        ) : filteredDoctors.length === 0 ? (
                            <div className="flex min-h-64 flex-col items-center justify-center text-center">
                                <UserRound
                                    size={45}
                                    className="mb-3 text-gray-300 dark:text-slate-600"
                                />

                                <h3 className="font-semibold text-gray-700 dark:text-slate-200">
                                    No doctors found
                                </h3>

                                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                    Try another name, specialization or doctor ID.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                                {filteredDoctors.map((doctor) => (

                                    <div
                                        key={doctor.doctor_id}
                                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-800"
                                    >

                                        {/* DOCTOR INFORMATION */}
                                        <div className="flex items-start gap-4">

                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                                <UserRound size={28} />
                                            </div>

                                            <div className="min-w-0 flex-1">

                                                <h3 className="truncate font-bold text-gray-800 dark:text-slate-100">
                                                    {doctor.doctor_name}
                                                </h3>

                                                <p className="mt-1 text-sm font-medium text-blue-700 dark:text-blue-400">
                                                    {doctor.specialization}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                                                    Doctor ID: {doctor.doctor_id}
                                                </p>

                                                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-950/50 dark:text-green-300">
                                                    <CheckCircle size={13} />
                                                    Verified
                                                </span>

                                            </div>
                                        </div>

                                        {/* EXPERIENCE AND HOSPITAL */}
                                        <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 dark:border-slate-700">

                                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
                                                <BriefcaseMedical
                                                    size={16}
                                                    className="text-gray-400 dark:text-slate-500"
                                                />
                                                {doctor.experience_years ?? 0} years experience
                                            </p>

                                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300">
                                                <MapPin
                                                    size={16}
                                                    className="text-gray-400 dark:text-slate-500"
                                                />
                                                {doctor.hospital_name || "Hospital not available"}
                                            </p>

                                        </div>

                                        {/* ACTION BUTTONS */}
                                        <div className="mt-5 flex flex-wrap gap-2">

                                            <button
                                                onClick={() => setSelectedDoctor(doctor)}
                                                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-blue-600 px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-950/50"
                                            >
                                                <Eye size={16} />
                                                View Profile
                                            </button>

                                            {doctor.connection_status === "accepted" ? (
                                                <button
                                                    disabled
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-100 px-3 py-2 text-sm font-semibold text-green-700 dark:bg-green-950/50 dark:text-green-300"
                                                >
                                                    <CheckCircle size={16} />
                                                    Connected
                                                </button>
                                            ) : doctor.connection_status === "pending" ? (
                                                <button
                                                    disabled
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-yellow-100 px-3 py-2 text-sm font-semibold text-yellow-700 dark:bg-yellow-950/50 dark:text-yellow-300"
                                                >
                                                    <Clock size={16} />
                                                    Pending
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleConnect(doctor.doctor_id)}
                                                    disabled={connectingId === doctor.doctor_id}
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    {connectingId === doctor.doctor_id ? (
                                                        <>
                                                            <LoaderCircle size={16} className="animate-spin" />
                                                            Connecting...
                                                        </>
                                                    ) : (
                                                        "Connect"
                                                    )}
                                                </button>
                                            )}

                                        </div>

                                    </div>

                                ))}

                            </div>
                        )}

                    </div>

                    {/* FOOTER */}
                    <div className="flex items-center justify-between border-t border-gray-200 bg-white px-5 py-4 sm:px-7 dark:border-slate-700 dark:bg-slate-900">

                        <p className="text-xs text-gray-500 dark:text-slate-400">
                            Connect with doctors to request their assistance.
                        </p>

                        <button
                            onClick={onClose}
                            className="rounded-lg bg-gray-100 px-5 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            Close
                        </button>

                    </div>

                </div>
            </div>

            {/* DOCTOR PROFILE POPUP */}
            <DoctorProfileModal
                doctor={selectedDoctor}
                onClose={() => setSelectedDoctor(null)}
            />

        </>
    );
};

export default FindDoctorModal;
