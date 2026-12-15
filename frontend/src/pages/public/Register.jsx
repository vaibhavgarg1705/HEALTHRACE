import { HeartPulse } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function Register() {
    const navigate = useNavigate();

    const [role, setRole] = useState("patient");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",

        // Patient details
        dateOfBirth: "",
        gender: "",
        bloodGroup: "",
        address: "",
        emergencyContact: "",

        // Doctor details
        specialization: "",
        licenseNumber: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters");
            return;
        }

        if (!/^\d{10}$/.test(formData.phone)) {
            setError("Enter a valid 10-digit phone number");
            return;
        }

        if (role === "patient" && !/^\d{10}$/.test(formData.emergencyContact)) {
            setError("Enter a valid 10-digit emergency contact number");
            return;
        }

        if (
            role === "doctor" &&
            (!formData.specialization || !formData.licenseNumber)
        ) {
            setError("Please enter specialization and license number");
            return;
        }

        const registrationData = {
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone,
            password: formData.password,
            role
        };

        if (role === "patient") {
            Object.assign(registrationData, {
                dateOfBirth: formData.dateOfBirth || null,
                gender: formData.gender || null,
                bloodGroup: formData.bloodGroup || null,
                address: formData.address.trim(),
                emergencyContact: formData.emergencyContact
            });
        }

        if (role === "doctor") {
            Object.assign(registrationData, {
                specialization: formData.specialization,
                licenseNumber: formData.licenseNumber.trim()
            });
        }

        try {
            setLoading(true);

            const response = await api.post(
                "/auth/register",
                registrationData
            );

            setSuccess(response.data.message || "Registration successful!");

            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const labelClass =
        "mb-1.5 block text-sm font-medium text-slate-700";

    return (
        <div className="min-h-screen bg-[#f5faff] px-4 py-10">
            <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-lg sm:p-9">

                <div className="mb-8 text-center">

                    <div className="flex items-center justify-center gap-2">

                        <HeartPulse
                            size={38}
                            strokeWidth={2.5}
                            className="text-blue-600"
                        />

                        <h1 className="text-3xl font-bold text-[#092b65]">
                            Join HealthRace
                        </h1>

                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                        Create your account to get started
                    </p>

                </div>

                {/* Role Selection */}
                <div className="mb-7 grid grid-cols-2 gap-3">
                    {["patient", "doctor"].map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => {
                                setRole(item);
                                setError("");
                            }}
                            className={`rounded-xl border p-3 font-semibold capitalize transition ${role === item
                                ? "border-blue-600 bg-blue-50 text-blue-700"
                                : "border-slate-200 text-slate-500 hover:bg-slate-50"
                                }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-7">

                    {/* Basic Information */}
                    <section>
                        <h2 className="mb-4 border-b pb-2 text-lg font-semibold text-[#092b65]">
                            Personal Information
                        </h2>

                        <div className="grid gap-4 sm:grid-cols-2">

                            <div className="sm:col-span-2">
                                <label className={labelClass}>Full Name *</label>
                                <input
                                    className={inputClass}
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Email *</label>
                                <input
                                    className={inputClass}
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="example@email.com"
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Phone Number *</label>
                                <input
                                    className={inputClass}
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="10-digit mobile number"
                                    maxLength={10}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Password *</label>
                                <input
                                    className={inputClass}
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Minimum 8 characters"
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Confirm Password *</label>
                                <input
                                    className={inputClass}
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Re-enter password"
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    {/* Patient Information */}
                    {role === "patient" && (
                        <section>
                            <h2 className="mb-4 border-b pb-2 text-lg font-semibold text-[#092b65]">
                                Medical Information
                            </h2>

                            <div className="grid gap-4 sm:grid-cols-2">

                                <div>
                                    <label className={labelClass}>Date of Birth</label>
                                    <input
                                        className={inputClass}
                                        type="date"
                                        name="dateOfBirth"
                                        value={formData.dateOfBirth}
                                        onChange={handleChange}
                                        max={new Date().toISOString().split("T")[0]}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Gender</label>
                                    <select
                                        className={inputClass}
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Blood Group</label>
                                    <select
                                        className={inputClass}
                                        name="bloodGroup"
                                        value={formData.bloodGroup}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Blood Group</option>
                                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                                            <option key={group} value={group}>
                                                {group}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Address and Emergency */}
                    {role === "patient" && (
                        <section>
                            <h2 className="mb-4 border-b pb-2 text-lg font-semibold text-[#092b65]">
                                Address & Emergency Details
                            </h2>

                            <div className="space-y-4">

                                <div>
                                    <label className={labelClass}>Full Address</label>
                                    <textarea
                                        className={inputClass}
                                        rows={3}
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        placeholder="Enter your complete address"
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Emergency Contact Number *
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="tel"
                                        name="emergencyContact"
                                        value={formData.emergencyContact}
                                        onChange={handleChange}
                                        placeholder="Emergency contact mobile number"
                                        maxLength={10}
                                        required
                                    />
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Doctor Information */}
                    {role === "doctor" && (
                        <section>
                            <h2 className="mb-4 border-b pb-2 text-lg font-semibold text-[#092b65]">
                                Professional Information
                            </h2>

                            <div className="grid gap-4 sm:grid-cols-2">

                                <div>
                                    <label className={labelClass}>Specialization *</label>
                                    <select
                                        className={inputClass}
                                        name="specialization"
                                        value={formData.specialization}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select Specialization</option>
                                        {[
                                            "Cardiologist",
                                            "Dermatologist",
                                            "Neurologist",
                                            "Orthopedic",
                                            "Pediatrician",
                                            "Gynecologist",
                                            "General Physician",
                                            "Psychiatrist",
                                            "Dentist",
                                            "Other"
                                        ].map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={labelClass}>Medical License Number *</label>
                                    <input
                                        className={inputClass}
                                        name="licenseNumber"
                                        value={formData.licenseNumber}
                                        onChange={handleChange}
                                        placeholder="Enter license number"
                                        required
                                    />
                                </div>
                            </div>
                        </section>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-[#092b65] py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-blue-700 hover:underline"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
