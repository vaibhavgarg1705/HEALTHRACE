
import React, { useState } from "react";

import {
    Users,
    CalendarDays,
    FileText,
    ClipboardList,
    UserPlus,
    Check,
    X,
    UserRound,
    Stethoscope
} from "lucide-react";

import DoctorLayout from "../../layout/DoctorLayout";

function DoctorDashboard() {

    // Patient requests (currently demo data)
    const [requests, setRequests] = useState([
        {
            id: 1,
            name: "Rahul Sharma",
            age: 28,
            condition: "Diabetes",
            date: "12 Dec 2026"
        },
        {
            id: 2,
            name: "Priya Verma",
            age: 34,
            condition: "Blood Pressure",
            date: "12 Dec 2026"
        },
        {
            id: 3,
            name: "Amit Kumar",
            age: 42,
            condition: "Heart Checkup",
            date: "11 Dec 2026"
        }
    ]);

    // Logged-in doctor details
    const [user] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || {};
        } catch (error) {
            return {};
        }
    });

    // Doctor's actual name
    const doctorName = user.name || "Doctor";

    // Remove Dr. prefix if it already exists
    const formattedDoctorName = doctorName
        .replace(/^Dr\.?\s*/i, "")
        .trim();

    // Dynamic greeting according to current time
    const hour = new Date().getHours();

    const greeting =
        hour >= 5 && hour < 12
            ? "Good Morning"
            : hour >= 12 && hour < 17
                ? "Good Afternoon"
                : hour >= 17 && hour < 21
                    ? "Good Evening"
                    : "Good Night";

    // Accept patient request
    const handleAccept = (id) => {
        setRequests((prevRequests) =>
            prevRequests.filter((request) => request.id !== id)
        );
    };

    // Decline patient request
    const handleDecline = (id) => {
        setRequests((prevRequests) =>
            prevRequests.filter((request) => request.id !== id)
        );
    };

    return (
        <DoctorLayout requestCount={requests.length}>

            <div className="space-y-8">

                {/* Welcome Section */}
                <div className="bg-linear-to-r from-[#092b65] to-[#164b91] rounded-2xl p-6 md:p-8 text-white shadow-md">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                        <div>
                            <p className="text-blue-200 text-sm mb-2">
                                Doctor Dashboard
                            </p>

                            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
                                {greeting}, Dr. {formattedDoctorName}! 👋
                            </h1>

                            <p className="text-blue-100 mt-2 text-sm md:text-base">
                                Here's what's happening with your patients today.
                            </p>
                        </div>

                        <div className="bg-white/10 p-4 rounded-xl">
                            <Stethoscope size={42} />
                        </div>

                    </div>
                </div>


                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                    {/* Total Patients */}
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-50">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-gray-500 text-sm">
                                    Total Patients
                                </p>

                                <h2 className="text-3xl font-bold text-[#092b65] mt-2">
                                    28
                                </h2>
                            </div>

                            <div className="bg-blue-100 p-3 rounded-xl text-blue-700">
                                <Users size={25} />
                            </div>

                        </div>

                        <p className="text-green-600 text-xs mt-4">
                            Your connected patients
                        </p>

                    </div>


                    {/* Appointments */}
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-50">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-gray-500 text-sm">
                                    Appointments
                                </p>

                                <h2 className="text-3xl font-bold text-[#092b65] mt-2">
                                    08
                                </h2>
                            </div>

                            <div className="bg-purple-100 p-3 rounded-xl text-purple-700">
                                <CalendarDays size={25} />
                            </div>

                        </div>

                        <p className="text-purple-600 text-xs mt-4">
                            Scheduled appointments
                        </p>

                    </div>


                    {/* Patient Requests */}
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-50">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-gray-500 text-sm">
                                    Patient Requests
                                </p>

                                <h2 className="text-3xl font-bold text-[#092b65] mt-2">
                                    {requests.length.toString().padStart(2, "0")}
                                </h2>
                            </div>

                            <div className="bg-orange-100 p-3 rounded-xl text-orange-600">
                                <UserPlus size={25} />
                            </div>

                        </div>

                        <p className="text-orange-600 text-xs mt-4">
                            Pending connection requests
                        </p>

                    </div>


                    {/* Records Updated */}
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-50">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-gray-500 text-sm">
                                    Records Updated
                                </p>

                                <h2 className="text-3xl font-bold text-[#092b65] mt-2">
                                    12
                                </h2>
                            </div>

                            <div className="bg-green-100 p-3 rounded-xl text-green-700">
                                <FileText size={25} />
                            </div>

                        </div>

                        <p className="text-green-600 text-xs mt-4">
                            Medical records updated
                        </p>

                    </div>

                </div>


                {/* Patient Requests and Appointments */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">


                    {/* Patient Requests */}
                    <div className="bg-white rounded-2xl shadow-sm border border-blue-50 overflow-hidden">

                        <div className="p-5 border-b border-gray-100 flex items-center justify-between">

                            <div>
                                <h2 className="text-lg font-semibold text-[#092b65]">
                                    Patient Requests
                                </h2>

                                <p className="text-gray-500 text-sm mt-1">
                                    Manage new patient connections
                                </p>
                            </div>

                            <span className="bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full">
                                {requests.length} Pending
                            </span>

                        </div>


                        <div className="p-5 space-y-4">

                            {requests.length > 0 ? (

                                requests.map((request) => (

                                    <div
                                        key={request.id}
                                        className="border border-gray-100 rounded-xl p-4 hover:border-blue-200 transition"
                                    >

                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                                            <div className="flex items-center gap-3">

                                                <div className="bg-blue-100 text-[#092b65] w-11 h-11 rounded-full flex items-center justify-center font-semibold">
                                                    {request.name.charAt(0)}
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold text-[#092b65]">
                                                        {request.name}
                                                    </h3>

                                                    <p className="text-gray-500 text-xs mt-1">
                                                        Age: {request.age} years
                                                        {" • "}
                                                        {request.condition}
                                                    </p>

                                                    <p className="text-gray-400 text-xs mt-1">
                                                        Requested on: {request.date}
                                                    </p>
                                                </div>

                                            </div>


                                            <div className="flex gap-2">

                                                <button
                                                    onClick={() => handleAccept(request.id)}
                                                    className="flex items-center gap-1 bg-green-50 text-green-700 hover:bg-green-100 px-3 py-2 rounded-lg text-sm font-medium transition"
                                                >
                                                    <Check size={16} />
                                                    Accept
                                                </button>

                                                <button
                                                    onClick={() => handleDecline(request.id)}
                                                    className="flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-lg text-sm font-medium transition"
                                                >
                                                    <X size={16} />
                                                    Decline
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                ))

                            ) : (

                                <div className="text-center py-10">

                                    <UserRound
                                        size={40}
                                        className="mx-auto text-gray-300 mb-3"
                                    />

                                    <p className="text-gray-500 font-medium">
                                        No pending patient requests
                                    </p>

                                    <p className="text-gray-400 text-sm mt-1">
                                        New requests will appear here.
                                    </p>

                                </div>

                            )}

                        </div>

                    </div>


                    {/* Upcoming Appointments */}
                    <div className="bg-white rounded-2xl shadow-sm border border-blue-50 overflow-hidden">

                        <div className="p-5 border-b border-gray-100 flex items-center justify-between">

                            <div>
                                <h2 className="text-lg font-semibold text-[#092b65]">
                                    Upcoming Appointments
                                </h2>

                                <p className="text-gray-500 text-sm mt-1">
                                    Your scheduled consultations
                                </p>
                            </div>

                            <CalendarDays
                                className="text-[#164b91]"
                                size={23}
                            />

                        </div>


                        <div className="p-5 space-y-4">

                            {[
                                {
                                    id: 1,
                                    name: "Rohit Mehta",
                                    type: "General Checkup",
                                    time: "10:00 AM",
                                    date: "Today"
                                },
                                {
                                    id: 2,
                                    name: "Sneha Gupta",
                                    type: "Follow-up",
                                    time: "11:30 AM",
                                    date: "Today"
                                },
                                {
                                    id: 3,
                                    name: "Arjun Singh",
                                    type: "Consultation",
                                    time: "02:00 PM",
                                    date: "Tomorrow"
                                }
                            ].map((appointment) => (

                                <div
                                    key={appointment.id}
                                    className="flex items-center justify-between gap-3 border border-gray-100 rounded-xl p-4 hover:border-blue-200 transition"
                                >

                                    <div className="flex items-center gap-3">

                                        <div className="bg-blue-50 text-[#164b91] w-11 h-11 rounded-full flex items-center justify-center">
                                            <UserRound size={21} />
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-[#092b65]">
                                                {appointment.name}
                                            </h3>

                                            <p className="text-gray-500 text-xs mt-1">
                                                {appointment.type}
                                            </p>
                                        </div>

                                    </div>


                                    <div className="text-right">

                                        <p className="text-[#092b65] text-sm font-semibold">
                                            {appointment.time}
                                        </p>

                                        <p className="text-gray-400 text-xs mt-1">
                                            {appointment.date}
                                        </p>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>

                </div>


                {/* Quick Actions */}
                <div className="bg-white rounded-2xl shadow-sm border border-blue-50 p-5">

                    <h2 className="text-lg font-semibold text-[#092b65] mb-5">
                        Quick Actions
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                        <button
                            className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition text-left"
                        >
                            <Users className="text-blue-700" size={23} />

                            <span className="text-[#092b65] font-medium text-sm">
                                View Patients
                            </span>
                        </button>


                        <button
                            className="flex items-center gap-3 p-4 rounded-xl bg-purple-50 hover:bg-purple-100 transition text-left"
                        >
                            <CalendarDays className="text-purple-700" size={23} />

                            <span className="text-[#092b65] font-medium text-sm">
                                Manage Appointments
                            </span>
                        </button>


                        <button
                            className="flex items-center gap-3 p-4 rounded-xl bg-green-50 hover:bg-green-100 transition text-left"
                        >
                            <FileText className="text-green-700" size={23} />

                            <span className="text-[#092b65] font-medium text-sm">
                                Medical Records
                            </span>
                        </button>


                        <button
                            className="flex items-center gap-3 p-4 rounded-xl bg-orange-50 hover:bg-orange-100 transition text-left"
                        >
                            <ClipboardList className="text-orange-600" size={23} />

                            <span className="text-[#092b65] font-medium text-sm">
                                Patient Requests
                            </span>
                        </button>

                    </div>

                </div>

            </div>

        </DoctorLayout>
    );
}

export default DoctorDashboard;
