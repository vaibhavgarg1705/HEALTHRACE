
import React from "react";
import { NavLink } from "react-router-dom";

import {
    HeartPulse,
    House,
    Users,
    CalendarDays,
    FileText,
    ClipboardList,
    Clock
} from "lucide-react";

function DoctorSidebar() {

    const menuItems = [
        { name: "Dashboard", icon: House, path: "/doctor-dashboard" },
        { name: "My Patients", icon: Users, path: "/doctor/patients" },
        { name: "Appointments", icon: CalendarDays, path: "/doctor/appointments" },
        { name: "Medical Records", icon: FileText, path: "/doctor/medical-records" },
        { name: "Prescriptions", icon: ClipboardList, path: "/doctor/prescriptions" },
        { name: "My Schedule", icon: Clock, path: "/doctor/schedule" }
    ];

    return (
        <aside className="
            hidden md:flex w-60 shrink-0 min-h-screen
            bg-[#092b65] dark:bg-slate-900
            text-white flex-col px-4 py-5
            border-r border-transparent dark:border-slate-800
            transition-colors duration-300
        ">

            {/* LOGO */}
            <div className="flex items-center gap-2 mb-10 mt-1 px-1">
                <HeartPulse
                    className="h-9 w-9 text-blue-500 shrink-0"
                    strokeWidth={2.5}
                />

                <span className="text-xl font-extrabold tracking-tight">
                    Health<span className="text-blue-500">Race</span>
                </span>
            </div>

            {/* MENU */}
            <nav className="flex-1 space-y-2">

                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/doctor-dashboard"}
                            className={({ isActive }) =>
                                `w-full min-h-12 flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition ${isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-blue-100 hover:bg-blue-900 dark:hover:bg-slate-800"
                                }`
                            }
                        >
                            <Icon size={19} className="shrink-0" />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}

            </nav>

            {/* FOOTER */}
            <div className="mt-7 text-center text-sm text-blue-200">
                <HeartPulse className="mx-auto mb-2 text-blue-500" size={22} />

                <p className="font-semibold text-blue-400">
                    Care with Trust.
                </p>

                <p>Health with Technology.</p>
            </div>

        </aside>
    );
}

export default DoctorSidebar;
