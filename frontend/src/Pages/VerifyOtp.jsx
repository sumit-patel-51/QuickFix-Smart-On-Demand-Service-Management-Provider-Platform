
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    ArrowLeft,
    Loader2,
    Mail,
    RefreshCw,
    Clock,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../api/axios";
import "../css/AuthStyles.css";

function VerifyOtp() {

    const navigate = useNavigate();

    const email = sessionStorage.getItem("reset_email");

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const [timer, setTimer] = useState(60);
    const [expiry, setExpiry] = useState(0);

    const [generatedOtp, setGeneratedOtp] = useState(
        sessionStorage.getItem("generated_otp") || ""
    );

    const [remainingTime, setRemainingTime] = useState(600);

    useEffect(() => {
        if (!email || !generatedOtp) {
            navigate("/forgot-password", { replace: true });
        }
    }, [email, generatedOtp, navigate]);

    // Resend cooldown and OTP expiry
    useEffect(() => {

        const updateTimers = () => {

            const current = Date.now();

            setTimer((prev) => {
                const sentAt = Number(
                    sessionStorage.getItem("otp_sent_at") || current
                );

                return Math.max(
                    0,
                    Math.ceil(60 - (current - sentAt) / 1000)
                );
            });

            const expiresAt = Number(
                sessionStorage.getItem("otp_expires_at") || 0
            );

            setRemainingTime(
                Math.max(0, Math.ceil((expiresAt - current) / 1000))
            );
        };

        updateTimers();

        const interval = setInterval(updateTimers, 1000);

        return () => clearInterval(interval);

    }, []);

    // Save initial cooldown
    useEffect(() => {
        if (!sessionStorage.getItem("otp_sent_at")) {
            sessionStorage.setItem(
                "otp_sent_at",
                String(Date.now())
            );
        }
    }, []);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    const handleVerify = async (e) => {
        e.preventDefault();

        if (remainingTime <= 0) {
            Swal.fire({
                icon: "warning",
                title: "OTP Expired",
                text: "Please generate a new OTP.",
                confirmButtonColor: "#7055db",
            });
            return;
        }

        if (otp.length !== 6) return;

        setLoading(true);

        try {

            const response = await api.post(
                "/password/verify-otp",
                {
                    email,
                    otp,
                }
            );

            if (response.data.success) {

                sessionStorage.setItem(
                    "otp_verified",
                    "true"
                );

                await Swal.fire({
                    icon: "success",
                    title: "OTP Verified!",
                    text: "Now create your new password.",
                    confirmButtonColor: "#7055db",
                });

                navigate("/reset-password");

            }

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Verification Failed",
                text:
                    error.response?.data?.message ||
                    "Invalid OTP. Please try again.",
                confirmButtonColor: "#7055db",
            });

        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {

        if (timer > 0 || resending) return;

        setResending(true);

        try {

            const response = await api.post(
                "/password/forgot",
                { email }
            );

            if (response.data.success) {

                const newOtp = response.data.data.otp;

                setGeneratedOtp(newOtp);
                setOtp("");

                sessionStorage.setItem(
                    "generated_otp",
                    newOtp
                );

                sessionStorage.setItem(
                    "otp_sent_at",
                    String(Date.now())
                );

                sessionStorage.setItem(
                    "otp_expires_at",
                    String(
                        Date.now() +
                        response.data.data.expires_in * 1000
                    )
                );

                sessionStorage.removeItem("otp_verified");

                setRemainingTime(600);
                setTimer(60);

                Swal.fire({
                    icon: "success",
                    title: "New OTP Generated!",
                    text: "Your new verification OTP is displayed on screen.",
                    confirmButtonColor: "#7055db",
                });

            }

        } catch (error) {

            if (error.response?.status === 429) {

                const wait = error.response.data.remaining_seconds || 60;

                sessionStorage.setItem(
                    "otp_sent_at",
                    String(Date.now() - (60 - wait) * 1000)
                );

                setTimer(wait);
            }

            Swal.fire({
                icon: "error",
                title: "Resend Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to generate new OTP.",
                confirmButtonColor: "#7055db",
            });

        } finally {
            setResending(false);
        }
    };

    if (!email || !generatedOtp) return null;

    return (
        <div className="auth-container">

            <div className="auth-card">

                <div className="forgot-icon">
                    <ShieldCheck size={35} />
                </div>

                <h2>Verify Your Email</h2>

                <p className="auth-subtitle">
                    Your verification code has been generated.
                    Enter the OTP displayed below.
                </p>

                <div className="otp-email">
                    <Mail size={17} />
                    {email}
                </div>

                {/* Generated OTP display */}

                <div className="generated-otp-box">

                    <span>Your Verification OTP</span>

                    <strong>{generatedOtp}</strong>

                    <small>
                        Development Testing OTP
                    </small>

                </div>

                <div className="otp-expiry">

                    <Clock size={16} />

                    OTP expires in:

                    <strong>
                        {formatTime(remainingTime)}
                    </strong>

                </div>

                <form onSubmit={handleVerify}>

                    <div className="form-group">

                        <label>Enter 6-Digit OTP</label>

                        <input
                            type="text"
                            className="otp-input"
                            value={otp}
                            onChange={(e) =>
                                setOtp(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6)
                                )
                            }
                            placeholder="000000"
                            maxLength={6}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            required
                        />

                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            otp.length !== 6 ||
                            remainingTime <= 0
                        }
                    >

                        {loading ? (
                            <>
                                <Loader2 className="spin" size={18} />
                                Verifying OTP...
                            </>
                        ) : (
                            "Verify OTP"
                        )}

                    </button>

                </form>

                <div className="resend-section">

                    <p>Didn't receive a new code?</p>

                    {timer > 0 ? (

                        <span>
                            Resend OTP in {formatTime(timer)}
                        </span>

                    ) : (

                        <button
                            type="button"
                            className="resend-btn"
                            onClick={handleResend}
                            disabled={resending}
                        >
                            {resending ? (
                                <>
                                    <Loader2 className="spin" size={15} />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <RefreshCw size={15} />
                                    Resend OTP
                                </>
                            )}
                        </button>

                    )}

                </div>

                <p className="auth-footer">
                    <Link to="/forgot-password">
                        <ArrowLeft size={15} />
                        Change Email
                    </Link>
                </p>

            </div>

        </div>
    );
}

export default VerifyOtp;
