import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Loader2, RefreshCw } from "lucide-react";
import api from "../api/axios";

function AdminVerifyOtp() {
    const navigate = useNavigate();

    const email = sessionStorage.getItem("admin_reset_email");

    const [otp, setOtp] = useState("");
    const [generatedOtp, setGeneratedOtp] = useState(
        sessionStorage.getItem("admin_generated_otp") || ""
    );
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        if (!email || !generatedOtp) {
            navigate("/admin/forgot-password");
            return;
        }

        const updateTimer = () => {
            const expiry = Number(
                sessionStorage.getItem("admin_otp_expires_at")
            );

            setTimeLeft(Math.max(0, Math.floor((expiry - Date.now()) / 1000)));
        };

        updateTimer();

        const timer = setInterval(updateTimer, 1000);

        return () => clearInterval(timer);
    }, [email, generatedOtp, navigate]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remainingSeconds
        ).padStart(2, "0")}`;
    };

    const handleVerify = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!/^[0-9]{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        if (timeLeft <= 0) {
            setError("OTP has expired. Please generate a new OTP.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/admin/password/verify-otp", {
                email,
                otp,
            });

            sessionStorage.setItem("admin_otp_verified", "true");

            setSuccess("OTP verified successfully.");

            setTimeout(() => {
                navigate("/admin/reset-password");
            }, 700);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Invalid OTP. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError("");
        setSuccess("");
        setResending(true);

        try {
            const response = await api.post("/admin/password/forgot", {
                email,
            });

            const newOtp =
                response.data?.otp ||
                response.data?.data?.otp;

            if (!newOtp) {
                throw new Error("New OTP was not returned by the server.");
            }

            sessionStorage.setItem("admin_generated_otp", String(newOtp));
            sessionStorage.setItem(
                "admin_otp_expires_at",
                String(Date.now() + 10 * 60 * 1000)
            );
            sessionStorage.setItem("admin_otp_verified", "false");

            setGeneratedOtp(String(newOtp));
            setOtp("");
            setTimeLeft(600);
            setSuccess("A new OTP has been generated.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to resend OTP."
            );
        } finally {
            setResending(false);
        }
    };

    if (!email) return null;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50 px-4 py-8">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">

                <div className="mb-5 flex justify-center">
                    <div className="rounded-2xl bg-indigo-50 p-4">
                        <ShieldCheck size={34} className="text-indigo-600" />
                    </div>
                </div>

                <h2 className="text-center text-2xl font-bold text-slate-900">
                    Verify Admin OTP
                </h2>

                <p className="mt-2 text-center text-sm text-slate-500">
                    Enter the 6-digit OTP for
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

                {/* DEVELOPMENT ONLY: OTP display */}
                <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-center">
                    <p className="text-xs font-medium text-indigo-700">
                        Development OTP
                    </p>

                    <p className="mt-2 text-2xl font-bold tracking-[0.4em] text-indigo-900">
                        {generatedOtp}
                    </p>

                    <p className="mt-2 text-xs text-indigo-600">
                        This OTP is displayed only for development/testing.
                    </p>
                </div>

                <form onSubmit={handleVerify} className="mt-5 space-y-4">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Enter OTP
                        </label>

                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otp}
                            onChange={(e) =>
                                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                            placeholder="Enter 6-digit OTP"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-center text-xl font-bold tracking-[0.5em] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <div className="text-center text-sm">
                        {timeLeft > 0 ? (
                            <span className="font-semibold text-slate-600">
                                OTP expires in: {formatTime(timeLeft)}
                            </span>
                        ) : (
                            <span className="font-semibold text-red-600">
                                OTP expired
                            </span>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || timeLeft <= 0}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Verifying...
                            </>
                        ) : (
                            "Verify OTP"
                        )}
                    </button>
                </form>

                <div className="mt-5 text-center">
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={resending}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={15}
                            className={resending ? "animate-spin" : ""}
                        />
                        {resending ? "Generating..." : "Generate New OTP"}
                    </button>
                </div>

                <div className="mt-5 text-center">
                    <Link
                        to="/admin/forgot-password"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft size={16} />
                        Change Email
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default AdminVerifyOtp;