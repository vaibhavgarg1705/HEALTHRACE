
import React, { useState, useEffect } from "react";
import DoctorLayout from "../../layout/DoctorLayout";
import api from "../../services/api";

import {
    UserRound,
    Mail,
    Phone,
    Stethoscope,
    ShieldCheck,
    Pencil,
    Award,
    BriefcaseMedical,
    Check,
    X
} from "lucide-react";

function DoctorProfile() {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        specialization: "",
        licenseNumber: "",
        verificationStatus: "pending"
    });

    const [originalProfile, setOriginalProfile] = useState(null);

    // FETCH DOCTOR PROFILE
    useEffect(() => {
        const fetchDoctorProfile = async () => {
            try {
                const response = await api.get("/doctor-panel/profile");
                const doctor = response.data.doctor;

                const profileData = {
                    name: doctor.full_name || "",
                    email: doctor.email || "",
                    phone: doctor.phone || "",
                    specialization: doctor.specialization || "",
                    licenseNumber: doctor.license_number || "",
                    verificationStatus: doctor.verification_status || "pending"
                };

                setProfile(profileData);
                setOriginalProfile(profileData);

            } catch (error) {
                console.error("Doctor Profile Fetch Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch doctor profile"
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDoctorProfile();
    }, []);

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // CANCEL EDITING
    const handleCancel = () => {
        if (originalProfile) {
            setProfile(originalProfile);
        }

        setIsEditing(false);
        setError("");
        setSuccess("");
    };

    // SAVE DOCTOR PROFILE
    const handleSave = async () => {
        if (!profile.name.trim() || !profile.specialization.trim()) {
            setError("Full name and specialization are required.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const response = await api.put(
                "/doctor-panel/profile",
                {
                    fullName: profile.name.trim(),
                    phone: profile.phone.trim(),
                    specialization: profile.specialization.trim()
                }
            );

            if (response.data.doctor) {
                const doctor = response.data.doctor;

                const updatedProfile = {
                    ...profile,
                    name: doctor.full_name ?? profile.name,
                    phone: doctor.phone ?? profile.phone,
                    specialization:
                        doctor.specialization ?? profile.specialization
                };

                setProfile(updatedProfile);
                setOriginalProfile(updatedProfile);
            } else {
                setOriginalProfile(profile);
            }

            setSuccess("Doctor profile updated successfully!");
            setIsEditing(false);

        } catch (error) {
            console.error("Doctor Profile Update Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to update doctor profile"
            );

        } finally {
            setSaving(false);
        }
    };

    // PROFILE FIELDS
    const fields = [
        {
            label: "Full Name",
            name: "name",
            icon: UserRound
        },
        {
            label: "Email Address",
            name: "email",
            icon: Mail,
            readOnly: true
        },
        {
            label: "Phone Number",
            name: "phone",
            icon: Phone
        },
        {
            label: "Specialization",
            name: "specialization",
            icon: Stethoscope
        },
        {
            label: "Medical License Number",
            name: "licenseNumber",
            icon: Award,
            readOnly: true
        }
    ];

    // COMMON STYLES
    const cardStyle =
        "rounded-2xl border border-blue-50 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-6 transition-colors duration-300";

    const inputClass =
        "w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-[#f8fbff] dark:bg-slate-800 text-sm text-[#092b65] dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none transition focus:border-blue-400 dark:focus:border-blue-500 disabled:opacity-80 disabled:cursor-not-allowed";

    const status = String(profile.verificationStatus).toLowerCase();

    const statusStyle =
        status === "verified"
            ? "bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400"
            : status === "rejected"
                ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400"
                : "bg-yellow-50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400";

    return (
        <DoctorLayout>
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <p className="font-medium text-blue-600 dark:text-blue-400">
                        Loading profile...
                    </p>
                </div>
            ) : error && !profile.email ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                    {error}
                </div>
            ) : (
                <div className="space-y-6">

                    {/* HEADER */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-[#092b65] dark:text-slate-100">
                                My Profile
                            </h1>

                            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                Manage your personal and professional information
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                    <X size={17} />
                                    Cancel
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() =>
                                    isEditing ? handleSave() : setIsEditing(true)
                                }
                                disabled={saving}
                                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                            >
                                {saving ? (
                                    "Saving..."
                                ) : isEditing ? (
                                    <>
                                        <Check size={17} />
                                        Save Changes
                                    </>
                                ) : (
                                    <>
                                        <Pencil size={17} />
                                        Edit Profile
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* SUCCESS MESSAGE */}
                    {success && (
                        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
                            {success}
                        </div>
                    )}

                    {/* ERROR MESSAGE */}
                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                            {error}
                        </div>
                    )}

                    {/* PROFILE CARD */}
                    <div className={cardStyle}>
                        <div className="flex flex-col items-center gap-5 sm:flex-row">
                            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                <Stethoscope size={45} />
                            </div>

                            <div className="text-center sm:text-left">
                                <h2 className="text-xl font-bold text-[#092b65] dark:text-slate-100">
                                    {profile.name || "Doctor"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                                    {profile.specialization || "Medical Professional"}
                                </p>

                                <div className="mt-3 flex items-center justify-center gap-2 sm:justify-start">
                                    <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle}`}>
                                        <ShieldCheck size={15} />

                                        {status === "verified"
                                            ? "Verified Doctor"
                                            : status === "rejected"
                                                ? "Verification Rejected"
                                                : "Verification Pending"
                                        }
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* PERSONAL & PROFESSIONAL INFORMATION */}
                    <div className={cardStyle}>
                        <div className="mb-6 flex items-center gap-2">
                            <UserRound
                                className="text-blue-600 dark:text-blue-400"
                                size={21}
                            />

                            <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                                Personal & Professional Information
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {fields.map((field) => {
                                const Icon = field.icon;

                                return (
                                    <div key={field.name}>
                                        <label className="mb-2 block text-sm font-medium text-gray-600 dark:text-slate-300">
                                            {field.label}
                                            {field.readOnly && (
                                                <span className="ml-2 text-xs text-gray-400 dark:text-slate-500">
                                                    (Read only)
                                                </span>
                                            )}
                                        </label>

                                        <div className="relative">
                                            <Icon
                                                size={18}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                                            />

                                            <input
                                                type="text"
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

                    {/* PROFESSIONAL OVERVIEW */}
                    <div className={cardStyle}>
                        <div className="mb-5 flex items-center gap-2">
                            <BriefcaseMedical
                                className="text-blue-600 dark:text-blue-400"
                                size={22}
                            />

                            <h2 className="text-lg font-bold text-[#092b65] dark:text-slate-100">
                                Professional Overview
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/40">
                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                    Specialization
                                </p>

                                <h3 className="mt-2 text-lg font-bold text-[#092b65] dark:text-slate-100">
                                    {profile.specialization || "N/A"}
                                </h3>
                            </div>

                            <div className="rounded-xl bg-purple-50 p-4 dark:bg-purple-950/40">
                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                    License Number
                                </p>

                                <h3 className="mt-2 break-all text-lg font-bold text-[#092b65] dark:text-slate-100">
                                    {profile.licenseNumber || "N/A"}
                                </h3>
                            </div>

                            <div className="rounded-xl bg-green-50 p-4 dark:bg-green-950/40">
                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                    Verification
                                </p>

                                <h3 className="mt-2 text-lg font-bold capitalize text-green-600 dark:text-green-400">
                                    {profile.verificationStatus || "Pending"}
                                </h3>
                            </div>
                        </div>
                    </div>

                </div>
            )}
        </DoctorLayout>
    );
}

export default DoctorProfile;
