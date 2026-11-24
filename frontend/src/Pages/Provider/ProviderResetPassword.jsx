import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowLeft,
    Loader2,
    CheckCircle2,
    XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

const ProviderResetPassword = () => {
    const navigate = useNavigate();

    const email = sessionStorage.getItem("provider_reset_email");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (
            !email ||
            sessionStorage.getItem("provider_otp_verified") !== "true"
        ) {
            navigate("/provider/forgot-password", { replace: true });
        }
    }, [email, navigate]);

    const passwordRules = [
        {
            label: "At least 8 characters",
            valid: password.length >= 8,
        },
        {
            label: "One uppercase letter",
            valid: /[A-Z]/.test(password),
        },
        {
            label: "One lowercase letter",
            valid: /[a-z]/.test(password),
        },
        {
            label: "One number",
            valid: /\d/.test(password),
        },
        {
            label: "One special character",
            valid: /[^A-Za-z\d]/.test(password),
        },
    ];

    const passwordValid = passwordRules.every((rule) => rule.valid);

    const passwordsMatch =
        confirmPassword.length > 0 && password === confirmPassword;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!passwordValid) {
            Swal.fire({
                icon: "warning",
                title: "Weak Password",
                text: "Please fulfill all password requirements.",
                confirmButtonColor: "#2563eb",
            });
            return;
        }

        if (password !== confirmPassword) {
            Swal.fire({
                icon: "warning",
                title: "Password Mismatch",
                text: "Password and confirm password must match.",
                confirmButtonColor: "#2563eb",
            });
            return;
        }

        setLoading(true);

        try {
            const response = await api.post(
                "/provider/password/reset",
                {
                    email,
                    password,
                    password_confirmation: confirmPassword,
                }
            );

            if (response.data.success) {
                sessionStorage.removeItem("provider_reset_email");
                sessionStorage.removeItem("provider_generated_otp");
                sessionStorage.removeItem("provider_otp_expires_at");
                sessionStorage.removeItem("provider_otp_sent_at");
                sessionStorage.removeItem("provider_otp_verified");

                await Swal.fire({
                    icon: "success",
                    title: "Password Reset Successful!",
                    text: "Your provider account password has been updated. Please login again.",
                    confirmButtonColor: "#2563eb",
                });

                navigate("/provider/login", { replace: true });
            }
        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Unable to reset password. Please try again.";

            if (
                message.toLowerCase().includes("otp") ||
                message.toLowerCase().includes("verification")
            ) {
                sessionStorage.removeItem("provider_otp_verified");

                await Swal.fire({
                    icon: "warning",
                    title: "OTP Verification Required",
                    text: message,
                    confirmButtonColor: "#2563eb",
                });

                navigate("/provider/verify-otp");
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Password Reset Failed",
                    text: message,
                    confirmButtonColor: "#2563eb",
                });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">

            <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">

                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <LockKeyhole size={32} />
                </div>

                <div className="mb-7 text-center">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Create New Password
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        Your OTP is verified. Create a strong new password
                        for your provider account.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* New Password */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            New Password
                        </label>

                        <div className="relative">
                            <LockKeyhole
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                required
                                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                            >
                                {showPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>

                        {/* Password Rules */}
                        <div className="mt-3 rounded-xl bg-slate-50 p-3">
                            <p className="mb-2 text-xs font-semibold text-slate-600">
                                Password requirements
                            </p>

                            <div className="grid grid-cols-1 gap-2">
                                {passwordRules.map((rule, index) => (
                                    <div
                                        key={index}
                                        className={`flex items-center gap-2 text-xs ${
                                            rule.valid
                                                ? "text-emerald-600"
                                                : "text-slate-400"
                                        }`}
                                    >
                                        {rule.valid ? (
                                            <CheckCircle2 size={14} />
                                        ) : (
                                            <XCircle size={14} />
                                        )}

                                        {rule.label}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Confirm New Password
                        </label>

                        <div className="relative">
                            <LockKeyhole
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                required
                                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirmPassword((prev) => !prev)
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide confirm password"
                                        : "Show confirm password"
                                }
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                            >
                                {showConfirmPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>

                        {confirmPassword && (
                            <p
                                className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
                                    passwordsMatch
                                        ? "text-emerald-600"
                                        : "text-rose-600"
                                }`}
                            >
                                {passwordsMatch ? (
                                    <CheckCircle2 size={14} />
                                ) : (
                                    <XCircle size={14} />
                                )}

                                {passwordsMatch
                                    ? "Passwords match"
                                    : "Passwords do not match"}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !passwordValid ||
                            !passwordsMatch
                        }
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Resetting Password...
                            </>
                        ) : (
                            "Reset Password"
                        )}
                    </button>

                </form>

                <div className="mt-6 border-t border-slate-100 pt-5 text-center">
                    <Link
                        to="/provider/verify-otp"
                        className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                    >
                        <ArrowLeft size={16} />
                        Back to OTP Verification
                    </Link>
                </div>

            </div>
        </div>
    );
};

export default ProviderResetPassword;