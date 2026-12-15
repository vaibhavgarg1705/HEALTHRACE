
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import PatientLayout from "../../layout/PatientLayout";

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

function PatientSettings() {

    const [settings, setSettings] = useState({
        emailNotifications: true,
        appointmentReminders: true,
        medicineReminders: true,
        smsNotifications: false,
        profileVisibility: true,
        darkMode: false
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState("");

    // Password modal states
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });


    // FETCH SETTINGS FROM DATABASE
    useEffect(() => {

        const fetchSettings = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/patient/settings");

                setSettings(response.data.settings);

            } catch (err) {
                console.error("Settings Fetch Error:", err);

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


    // APPLY DARK MODE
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


    // SAVE SETTINGS TO DATABASE
    const saveSettings = async () => {

        try {
            setSaving(true);
            setSaved(false);
            setError("");

            const response = await api.put(
                "/patient/settings",
                settings
            );

            setSettings(response.data.settings);
            setSaved(true);

        } catch (err) {
            console.error("Settings Update Error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to save settings."
            );

        } finally {
            setSaving(false);
        }
    };


    // HANDLE PASSWORD INPUT
    const handlePasswordChange = (e) => {

        const { name, value } = e.target;

        setPasswordData(previous => ({
            ...previous,
            [name]: value
        }));
    };


    // CHANGE PASSWORD
    const handleChangePassword = async (e) => {

        e.preventDefault();

        try {
            setPasswordLoading(true);
            setPasswordError("");
            setPasswordMessage("");

            const response = await api.put(
                "/patient/change-password",
                passwordData
            );

            setPasswordMessage(response.data.message);

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (err) {
            console.error("Password Change Error:", err);

            setPasswordError(
                err.response?.data?.message ||
                "Failed to change password."
            );

        } finally {
            setPasswordLoading(false);
        }
    };


    // REUSABLE TOGGLE COMPONENT
    const Toggle = ({ label, description, name }) => (

        <div className="flex items-center justify-between gap-4 py-4 border-b border-gray-100 dark:border-gray-700 last:border-0">

            <div>
                <h3 className="text-sm font-semibold text-[#092b65] dark:text-white">
                    {label}
                </h3>

                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {description}
                </p>
            </div>

            <button
                type="button"
                onClick={() => handleToggle(name)}
                className={`w-12 h-6 rounded-full p-1 transition ${settings[name]
                        ? "bg-blue-600"
                        : "bg-gray-300"
                    }`}
                aria-label={`Toggle ${label}`}
                aria-pressed={settings[name]}
            >
                <span
                    className={`block w-4 h-4 bg-white rounded-full transition-transform ${settings[name]
                            ? "translate-x-6"
                            : "translate-x-0"
                        }`}
                />
            </button>

        </div>
    );


    // LOADING SCREEN
    if (loading) {
        return (
            <PatientLayout>
                <div className="flex items-center justify-center min-h-[50vh] gap-3">

                    <Loader2 className="animate-spin text-blue-600" />

                    <p className="text-gray-500">
                        Loading settings...
                    </p>

                </div>
            </PatientLayout>
        );
    }


    return (

        <PatientLayout>

            <div className="space-y-6">

                {/* HEADER */}
                <div>
                    <h1 className="text-2xl font-bold text-[#092b65] dark:text-white">
                        Account Settings
                    </h1>

                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Customize your HealthRace experience
                    </p>
                </div>


                {/* ERROR MESSAGE */}
                {error && (
                    <div className="flex items-center gap-2 bg-red-50 text-red-600 p-3 rounded-xl text-sm">

                        <AlertCircle size={18} />

                        {error}

                    </div>
                )}


                {/* NOTIFICATIONS */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-blue-50 dark:border-gray-700 shadow-sm p-6">

                    <div className="flex items-center gap-3 mb-3">

                        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                            <Bell size={22} />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#092b65] dark:text-white">
                                Notifications
                            </h2>

                            <p className="text-xs text-gray-500 dark:text-gray-400">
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
                        label="Appointment Reminders"
                        description="Get notified before your doctor appointments"
                        name="appointmentReminders"
                    />

                    <Toggle
                        label="Medication Reminders"
                        description="Receive reminders for your medicines"
                        name="medicineReminders"
                    />

                    <Toggle
                        label="SMS Notifications"
                        description="Receive updates through SMS"
                        name="smsNotifications"
                    />

                </div>


                {/* PRIVACY */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-blue-50 dark:border-gray-700 shadow-sm p-6">

                    <div className="flex items-center gap-3 mb-3">

                        <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                            <Eye size={22} />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#092b65] dark:text-white">
                                Privacy
                            </h2>

                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Control your personal information
                            </p>
                        </div>

                    </div>

                    <Toggle
                        label="Profile Visibility"
                        description="Allow connected doctors to view your basic profile"
                        name="profileVisibility"
                    />

                </div>


                {/* SECURITY */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-blue-50 dark:border-gray-700 shadow-sm p-6">

                    <div className="flex items-center gap-3 mb-3">

                        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                            <ShieldCheck size={22} />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#092b65] dark:text-white">
                                Security
                            </h2>

                            <p className="text-xs text-gray-500 dark:text-gray-400">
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
                        className="flex items-center gap-3 py-4 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        <LockKeyhole size={18} />

                        Change Password

                    </button>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Two-factor authentication will be available after OTP verification is configured.
                    </p>

                </div>


                {/* APPEARANCE */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-blue-50 dark:border-gray-700 shadow-sm p-6">

                    <div className="flex items-center gap-3 mb-3">

                        <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">

                            {settings.darkMode ? (
                                <Moon size={22} />
                            ) : (
                                <Sun size={22} />
                            )}

                        </div>

                        <div>
                            <h2 className="font-bold text-[#092b65] dark:text-white">
                                Appearance
                            </h2>

                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Customize how HealthRace looks
                            </p>
                        </div>

                    </div>

                    <Toggle
                        label="Dark Mode"
                        description="Enable dark appearance across the application"
                        name="darkMode"
                    />

                </div>


                {/* SAVE BUTTON */}
                <div className="flex flex-wrap items-center justify-end gap-4">

                    {saved && (
                        <span className="flex items-center gap-2 text-sm text-green-600 font-medium">

                            <CheckCircle size={18} />

                            Settings saved successfully!

                        </span>
                    )}

                    <button
                        onClick={saveSettings}
                        disabled={saving}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-6 py-3 rounded-xl text-sm font-semibold transition"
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

                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-6">

                            {/* MODAL HEADER */}
                            <div className="flex items-center justify-between mb-6">

                                <h2 className="text-xl font-bold text-[#092b65] dark:text-white">
                                    Change Password
                                </h2>

                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    className="text-gray-500 hover:text-red-500"
                                >
                                    <X size={22} />
                                </button>

                            </div>


                            <form
                                onSubmit={handleChangePassword}
                                className="space-y-4"
                            >

                                {/* ERROR */}
                                {passwordError && (
                                    <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                                        {passwordError}
                                    </p>
                                )}


                                {/* SUCCESS */}
                                {passwordMessage && (
                                    <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                                        {passwordMessage}
                                    </p>
                                )}


                                {/* CURRENT PASSWORD */}
                                <div>

                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Current Password
                                    </label>

                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        autoComplete="current-password"
                                        className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    />

                                </div>


                                {/* NEW PASSWORD */}
                                <div>

                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                                        className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    />

                                </div>


                                {/* CONFIRM PASSWORD */}
                                <div>

                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                                        className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    />

                                </div>


                                {/* SUBMIT */}
                                <button
                                    type="submit"
                                    disabled={passwordLoading}
                                    className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
                                >

                                    {passwordLoading && (
                                        <Loader2 size={18} className="animate-spin" />
                                    )}

                                    {passwordLoading
                                        ? "Updating..."
                                        : "Update Password"}

                                </button>

                            </form>

                        </div>

                    </div>

                )}

            </div>

        </PatientLayout>
    );
}

export default PatientSettings;
