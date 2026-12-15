
import React from "react";
import {
    X,
    UserRound,
    GraduationCap,
    BriefcaseMedical,
    Hospital,
    Mail,
    Phone,
    BadgeCheck
} from "lucide-react";

const DoctorProfileModal = ({ doctor, onClose }) => {
    if (!doctor) return null;

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-3">

            <div className="relative max-h-[80vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">

                <button
                    onClick={onClose}
                    className="absolute right-3 top-3 rounded-full p-2 text-gray-500 hover:bg-gray-100"
                >
                    <X size={20} />
                </button>

                <div className="mb-4 flex flex-col items-center text-center">

                    <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                        <UserRound size={30} />
                    </div>

                    <h2 className="text-xl font-bold text-gray-800">
                        {doctor.doctor_name}
                    </h2>

                    <p className="text-sm font-medium text-blue-700">
                        {doctor.specialization}
                    </p>

                    <span className="mt-2 flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        <BadgeCheck size={14} />
                        Verified Doctor
                    </span>

                </div>

                <div className="space-y-2">

                    <ProfileItem
                        icon={<BadgeCheck size={18} />}
                        label="Doctor ID"
                        value={doctor.doctor_id}
                    />

                    <ProfileItem
                        icon={<GraduationCap size={18} />}
                        label="Qualification"
                        value={doctor.qualification}
                    />

                    <ProfileItem
                        icon={<BriefcaseMedical size={18} />}
                        label="Experience"
                        value={`${doctor.experience_years ?? 0} Years`}
                    />

                    <ProfileItem
                        icon={<Hospital size={18} />}
                        label="Hospital / Clinic"
                        value={doctor.hospital_name}
                    />

                    <ProfileItem
                        icon={<Mail size={18} />}
                        label="Email"
                        value={doctor.doctor_email}
                    />

                    <ProfileItem
                        icon={<Phone size={18} />}
                        label="Phone"
                        value={doctor.doctor_phone}
                    />

                </div>

                <button
                    onClick={onClose}
                    className="mt-4 w-full rounded-lg bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                    Close Profile
                </button>

            </div>
        </div>
    );
};

const ProfileItem = ({ icon, label, value }) => (
    <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-2.5">

        <div className="text-blue-700">
            {icon}
        </div>

        <div className="min-w-0">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="wrap-break-word text-sm font-medium text-gray-800">
                {value || "Not available"}
            </p>
        </div>

    </div>
);

export default DoctorProfileModal;
