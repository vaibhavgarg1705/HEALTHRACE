
import React, { useEffect } from "react";

import DoctorSidebar from "../components/doctor/DoctorSidebar";
import DoctorNavbar from "../components/doctor/DoctorNavbar";
import api from "../services/api";

function DoctorLayout({ children, requestCount = 0 }) {

    // Restore saved theme whenever DoctorLayout mounts
    useEffect(() => {

        const loadTheme = async () => {
            try {
                const response = await api.get("/doctor-panel/settings");

                const darkMode = Boolean(
                    response.data.settings?.darkMode
                );

                document.documentElement.classList.toggle(
                    "dark",
                    darkMode
                );

            } catch (error) {
                console.error("Theme loading error:", error);
            }
        };

        loadTheme();

    }, []);

    return (
        <div className="
            min-h-screen flex
            bg-[#f5faff] text-[#092b65]
            dark:bg-slate-950 dark:text-slate-100
            transition-colors duration-300
        ">

            <DoctorSidebar />

            <main className="
                flex-1 min-w-0 px-5 py-5
                lg:px-7 lg:py-6
                bg-[#f5faff]
                dark:bg-slate-950
                transition-colors duration-300
            ">

                <DoctorNavbar requestCount={requestCount} />

                {children}

            </main>

        </div>
    );
}

export default DoctorLayout;
