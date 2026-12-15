
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Bell,
    UserRound,
    Settings,
    LogOut,
    ChevronDown,
    Clock,
    Check,
    X,
    Search,
    FileText,
    CalendarDays,
    Users,
    LayoutDashboard,
    Pill
} from "lucide-react";

import api from "../../services/api";

const searchPages = [
    {
        title: "Dashboard",
        description: "View your health overview",
        path: "/patient/dashboard",
        keywords: ["home", "overview", "main"],
        icon: LayoutDashboard
    },
    {
        title: "My Medical Records",
        description: "View your medical reports and documents",
        path: "/patient/medical-records",
        keywords: ["medical", "records", "reports", "documents"],
        icon: FileText
    },
    {
        title: "My Doctors",
        description: "View your connected doctors",
        path: "/patient/doctors",
        keywords: ["doctor", "doctors", "physician", "specialist"],
        icon: Users
    },
    {
        title: "Appointments",
        description: "Manage your doctor appointments",
        path: "/patient/appointments",
        keywords: ["appointment", "appointments", "booking", "schedule"],
        icon: CalendarDays
    },
    {
        title: "Reminders",
        description: "Manage your medicine reminders",
        path: "/patient/reminders",
        keywords: ["reminder", "reminders", "medicine", "medication", "pills"],
        icon: Pill
    },
    {
        title: "My Profile",
        description: "View and update your profile",
        path: "/patient/profile",
        keywords: ["profile", "personal", "account"],
        icon: UserRound
    },
    {
        title: "Account Settings",
        description: "Manage your account preferences",
        path: "/patient/settings",
        keywords: ["settings", "preferences"],
        icon: Settings
    }
];

