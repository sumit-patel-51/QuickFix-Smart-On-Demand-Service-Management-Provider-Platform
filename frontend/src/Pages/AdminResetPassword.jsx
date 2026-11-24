import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Lock,
    Eye,
    EyeOff,
    Loader2,
    ShieldCheck,
} from "lucide-react";
import api from "../api/axios";

function AdminResetPassword() {
    const navigate = useNavigate();

    const email = sessionStorage.getItem("admin_reset_email");
    const verified =
        sessionStorage.getItem("admin_otp_verified") === "true";

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    if (!email || !verified) {
        navigate("/admin/forgot-password");
        return null;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const passwordRegex =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

        if (!passwordRegex.test(password)) {
            setError(
                "Password must contain at least 8 characters, uppercase, lowercase, number and special character."
            );
            return;
        }

        if (password !== confirmPassword) {
            setError("Password and confirm password do not match.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/admin/password/reset", {
                email,
                password,
                password_confirmation: confirmPassword,
            });

            // Clear admin reset session data after successful reset
            [
                "admin_reset_email",
                "admin_generated_otp",
                "admin_otp_expires_at",
                "admin_otp_verified",
            ].forEach((key) => sessionStorage.removeItem(key));

            setSuccess("Admin password updated successfully.");

            setTimeout(() => {
                navigate("/admin/login", {
                    state: {
                        message: "Password reset successful. Please login with your new password.",
                    },
                });
            }, 1200);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset password. Please verify your OTP again."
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
                    Reset Admin Password
                </h2>

                <p className="mt-2 text-center text-sm text-slate-500">
                    Create a strong new password for your admin account.
                </p>

                <p className="mt-1 text-center text-sm font-semibold text-indigo-600">
                    {email}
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
                            New Password
                        </label>

                        <div className="relative">
                            <Lock
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-11 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Confirm New Password
                        </label>

                        <div className="relative">
                            <Lock
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-11 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                            >
                                {showConfirmPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                        Password must have:
                        <ul className="ml-4 mt-1 list-disc">
                            <li>At least 8 characters</li>
                            <li>One uppercase and one lowercase letter</li>
                            <li>One number</li>
                            <li>One special character</li>
                        </ul>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Updating Password...
                            </>
                        ) : (
                            "Reset Password"
                        )}
                    </button>
                </form>

                <div className="mt-5 text-center">
                    <Link
                        to="/admin/verify-otp"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft size={16} />
                        Back to OTP Verification
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default AdminResetPassword;