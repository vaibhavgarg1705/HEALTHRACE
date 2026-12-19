
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import DoctorLayout from "../../layout/DoctorLayout";

import {
    Bell,
    ShieldCheck,
    LockKeyhole,
    Eye,
    Moon,
    Sun,
    Save,
    X,
    Loader2,
    CheckCircle,
    AlertCircle
} from "lucide-react";

function DoctorSettings() {
    const defaultSettings = {
        emailNotifications: true,
        appointmentNotifications: true,
        patientRequestNotifications: true,
        scheduleNotifications: true,
        profileVisibility: true,
        darkMode: false
    };

    const [settings, setSettings] = useState(defaultSettings);
    const [originalSettings, setOriginalSettings] = useState(defaultSettings);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState("");

    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    // COMMON STYLES
    const cardStyle =
        "rounded-2xl border border-blue-50 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-6 transition-colors duration-300";

    const headingStyle =
        "font-bold text-[#092b65] dark:text-slate-100";

    const descriptionStyle =
        "text-xs text-gray-500 dark:text-slate-400";

    const inputStyle =
        "w-full rounded-xl border border-gray-200 dark:border-slate-600 bg-[#f8fbff] dark:bg-slate-900 text-sm text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 p-3 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900";

    // FETCH SETTINGS
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/doctor-panel/settings");
                const data = response.data.settings;

                const fetchedSettings = {
                    emailNotifications: Boolean(data.emailNotifications),
                    appointmentNotifications: Boolean(data.appointmentNotifications),
                    patientRequestNotifications: Boolean(data.patientRequestNotifications),
                    scheduleNotifications: Boolean(data.scheduleNotifications),
                    profileVisibility: Boolean(data.profileVisibility),
                    darkMode: Boolean(data.darkMode)
                };

                setSettings(fetchedSettings);
                setOriginalSettings(fetchedSettings);

            } catch (err) {
                console.error("Doctor Settings Fetch Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load settings."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    // APPLY THEME TO ENTIRE APPLICATION
    useEffect(() => {
        document.documentElement.classList.toggle(
            "dark",
            settings.darkMode
        );
    }, [settings.darkMode]);

    // TOGGLE SETTINGS
    const handleToggle = (name) => {
        setSettings(previous => ({
            ...previous,
            [name]: !previous[name]
        }));

        setSaved(false);
        setError("");
    };

    // SAVE SETTINGS
    const saveSettings = async () => {
        try {
            setSaving(true);
            setSaved(false);
            setError("");

            const response = await api.put(
                "/doctor-panel/settings",
                settings
            );

            const data = response.data.settings;

            const updatedSettings = {
                emailNotifications: Boolean(data.emailNotifications),
                appointmentNotifications: Boolean(data.appointmentNotifications),
                patientRequestNotifications: Boolean(data.patientRequestNotifications),
                scheduleNotifications: Boolean(data.scheduleNotifications),
                profileVisibility: Boolean(data.profileVisibility),
                darkMode: Boolean(data.darkMode)
            };

            setSettings(updatedSettings);
            setOriginalSettings(updatedSettings);
            setSaved(true);

        } catch (err) {
            console.error("Doctor Settings Save Error:", err);

            // RESTORE PREVIOUS SETTINGS IF SAVE FAILS
            setSettings(originalSettings);

            setError(
                err.response?.data?.message ||
                "Failed to save settings."
            );

        } finally {
            setSaving(false);
        }
    };

    // PASSWORD INPUT
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPasswordData(previous => ({
            ...previous,
            [name]: value
        }));

        setPasswordError("");
        setPasswordMessage("");
    };

    // CLOSE PASSWORD MODAL
    const closePasswordModal = () => {
        if (passwordLoading) return;

        setShowPasswordModal(false);

        setPasswordData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        });

        setPasswordError("");
        setPasswordMessage("");
    };

    // CHANGE PASSWORD
    const handleChangePassword = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError("New password and confirm password do not match.");
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setPasswordError("Password must contain at least 8 characters.");
            return;
        }

        try {
            setPasswordLoading(true);
            setPasswordError("");
            setPasswordMessage("");

            const response = await api.put(
                "/doctor-panel/settings/change-password",
                passwordData
            );

            setPasswordMessage(
                response.data.message || "Password changed successfully!"
            );

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (err) {
            console.error("Doctor Password Change Error:", err);

            setPasswordError(
                err.response?.data?.message ||
                "Failed to change password."
            );

        } finally {
            setPasswordLoading(false);
        }
    };

    // REUSABLE TOGGLE
    const Toggle = ({ label, description, name }) => (
        <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-4 last:border-0 dark:border-slate-700">
            <div>
                <h3 className="text-sm font-semibold text-[#092b65] dark:text-slate-100">
                    {label}
                </h3>

                <p className={`mt-1 ${descriptionStyle}`}>
                    {description}
                </p>
            </div>

            <button
                type="button"
                onClick={() => handleToggle(name)}
                className={`relative h-6 w-12 shrink-0 rounded-full p-1 transition-colors duration-300 ${settings[name]
                        ? "bg-blue-600"
                        : "bg-gray-300 dark:bg-slate-600"
                    }`}
                aria-label={`Toggle ${label}`}
                aria-pressed={settings[name]}
            >
                <span
                    className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${settings[name]
                            ? "translate-x-6"
                            : "translate-x-0"
                        }`}
                />
            </button>
        </div>
    );

    // LOADING
    if (loading) {
        return (
            <DoctorLayout>
                <div className="flex min-h-[50vh] items-center justify-center gap-3">
                    <Loader2 className="animate-spin text-blue-600 dark:text-blue-400" />

                    <p className="text-gray-500 dark:text-slate-400">
                        Loading settings...
                    </p>
                </div>
            </DoctorLayout>
        );
    }

    return (
        <DoctorLayout>
            <div className="space-y-6">

                {/* HEADER */}
                <div>
                    <h1 className="text-2xl font-bold text-[#092b65] dark:text-slate-100">
                        Account Settings
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        Customize your HealthRace doctor experience
                    </p>
                </div>

                {/* ERROR */}
                {error && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {/* NOTIFICATIONS */}
                <div className={cardStyle}>
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                            <Bell size={22} />
                        </div>

                        <div>
                            <h2 className={headingStyle}>
                                Notifications
                            </h2>

                            <p className={descriptionStyle}>
                                Manage your notification preferences
                            </p>
                        </div>
                    </div>

                    <Toggle
                        label="Email Notifications"
                        description="Receive important updates through email"
                        name="emailNotifications"
                    />

                    <Toggle
                        label="Appointment Notifications"
                        description="Get notified about bookings, confirmations and cancellations"
                        name="appointmentNotifications"
                    />

                    <Toggle
                        label="Patient Request Notifications"
                        description="Get notified when patients send connection requests"
                        name="patientRequestNotifications"
                    />

                    <Toggle
                        label="Schedule Notifications"
                        description="Receive updates about your schedule and events"
                        name="scheduleNotifications"
                    />
                </div>

                {/* PRIVACY */}
                <div className={cardStyle}>
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-green-100 p-3 text-green-600 dark:bg-green-950/50 dark:text-green-400">
                            <Eye size={22} />
                        </div>

                        <div>
                            <h2 className={headingStyle}>
                                Privacy
                            </h2>

                            <p className={descriptionStyle}>
                                Control your profile visibility
                            </p>
                        </div>
                    </div>

                    <Toggle
                        label="Profile Visibility"
                        description="Allow patients to view your doctor profile"
                        name="profileVisibility"
                    />
                </div>

                {/* SECURITY */}
                <div className={cardStyle}>
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-purple-100 p-3 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                            <ShieldCheck size={22} />
                        </div>

                        <div>
                            <h2 className={headingStyle}>
                                Security
                            </h2>

                            <p className={descriptionStyle}>
                                Manage your account security
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setShowPasswordModal(true);
                            setPasswordError("");
                            setPasswordMessage("");
                        }}
                        className="flex items-center gap-3 py-4 text-sm font-semibold text-blue-600 transition hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                        <LockKeyhole size={18} />
                        Change Password
                    </button>

                    <p className={descriptionStyle}>
                        Your current password is required to set a new password.
                    </p>
                </div>

                {/* APPEARANCE */}
                <div className={cardStyle}>
                    <div className="mb-3 flex items-center gap-3">
                        <div className="rounded-xl bg-orange-100 p-3 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400">
                            {settings.darkMode
                                ? <Moon size={22} />
                                : <Sun size={22} />
                            }
                        </div>

                        <div>
                            <h2 className={headingStyle}>
                                Appearance
                            </h2>

                            <p className={descriptionStyle}>
                                Customize how HealthRace looks
                            </p>
                        </div>
                    </div>

                    <Toggle
                        label="Dark Mode"
                        description="Enable dark appearance across the Doctor Panel"
                        name="darkMode"
                    />
                </div>

                {/* SAVE SETTINGS */}
                <div className="flex flex-wrap items-center justify-end gap-4">
                    {saved && (
                        <span className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
                            <CheckCircle size={18} />
                            Settings saved successfully!
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={saveSettings}
                        disabled={saving}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving ? (
                            <Loader2 size={18} className="animate-spin" />
                        ) : (
                            <Save size={18} />
                        )}

                        {saving ? "Saving..." : "Save Settings"}
                    </button>
                </div>

                {/* CHANGE PASSWORD MODAL */}
                {showPasswordModal && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                        onClick={closePasswordModal}
                    >
                        <div
                            className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-800"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* MODAL HEADER */}
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-[#092b65] dark:text-slate-100">
                                        Change Password
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                                        Update your account password
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closePasswordModal}
                                    disabled={passwordLoading}
                                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-500 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-700"
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            <form
                                onSubmit={handleChangePassword}
                                className="space-y-4"
                            >
                                {/* PASSWORD ERROR */}
                                {passwordError && (
                                    <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-300">
                                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                        {passwordError}
                                    </div>
                                )}

                                {/* PASSWORD SUCCESS */}
                                {passwordMessage && (
                                    <div className="flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-600 dark:bg-green-950/40 dark:text-green-300">
                                        <CheckCircle size={18} className="mt-0.5 shrink-0" />
                                        {passwordMessage}
                                    </div>
                                )}

                                {/* CURRENT PASSWORD */}
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                        Current Password
                                    </label>

                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        autoComplete="current-password"
                                        className={inputStyle}
                                    />
                                </div>

                                {/* NEW PASSWORD */}
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                        New Password
                                    </label>

                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        minLength={8}
                                        autoComplete="new-password"
                                        className={inputStyle}
                                    />

                                    <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                                        Minimum 8 characters
                                    </p>
                                </div>

                                {/* CONFIRM PASSWORD */}
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-slate-300">
                                        Confirm New Password
                                    </label>

                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={passwordData.confirmPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        minLength={8}
                                        autoComplete="new-password"
                                        className={inputStyle}
                                    />
                                </div>

                                {/* SUBMIT */}
                                <button
                                    type="submit"
                                    disabled={passwordLoading}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {passwordLoading && (
                                        <Loader2 size={18} className="animate-spin" />
                                    )}

                                    {passwordLoading
                                        ? "Updating..."
                                        : "Update Password"
                                    }
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </DoctorLayout>
    );
}

export default DoctorSettings;
