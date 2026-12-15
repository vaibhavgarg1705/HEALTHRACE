import React, { useState } from "react";
import { HeartPulse, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function Login() {

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post("/auth/login", {
                email: email,
                password: password
            });

            const { token, user } = response.data;

            // Save login information
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            // Redirect according to role
            if (user.role === "patient") {
                navigate("/patient-dashboard");
            }
            else if (user.role === "doctor") {
                navigate("/doctor-dashboard");
            }

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-blue-50 px-4 py-10">

            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">

                {/* Logo */}
                <div className="mb-7 flex items-center justify-center gap-2">
                    <HeartPulse className="h-10 w-10 text-blue-500" />

                    <h1 className="text-3xl font-extrabold text-blue-950">
                        Health<span className="text-blue-500">Race</span>
                    </h1>
                </div>

                {/* Heading */}
                <div className="mb-8 text-center">
                    <h2 className="text-2xl font-bold text-slate-800">
                        Welcome Back!
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Login to access your health dashboard.
                    </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleLogin} className="space-y-5">

                    {/* Email */}
                    <div>
                        <label className="mb-2 block font-semibold text-slate-700">
                            Email Address
                        </label>

                        <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-blue-500">
                            <Mail className="h-5 w-5 text-slate-400" />

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-transparent px-3 py-3 text-slate-800 placeholder:text-gray-400 outline-none"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="mb-2 block font-semibold text-slate-700">
                            Password
                        </label>

                        <div className="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-blue-500">
                            <LockKeyhole className="h-5 w-5 text-slate-400" />

                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                className="w-full bg-transparent px-3 py-3 text-slate-800 placeholder:text-gray-400 outline-none"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="text-slate-400 hover:text-blue-600"
                            >
                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }
                            </button>
                        </div>
                    </div>

                    {/* Remember Me and Forgot Password */}
                    <div className="flex items-center justify-between text-sm">

                        <label className="flex items-center gap-2 text-slate-600">
                            <input
                                type="checkbox"
                                className="h-4 w-4 accent-blue-600"
                            />
                            Remember Me
                        </label>

                        <a
                            href="/forgot-password"
                            className="font-semibold text-blue-600 hover:underline"
                        >
                            Forgot Password?
                        </a>

                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white transition hover:bg-blue-700"
                    >
                        Login
                    </button>

                </form>

                {/* Register Link */}
                <p className="mt-7 text-center text-sm text-slate-600">
                    Don't have an account?{" "}

                    <button
                        onClick={() => navigate("/register")}
                        className="font-bold text-blue-600 hover:underline"
                    >
                        Create Account
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Login;
