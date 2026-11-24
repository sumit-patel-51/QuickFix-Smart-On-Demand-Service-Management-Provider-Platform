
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
import api from "../api/axios";
import "../css/AuthStyles.css";

function ResetPassword() {

    const navigate = useNavigate();

    const email = sessionStorage.getItem("reset_email");

    const verified =
        sessionStorage.getItem("otp_verified") === "true";

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!email || !verified) {
            navigate("/forgot-password", { replace: true });
        }
    }, [email, verified, navigate]);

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

    const allRulesValid = passwordRules.every(
        (rule) => rule.valid
    );

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!allRulesValid) {
            Swal.fire({
                icon: "warning",
                title: "Weak Password",
                text: "Please satisfy all password requirements.",
                confirmButtonColor: "#7055db",
            });
            return;
        }

        if (password !== confirmPassword) {
            Swal.fire({
                icon: "warning",
                title: "Password Mismatch",
                text: "Both passwords must match.",
                confirmButtonColor: "#7055db",
            });
            return;
        }

        setLoading(true);

        try {

            const response = await api.post(
                "/password/reset",
                {
                    email,
                    password,
                    password_confirmation: confirmPassword,
                }
            );

            if (response.data.success) {

                sessionStorage.removeItem("reset_email");
                sessionStorage.removeItem("generated_otp");
                sessionStorage.removeItem("otp_sent_at");
                sessionStorage.removeItem("otp_expires_at");
                sessionStorage.removeItem("otp_verified");

                await Swal.fire({
                    icon: "success",
                    title: "Password Updated!",
                    text: response.data.message,
                    confirmButtonColor: "#7055db",
                });

                navigate("/login", { replace: true });
            }

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Password Reset Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to update password.",
                confirmButtonColor: "#7055db",
            });

            // Expired verification: restart the flow
            if (error.response?.status === 422) {
                const message = error.response?.data?.message || "";

                if (message.toLowerCase().includes("otp")) {
                    sessionStorage.removeItem("otp_verified");
                    navigate("/verify-otp", { replace: true });
                }
            }

        } finally {
            setLoading(false);
        }
    };

    if (!email || !verified) return null;

    return (
        <div className="auth-container">

            <div className="auth-card">

                <div className="forgot-icon">
                    <LockKeyhole size={35} />
                </div>

                <h2>Create New Password</h2>

                <p className="auth-subtitle">
                    Your email has been verified.
                    Create a strong password for your account.
                </p>

                <form onSubmit={handleSubmit}>

                    {/* NEW PASSWORD */}

                    <div className="form-group">

                        <label>New Password</label>

                        <div className="password-box">

                            <input
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                aria-label="Toggle new password visibility"
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>

                        </div>

                    </div>

                    {/* PASSWORD REQUIREMENTS */}

                    <div className="password-rules">

                        <p>Password Requirements</p>

                        {passwordRules.map((rule, index) => (

                            <div
                                key={index}
                                className={
                                    rule.valid
                                        ? "rule-valid"
                                        : "rule-invalid"
                                }
                            >

                                {rule.valid
                                    ? <CheckCircle2 size={15} />
                                    : <XCircle size={15} />
                                }

                                {rule.label}

                            </div>

                        ))}

                    </div>

                    {/* CONFIRM PASSWORD */}

                    <div className="form-group">

                        <label>Confirm Password</label>

                        <div className="password-box">

                            <input
                                type={
                                    showConfirm
                                        ? "text"
                                        : "password"
                                }
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowConfirm(!showConfirm)
                                }
                                aria-label="Toggle confirm password visibility"
                            >
                                {showConfirm
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>

                        </div>

                        {confirmPassword && (
                            <p className={
                                password === confirmPassword
                                    ? "password-match"
                                    : "password-mismatch"
                            }>
                                {password === confirmPassword
                                    ? "✓ Passwords match"
                                    : "✕ Passwords do not match"}
                            </p>
                        )}

                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !allRulesValid ||
                            password !== confirmPassword
                        }
                    >

                        {loading ? (
                            <>
                                <Loader2 className="spin" size={18} />
                                Updating Password...
                            </>
                        ) : (
                            "Reset Password"
                        )}

                    </button>

                </form>

                <p className="auth-footer">
                    <Link to="/login">
                        <ArrowLeft size={15} />
                        Back to Login
                    </Link>
                </p>

            </div>

        </div>
    );
}

export default ResetPassword;
