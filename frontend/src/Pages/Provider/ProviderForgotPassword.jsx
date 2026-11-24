import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Mail,
    ArrowLeft,
    ShieldCheck,
    Loader2,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

const ProviderForgotPassword = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const cleanEmail = email.trim().toLowerCase();

        if (!cleanEmail) {
            return;
        }

        setLoading(true);

        try {
            const response = await api.post(
                "/provider/password/forgot",
                { email: cleanEmail }
            );

            if (response.data.success) {
                sessionStorage.setItem("provider_reset_email", cleanEmail);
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

                navigate("/provider/verify-otp");
            }
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Unable to Generate OTP",
                text:
                    error.response?.data?.message ||
                    "Something went wrong. Please try again.",
                confirmButtonColor: "#2563eb",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">

            <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">

                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <ShieldCheck size={34} />
                </div>

                <div className="mb-7 text-center">
                    <h2 className="text-2xl font-bold text-slate-900">
                        Forgot Password?
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        Enter your registered provider email address.
                        We will generate a verification OTP for you.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail
                                size={18}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                autoComplete="email"
                                required
                                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !email.trim()}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Generating OTP...
                            </>
                        ) : (
                            "Generate Verification OTP"
                        )}
                    </button>

                </form>

                <div className="mt-7 border-t border-slate-100 pt-5 text-center">
                    <Link
                        to="/provider/login"
                        className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                    >
                        <ArrowLeft size={16} />
                        Back to Provider Login
                    </Link>
                </div>

            </div>
        </div>
    );
};

export default ProviderForgotPassword;