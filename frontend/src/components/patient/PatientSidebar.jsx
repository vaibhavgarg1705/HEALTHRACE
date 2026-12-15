
import React from "react";
import { Link, useLocation } from "react-router-dom";

import {
    HeartPulse,
    House,
    FileText,
    UserRound,
    CalendarDays,
    Clock,
    Heart
} from "lucide-react";

function PatientSidebar() {

    const location = useLocation();

    const menuItems = [
        { name: "Dashboard", path: "/patient-dashboard", icon: House },
        { name: "My Medical Records", path: "/patient/medical-records", icon: FileText },
        { name: "My Doctors", path: "/patient/mydoctors", icon: UserRound },
        { name: "Appointments", path: "/patient/appointments", icon: CalendarDays },
        { name: "Reminders", path: "/patient/reminders", icon: Clock },
    ];

    return (
        <aside className="hidden md:flex w-60 shrink-0 min-h-screen bg-[#092b65] dark:bg-slate-950 text-white flex-col px-4 py-5 transition-colors duration-300 border-r border-transparent dark:border-slate-800">

            {/* LOGO */}
            <div className="flex items-center gap-2 mb-10 mt-1 px-1">
                <HeartPulse
                    className="h-9 w-9 text-blue-500 shrink-0"
                    strokeWidth={2.5}
                />

                <span className="text-xl font-extrabold tracking-tight">
                    Health<span className="text-blue-400">Race</span>
                </span>
            </div>

            {/* MENU */}
            <nav className="flex-1 space-y-2">

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    const isActive =
                        location.pathname === item.path;

                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all ${isActive
                                    ? "bg-blue-600 text-white shadow-md"
                                    : "text-blue-100 hover:bg-blue-800 hover:text-white dark:text-slate-300 dark:hover:bg-slate-800"
                                }`}
                        >
                            <Icon size={20} className="shrink-0" />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}

            </nav>

            {/* FOOTER */}
            <div className="mt-7 text-center text-sm text-blue-200 dark:text-slate-400">

                <Heart
                    className="mx-auto mb-2 text-blue-400"
                    size={21}
                />

                <p className="font-semibold text-blue-400">
                    Better Health.
                </p>

                <p>Brighter Future.</p>

            </div>

        </aside>
    );
}

export default PatientSidebar;
