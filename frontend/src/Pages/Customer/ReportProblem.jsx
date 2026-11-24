
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

import {
    ArrowLeft,
    AlertTriangle,
    CalendarDays,
    UserX,
    Clock,
    CreditCard,
    CheckCircle2,
    Smartphone,
    MapPin,
    HelpCircle,
    Paperclip,
    Image as ImageIcon,
    X,
    Send,
    Loader2,
    Ticket,
    FileImage,
    ShieldAlert,
    MessageSquare,
} from "lucide-react";

const problemCategories = [
    {
        value: "booking_issue",
        label: "Booking Issue",
        description: "Problem with my booking",
        icon: CalendarDays,
    },
    {
        value: "provider_not_responding",
        label: "Provider Not Responding",
        description: "Provider is not answering",
        icon: UserX,
    },
    {
        value: "provider_not_arrived",
        label: "Provider Not Arrived",
        description: "Provider did not arrive",
        icon: Clock,
    },
    {
        value: "payment_failed",
        label: "Payment Failed",
        description: "Payment or transaction issue",
        icon: CreditCard,
    },
    {
        value: "service_not_completed",
        label: "Service Not Completed",
        description: "Service is incomplete",
        icon: ShieldAlert,
    },
    {
        value: "app_error",
        label: "App Error",
        description: "Technical problem in the app",
        icon: Smartphone,
    },
    {
        value: "location_issue",
        label: "Location Issue",
        description: "Address or location problem",
        icon: MapPin,
    },
    {
        value: "other",
        label: "Other",
        description: "Something else",
        icon: HelpCircle,
    },
];

