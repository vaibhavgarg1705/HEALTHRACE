
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Bell,
    UserRound,
    Settings,
    LogOut,
    ChevronDown
} from "lucide-react";

function DoctorNavbar({ requestCount = 0 }) {

    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || {};
        } catch {
            return {};
        }
    });

    const [showDropdown, setShowDropdown] = useState(false);

    const doctorName = user.name || "Doctor";

    const doctorInitial = doctorName
        .trim()
        .charAt(0)
        .toUpperCase();

    const formattedName = doctorName.replace(/^Dr\.?\s*/i, "").trim();

    // GREETING BASED ON TIME
    const hour = new Date().getHours();

    const greeting =
        hour < 12
            ? "Good Morning"
            : hour < 17
                ? "Good Afternoon"
                : hour < 21
                    ? "Good Evening"
                    : "Good Night";

    // CLOSE DROPDOWN ON OUTSIDE CLICK
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    return (
        <header className="flex items-center justify-between gap-4 mb-6">

            {/* SEARCH */}
            <input
                type="text"
                placeholder="Search patients, records..."
                className="w-full max-w-xl rounded-full border border-blue-100 bg-white px-5 py-3 text-sm outline-none focus:border-blue-500"
            />

            <div className="flex items-center gap-5 shrink-0">

                {/* NOTIFICATIONS */}
                <button
                    type="button"
                    className="relative text-[#092b65]"
                    aria-label="Notifications"
                >
                    <Bell size={22} />

                    {requestCount > 0 && (
                        <span className="absolute -right-2 -top-2 bg-red-500 text-white text-[10px] rounded-full min-w-5 h-5 flex items-center justify-center px-1">
                            {requestCount}
                        </span>
                    )}
                </button>

                {/* PROFILE DROPDOWN */}
                <div className="relative" ref={dropdownRef}>

                    <button
                        type="button"
                        onClick={() => setShowDropdown((prev) => !prev)}
                        className="flex items-center gap-2"
                    >
                        <div className="h-10 w-10 rounded-full bg-[#092b65] text-white flex items-center justify-center text-base font-semibold">
                            {doctorInitial}
                        </div>

                        <ChevronDown
                            size={16}
                            className={`text-[#092b65] transition ${
                                showDropdown ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    {showDropdown && (
                        <div className="absolute right-0 top-14 z-50 w-60 bg-white rounded-xl shadow-xl border border-blue-100 overflow-hidden">

                            {/* USER INFO */}
                            <div className="px-4 py-4 border-b border-gray-100">
                                <p className="font-semibold text-[#092b65] truncate">
                                    Dr. {formattedName}
                                </p>

                                <p className="text-xs text-gray-500 mt-1 truncate">
                                    {user.email || ""}
                                </p>
                            </div>

                            {/* PROFILE */}
                            <button
                                onClick={() => {
                                    setShowDropdown(false);
                                    navigate("/doctor/profile");
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50"
                            >
                                <UserRound size={18} />
                                My Profile
                            </button>

                            {/* SETTINGS */}
                            <button
                                onClick={() => {
                                    setShowDropdown(false);
                                    navigate("/doctor/settings");
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50"
                            >
                                <Settings size={18} />
                                Settings
                            </button>

                            <div className="border-t border-gray-100" />

                            {/* LOGOUT */}
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50"
                            >
                                <LogOut size={18} />
                                Logout
                            </button>

                        </div>
                    )}

                </div>

            </div>

        </header>
    );
}

export default DoctorNavbar;
