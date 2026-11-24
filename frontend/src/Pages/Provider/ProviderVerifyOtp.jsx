import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    ArrowLeft,
    Loader2,
    RefreshCw,
    Clock,
    Mail,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

const ProviderVerifyOtp = () => {
    const navigate = useNavigate();

    const email = sessionStorage.getItem("provider_reset_email");

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const [timeLeft, setTimeLeft] = useState(0);
    const [cooldown, setCooldown] = useState(0);

    const generatedOtp = sessionStorage.getItem(
        "provider_generated_otp"
    );

    useEffect(() => {
        if (!email || !generatedOtp) {
            navigate("/provider/forgot-password", { replace: true });
            return;
        }

        const updateTimers = () => {
            const expiry = Number(
                sessionStorage.getItem("provider_otp_expires_at") || 0
            );

            const sentAt = Number(
                sessionStorage.getItem("provider_otp_sent_at") || 0
            );

            setTimeLeft(
                Math.max(0, Math.ceil((expiry - Date.now()) / 1000))
            );

            setCooldown(
                Math.max(0, 60 - Math.floor((Date.now() - sentAt) / 1000))
            );
        };

        updateTimers();

        const interval = setInterval(updateTimers, 1000);

        return () => clearInterval(interval);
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

        if (otp.length !== 6) {
            Swal.fire({
                icon: "warning",
                title: "Invalid OTP",
                text: "Please enter the complete 6-digit OTP.",
                confirmButtonColor: "#2563eb",
            });
            return;
        }

        setLoading(true);

        try {
            const response = await api.post(
                "/provider/password/verify-otp",
                {
                    email,
                    otp,
                }
            );

            if (response.data.success) {
                sessionStorage.setItem("provider_otp_verified", "true");

                await Swal.fire({
                    icon: "success",
                    title: "OTP Verified!",
                    text: "You can now create your new password.",
                    confirmButtonColor: "#2563eb",
                });

                navigate("/provider/reset-password");
            }
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Verification Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to verify OTP. Please try again.",
                confirmButtonColor: "#2563eb",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (cooldown > 0 || resending) {
            return;
        }

        setResending(true);

        try {
            const response = await api.post(
                "/provider/password/forgot",
                { email }
            );

            if (response.data.success) {
                sessionStorage.setItem(
                    "provider_generated_otp",
                    response.data.data.otp
                );

                sessionStorage.setItem(
                    "provider_otp_expires_at",
                    String(Date.now() + response.data.data.expires_in * 1000)
                );

                sessionStorage.setItem(
                    "provider_otp_sent_at",
                    String(Date.now())
                );

                sessionStorage.removeItem("provider_otp_verified");

                setOtp("");
                setCooldown(60);
                setTimeLeft(response.data.data.expires_in);

                await Swal.fire({
                    icon: "success",
                    title: "New OTP Generated",
                    text: "Your new verification OTP is displayed below.",
                    confirmButtonColor: "#2563eb",
                });
            }
        } catch (error) {
            const remaining = error.response?.data?.remaining_seconds;

            if (remaining) {
                sessionStorage.setItem(
                    "provider_otp_sent_at",
                    String(Date.now() - (60 - remaining) * 1000)
                );

                setCooldown(remaining);
            }

            Swal.fire({
                icon: "error",
                title: "Unable to Resend OTP",
                text:
                    error.response?.data?.message ||
                    "Please try again later.",
                confirmButtonColor: "#2563eb",
            });
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">

            <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">

                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <ShieldCheck size={34} />
                </div>

                <div className="mb-6 text-center">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Verify Your OTP
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Enter the 6-digit verification code for
                    </p>

                    <p className="mt-1 flex items-center justify-center gap-1.5 text-sm font-semibold text-blue-600">
                        <Mail size={15} />
                        {email}
                    </p>
                </div>

                {/* Generated OTP - Development Mode */}
                <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                        Your Verification OTP
                    </p>

                    <p className="mt-2 text-3xl font-extrabold tracking-[8px] text-blue-800">
                        {sessionStorage.getItem("provider_generated_otp")}
                    </p>

                    <p className="mt-2 text-xs text-blue-600">
                        For development/testing purposes
                    </p>
                </div>

                <form onSubmit={handleVerify} className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Enter 6-Digit OTP
                        </label>

                        <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            value={otp}
                            onChange={(e) =>
                                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                            placeholder="Enter OTP"
                            className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 text-center text-2xl font-bold tracking-[10px] text-slate-800 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs">
                        <span className="flex items-center gap-1.5 text-slate-500">
                            <Clock size={15} />
                            OTP expires in
                        </span>

                        <span
                            className={`font-bold ${
                                timeLeft === 0
                                    ? "text-rose-600"
                                    : "text-blue-600"
                            }`}
                        >
                            {formatTime(timeLeft)}
                        </span>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || otp.length !== 6 || timeLeft === 0}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Verifying OTP...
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
                        disabled={cooldown > 0 || resending}
                        className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800 disabled:cursor-not-allowed disabled:text-slate-400"
                    >
                        {resending ? (
                            <Loader2 size={15} className="animate-spin" />
                        ) : (
                            <RefreshCw size={15} />
                        )}

                        {resending
                            ? "Generating..."
                            : cooldown > 0
                                ? `Resend OTP in ${cooldown}s`
                                : "Resend OTP"}
                    </button>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5 text-center">
                    <Link
                        to="/provider/forgot-password"
                        className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                    >
                        <ArrowLeft size={16} />
                        Change Email Address
                    </Link>
                </div>

            </div>
        </div>
    );
};

export default ProviderVerifyOtp;