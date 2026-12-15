
import React, { useState, useEffect } from "react";
import PatientLayout from "../../layout/PatientLayout";
import api from "../../services/api";

import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    Droplet,
    Pencil,
    ShieldCheck,
    HeartPulse
} from "lucide-react";

function PatientProfile() {

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        dob: "",
        gender: "",
        bloodGroup: "",
        address: "",
        emergencyContact: ""
    });

    // FETCH PATIENT PROFILE
    useEffect(() => {

        const fetchPatientProfile = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await api.get("/patient/profile", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const patient = response.data.patient;

                setProfile({
                    name: patient.full_name || "",
                    email: patient.email || "",
                    phone: patient.phone || "",
                    dob: patient.date_of_birth
                        ? String(patient.date_of_birth).split("T")[0]
                        : "",
                    gender: patient.gender || "",
                    bloodGroup: patient.blood_group || "",
                    address: patient.address || "",
                    emergencyContact: patient.emergency_contact || ""
                });

            } catch (error) {
                console.error("Profile Fetch Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch patient profile"
                );

            } finally {
                setLoading(false);
            }
        };

        fetchPatientProfile();

    }, []);

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // SAVE PATIENT PROFILE
    const handleSave = async () => {

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const token = localStorage.getItem("token");

            await api.put(
                "/patient/profile",
                {
                    fullName: profile.name,
                    phone: profile.phone,
                    dateOfBirth: profile.dob,
                    gender: profile.gender,
                    bloodGroup: profile.bloodGroup,
                    address: profile.address,
                    emergencyContact: profile.emergencyContact
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setSuccess("Profile updated successfully!");
            setIsEditing(false);

        } catch (error) {
            console.error("Profile Update Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to update profile"
            );

        } finally {
            setSaving(false);
        }
    };

    // PROFILE FIELDS
    const fields = [
        { label: "Full Name", name: "name", icon: UserRound },
        { label: "Email Address", name: "email", icon: Mail, readOnly: true },
        { label: "Phone Number", name: "phone", icon: Phone },
        { label: "Date of Birth", name: "dob", icon: CalendarDays },
        { label: "Gender", name: "gender", icon: UserRound },
        { label: "Blood Group", name: "bloodGroup", icon: Droplet },
        { label: "Address", name: "address", icon: MapPin },
        { label: "Emergency Contact", name: "emergencyContact", icon: Phone }
    ];

    const inputClass = "w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-[#f8fbff] dark:bg-slate-800 text-sm text-[#092b65] dark:text-slate-100 outline-none focus:border-blue-400 dark:focus:border-blue-500 disabled:opacity-80 disabled:cursor-not-allowed";

    return (
        <PatientLayout>

            {loading ? (

                <div className="flex items-center justify-center py-20">
                    <p className="text-blue-600 dark:text-blue-400 font-medium">
                        Loading profile...
                    </p>
                </div>

            ) : error && !profile.email ? (

                <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 p-5 rounded-xl">
                    {error}
                </div>

            ) : (

                <div className="space-y-6">

                    {/* HEADER */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                        <div>
                            <h1 className="text-2xl font-bold text-[#092b65] dark:text-slate-100">
                                My Profile
                            </h1>

                            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                                Manage your personal and health information
                            </p>
                        </div>

                        <button
                            onClick={() =>
                                isEditing ? handleSave() : setIsEditing(true)
                            }
                            disabled={saving}
                            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                        >
                            <Pencil size={17} />

                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Edit Profile"
                            }
                        </button>

                    </div>

                    {/* SUCCESS MESSAGE */}
                    {success && (
                        <div className="bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900 text-green-700 dark:text-green-300 p-4 rounded-xl text-sm">
                            {success}
                        </div>
                    )}

                    {/* ERROR MESSAGE */}
                    {error && (
                        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 p-4 rounded-xl text-sm">
                            {error}
                        </div>
                    )}

                    {/* PROFILE CARD */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-50 dark:border-slate-700 shadow-sm p-6 transition-colors duration-300">

                        <div className="flex flex-col sm:flex-row items-center gap-5">

                            <div className="w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                                <UserRound size={48} />
                            </div>

                            <div className="text-center sm:text-left">

                                <h2 className="text-xl font-bold text-[#092b65] dark:text-slate-100">
                                    {profile.name}
                                </h2>

                                <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                                    Patient Account
                                </p>

                                <div className="flex items-center justify-center sm:justify-start gap-2 mt-3 text-green-600 dark:text-green-400 text-xs font-semibold">
                                    <ShieldCheck size={16} />
                                    Verified Patient
                                </div>

                            </div>

                        </div>

                    </div>

                    {/* PERSONAL INFORMATION */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-50 dark:border-slate-700 shadow-sm p-6 transition-colors duration-300">

                        <div className="flex items-center gap-2 mb-6">

                            <UserRound className="text-blue-600 dark:text-blue-400" size={21} />

                            <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                                Personal Information
                            </h2>

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {fields.map((field) => {

                                const Icon = field.icon;

                                return (
                                    <div key={field.name}>

                                        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-2">
                                            {field.label}
                                        </label>

                                        <div className="relative">

                                            <Icon
                                                size={18}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                                            />

                                            <input
                                                type={
                                                    field.name === "dob"
                                                        ? "date"
                                                        : "text"
                                                }
                                                name={field.name}
                                                value={profile[field.name]}
                                                onChange={handleChange}
                                                disabled={!isEditing || field.readOnly}
                                                className={inputClass}
                                            />

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                    </div>

                    {/* HEALTH INFORMATION */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-50 dark:border-slate-700 shadow-sm p-6 transition-colors duration-300">

                        <div className="flex items-center gap-2 mb-5">

                            <HeartPulse className="text-blue-600 dark:text-blue-400" size={22} />

                            <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                                Health Overview
                            </h2>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                            <div className="bg-blue-50 dark:bg-blue-950/40 rounded-xl p-4">
                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                    Blood Group
                                </p>

                                <h3 className="text-xl font-bold text-[#092b65] dark:text-slate-100 mt-2">
                                    {profile.bloodGroup || "N/A"}
                                </h3>
                            </div>

                            <div className="bg-purple-50 dark:bg-purple-950/40 rounded-xl p-4">
                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                    Gender
                                </p>

                                <h3 className="text-xl font-bold text-[#092b65] dark:text-slate-100 mt-2">
                                    {profile.gender || "N/A"}
                                </h3>
                            </div>

                            <div className="bg-green-50 dark:bg-green-950/40 rounded-xl p-4">
                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                    Account Status
                                </p>

                                <h3 className="text-xl font-bold text-green-600 dark:text-green-400 mt-2">
                                    Active
                                </h3>
                            </div>

                        </div>

                    </div>

                </div>

            )}

        </PatientLayout>
    );
}

export default PatientProfile;
