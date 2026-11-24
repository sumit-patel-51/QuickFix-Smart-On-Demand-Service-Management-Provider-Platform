import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import api from "../api/axios";

function AdminForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!email.trim()) {
            setError("Please enter your admin email address.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/admin/password/forgot", {
                email: email.trim().toLowerCase(),
            });

            const otp =
                response.data?.otp ||
                response.data?.data?.otp;

            if (!otp) {
                throw new Error(
                    "OTP was not returned by the server. Please check the API response."
                );
            }

            sessionStorage.setItem("admin_reset_email", email.trim().toLowerCase());
            sessionStorage.setItem("admin_generated_otp", String(otp));
            sessionStorage.setItem(
                "admin_otp_expires_at",
                String(Date.now() + 10 * 60 * 1000)
            );
            sessionStorage.setItem("admin_otp_verified", "false");

            setSuccess("OTP generated successfully. Redirecting...");

            setTimeout(() => {
                navigate("/admin/verify-otp");
            }, 800);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to generate OTP. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50 px-4 py-8">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">

                <div className="mb-5 flex justify-center">
                    <div className="rounded-2xl bg-indigo-50 p-4">
                        <ShieldCheck size={34} className="text-indigo-600" />
                    </div>
                </div>

                <h2 className="text-center text-2xl font-bold text-slate-900">
                    Admin Forgot Password
                </h2>

                <p className="mt-2 text-center text-sm text-slate-500">
                    Enter your registered admin email address to generate a verification OTP.
                </p>

                {error && (
                    <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Admin Email Address
                        </label>

                        <div className="relative">
                            <Mail
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                                autoComplete="email"
                                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Generating OTP...
                            </>
                        ) : (
                            "Generate OTP"
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link
                        to="/admin/login"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                        <ArrowLeft size={16} />
                        Back to Admin Login
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default AdminForgotPassword;