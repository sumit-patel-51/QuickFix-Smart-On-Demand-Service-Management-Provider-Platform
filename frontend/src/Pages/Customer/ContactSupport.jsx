
import React, { useRef, useState } from "react";
import api from "../../api/axios";

import {
    Headset,
    ArrowLeft,
    Send,
    Paperclip,
    Image as ImageIcon,
    X,
    CheckCircle2,
    AlertCircle,
    Loader2,
    FileImage,
    MessageSquare,
    CreditCard,
    CalendarDays,
    UserRound,
    Settings,
    HelpCircle,
    Ticket,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const categories = [
    { value: "booking", label: "Booking", icon: CalendarDays },
    { value: "payment", label: "Payment", icon: CreditCard },
    { value: "provider", label: "Provider", icon: UserRound },
    { value: "account", label: "Account", icon: Settings },
    { value: "technical", label: "Technical", icon: MessageSquare },
    { value: "other", label: "Other", icon: HelpCircle },
];

function ContactSupport() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        category: "",
        subject: "",
        message: "",
    });

    const [attachment, setAttachment] = useState(null);
    const [preview, setPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [successData, setSuccessData] = useState(null);
    const [generalError, setGeneralError] = useState("");

    // Handle input changes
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

    // Handle image selection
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
                attachment: "Only JPG, JPEG, PNG and WEBP images are allowed.",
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

    // Remove selected image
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

    // Client-side validation
    const validateForm = () => {
        const newErrors = {};

        if (!form.category) {
            newErrors.category = "Please select a support category.";
        }

        if (!form.subject.trim()) {
            newErrors.subject = "Subject is required.";
        } else if (form.subject.trim().length > 200) {
            newErrors.subject = "Subject cannot exceed 200 characters.";
        }

        if (!form.message.trim()) {
            newErrors.message = "Message is required.";
        } else if (form.message.trim().length < 10) {
            newErrors.message = "Message must contain at least 10 characters.";
        } else if (form.message.length > 5000) {
            newErrors.message = "Message cannot exceed 5000 characters.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Submit support request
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

            if (attachment) {
                formData.append("attachment", attachment);
            }

            const response = await api.post(
                "/customer/help/contact",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            if (response.data.success) {
                setSuccessData({
                    id: response.data.data.id,
                    message: response.data.message,
                });

                setForm({
                    category: "",
                    subject: "",
                    message: "",
                });

                removeAttachment();

                setErrors({});
            }
        } catch (error) {
            console.error("Contact Support Error:", error);

            if (error.response?.status === 422) {
                const validationErrors = error.response.data.errors || {};

                setErrors({
                    category: validationErrors.category?.[0] || "",
                    subject: validationErrors.subject?.[0] || "",
                    message: validationErrors.message?.[0] || "",
                    attachment: validationErrors.attachment?.[0] || "",
                });

                setGeneralError(
                    error.response.data.message ||
                    "Please check the entered information."
                );
            } else {
                setGeneralError(
                    error.response?.data?.message ||
                    "Unable to submit your request. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClass = (field) =>
        `cs-input ${errors[field] ? "cs-input-error" : ""}`;

    return (
        <div className="contact-support-page">

            {/* Header */}
            <div className="cs-header">
                <div className="cs-header-left">
                    <button
                        className="cs-back-btn"
                        onClick={() => navigate(-1)}
                        type="button"
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <div className="cs-breadcrumb">
                            Help Center / Contact Support
                        </div>

                        <h1>Contact Support</h1>

                        <p>
                            We're here to help. Tell us how we can assist you.
                        </p>
                    </div>
                </div>

                <div className="cs-header-icon">
                    <Headset size={30} />
                </div>
            </div>

            {/* Success Message */}
            {successData && (
                <div className="cs-success-card">
                    <div className="cs-success-icon">
                        <CheckCircle2 size={30} />
                    </div>

                    <div className="cs-success-content">
                        <h3>Support Request Submitted!</h3>

                        <p>
                            {successData.message}
                        </p>

                        <div className="cs-ticket-number">
                            <Ticket size={18} />
                            Ticket ID: #{successData.id}
                        </div>

                        <p className="cs-success-note">
                            Please save your ticket ID for future reference.
                            Our support team will review your request.
                        </p>

                        <button
                            type="button"
                            className="cs-view-ticket"
                            onClick={() => navigate("/customer/help/requests")}
                        >
                            View My Support Requests
                        </button>
                    </div>

                    <button
                        type="button"
                        className="cs-success-close"
                        onClick={() => setSuccessData(null)}
                    >
                        <X size={19} />
                    </button>
                </div>
            )}

            <div className="cs-content-grid">

                {/* Main Form */}
                <div className="cs-form-card">

                    <div className="cs-card-heading">
                        <div className="cs-heading-icon">
                            <MessageSquare size={21} />
                        </div>

                        <div>
                            <h2>Submit a Support Request</h2>
                            <p>
                                Fill in the details below and our team will
                                get back to you.
                            </p>
                        </div>
                    </div>

                    {generalError && (
                        <div className="cs-error-alert">
                            <AlertCircle size={19} />
                            <span>{generalError}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        {/* Category */}
                        <div className="cs-field">
                            <label>
                                Support Category
                                <span className="required">*</span>
                            </label>

                            <div className="cs-category-grid">
                                {categories.map((category) => {
                                    const Icon = category.icon;

                                    return (
                                        <button
                                            key={category.value}
                                            type="button"
                                            className={`cs-category-option ${
                                                form.category === category.value
                                                    ? "active"
                                                    : ""
                                            }`}
                                            onClick={() => {
                                                setForm((prev) => ({
                                                    ...prev,
                                                    category: category.value,
                                                }));

                                                setErrors((prev) => ({
                                                    ...prev,
                                                    category: "",
                                                }));
                                            }}
                                        >
                                            <Icon size={19} />
                                            <span>{category.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {errors.category && (
                                <span className="cs-field-error">
                                    {errors.category}
                                </span>
                            )}
                        </div>

                        {/* Subject */}
                        <div className="cs-field">
                            <label htmlFor="subject">
                                Subject
                                <span className="required">*</span>
                            </label>

                            <input
                                type="text"
                                id="subject"
                                name="subject"
                                className={inputClass("subject")}
                                placeholder="Enter your support request subject"
                                value={form.subject}
                                onChange={handleChange}
                                maxLength={200}
                            />

                            <div className="cs-field-footer">
                                {errors.subject ? (
                                    <span className="cs-field-error">
                                        {errors.subject}
                                    </span>
                                ) : (
                                    <span>
                                        Briefly describe your issue.
                                    </span>
                                )}

                                <span>{form.subject.length}/200</span>
                            </div>
                        </div>

                        {/* Message */}
                        <div className="cs-field">
                            <label htmlFor="message">
                                Your Message
                                <span className="required">*</span>
                            </label>

                            <textarea
                                id="message"
                                name="message"
                                className={inputClass("message")}
                                placeholder="Explain your issue in detail..."
                                rows={7}
                                value={form.message}
                                onChange={handleChange}
                                maxLength={5000}
                            />

                            <div className="cs-field-footer">
                                {errors.message ? (
                                    <span className="cs-field-error">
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
                        <div className="cs-field">
                            <label>
                                Attachment
                                <span className="cs-optional">(Optional)</span>
                            </label>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={handleAttachment}
                                hidden
                            />

                            {!preview ? (
                                <button
                                    type="button"
                                    className="cs-upload-area"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                >
                                    <div className="cs-upload-icon">
                                        <Paperclip size={23} />
                                    </div>

                                    <div>
                                        <strong>
                                            Click to upload an image
                                        </strong>

                                        <p>
                                            JPG, JPEG, PNG or WEBP · Maximum 5 MB
                                        </p>
                                    </div>

                                    <ImageIcon
                                        size={23}
                                        className="cs-upload-right"
                                    />
                                </button>
                            ) : (
                                <div className="cs-preview-card">
                                    <img
                                        src={preview}
                                        alt="Attachment preview"
                                    />

                                    <div className="cs-preview-info">
                                        <strong>{attachment.name}</strong>

                                        <span>
                                            {(attachment.size / 1024 / 1024).toFixed(2)}
                                            {" "}MB
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        className="cs-remove-image"
                                        onClick={removeAttachment}
                                        title="Remove attachment"
                                    >
                                        <X size={19} />
                                    </button>
                                </div>
                            )}

                            {errors.attachment && (
                                <span className="cs-field-error">
                                    {errors.attachment}
                                </span>
                            )}
                        </div>

                        {/* Submit */}
                        <div className="cs-form-actions">
                            <button
                                type="button"
                                className="cs-cancel-btn"
                                onClick={() => navigate(-1)}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="cs-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            size={19}
                                            className="cs-spinner"
                                        />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Submit Request
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </div>

                {/* Sidebar Information */}
                <div className="cs-info-column">

                    <div className="cs-info-card">
                        <div className="cs-info-icon">
                            <Headset size={24} />
                        </div>

                        <h3>How can we help?</h3>

                        <p>
                            Our support team is ready to assist you with
                            bookings, payments, providers and technical issues.
                        </p>

                        <div className="cs-info-divider" />

                        <div className="cs-info-point">
                            <CheckCircle2 size={17} />
                            <span>Submit your issue with complete details.</span>
                        </div>

                        <div className="cs-info-point">
                            <CheckCircle2 size={17} />
                            <span>Receive a unique support ticket ID.</span>
                        </div>

                        <div className="cs-info-point">
                            <CheckCircle2 size={17} />
                            <span>Track replies from our support team.</span>
                        </div>
                    </div>

                    <div className="cs-info-card cs-ticket-info">
                        <div className="cs-ticket-icon">
                            <Ticket size={23} />
                        </div>

                        <h3>Already submitted a request?</h3>

                        <p>
                            Check your existing tickets and view responses
                            from our support team.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/customer/help/requests")
                            }
                        >
                            View My Requests
                            <ArrowLeft
                                size={16}
                                className="cs-arrow-right"
                            />
                        </button>
                    </div>

                    <div className="cs-note-card">
                        <FileImage size={19} />

                        <div>
                            <strong>Helpful Tip</strong>
                            <p>
                                Attach a screenshot of the issue to help
                                our support team understand it better.
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            <style>{`
                .contact-support-page {
                    padding: 26px;
                    background: #f8fafc;
                    min-height: 100%;
                    color: #1e293b;
                }

                .cs-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 27px;
                }

                .cs-header-left {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .cs-back-btn {
                    width: 42px;
                    height: 42px;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #475569;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: .2s;
                }

                .cs-back-btn:hover {
                    color: #ea580c;
                    border-color: #fdba74;
                    background: #fff7ed;
                }

                .cs-breadcrumb {
                    color: #94a3b8;
                    font-size: 12px;
                    margin-bottom: 5px;
                }

                .cs-header h1 {
                    font-size: 25px;
                    font-weight: 750;
                    margin: 0;
                    color: #0f172a;
                }

                .cs-header p {
                    margin: 6px 0 0;
                    color: #64748b;
                    font-size: 14px;
                }

                .cs-header-icon {
                    width: 56px;
                    height: 56px;
                    border-radius: 17px;
                    background: #fff0e5;
                    color: #ea580c;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .cs-content-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) 310px;
                    gap: 22px;
                    align-items: start;
                }

                .cs-form-card,
                .cs-info-card {
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 16px;
                    padding: 25px;
                    box-shadow: 0 3px 12px rgba(15,23,42,.035);
                }

                .cs-card-heading {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding-bottom: 23px;
                    margin-bottom: 24px;
                    border-bottom: 1px solid #f1f5f9;
                }

                .cs-heading-icon {
                    width: 44px;
                    height: 44px;
                    background: #fff0e5;
                    color: #ea580c;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 12px;
                    flex-shrink: 0;
                }

                .cs-card-heading h2 {
                    font-size: 17px;
                    font-weight: 700;
                    margin: 0 0 5px;
                    color: #1e293b;
                }

                .cs-card-heading p {
                    font-size: 13px;
                    color: #64748b;
                    margin: 0;
                }

                .cs-field {
                    margin-bottom: 23px;
                }

                .cs-field label {
                    display: block;
                    font-size: 13px;
                    font-weight: 650;
                    color: #334155;
                    margin-bottom: 10px;
                }

                .required {
                    color: #ef4444;
                    margin-left: 4px;
                }

                .cs-optional {
                    color: #94a3b8;
                    font-size: 12px;
                    font-weight: 400;
                    margin-left: 7px;
                }

                .cs-category-grid {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 10px;
                }

                .cs-category-option {
                    min-height: 68px;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #64748b;
                    border-radius: 11px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-direction: column;
                    gap: 7px;
                    cursor: pointer;
                    transition: .2s;
                    font-size: 12px;
                    font-weight: 600;
                }

                .cs-category-option:hover,
                .cs-category-option.active {
                    border-color: #fb923c;
                    background: #fff7ed;
                    color: #ea580c;
                }

                .cs-input {
                    width: 100%;
                    padding: 12px 14px;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    font-size: 13px;
                    color: #334155;
                    outline: none;
                    background: white;
                    box-sizing: border-box;
                    transition: .2s;
                    font-family: inherit;
                }

                .cs-input:focus {
                    border-color: #f97316;
                    box-shadow: 0 0 0 3px rgba(249,115,22,.09);
                }

                .cs-input::placeholder {
                    color: #a0aec0;
                }

                .cs-input-error {
                    border-color: #ef4444;
                }

                textarea.cs-input {
                    resize: vertical;
                    min-height: 140px;
                    line-height: 1.6;
                }

                .cs-field-footer {
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                    margin-top: 7px;
                    font-size: 11px;
                    color: #94a3b8;
                }

                .cs-field-error {
                    display: block;
                    color: #dc2626;
                    font-size: 12px;
                    margin-top: 7px;
                }

                .cs-upload-area {
                    width: 100%;
                    min-height: 90px;
                    border: 1.5px dashed #cbd5e1;
                    background: #fafafa;
                    border-radius: 11px;
                    padding: 16px;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    text-align: left;
                    cursor: pointer;
                    font-family: inherit;
                    transition: .2s;
                }

                .cs-upload-area:hover {
                    border-color: #fb923c;
                    background: #fffaf5;
                }

                .cs-upload-icon {
                    width: 43px;
                    height: 43px;
                    background: #fff0e5;
                    color: #ea580c;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 11px;
                    flex-shrink: 0;
                }

                .cs-upload-area strong {
                    color: #334155;
                    font-size: 13px;
                }

                .cs-upload-area p {
                    color: #94a3b8;
                    font-size: 11px;
                    margin: 5px 0 0;
                }

                .cs-upload-right {
                    margin-left: auto;
                    color: #94a3b8;
                }

                .cs-preview-card {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 12px;
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 11px;
                }

                .cs-preview-card img {
                    width: 58px;
                    height: 58px;
                    border-radius: 8px;
                    object-fit: cover;
                }

                .cs-preview-info {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    min-width: 0;
                    flex: 1;
                }

                .cs-preview-info strong {
                    font-size: 12px;
                    color: #334155;
                    overflow-wrap: anywhere;
                }

                .cs-preview-info span {
                    font-size: 11px;
                    color: #94a3b8;
                }

                .cs-remove-image,
                .cs-success-close {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    cursor: pointer;
                    padding: 7px;
                }

                .cs-remove-image:hover,
                .cs-success-close:hover {
                    color: #dc2626;
                }

                .cs-form-actions {
                    border-top: 1px solid #f1f5f9;
                    padding-top: 21px;
                    display: flex;
                    justify-content: flex-end;
                    gap: 11px;
                }

                .cs-cancel-btn,
                .cs-submit-btn {
                    padding: 11px 20px;
                    border-radius: 9px;
                    font-size: 13px;
                    font-weight: 650;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    cursor: pointer;
                    transition: .2s;
                }

                .cs-cancel-btn {
                    background: white;
                    border: 1px solid #e2e8f0;
                    color: #475569;
                }

                .cs-cancel-btn:hover {
                    background: #f8fafc;
                }

                .cs-submit-btn {
                    border: 1px solid #ea580c;
                    background: #ea580c;
                    color: white;
                    min-width: 155px;
                }

                .cs-submit-btn:hover:not(:disabled) {
                    background: #c2410c;
                }

                .cs-submit-btn:disabled,
                .cs-cancel-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .cs-spinner {
                    animation: cs-spin 1s linear infinite;
                }

                @keyframes cs-spin {
                    to { transform: rotate(360deg); }
                }

                .cs-info-column {
                    display: flex;
                    flex-direction: column;
                    gap: 17px;
                }

                .cs-info-card {
                    padding: 21px;
                }

                .cs-info-icon,
                .cs-ticket-icon {
                    width: 46px;
                    height: 46px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 12px;
                    background: #fff0e5;
                    color: #ea580c;
                    margin-bottom: 16px;
                }

                .cs-info-card h3 {
                    font-size: 15px;
                    font-weight: 700;
                    margin: 0 0 9px;
                    color: #1e293b;
                }

                .cs-info-card > p {
                    font-size: 12px;
                    line-height: 1.7;
                    color: #64748b;
                    margin: 0;
                }

                .cs-info-divider {
                    height: 1px;
                    background: #f1f5f9;
                    margin: 18px 0;
                }

                .cs-info-point {
                    display: flex;
                    align-items: flex-start;
                    gap: 9px;
                    font-size: 12px;
                    color: #64748b;
                    margin-bottom: 13px;
                    line-height: 1.5;
                }

                .cs-info-point svg {
                    color: #ea580c;
                    flex-shrink: 0;
                }

                .cs-ticket-info {
                    background: #fffaf5;
                    border-color: #fed7aa;
                }

                .cs-ticket-info button {
                    width: 100%;
                    margin-top: 17px;
                    padding: 11px;
                    border: 1px solid #fed7aa;
                    background: white;
                    color: #ea580c;
                    border-radius: 9px;
                    font-size: 12px;
                    font-weight: 650;
                    cursor: pointer;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 8px;
                }

                .cs-ticket-info button:hover {
                    background: #fff0e5;
                }

                .cs-arrow-right {
                    transform: rotate(180deg);
                }

                .cs-note-card {
                    display: flex;
                    gap: 11px;
                    align-items: flex-start;
                    padding: 16px;
                    background: #eff6ff;
                    border: 1px solid #dbeafe;
                    border-radius: 12px;
                    color: #2563eb;
                }

                .cs-note-card svg {
                    flex-shrink: 0;
                }

                .cs-note-card strong {
                    font-size: 12px;
                }

                .cs-note-card p {
                    margin: 5px 0 0;
                    font-size: 11px;
                    line-height: 1.6;
                    color: #64748b;
                }

                .cs-error-alert {
                    display: flex;
                    align-items: flex-start;
                    gap: 9px;
                    padding: 12px 14px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    border-radius: 9px;
                    color: #b91c1c;
                    font-size: 12px;
                    margin-bottom: 20px;
                }

                .cs-error-alert svg {
                    flex-shrink: 0;
                }

                .cs-success-card {
                    display: flex;
                    align-items: flex-start;
                    gap: 16px;
                    padding: 20px;
                    background: #f0fdf4;
                    border: 1px solid #bbf7d0;
                    border-radius: 13px;
                    margin-bottom: 22px;
                    position: relative;
                }

                .cs-success-icon {
                    color: #16a34a;
                    flex-shrink: 0;
                }

                .cs-success-content {
                    flex: 1;
                }

                .cs-success-content h3 {
                    margin: 0 0 7px;
                    font-size: 16px;
                    color: #166534;
                }

                .cs-success-content > p {
                    font-size: 13px;
                    color: #166534;
                    margin: 0 0 12px;
                }

                .cs-ticket-number {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    background: white;
                    border: 1px solid #bbf7d0;
                    padding: 9px 13px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: 750;
                    color: #15803d;
                }

                .cs-success-content .cs-success-note {
                    font-size: 12px;
                    color: #64748b;
                    margin-top: 12px;
                }

                .cs-view-ticket {
                    margin-top: 5px;
                    border: none;
                    background: #15803d;
                    color: white;
                    border-radius: 8px;
                    padding: 10px 14px;
                    font-size: 12px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .cs-success-close {
                    position: absolute;
                    right: 10px;
                    top: 10px;
                }

                @media(max-width: 1050px) {
                    .cs-content-grid {
                        grid-template-columns: minmax(0, 1fr) 270px;
                    }
                }

                @media(max-width: 850px) {
                    .cs-content-grid {
                        grid-template-columns: 1fr;
                    }

                    .cs-info-column {
                        display: grid;
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .cs-note-card {
                        grid-column: span 2;
                    }
                }

                @media(max-width: 600px) {
                    .contact-support-page {
                        padding: 15px;
                    }

                    .cs-header h1 {
                        font-size: 21px;
                    }

                    .cs-header-icon {
                        display: none;
                    }

                    .cs-form-card {
                        padding: 17px;
                    }

                    .cs-category-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .cs-info-column {
                        display: flex;
                    }

                    .cs-note-card {
                        grid-column: auto;
                    }

                    .cs-form-actions {
                        flex-direction: column-reverse;
                    }

                    .cs-cancel-btn,
                    .cs-submit-btn {
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    );
}

export default ContactSupport;
