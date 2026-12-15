
import React from "react";

import DoctorSidebar from "../components/doctor/DoctorSidebar";
import DoctorNavbar from "../components/doctor/DoctorNavbar";

function DoctorLayout({ children, requestCount = 0 }) {

    return (
        <div className="min-h-screen flex bg-[#f5faff] text-[#092b65]">

            <DoctorSidebar />

            <main className="flex-1 min-w-0 px-5 py-5 lg:px-7 lg:py-6">

                <DoctorNavbar requestCount={requestCount} />

                {children}

            </main>

        </div>
    );
}

export default DoctorLayout;
