
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import {
    ArrowLeft,
    AlertTriangle,
    Send,
    Paperclip,
    X,
    Loader2,
} from "lucide-react";

const ProviderReportProblem = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        category: "",
        subject: "",
        message: "",
        priority: "high",
    });

    const [attachment, setAttachment] = useState(null);
    const [loading, setLoading] = useState(false);

    const categories = [
        "Bookings",
        "Services",
        "Payments & Earnings",
        "Account & Profile",
        "Verification",
        "Availability",
        "Technical Issue",
        "Other",
    ];

    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleAttachment = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            Swal.fire("Invalid File", "Only JPG, PNG and WEBP images are allowed.", "warning");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            Swal.fire("File Too Large", "Maximum attachment size is 5 MB.", "warning");
            e.target.value = "";
            return;
        }

        setAttachment(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.category || !form.subject.trim() || !form.message.trim()) {
            Swal.fire("Required Fields", "Please fill all required fields.", "warning");
            return;
        }

        if (form.message.trim().length < 10) {
            Swal.fire("Description Too Short", "Please describe the problem in at least 10 characters.", "warning");
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, value);
            });

            if (attachment) {
                formData.append("attachment", attachment);
            }

            const response = await api.post(
                "/provider/help/report-problem",
                formData
            );

            await Swal.fire({
                icon: "success",
                title: "Problem Reported",
                text: response.data?.message || "Your problem has been reported.",
                confirmButtonColor: "#2563eb",
            });

            navigate("/provider/help/requests");

        } catch (error) {
            const errors = error.response?.data?.errors;
            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            Swal.fire(
                "Unable to Report Problem",
                firstError || error.response?.data?.message || "Please try again.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl space-y-6">

              

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            Report a Problem
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Tell us about an issue you are facing with your provider account.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/provider/help")}
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                        <ArrowLeft size={17} />
                        Back to Help Center
                    </button>
                </div>

                <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
                    <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white sm:p-8">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                                <AlertTriangle size={25} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Tell us what went wrong</h2>
                                <p className="mt-1 text-sm text-blue-100">
                                    Provide details so our team can investigate.
                                </p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-8">

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Problem Category <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">Select problem category</option>
                                    {categories.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Priority
                                </label>
                                <select
                                    name="priority"
                                    value={form.priority}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Problem Subject <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                maxLength={150}
                                required
                                placeholder="Short title describing the problem"
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Problem Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                rows={7}
                                minLength={10}
                                maxLength={5000}
                                required
                                placeholder="Explain what happened, when it happened and what you expected..."
                                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            <p className="mt-1 text-right text-xs text-gray-400">
                                {form.message.length}/5000 characters
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Screenshot <span className="font-normal text-gray-400">(Optional)</span>
                            </label>

                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-4 hover:bg-blue-50">
                                <Paperclip className="text-blue-600" size={21} />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-gray-700">
                                        Upload problem screenshot
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        JPG, PNG or WEBP · Maximum 5 MB
                                    </p>
                                </div>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                    onChange={handleAttachment}
                                    className="hidden"
                                />
                            </label>

                            {attachment && (
                                <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                                    <span className="truncate text-xs text-gray-600">
                                        {attachment.name}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setAttachment(null)}
                                        className="ml-3 text-red-500 hover:text-red-700"
                                    >
                                        <X size={17} />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => navigate("/provider/help")}
                                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Reporting...
                                    </>
                                ) : (
                                    <>
                                        <Send size={17} />
                                        Submit Problem
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProviderReportProblem;