function PatientNavbar() {

    const [profileOpen, setProfileOpen] = useState(false);
    const [notificationOpen, setNotificationOpen] = useState(false);

    const [patientName, setPatientName] = useState("");
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loadingNotifications, setLoadingNotifications] = useState(false);

    const [search, setSearch] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);

    const profileRef = useRef(null);
    const notificationRef = useRef(null);
    const searchRef = useRef(null);

    const navigate = useNavigate();

    // FILTER SEARCH RESULTS
    const filteredSearchPages = searchPages.filter((page) => {

        const query = search.trim().toLowerCase();

        if (!query) return false;

        return (
            page.title.toLowerCase().includes(query) ||
            page.description.toLowerCase().includes(query) ||
            page.keywords.some((keyword) =>
                keyword.includes(query) || query.includes(keyword)
            )
        );
    });

    // SEARCH NAVIGATION
    const handleSearchNavigate = (page) => {
        navigate(page.path);
        setSearch("");
        setSearchOpen(false);
    };

    // FETCH PATIENT PROFILE
    useEffect(() => {

        const fetchPatientName = async () => {

            try {

                const response = await api.get("/patient/profile");

                const patient = response.data.patient;

                setPatientName(patient.full_name || "");

            } catch (error) {

                console.error("Navbar Profile Error:", error);

                const user = JSON.parse(
                    localStorage.getItem("user") || "{}"
                );

                setPatientName(user.full_name || user.name || "");
            }
        };

        fetchPatientName();

    }, []);

    // FETCH UNREAD COUNT
    const fetchUnreadCount = async () => {

        try {

            const response = await api.get(
                "/notifications/unread-count"
            );

            setUnreadCount(response.data.unreadCount || 0);

        } catch (error) {

            console.error("Unread Count Error:", error);
        }
    };

    // FETCH NOTIFICATIONS
    const fetchNotifications = async () => {

        try {

            setLoadingNotifications(true);

            const response = await api.get("/notifications");

            setNotifications(response.data.notifications || []);

        } catch (error) {

            console.error("Notifications Error:", error);

        } finally {

            setLoadingNotifications(false);
        }
    };

    useEffect(() => {
        fetchUnreadCount();
    }, []);

    // NOTIFICATION CLICK
    const handleNotificationClick = () => {

        const nextState = !notificationOpen;

        setNotificationOpen(nextState);
        setProfileOpen(false);
        setSearchOpen(false);

        if (nextState) {
            fetchNotifications();
        }
    };

    // MARK AS READ
    const handleMarkAsRead = async (notificationId) => {

        try {

            await api.put(
                `/notifications/${notificationId}/read`
            );

            setNotifications((prev) =>
                prev.map((notification) =>
                    notification.notification_id === notificationId
                        ? { ...notification, is_read: 1 }
                        : notification
                )
            );

            fetchUnreadCount();

        } catch (error) {

            console.error("Mark Read Error:", error);
        }
    };

    // AVATAR
    const avatarLetter = patientName
        ? patientName.trim().charAt(0).toUpperCase()
        : "P";

    // LOGOUT
    const handleLogout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    // OUTSIDE CLICK
    useEffect(() => {

        const handleOutsideClick = (event) => {

            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }

            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setNotificationOpen(false);
            }

            if (
                searchRef.current &&
                !searchRef.current.contains(event.target)
            ) {
                setSearchOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );
        };

    }, []);

    return (

        <header className="flex items-center justify-between gap-4 mb-6">

            {/* SEARCH BAR */}
            <div
                className="relative w-full max-w-xl"
                ref={searchRef}
            >

                <div className="relative">

                    <Search
                        size={19}
                        className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-400"
                    />

                    <input
                        type="text"
                        placeholder="Search anything..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setSearchOpen(true);
                        }}
                        onFocus={() => {
                            setSearchOpen(true);
                            setNotificationOpen(false);
                            setProfileOpen(false);
                        }}
                        onKeyDown={(e) => {

                            if (
                                e.key === "Enter" &&
                                filteredSearchPages.length > 0
                            ) {
                                handleSearchNavigate(
                                    filteredSearchPages[0]
                                );
                            }

                            if (e.key === "Escape") {
                                setSearchOpen(false);
                            }
                        }}
                        className="w-full rounded-full border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-400 pl-12 pr-5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900"
                    />

                </div>

                {/* SEARCH RESULTS */}
                {searchOpen && search.trim() && (

                    <div className="absolute top-full left-0 mt-2 w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-blue-50 dark:border-slate-700 z-50 overflow-hidden">

                        <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">

                            <p className="text-xs font-semibold text-gray-400 dark:text-slate-400 uppercase tracking-wide">
                                Search Results
                            </p>

                        </div>

                        {filteredSearchPages.length > 0 ? (

                            <div className="max-h-80 overflow-y-auto">

                                {filteredSearchPages.map((page) => {

                                    const Icon = page.icon;

                                    return (

                                        <button
                                            key={page.path}
                                            type="button"
                                            onClick={() => handleSearchNavigate(page)}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-blue-50 dark:hover:bg-slate-700 transition"
                                        >

                                            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-slate-700 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                                <Icon size={19} />
                                            </div>

                                            <div className="flex-1">

                                                <p className="text-sm font-semibold text-[#092b65] dark:text-white">
                                                    {page.title}
                                                </p>

                                                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                                                    {page.description}
                                                </p>

                                            </div>

                                        </button>
                                    );
                                })}

                            </div>

                        ) : (

                            <div className="py-8 text-center">

                                <Search
                                    size={25}
                                    className="mx-auto text-gray-300 dark:text-slate-500 mb-2"
                                />

                                <p className="text-sm font-semibold text-gray-600 dark:text-slate-200">
                                    No results found
                                </p>

                                <p className="text-xs text-gray-400 dark:text-slate-400 mt-1">
                                    Try searching for doctors, appointments or reminders.
                                </p>

                            </div>
                        )}

                    </div>
                )}

            </div>

            {/* RIGHT SECTION */}
            <div className="flex items-center gap-5 shrink-0">

                {/* NOTIFICATIONS */}
                <div
                    className="relative"
                    ref={notificationRef}
                >

                    <button
                        onClick={handleNotificationClick}
                        className="relative text-[#092b65] dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition"
                    >
                        <Bell size={22} />

                        {unreadCount > 0 && (
                            <span className="absolute -right-2 -top-2 min-w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center px-1">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {/* NOTIFICATION DROPDOWN */}
                    {notificationOpen && (

                        <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-blue-50 dark:border-slate-700 z-50 overflow-hidden">

                            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 dark:border-slate-700">

                                <div>

                                    <h3 className="font-bold text-[#092b65] dark:text-white">
                                        Notifications
                                    </h3>

                                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                                        {unreadCount} unread notifications
                                    </p>

                                </div>

                                <button
                                    onClick={() => setNotificationOpen(false)}
                                    className="text-gray-400 dark:text-slate-400 hover:text-red-500"
                                >
                                    <X size={18} />
                                </button>

                            </div>

                            <div className="max-h-96 overflow-y-auto">

                                {loadingNotifications ? (

                                    <p className="text-center text-sm text-gray-500 dark:text-slate-400 py-8">
                                        Loading notifications...
                                    </p>

                                ) : notifications.length === 0 ? (

                                    <div className="py-10 text-center">

                                        <Bell
                                            size={30}
                                            className="mx-auto text-gray-300 dark:text-slate-500 mb-2"
                                        />

                                        <p className="text-sm text-gray-500 dark:text-slate-400">
                                            No notifications yet
                                        </p>

                                    </div>

                                ) : (

                                    notifications.map((notification) => (

                                        <div
                                            key={notification.notification_id}
                                            className={`px-4 py-4 border-b border-gray-50 dark:border-slate-700 hover:bg-blue-50/50 dark:hover:bg-slate-700/60 transition ${Number(notification.is_read) === 0
                                                    ? "bg-blue-50/40 dark:bg-blue-950/40"
                                                    : ""
                                                }`}
                                        >

                                            <div className="flex gap-3">

                                                <div className="h-9 w-9 shrink-0 rounded-full bg-blue-100 dark:bg-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                                    <Bell size={17} />
                                                </div>

                                                <div className="flex-1 min-w-0">

                                                    <div className="flex items-start justify-between gap-2">

                                                        <p className="text-sm font-semibold text-[#092b65] dark:text-white">
                                                            {notification.title}
                                                        </p>

                                                        {Number(notification.is_read) === 0 && (
                                                            <span className="h-2 w-2 rounded-full bg-blue-600 mt-1 shrink-0"></span>
                                                        )}

                                                    </div>

                                                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 leading-relaxed">
                                                        {notification.message}
                                                    </p>

                                                    <div className="flex items-center justify-between mt-3">

                                                        <span className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-slate-500">
                                                            <Clock size={12} />

                                                            {new Date(
                                                                notification.created_at
                                                            ).toLocaleString()}
                                                        </span>

                                                        {Number(notification.is_read) === 0 && (

                                                            <button
                                                                onClick={() =>
                                                                    handleMarkAsRead(
                                                                        notification.notification_id
                                                                    )
                                                                }
                                                                className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                                                            >
                                                                <Check size={13} />
                                                                Mark read
                                                            </button>
                                                        )}

                                                    </div>

                                                </div>

                                            </div>

                                        </div>
                                    ))
                                )}

                            </div>

                            <div className="px-4 py-3 bg-gray-50 dark:bg-slate-900 text-center">

                                <button
                                    onClick={fetchNotifications}
                                    className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-800 dark:hover:text-blue-300"
                                >
                                    Refresh notifications
                                </button>

                            </div>

                        </div>
                    )}

                </div>

                {/* PROFILE DROPDOWN */}
                <div
                    className="relative"
                    ref={profileRef}
                >

                    <button
                        onClick={() => {
                            setProfileOpen(!profileOpen);
                            setNotificationOpen(false);
                            setSearchOpen(false);
                        }}
                        className="flex items-center gap-2"
                    >

                        <div className="h-10 w-10 rounded-full bg-[#092b65] text-white flex items-center justify-center text-base font-semibold hover:bg-blue-700 transition">
                            {avatarLetter}
                        </div>

                        <ChevronDown
                            size={16}
                            className={`text-gray-500 dark:text-slate-400 transition-transform ${profileOpen ? "rotate-180" : ""
                                }`}
                        />

                    </button>

                    {profileOpen && (

                        <div className="absolute right-0 top-14 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-blue-50 dark:border-slate-700 py-2 z-50">

                            <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">

                                <p className="text-sm font-bold text-[#092b65] dark:text-white">
                                    {patientName || "Patient"}
                                </p>

                                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                                    Patient Account
                                </p>

                            </div>

                            <Link
                                to="/patient/profile"
                                onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 transition"
                            >
                                <UserRound size={18} />
                                My Profile
                            </Link>

                            <Link
                                to="/patient/settings"
                                onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 transition"
                            >
                                <Settings size={18} />
                                Account Settings
                            </Link>

                            <div className="border-t border-gray-100 dark:border-slate-700 mt-1 pt-1">

                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 text-sm"
                                >
                                    <LogOut size={17} />
                                    Logout
                                </button>

                            </div>

                        </div>
                    )}

                </div>

            </div>

        </header>
    );
}

export default PatientNavbar;
