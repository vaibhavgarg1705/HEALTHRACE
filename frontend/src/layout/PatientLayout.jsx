
import React, { useEffect } from "react";

import PatientSidebar from "../components/patient/PatientSidebar";
import PatientNavbar from "../components/patient/PatientNavbar";
import api from "../services/api";

function PatientLayout({ children }) {

    // Load saved theme whenever Patient Layout mounts
    useEffect(() => {

        const loadTheme = async () => {
            try {
                const response = await api.get("/patient/settings");

                const darkMode = response.data.settings.darkMode;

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
        <div className="min-h-screen flex bg-[#f5faff] text-[#092b65] transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">

            {/* SIDEBAR */}
            <PatientSidebar />

            {/* MAIN CONTENT */}
            <main className="flex-1 min-w-0 px-5 py-5 lg:px-7 lg:py-6 transition-colors duration-300">

                {/* NAVBAR */}
                <PatientNavbar />

                {/* PAGE CONTENT */}
                {children}

            </main>

        </div>
    );
}

export default PatientLayout;
