
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Bell,
    UserRound,
    Settings,
    LogOut,
    ChevronDown,
    Check,
    CheckCheck,
    Trash2,
    RefreshCw,
    X
} from "lucide-react";

import api from "../../services/api";

function DoctorNavbar({ requestCount = 0 }) {
    const navigate = useNavigate();

    const profileRef = useRef(null);
    const notificationRef = useRef(null);

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || {};
        } catch {
            return {};
        }
    });

    const [showDropdown, setShowDropdown] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const [loadingNotifications, setLoadingNotifications] = useState(false);

    const doctorName = user.name || user.full_name || "Doctor";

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

    // FETCH UNREAD COUNT
    const fetchUnreadCount = async () => {
        try {
            const response = await api.get(
                "/doctor-panel/notifications/unread-count"
            );

            setUnreadCount(
                Number(response.data.unreadCount || 0)
            );
        } catch (error) {
            console.error("Unable to fetch notification count:", error);
        }
    };

    // FETCH NOTIFICATIONS
    const fetchNotifications = async () => {
        try {
            setLoadingNotifications(true);

            const response = await api.get(
                "/doctor-panel/notifications"
            );

            const data = response.data.notifications || [];

            setNotifications(data);

            await fetchUnreadCount();
        } catch (error) {
            console.error("Unable to fetch notifications:", error);
        } finally {
            setLoadingNotifications(false);
        }
    };

    // INITIAL FETCH + AUTO REFRESH
    useEffect(() => {
        fetchUnreadCount();

        const interval = setInterval(() => {
            fetchUnreadCount();
        }, 30000);

        const handleFocus = () => {
            fetchUnreadCount();
        };

        window.addEventListener("focus", handleFocus);

        return () => {
            clearInterval(interval);
            window.removeEventListener("focus", handleFocus);
        };
    }, []);

    // CLOSE DROPDOWNS ON OUTSIDE CLICK
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setShowDropdown(false);
            }

            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setShowNotifications(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    // TOGGLE NOTIFICATION DROPDOWN
    const handleNotificationToggle = () => {
        const nextState = !showNotifications;

        setShowNotifications(nextState);
        setShowDropdown(false);

        if (nextState) {
            fetchNotifications();
        }
    };

    // MARK SINGLE NOTIFICATION AS READ
    const handleMarkAsRead = async (notificationId) => {
        try {
            await api.patch(
                `/doctor-panel/notifications/${notificationId}/read`
            );

            setNotifications((prev) =>
                prev.map((item) =>
                    item.notification_id === notificationId
                        ? { ...item, is_read: 1 }
                        : item
                )
            );

            setUnreadCount((prev) => Math.max(0, prev - 1));

        } catch (error) {
            console.error("Unable to mark notification as read:", error);
        }
    };

    // MARK ALL AS READ
    const handleMarkAllAsRead = async () => {
        try {
            await api.patch(
                "/doctor-panel/notifications/read-all"
            );

            setNotifications((prev) =>
                prev.map((item) => ({
                    ...item,
                    is_read: 1
                }))
            );

            setUnreadCount(0);

        } catch (error) {
            console.error("Unable to mark all as read:", error);
        }
    };

    // DELETE SINGLE NOTIFICATION
    const handleDeleteNotification = async (notificationId) => {
        try {
            await api.delete(
                `/doctor-panel/notifications/${notificationId}`
            );

            const deletedNotification = notifications.find(
                (item) => item.notification_id === notificationId
            );

            setNotifications((prev) =>
                prev.filter(
                    (item) => item.notification_id !== notificationId
                )
            );

            if (
                deletedNotification &&
                Number(deletedNotification.is_read) === 0
            ) {
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }

        } catch (error) {
            console.error("Unable to delete notification:", error);
        }
    };

    // DELETE ALL NOTIFICATIONS
    const handleClearAll = async () => {
        if (notifications.length === 0) return;

        try {
            await api.delete("/doctor-panel/notifications");

            setNotifications([]);
            setUnreadCount(0);

        } catch (error) {
            console.error("Unable to clear notifications:", error);
        }
    };

    // FORMAT NOTIFICATION DATE
    const formatDate = (date) => {
        if (!date) return "";

        const notificationDate = new Date(date);

        if (Number.isNaN(notificationDate.getTime())) {
            return "";
        }

        return notificationDate.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    return (
        <header className="mb-6 flex items-center justify-between gap-4">

            {/* SEARCH */}
            <input
                type="text"
                placeholder="Search patients, records..."
                className="
                    w-full max-w-xl rounded-full
                    border border-blue-100 dark:border-slate-700
                    bg-white dark:bg-slate-900
                    text-gray-800 dark:text-slate-100
                    placeholder:text-gray-400 dark:placeholder:text-slate-500
                    px-5 py-3 text-sm outline-none
                    focus:border-blue-500 dark:focus:border-blue-400
                    transition-colors duration-300
                "
            />

            <div className="flex shrink-0 items-center gap-5">

                {/* NOTIFICATION DROPDOWN */}
                <div className="relative" ref={notificationRef}>

                    <button
                        type="button"
                        onClick={handleNotificationToggle}
                        className="
                            relative text-[#092b65]
                            transition hover:text-blue-500
                            dark:text-slate-200 dark:hover:text-blue-400
                        "
                        aria-label="Notifications"
                        title="Notifications"
                    >
                        <Bell size={22} />

                        {unreadCount > 0 && (
                            <span className="
                                absolute -right-2 -top-2
                                flex h-5 min-w-5 items-center justify-center
                                rounded-full bg-red-500 px-1
                                text-[10px] font-bold text-white
                            ">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="
                            absolute right-0 top-12 z-50
                            flex max-h-120 w-90 max-w-[90vw]
                            flex-col overflow-hidden rounded-xl
                            border border-blue-100 bg-white shadow-xl
                            dark:border-slate-700 dark:bg-slate-900
                        ">

                            {/* HEADER */}
                            <div className="
                                flex items-center justify-between
                                border-b border-gray-100 px-4 py-3
                                dark:border-slate-700
                            ">
                                <div>
                                    <h3 className="
                                        font-semibold text-[#092b65]
                                        dark:text-white
                                    ">
                                        Notifications
                                    </h3>

                                    <p className="
                                        mt-0.5 text-xs text-gray-500
                                        dark:text-slate-400
                                    ">
                                        {unreadCount} unread notifications
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">

                                    <button
                                        type="button"
                                        onClick={fetchNotifications}
                                        title="Refresh"
                                        className="
                                            rounded-lg p-2 text-gray-500
                                            hover:bg-blue-50 hover:text-blue-600
                                            dark:text-slate-400
                                            dark:hover:bg-slate-800
                                        "
                                    >
                                        <RefreshCw
                                            size={16}
                                            className={
                                                loadingNotifications
                                                    ? "animate-spin"
                                                    : ""
                                            }
                                        />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowNotifications(false)}
                                        title="Close"
                                        className="
                                            rounded-lg p-2 text-gray-500
                                            hover:bg-gray-100
                                            dark:text-slate-400
                                            dark:hover:bg-slate-800
                                        "
                                    >
                                        <X size={17} />
                                    </button>
                                </div>
                            </div>

                            {/* ACTIONS */}
                            {notifications.length > 0 && (
                                <div className="
                                    flex items-center justify-between
                                    border-b border-gray-100 px-4 py-2
                                    dark:border-slate-700
                                ">
                                    <button
                                        type="button"
                                        onClick={handleMarkAllAsRead}
                                        disabled={unreadCount === 0}
                                        className="
                                            flex items-center gap-1.5
                                            text-xs font-medium text-blue-600
                                            hover:text-blue-800
                                            disabled:cursor-not-allowed
                                            disabled:opacity-40
                                            dark:text-blue-400
                                        "
                                    >
                                        <CheckCheck size={15} />
                                        Mark all as read
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleClearAll}
                                        className="
                                            flex items-center gap-1.5
                                            text-xs font-medium text-red-500
                                            hover:text-red-700
                                            dark:text-red-400
                                        "
                                    >
                                        <Trash2 size={14} />
                                        Clear all
                                    </button>
                                </div>
                            )}

                            {/* NOTIFICATION LIST */}
                            <div className="flex-1 overflow-y-auto">

                                {loadingNotifications ? (
                                    <div className="
                                        flex items-center justify-center
                                        py-10 text-sm text-gray-500
                                        dark:text-slate-400
                                    ">
                                        Loading notifications...
                                    </div>
                                ) : notifications.length === 0 ? (
                                    <div className="
                                        flex flex-col items-center
                                        justify-center px-4 py-12
                                        text-center
                                    ">
                                        <Bell
                                            size={32}
                                            className="mb-3 text-gray-300 dark:text-slate-600"
                                        />

                                        <p className="
                                            text-sm font-medium text-gray-600
                                            dark:text-slate-300
                                        ">
                                            No notifications yet
                                        </p>

                                        <p className="
                                            mt-1 text-xs text-gray-400
                                            dark:text-slate-500
                                        ">
                                            You're all caught up!
                                        </p>
                                    </div>
                                ) : (
                                    notifications.map((item) => (
                                        <div
                                            key={item.notification_id}
                                            className={`
                                                group flex gap-3 border-b
                                                border-gray-100 px-4 py-3
                                                transition
                                                dark:border-slate-800
                                                ${Number(item.is_read) === 0
                                                    ? "bg-blue-50/70 dark:bg-blue-950/30"
                                                    : "bg-white dark:bg-slate-900"
                                                }
                                            `}
                                        >

                                            {/* STATUS DOT */}
                                            <div className="pt-1.5">
                                                <span className={`
                                                    block h-2.5 w-2.5 rounded-full
                                                    ${Number(item.is_read) === 0
                                                        ? "bg-blue-600"
                                                        : "bg-gray-300 dark:bg-slate-600"
                                                    }
                                                `} />
                                            </div>

                                            {/* CONTENT */}
                                            <div className="min-w-0 flex-1">

                                                <p className="
                                                    text-sm font-semibold
                                                    text-[#092b65]
                                                    dark:text-slate-100
                                                ">
                                                    {item.title}
                                                </p>

                                                <p className="
                                                    mt-1 wrap-break-word text-xs
                                                    leading-relaxed text-gray-600
                                                    dark:text-slate-400
                                                ">
                                                    {item.message}
                                                </p>

                                                <div className="
                                                    mt-2 flex items-center
                                                    justify-between gap-2
                                                ">
                                                    <span className="
                                                        text-[10px] text-gray-400
                                                        dark:text-slate-500
                                                    ">
                                                        {formatDate(item.created_at)}
                                                    </span>

                                                    <div className="flex items-center gap-2">

                                                        {Number(item.is_read) === 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleMarkAsRead(
                                                                        item.notification_id
                                                                    )
                                                                }
                                                                title="Mark as read"
                                                                className="
                                                                    rounded p-1
                                                                    text-blue-600
                                                                    hover:bg-blue-100
                                                                    dark:text-blue-400
                                                                    dark:hover:bg-slate-700
                                                                "
                                                            >
                                                                <Check size={15} />
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteNotification(
                                                                    item.notification_id
                                                                )
                                                            }
                                                            title="Delete notification"
                                                            className="
                                                                rounded p-1
                                                                text-gray-400
                                                                hover:bg-red-50
                                                                hover:text-red-500
                                                                dark:hover:bg-red-950/40
                                                            "
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>

                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* PROFILE DROPDOWN */}
                <div className="relative" ref={profileRef}>

                    <button
                        type="button"
                        onClick={() => {
                            setShowDropdown((prev) => !prev);
                            setShowNotifications(false);
                        }}
                        className="flex items-center gap-2"
                    >
                        <div className="
                            flex h-10 w-10 items-center justify-center
                            rounded-full bg-[#092b65] text-base
                            font-semibold text-white dark:bg-blue-700
                        ">
                            {doctorInitial}
                        </div>

                        <ChevronDown
                            size={16}
                            className={`
                                text-[#092b65] transition
                                dark:text-slate-200
                                ${showDropdown ? "rotate-180" : ""}
                            `}
                        />
                    </button>

                    {showDropdown && (
                        <div className="
                            absolute right-0 top-14 z-50 w-60
                            overflow-hidden rounded-xl
                            border border-blue-100 bg-white shadow-xl
                            dark:border-slate-700 dark:bg-slate-900
                        ">

                            {/* USER INFO */}
                            <div className="
                                border-b border-gray-100 px-4 py-4
                                dark:border-slate-700
                            ">
                                <p className="
                                    truncate font-semibold text-[#092b65]
                                    dark:text-white
                                ">
                                    Dr. {formattedName}
                                </p>

                                <p className="
                                    mt-1 truncate text-xs text-gray-500
                                    dark:text-slate-400
                                ">
                                    {user.email || ""}
                                </p>
                            </div>

                            {/* PROFILE */}
                            <button
                                onClick={() => {
                                    setShowDropdown(false);
                                    navigate("/doctor/profile");
                                }}
                                className="
                                    flex w-full items-center gap-3 px-4 py-3
                                    text-sm text-gray-700 transition
                                    hover:bg-blue-50 dark:text-slate-200
                                    dark:hover:bg-slate-800
                                "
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
                                className="
                                    flex w-full items-center gap-3 px-4 py-3
                                    text-sm text-gray-700 transition
                                    hover:bg-blue-50 dark:text-slate-200
                                    dark:hover:bg-slate-800
                                "
                            >
                                <Settings size={18} />
                                Settings
                            </button>

                            <div className="
                                border-t border-gray-100
                                dark:border-slate-700
                            " />

                            {/* LOGOUT */}
                            <button
                                onClick={handleLogout}
                                className="
                                    flex w-full items-center gap-3 px-4 py-3
                                    text-sm text-red-600 transition
                                    hover:bg-red-50 dark:text-red-400
                                    dark:hover:bg-red-950/40
                                "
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
