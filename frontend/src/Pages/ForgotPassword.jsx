
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Mail,
    ArrowLeft,
    ShieldCheck,
    Loader2,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../api/axios";
import "../css/AuthStyles.css";

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            const cleanEmail = email.trim().toLowerCase();

            const response = await api.post(
                "/password/forgot",
                { email: cleanEmail }
            );

            if (response.data.success) {

                sessionStorage.setItem(
                    "reset_email",
                    cleanEmail
                );

                sessionStorage.setItem(
                    "generated_otp",
                    response.data.data.otp
                );

                sessionStorage.setItem(
                    "otp_expires_at",
                    String(Date.now() + response.data.data.expires_in * 1000)
                );

                sessionStorage.removeItem("otp_verified");

                navigate("/verify-otp");

            }

        } catch (error) {

            Swal.fire({
                icon: "error",
                title: "Unable to Generate OTP",
                text:
                    error.response?.data?.message ||
                    "Something went wrong. Please try again.",
                confirmButtonColor: "#7055db",
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            <div className="auth-card">

                <div className="forgot-icon">
                    <ShieldCheck size={35} />
                </div>

                <h2>Forgot Password?</h2>

                <p className="auth-subtitle">
                    Don't worry! Enter your registered email
                    address to continue resetting your password.
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label>Email Address</label>

                        <div className="auth-input-icon">

                            <Mail size={19} />

                            <input
                                type="email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                placeholder="Enter registered email"
                                autoComplete="email"
                                required
                            />

                        </div>

                    </div>

                    <button
                        type="submit"
                        disabled={loading || !email.trim()}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="spin" size={18} />
                                Generating OTP...
                            </>
                        ) : (
                            "Generate Verification OTP"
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

export default ForgotPassword;
