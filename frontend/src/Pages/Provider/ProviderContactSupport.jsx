
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import {
    ArrowLeft,
    Headset,
    Send,
    Paperclip,
    X,
    Loader2,
    CheckCircle,
    MessageCircle,
} from "lucide-react";

const ProviderContactSupport = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        category: "",
        subject: "",
        message: "",
        priority: "medium",
    });

    const [attachment, setAttachment] = useState(null);
    const [loading, setLoading] = useState(false);

    const categories = [
        "Account & Profile",
        "Verification",
        "Services",
        "Bookings",
        "Payments & Earnings",
        "Availability",
        "Technical Issue",
        "Other",
    ];

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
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
            Swal.fire(
                "Invalid File",
                "Only JPG, PNG and WEBP images are allowed.",
                "warning"
            );
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            Swal.fire(
                "File Too Large",
                "Attachment must be smaller than 5 MB.",
                "warning"
            );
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
            Swal.fire("Message Too Short", "Please enter at least 10 characters.", "warning");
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
                "/provider/help/contact",
                formData
            );

            await Swal.fire({
                icon: "success",
                title: "Request Submitted",
                text: response.data?.message || "Your support request has been submitted.",
                confirmButtonColor: "#2563eb",
            });

            navigate("/provider/help/requests");

        } catch (error) {
            const errors = error.response?.data?.errors;
            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            Swal.fire(
                "Submission Failed",
                firstError || error.response?.data?.message || "Unable to submit your request.",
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
                            Contact Support
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Send your query to our support team.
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
                                <Headset size={25} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">How can we help?</h2>
                                <p className="mt-1 text-sm text-blue-100">
                                    Our support team is ready to assist you.
                                </p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-8">

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Support Category <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="">Select category</option>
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
                                Subject <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                maxLength={150}
                                required
                                placeholder="Enter your subject"
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Message <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="message"
                                value={form.message}
                                onChange={handleChange}
                                rows={6}
                                minLength={10}
                                maxLength={5000}
                                required
                                placeholder="Describe your query in detail..."
                                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            <p className="mt-1 text-right text-xs text-gray-400">
                                {form.message.length}/5000 characters
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Attachment <span className="font-normal text-gray-400">(Optional)</span>
                            </label>

                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-4 transition hover:bg-blue-50">
                                <Paperclip className="text-blue-600" size={21} />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-gray-700">
                                        Choose an image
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
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send size={17} />
                                        Submit Request
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                    <CheckCircle className="mt-0.5 shrink-0 text-blue-600" size={19} />
                    <div>
                        <p className="text-sm font-semibold text-gray-800">
                            Track your support request
                        </p>
                        <p className="mt-1 text-xs leading-5 text-gray-600">
                            After submitting, you can view your ticket and replies in My Support Requests.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/provider/help/requests")}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                        >
                            <MessageCircle size={14} />
                            View My Requests
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ProviderContactSupport;