function ReportProblem() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        category: "",
        service_request_id: "",
        subject: "",
        message: "",
    });

    const [attachment, setAttachment] = useState(null);
    const [preview, setPreview] = useState(null);

    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState("");
    const [loading, setLoading] = useState(false);
    const [successData, setSuccessData] = useState(null);

    // Input change
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));

        setGeneralError("");
    };

    // Category selection
    const handleCategorySelect = (value) => {
        setForm((prev) => ({
            ...prev,
            category: value,
        }));

        setErrors((prev) => ({
            ...prev,
            category: "",
        }));

        setGeneralError("");
    };

    // Attachment selection
    const handleAttachment = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setErrors((prev) => ({
                ...prev,
                attachment:
                    "Only JPG, JPEG, PNG and WEBP images are allowed.",
            }));

            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrors((prev) => ({
                ...prev,
                attachment: "Image size must not exceed 5 MB.",
            }));

            e.target.value = "";
            return;
        }

        setAttachment(file);
        setPreview(URL.createObjectURL(file));

        setErrors((prev) => ({
            ...prev,
            attachment: "",
        }));
    };

    // Remove attachment
    const removeAttachment = () => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setAttachment(null);
        setPreview(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Form validation
    const validateForm = () => {
        const newErrors = {};

        if (!form.category) {
            newErrors.category = "Please select a problem category.";
        }

        if (form.service_request_id.trim()) {
            if (!/^\d+$/.test(form.service_request_id.trim())) {
                newErrors.service_request_id =
                    "Please enter a valid numeric booking ID.";
            } else if (Number(form.service_request_id) <= 0) {
                newErrors.service_request_id =
                    "Booking ID must be greater than zero.";
            }
        }

        if (!form.subject.trim()) {
            newErrors.subject = "Subject is required.";
        } else if (form.subject.trim().length > 200) {
            newErrors.subject =
                "Subject cannot exceed 200 characters.";
        }

        if (!form.message.trim()) {
            newErrors.message = "Please describe your problem.";
        } else if (form.message.trim().length < 10) {
            newErrors.message =
                "Message must contain at least 10 characters.";
        } else if (form.message.length > 5000) {
            newErrors.message =
                "Message cannot exceed 5000 characters.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Submit report
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setGeneralError("");
        setSuccessData(null);

        try {
            const formData = new FormData();

            formData.append("category", form.category);
            formData.append("subject", form.subject.trim());
            formData.append("message", form.message.trim());

            if (form.service_request_id.trim()) {
                formData.append(
                    "service_request_id",
                    form.service_request_id.trim()
                );
            }

            if (attachment) {
                formData.append("attachment", attachment);
            }

            const response = await api.post(
    "/customer/help/report-problem",
    formData
);

            if (response.data.success) {
                setSuccessData({
                    id: response.data.data.id,
                    message: response.data.message,
                });

                setForm({
                    category: "",
                    service_request_id: "",
                    subject: "",
                    message: "",
                });

                removeAttachment();
                setErrors({});
            }
       } catch (error) {
    console.error("Report Problem Error:", error);

    const responseData = error.response?.data;

    console.log("HTTP STATUS:", error.response?.status);
    console.log("API MESSAGE:", responseData?.message);
    console.log("VALIDATION ERRORS:", responseData?.errors);
    console.log("COMPLETE API RESPONSE:", responseData);

    if (responseData?.errors) {
        const validationErrors = responseData.errors;

        setErrors({
            category: validationErrors.category?.[0] || "",
            service_request_id:
                validationErrors.service_request_id?.[0] || "",
            subject: validationErrors.subject?.[0] || "",
            message: validationErrors.message?.[0] || "",
            attachment: validationErrors.attachment?.[0] || "",
        });
    }

    setGeneralError(
        responseData?.message || "Unable to submit your report."
    );
} finally {
            setLoading(false);
        }
    };

    const inputClass = (field) =>
        `rp-input ${errors[field] ? "rp-input-error" : ""}`;

    return (
        <div className="report-problem-page">

            {/* Header */}
            <div className="rp-header">
                <div className="rp-header-left">

                    <button
                        type="button"
                        className="rp-back-btn"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <div className="rp-breadcrumb">
                            Help Center / Report a Problem
                        </div>

                        <h1>Report a Problem</h1>

                        <p>
                            Experiencing an issue? Let us know so we can help.
                        </p>
                    </div>
                </div>

                <div className="rp-header-icon">
                    <AlertTriangle size={29} />
                </div>
            </div>

            {/* Success */}
            {successData && (
                <div className="rp-success-card">

                    <div className="rp-success-icon">
                        <CheckCircle2 size={31} />
                    </div>

                    <div className="rp-success-content">
                        <h3>Problem Reported Successfully!</h3>

                        <p>{successData.message}</p>

                        <div className="rp-ticket-number">
                            <Ticket size={18} />
                            Ticket ID: #{successData.id}
                        </div>

                        <p className="rp-success-note">
                            Your report has been submitted to our support
                            team. You can track its progress from your
                            support requests.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/customer/help/requests")
                            }
                        >
                            View My Support Requests
                        </button>
                    </div>

                    <button
                        type="button"
                        className="rp-close-success"
                        onClick={() => setSuccessData(null)}
                    >
                        <X size={19} />
                    </button>
                </div>
            )}

            <div className="rp-layout">

                {/* Main Form */}
                <div className="rp-form-card">

                    <div className="rp-card-heading">
                        <div className="rp-heading-icon">
                            <ShieldAlert size={22} />
                        </div>

                        <div>
                            <h2>Tell Us About the Problem</h2>
                            <p>
                                Provide the details so our team can
                                investigate your issue.
                            </p>
                        </div>
                    </div>

                    {generalError && (
                        <div className="rp-error-alert">
                            <AlertTriangle size={19} />
                            <span>{generalError}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        {/* Problem Category */}
                        <div className="rp-field">

                            <label>
                                What problem are you experiencing?
                                <span className="rp-required">*</span>
                            </label>

                            <div className="rp-category-grid">

                                {problemCategories.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <button
                                            key={item.value}
                                            type="button"
                                            className={`rp-category-option ${
                                                form.category === item.value
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() =>
                                                handleCategorySelect(
                                                    item.value
                                                )
                                            }
                                        >
                                            <div className="rp-category-icon">
                                                <Icon size={21} />
                                            </div>

                                            <div className="rp-category-text">
                                                <strong>{item.label}</strong>
                                                <span>{item.description}</span>
                                            </div>

                                            {form.category === item.value && (
                                                <CheckCircle2
                                                    size={17}
                                                    className="rp-selected-check"
                                                />
                                            )}
                                        </button>
                                    );
                                })}

                            </div>

                            {errors.category && (
                                <span className="rp-field-error">
                                    {errors.category}
                                </span>
                            )}
                        </div>

                        {/* Booking ID */}
                        <div className="rp-field">

                            <label htmlFor="service_request_id">
                                Related Booking ID
                                <span className="rp-optional">
                                    (Optional)
                                </span>
                            </label>

                            <div className="rp-input-wrapper">
                                <Ticket size={18} />

                                <input
                                    type="number"
                                    id="service_request_id"
                                    name="service_request_id"
                                    className={inputClass(
                                        "service_request_id"
                                    )}
                                    placeholder="Enter your booking ID"
                                    value={form.service_request_id}
                                    onChange={handleChange}
                                    min="1"
                                />
                            </div>

                            {errors.service_request_id ? (
                                <span className="rp-field-error">
                                    {errors.service_request_id}
                                </span>
                            ) : (
                                <span className="rp-hint">
                                    Enter the booking ID if your problem
                                    is related to a particular service.
                                </span>
                            )}
                        </div>

                        {/* Subject */}
                        <div className="rp-field">

                            <label htmlFor="subject">
                                Subject
                                <span className="rp-required">*</span>
                            </label>

                            <input
                                type="text"
                                id="subject"
                                name="subject"
                                className={inputClass("subject")}
                                placeholder="Briefly describe your problem"
                                value={form.subject}
                                onChange={handleChange}
                                maxLength={200}
                            />

                            <div className="rp-field-footer">
                                {errors.subject ? (
                                    <span className="rp-field-error">
                                        {errors.subject}
                                    </span>
                                ) : (
                                    <span>
                                        Enter a short problem title.
                                    </span>
                                )}

                                <span>{form.subject.length}/200</span>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="rp-field">

                            <label htmlFor="message">
                                Problem Description
                                <span className="rp-required">*</span>
                            </label>

                            <textarea
                                id="message"
                                name="message"
                                className={inputClass("message")}
                                placeholder="Explain what happened, when it happened and what you expected..."
                                rows={7}
                                value={form.message}
                                onChange={handleChange}
                                maxLength={5000}
                            />

                            <div className="rp-field-footer">
                                {errors.message ? (
                                    <span className="rp-field-error">
                                        {errors.message}
                                    </span>
                                ) : (
                                    <span>
                                        Minimum 10 characters required.
                                    </span>
                                )}

                                <span>{form.message.length}/5000</span>
                            </div>
                        </div>

                        {/* Attachment */}
                        <div className="rp-field">

                            <label>
                                Upload Screenshot
                                <span className="rp-optional">
                                    (Optional)
                                </span>
                            </label>

                            <input
                                type="file"
                                ref={fileInputRef}
                                hidden
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={handleAttachment}
                            />

                            {!preview ? (

                                <button
                                    type="button"
                                    className="rp-upload-area"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                >
                                    <div className="rp-upload-icon">
                                        <Paperclip size={23} />
                                    </div>

                                    <div>
                                        <strong>
                                            Click to upload screenshot
                                        </strong>

                                        <p>
                                            JPG, JPEG, PNG or WEBP · Maximum 5 MB
                                        </p>
                                    </div>

                                    <ImageIcon
                                        size={23}
                                        className="rp-upload-right"
                                    />
                                </button>

                            ) : (

                                <div className="rp-preview-card">

                                    <img
                                        src={preview}
                                        alt="Problem screenshot preview"
                                    />

                                    <div className="rp-preview-info">
                                        <strong>{attachment.name}</strong>

                                        <span>
                                            {(attachment.size / 1024 / 1024).toFixed(2)}
                                            {" "}MB
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={removeAttachment}
                                        className="rp-remove-image"
                                    >
                                        <X size={19} />
                                    </button>
                                </div>
                            )}

                            {errors.attachment && (
                                <span className="rp-field-error">
                                    {errors.attachment}
                                </span>
                            )}
                        </div>

                        {/* Form Actions */}
                        <div className="rp-actions">

                            <button
                                type="button"
                                className="rp-cancel-btn"
                                onClick={() => navigate(-1)}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="rp-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            size={19}
                                            className="rp-spinner"
                                        />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Submit Report
                                    </>
                                )}
                            </button>

                        </div>

                    </form>
                </div>

                {/* Right Sidebar */}
                <div className="rp-sidebar">

                    <div className="rp-info-card">

                        <div className="rp-info-icon">
                            <HeadsetIcon />
                        </div>

                        <h3>We're Here to Help</h3>

                        <p>
                            Your feedback helps us improve our services
                            and provide a better experience.
                        </p>

                        <div className="rp-divider" />

                        <div className="rp-info-point">
                            <CheckCircle2 size={17} />
                            <span>Describe your issue clearly.</span>
                        </div>

                        <div className="rp-info-point">
                            <CheckCircle2 size={17} />
                            <span>Attach screenshots if available.</span>
                        </div>

                        <div className="rp-info-point">
                            <CheckCircle2 size={17} />
                            <span>Get a unique ticket ID.</span>
                        </div>

                        <div className="rp-info-point">
                            <CheckCircle2 size={17} />
                            <span>Track support team responses.</span>
                        </div>

                    </div>

                    <div className="rp-info-card rp-booking-card">

                        <div className="rp-booking-icon">
                            <Ticket size={23} />
                        </div>

                        <h3>Need to Track a Report?</h3>

                        <p>
                            View your submitted reports, check their status
                            and communicate with our support team.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/customer/help/requests")
                            }
                        >
                            My Support Requests
                            <ArrowLeft
                                size={16}
                                className="rp-arrow"
                            />
                        </button>

                    </div>

                    <div className="rp-tip-card">
                        <FileImage size={20} />

                        <div>
                            <strong>Helpful Tip</strong>

                            <p>
                                If you are reporting a payment or booking
                                issue, include relevant details and a
                                screenshot to help us investigate faster.
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            <style>{`
                .report-problem-page {
                    min-height: 100%;
                    padding: 26px;
                    background: #f8fafc;
                    color: #1e293b;
                }

                .rp-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 26px;
                }

                .rp-header-left {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                .rp-back-btn {
                    width: 42px;
                    height: 42px;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #475569;
                    border-radius: 11px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    cursor: pointer;
                }

                .rp-back-btn:hover {
                    color: #ea580c;
                    background: #fff7ed;
                    border-color: #fdba74;
                }

                .rp-breadcrumb {
                    font-size: 12px;
                    color: #94a3b8;
                    margin-bottom: 5px;
                }

                .rp-header h1 {
                    font-size: 25px;
                    font-weight: 750;
                    margin: 0;
                    color: #0f172a;
                }

                .rp-header p {
                    font-size: 13px;
                    color: #64748b;
                    margin: 6px 0 0;
                }

                .rp-header-icon {
                    width: 56px;
                    height: 56px;
                    background: #fff0e5;
                    color: #ea580c;
                    border-radius: 16px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }

                .rp-layout {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) 300px;
                    gap: 22px;
                    align-items: start;
                }

                .rp-form-card,
                .rp-info-card {
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 16px;
                    padding: 25px;
                    box-shadow: 0 3px 12px rgba(15,23,42,.035);
                }

                .rp-card-heading {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding-bottom: 22px;
                    border-bottom: 1px solid #f1f5f9;
                    margin-bottom: 23px;
                }

                .rp-heading-icon {
                    width: 44px;
                    height: 44px;
                    background: #fff0e5;
                    color: #ea580c;
                    border-radius: 12px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }

                .rp-card-heading h2 {
                    margin: 0 0 5px;
                    font-size: 17px;
                    font-weight: 700;
                }

                .rp-card-heading p {
                    margin: 0;
                    font-size: 12px;
                    color: #64748b;
                }

                .rp-field {
                    margin-bottom: 23px;
                }

                .rp-field > label {
                    display: block;
                    font-size: 13px;
                    font-weight: 650;
                    margin-bottom: 10px;
                    color: #334155;
                }

                .rp-required {
                    color: #ef4444;
                    margin-left: 4px;
                }

                .rp-optional {
                    font-size: 11px;
                    color: #94a3b8;
                    font-weight: 400;
                    margin-left: 7px;
                }

                .rp-category-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 11px;
                }

                .rp-category-option {
                    position: relative;
                    min-height: 77px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px;
                    text-align: left;
                    border: 1px solid #e2e8f0;
                    background: white;
                    border-radius: 11px;
                    cursor: pointer;
                    transition: .2s;
                    font-family: inherit;
                }

                .rp-category-option:hover,
                .rp-category-option.active {
                    border-color: #fb923c;
                    background: #fff7ed;
                }

                .rp-category-icon {
                    width: 40px;
                    height: 40px;
                    border-radius: 10px;
                    background: #f1f5f9;
                    color: #64748b;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .rp-category-option.active .rp-category-icon {
                    background: #ffedd5;
                    color: #ea580c;
                }

                .rp-category-text {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    min-width: 0;
                    padding-right: 12px;
                }

                .rp-category-text strong {
                    font-size: 12px;
                    color: #334155;
                    line-height: 1.4;
                }

                .rp-category-text span {
                    font-size: 10px;
                    color: #94a3b8;
                    line-height: 1.4;
                }

                .rp-selected-check {
                    position: absolute;
                    right: 9px;
                    top: 9px;
                    color: #ea580c;
                }

                .rp-input,
                .rp-field textarea {
                    width: 100%;
                    padding: 12px 14px;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    font-size: 13px;
                    color: #334155;
                    outline: none;
                    box-sizing: border-box;
                    font-family: inherit;
                    transition: .2s;
                    background: white;
                }

                .rp-input:focus,
                .rp-field textarea:focus {
                    border-color: #f97316;
                    box-shadow: 0 0 0 3px rgba(249,115,22,.09);
                }

                .rp-input::placeholder,
                .rp-field textarea::placeholder {
                    color: #a0aec0;
                }

                .rp-input-error {
                    border-color: #ef4444 !important;
                }

                .rp-field textarea {
                    resize: vertical;
                    min-height: 140px;
                    line-height: 1.6;
                }

                .rp-input-wrapper {
                    position: relative;
                }

                .rp-input-wrapper > svg {
                    position: absolute;
                    left: 13px;
                    top: 13px;
                    color: #94a3b8;
                    pointer-events: none;
                }

                .rp-input-wrapper .rp-input {
                    padding-left: 42px;
                }

                .rp-field-footer {
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                    margin-top: 7px;
                    font-size: 11px;
                    color: #94a3b8;
                }

                .rp-hint {
                    display: block;
                    margin-top: 7px;
                    color: #94a3b8;
                    font-size: 11px;
                }

                .rp-field-error {
                    display: block;
                    margin-top: 7px;
                    color: #dc2626;
                    font-size: 12px;
                }

                .rp-upload-area {
                    width: 100%;
                    min-height: 90px;
                    padding: 15px;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    text-align: left;
                    border: 1.5px dashed #cbd5e1;
                    border-radius: 11px;
                    background: #fafafa;
                    cursor: pointer;
                    font-family: inherit;
                }

                .rp-upload-area:hover {
                    border-color: #fb923c;
                    background: #fffaf5;
                }

                .rp-upload-icon {
                    width: 43px;
                    height: 43px;
                    background: #fff0e5;
                    color: #ea580c;
                    border-radius: 11px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .rp-upload-area strong {
                    font-size: 13px;
                    color: #334155;
                }

                .rp-upload-area p {
                    font-size: 11px;
                    color: #94a3b8;
                    margin: 5px 0 0;
                }

                .rp-upload-right {
                    margin-left: auto;
                    color: #94a3b8;
                }

                .rp-preview-card {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 12px;
                    border: 1px solid #e2e8f0;
                    border-radius: 11px;
                    background: #f8fafc;
                }

                .rp-preview-card img {
                    width: 58px;
                    height: 58px;
                    object-fit: cover;
                    border-radius: 8px;
                }

                .rp-preview-info {
                    flex: 1;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                }

                .rp-preview-info strong {
                    font-size: 12px;
                    color: #334155;
                    overflow-wrap: anywhere;
                }

                .rp-preview-info span {
                    font-size: 11px;
                    color: #94a3b8;
                }

                .rp-remove-image,
                .rp-close-success {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    padding: 7px;
                    cursor: pointer;
                }

                .rp-remove-image:hover,
                .rp-close-success:hover {
                    color: #dc2626;
                }

                .rp-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 11px;
                    padding-top: 21px;
                    border-top: 1px solid #f1f5f9;
                }

                .rp-cancel-btn,
                .rp-submit-btn {
                    min-height: 42px;
                    padding: 10px 19px;
                    border-radius: 9px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    font-size: 13px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .rp-cancel-btn {
                    background: white;
                    border: 1px solid #e2e8f0;
                    color: #475569;
                }

                .rp-submit-btn {
                    background: #ea580c;
                    border: 1px solid #ea580c;
                    color: white;
                    min-width: 155px;
                }

                .rp-submit-btn:hover:not(:disabled) {
                    background: #c2410c;
                }

                .rp-submit-btn:disabled,
                .rp-cancel-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .rp-spinner {
                    animation: rp-spin 1s linear infinite;
                }

                @keyframes rp-spin {
                    to { transform: rotate(360deg); }
                }

                .rp-sidebar {
                    display: flex;
                    flex-direction: column;
                    gap: 17px;
                }

                .rp-info-card {
                    padding: 21px;
                }

                .rp-info-icon,
                .rp-booking-icon {
                    width: 45px;
                    height: 45px;
                    background: #fff0e5;
                    color: #ea580c;
                    border-radius: 12px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin-bottom: 15px;
                }

                .rp-info-card h3 {
                    font-size: 15px;
                    font-weight: 700;
                    margin: 0 0 9px;
                    color: #1e293b;
                }

                .rp-info-card > p {
                    font-size: 12px;
                    color: #64748b;
                    line-height: 1.7;
                    margin: 0;
                }

                .rp-divider {
                    height: 1px;
                    background: #f1f5f9;
                    margin: 18px 0;
                }

                .rp-info-point {
                    display: flex;
                    align-items: flex-start;
                    gap: 9px;
                    font-size: 12px;
                    line-height: 1.5;
                    color: #64748b;
                    margin-bottom: 13px;
                }

                .rp-info-point svg {
                    color: #ea580c;
                    flex-shrink: 0;
                }

                .rp-booking-card {
                    background: #fffaf5;
                    border-color: #fed7aa;
                }

                .rp-booking-card button {
                    width: 100%;
                    padding: 11px;
                    margin-top: 17px;
                    border: 1px solid #fed7aa;
                    background: white;
                    border-radius: 9px;
                    color: #ea580c;
                    font-size: 12px;
                    font-weight: 650;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    cursor: pointer;
                }

                .rp-booking-card button:hover {
                    background: #fff0e5;
                }

                .rp-arrow {
                    transform: rotate(180deg);
                }

                .rp-tip-card {
                    display: flex;
                    gap: 11px;
                    align-items: flex-start;
                    padding: 16px;
                    background: #eff6ff;
                    border: 1px solid #dbeafe;
                    border-radius: 12px;
                    color: #2563eb;
                }

                .rp-tip-card > svg {
                    flex-shrink: 0;
                }

                .rp-tip-card strong {
                    font-size: 12px;
                }

                .rp-tip-card p {
                    font-size: 11px;
                    line-height: 1.6;
                    color: #64748b;
                    margin: 5px 0 0;
                }

                .rp-error-alert {
                    display: flex;
                    gap: 9px;
                    align-items: flex-start;
                    padding: 12px 14px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                    border-radius: 9px;
                    font-size: 12px;
                    margin-bottom: 20px;
                }

                .rp-error-alert svg {
                    flex-shrink: 0;
                }

                .rp-success-card {
                    position: relative;
                    display: flex;
                    align-items: flex-start;
                    gap: 15px;
                    padding: 20px;
                    background: #f0fdf4;
                    border: 1px solid #bbf7d0;
                    border-radius: 13px;
                    margin-bottom: 22px;
                }

                .rp-success-icon {
                    color: #16a34a;
                    flex-shrink: 0;
                }

                .rp-success-content {
                    flex: 1;
                }

                .rp-success-content h3 {
                    margin: 0 0 7px;
                    font-size: 16px;
                    color: #166534;
                }

                .rp-success-content > p {
                    font-size: 13px;
                    color: #166534;
                    margin: 0 0 12px;
                }

                .rp-ticket-number {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 13px;
                    background: white;
                    border: 1px solid #bbf7d0;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: 750;
                    color: #15803d;
                }

                .rp-success-content .rp-success-note {
                    font-size: 12px;
                    color: #64748b;
                    margin-top: 12px;
                }

                .rp-success-content button {
                    margin-top: 5px;
                    padding: 10px 14px;
                    border: none;
                    border-radius: 8px;
                    background: #15803d;
                    color: white;
                    font-size: 12px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .rp-close-success {
                    position: absolute;
                    top: 10px;
                    right: 10px;
                }

                @media(max-width: 1000px) {
                    .rp-layout {
                        grid-template-columns: minmax(0, 1fr) 260px;
                    }

                    .rp-category-option {
                        gap: 8px;
                        padding: 10px;
                    }
                }

                @media(max-width: 850px) {
                    .rp-layout {
                        grid-template-columns: 1fr;
                    }

                    .rp-sidebar {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .rp-tip-card {
                        grid-column: span 2;
                    }
                }

                @media(max-width: 600px) {
                    .report-problem-page {
                        padding: 15px;
                    }

                    .rp-header h1 {
                        font-size: 21px;
                    }

                    .rp-header-icon {
                        display: none;
                    }

                    .rp-form-card {
                        padding: 17px;
                    }

                    .rp-category-grid {
                        grid-template-columns: 1fr;
                    }

                    .rp-sidebar {
                        display: flex;
                    }

                    .rp-tip-card {
                        grid-column: auto;
                    }

                    .rp-actions {
                        flex-direction: column-reverse;
                    }

                    .rp-cancel-btn,
                    .rp-submit-btn {
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    );
}

// Small icon component
function HeadsetIcon() {
    return <MessageSquare size={24} />;
}

export default ReportProblem;
