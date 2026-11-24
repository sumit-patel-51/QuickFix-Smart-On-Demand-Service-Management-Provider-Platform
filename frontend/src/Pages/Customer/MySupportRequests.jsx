
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

import Swal from "sweetalert2";

import {
    Headset,
    ArrowLeft,
    Search,
    RefreshCw,
    Ticket,
    MessageSquare,
    Clock,
    CheckCircle2,
    AlertCircle,
    XCircle,
    Send,
    Paperclip,
    Image as ImageIcon,
    X,
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    CreditCard,
    UserRound,
    Settings,
    HelpCircle,
    AlertTriangle,
    Eye,
    Loader2,
    FileImage,
    RotateCcw,
    Lock,
} from "lucide-react";

const REQUESTS_ENDPOINT = "/customer/help/requests";

const statusConfig = {
    open: {
        label: "Open",
        className: "msr-status-open",
        icon: AlertCircle,
    },
    in_progress: {
        label: "In Progress",
        className: "msr-status-progress",
        icon: Clock,
    },
    pending: {
        label: "Pending",
        className: "msr-status-pending",
        icon: Clock,
    },
    resolved: {
        label: "Resolved",
        className: "msr-status-resolved",
        icon: CheckCircle2,
    },
    closed: {
        label: "Closed",
        className: "msr-status-closed",
        icon: Lock,
    },
};

const categoryLabels = {
    booking: "Booking",
    payment: "Payment",
    provider: "Provider",
    account: "Account",
    technical: "Technical",
    booking_issue: "Booking Issue",
    provider_not_responding: "Provider Not Responding",
    provider_not_arrived: "Provider Not Arrived",
    payment_failed: "Payment Failed",
    service_not_completed: "Service Not Completed",
    app_error: "App Error",
    location_issue: "Location Issue",
    other: "Other",
};

const categoryIcons = {
    booking: CalendarDays,
    payment: CreditCard,
    provider: UserRound,
    account: Settings,
    technical: Settings,
    booking_issue: CalendarDays,
    provider_not_responding: UserRound,
    provider_not_arrived: UserRound,
    payment_failed: CreditCard,
    service_not_completed: AlertTriangle,
    app_error: Settings,
    location_issue: AlertTriangle,
    other: HelpCircle,
};

const formatDate = (date) => {
    if (!date) return "N/A";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatDateTime = (date) => {
    if (!date) return "N/A";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getStatus = (status) => {
    return statusConfig[status] || {
        label: status || "Unknown",
        className: "msr-status-unknown",
        icon: AlertCircle,
    };
};

const getStorageUrl = (path) => {
    if (!path) return "";

    if (/^https?:\/\//i.test(path)) {
        return path;
    }

    const baseURL = (api.defaults.baseURL || "").replace(/\/api\/?$/, "");

    return `${baseURL}/storage/${path.replace(/^\/+/, "")}`;
};

function MySupportRequests() {
    const navigate = useNavigate();

    // Ticket list
    const [requests, setRequests] = useState([]);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        total: 0,
    });

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Filters
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [activeTab, setActiveTab] = useState("all");

    // Selected ticket
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // Reply
    const [replyMessage, setReplyMessage] = useState("");
    const [replyAttachment, setReplyAttachment] = useState(null);
    const [replyPreview, setReplyPreview] = useState(null);
    const [replyLoading, setReplyLoading] = useState(false);

    const [generalError, setGeneralError] = useState("");

    // Fetch requests
    const fetchRequests = useCallback(async (page = 1, silent = false) => {
        if (silent) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        try {
            const response = await api.get(REQUESTS_ENDPOINT, {
                params: { page },
            });

            const result = response.data.data;

            setRequests(result?.data || []);

            setPagination({
                currentPage: result?.current_page || 1,
                lastPage: result?.last_page || 1,
                total: result?.total || 0,
            });

            setGeneralError("");
        } catch (error) {
            console.error("Fetch Support Requests:", error);

            setGeneralError(
                error.response?.data?.message ||
                "Unable to load your support requests."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests(1);
    }, [fetchRequests]);

    // Fetch single ticket
    const openTicket = async (id) => {
        setSelectedRequest(null);
        setDetailLoading(true);
        setReplyMessage("");
        clearReplyAttachment();

        try {
            const response = await api.get(
                `${REQUESTS_ENDPOINT}/${id}`
            );

            setSelectedRequest(response.data.data);
        } catch (error) {
            console.error("Ticket Details Error:", error);

            Swal.fire({
                icon: "error",
                title: "Unable to load ticket",
                text:
                    error.response?.data?.message ||
                    "Please try again.",
                confirmButtonColor: "#ea580c",
            });
        } finally {
            setDetailLoading(false);
        }
    };

    // Attachment cleanup
    const clearReplyAttachment = () => {
        if (replyPreview) {
            URL.revokeObjectURL(replyPreview);
        }

        setReplyAttachment(null);
        setReplyPreview(null);
    };

    // Reply attachment selection
    const handleReplyAttachment = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            Swal.fire({
                icon: "warning",
                title: "Invalid image",
                text: "Only JPG, JPEG, PNG and WEBP are allowed.",
                confirmButtonColor: "#ea580c",
            });

            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            Swal.fire({
                icon: "warning",
                title: "File too large",
                text: "Maximum attachment size is 5 MB.",
                confirmButtonColor: "#ea580c",
            });

            e.target.value = "";
            return;
        }

        clearReplyAttachment();

        setReplyAttachment(file);
        setReplyPreview(URL.createObjectURL(file));
    };

    // Send reply
    const handleReply = async (e) => {
        e.preventDefault();

        if (!selectedRequest) return;

        if (!replyMessage.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Message required",
                text: "Please enter your reply.",
                confirmButtonColor: "#ea580c",
            });

            return;
        }

        if (replyMessage.length > 5000) {
            Swal.fire({
                icon: "warning",
                title: "Message too long",
                text: "Reply cannot exceed 5000 characters.",
                confirmButtonColor: "#ea580c",
            });

            return;
        }

        setReplyLoading(true);

        try {
            const formData = new FormData();

            formData.append("message", replyMessage.trim());

            if (replyAttachment) {
                formData.append("attachment", replyAttachment);
            }

            await api.post(
                `${REQUESTS_ENDPOINT}/${selectedRequest.id}/reply`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            setReplyMessage("");
            clearReplyAttachment();

            await openTicket(selectedRequest.id);
            await fetchRequests(pagination.currentPage, true);

            Swal.fire({
                icon: "success",
                title: "Reply Submitted",
                text: "Your reply has been sent successfully.",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Reply Error:", error);

            Swal.fire({
                icon: "error",
                title: "Reply Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to send your reply.",
                confirmButtonColor: "#ea580c",
            });
        } finally {
            setReplyLoading(false);
        }
    };

    // Close ticket
    const handleCloseTicket = async () => {
        if (!selectedRequest) return;

        const result = await Swal.fire({
            title: "Close this ticket?",
            text: "You will no longer be able to reply to this ticket.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Close Ticket",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#ea580c",
            cancelButtonColor: "#64748b",
        });

        if (!result.isConfirmed) return;

        try {
            await api.put(
                `${REQUESTS_ENDPOINT}/${selectedRequest.id}/close`
            );

            await openTicket(selectedRequest.id);
            await fetchRequests(pagination.currentPage, true);

            Swal.fire({
                icon: "success",
                title: "Ticket Closed",
                text: "Your support request has been closed.",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Close Ticket Error:", error);

            Swal.fire({
                icon: "error",
                title: "Unable to close ticket",
                text:
                    error.response?.data?.message ||
                    "Please try again.",
                confirmButtonColor: "#ea580c",
            });
        }
    };

    // Close details panel
    const closeDetails = () => {
        setSelectedRequest(null);
        setReplyMessage("");
        clearReplyAttachment();
    };

    // Client-side filters for current API page
    const filteredRequests = useMemo(() => {
        return requests.filter((item) => {
            const keyword = search.toLowerCase().trim();

            const matchesSearch =
                !keyword ||
                String(item.id).includes(keyword) ||
                (item.subject || "").toLowerCase().includes(keyword) ||
                (item.message || "").toLowerCase().includes(keyword);

            const matchesType =
                typeFilter === "all" ||
                item.request_type === typeFilter;

            const matchesStatus =
                statusFilter === "all" ||
                item.status === statusFilter;

            const matchesTab =
                activeTab === "all" ||
                item.request_type === activeTab;

            return (
                matchesSearch &&
                matchesType &&
                matchesStatus &&
                matchesTab
            );
        });
    }, [requests, search, typeFilter, statusFilter, activeTab]);

    const openCount = requests.filter(
        (item) => item.status === "open" || item.status === "in_progress"
    ).length;

    const resolvedCount = requests.filter(
        (item) => item.status === "resolved"
    ).length;

    const closedCount = requests.filter(
        (item) => item.status === "closed"
    ).length;

    const selectedStatus = selectedRequest
        ? getStatus(selectedRequest.status)
        : null;

    const canReply = selectedRequest &&
        !["resolved", "closed"].includes(selectedRequest.status);

    const formatRequestType = (type) => {
        return type === "problem"
            ? "Reported Problem"
            : "Contact Support";
    };

    return (
        <div className="msr-page">

            {/* Header */}
            <div className="msr-header">
                <div className="msr-header-left">
                    <button
                        type="button"
                        className="msr-back-btn"
                        onClick={() => navigate("/customer/help")}
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <div className="msr-breadcrumb">
                            Help Center / My Support Requests
                        </div>

                        <h1>My Support Requests</h1>

                        <p>
                            Manage your tickets and communicate with our
                            support team.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    className="msr-refresh-btn"
                    onClick={() =>
                        fetchRequests(pagination.currentPage, true)
                    }
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={17}
                        className={refreshing ? "msr-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="msr-stats">

                <div className="msr-stat-card">
                    <div className="msr-stat-icon msr-stat-purple">
                        <Ticket size={22} />
                    </div>

                    <div>
                        <span>Total Tickets</span>
                        <strong>{pagination.total}</strong>
                    </div>
                </div>

                <div className="msr-stat-card">
                    <div className="msr-stat-icon msr-stat-orange">
                        <Clock size={22} />
                    </div>

                    <div>
                        <span>Open / In Progress</span>
                        <strong>{openCount}</strong>
                    </div>
                </div>

                <div className="msr-stat-card">
                    <div className="msr-stat-icon msr-stat-green">
                        <CheckCircle2 size={22} />
                    </div>

                    <div>
                        <span>Resolved</span>
                        <strong>{resolvedCount}</strong>
                    </div>
                </div>

                <div className="msr-stat-card">
                    <div className="msr-stat-icon msr-stat-gray">
                        <Lock size={22} />
                    </div>

                    <div>
                        <span>Closed</span>
                        <strong>{closedCount}</strong>
                    </div>
                </div>

            </div>

            {/* Main Layout */}
            <div className="msr-main">

                {/* Ticket List */}
                <div className={`msr-list-panel ${
                    selectedRequest ? "msr-list-hidden-mobile" : ""
                }`}>

                    <div className="msr-list-heading">
                        <div>
                            <h2>All Tickets</h2>
                            <p>
                                {pagination.total} support requests submitted
                            </p>
                        </div>

                        <Headset size={23} />
                    </div>

                    {/* Tabs */}
                    <div className="msr-tabs">
                        <button
                            className={activeTab === "all" ? "active" : ""}
                            onClick={() => setActiveTab("all")}
                        >
                            All
                        </button>

                        <button
                            className={activeTab === "contact" ? "active" : ""}
                            onClick={() => setActiveTab("contact")}
                        >
                            Contact Support
                        </button>

                        <button
                            className={activeTab === "problem" ? "active" : ""}
                            onClick={() => setActiveTab("problem")}
                        >
                            Reported Problems
                        </button>
                    </div>

                    {/* Search & Filters */}
                    <div className="msr-filters">

                        <div className="msr-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search ticket ID, subject..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            {search && (
                                <button onClick={() => setSearch("")}>
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <div className="msr-filter-row">

                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                            >
                                <option value="all">All Types</option>
                                <option value="contact">Contact Support</option>
                                <option value="problem">Reported Problems</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                            >
                                <option value="all">All Statuses</option>
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="pending">Pending</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>

                        </div>
                    </div>

                    {/* Ticket List Content */}
                    <div className="msr-ticket-list">

                        {loading ? (

                            <div className="msr-loading">
                                <Loader2 className="msr-spinning" size={30} />
                                <p>Loading support requests...</p>
                            </div>

                        ) : generalError ? (

                            <div className="msr-empty">
                                <AlertCircle size={35} />
                                <h3>Unable to load tickets</h3>
                                <p>{generalError}</p>

                                <button
                                    onClick={() =>
                                        fetchRequests(1)
                                    }
                                >
                                    Try Again
                                </button>
                            </div>

                        ) : filteredRequests.length === 0 ? (

                            <div className="msr-empty">
                                <Ticket size={38} />

                                <h3>No Tickets Found</h3>

                                <p>
                                    {search || statusFilter !== "all" ||
                                    typeFilter !== "all" ||
                                    activeTab !== "all"
                                        ? "Try changing your search or filters."
                                        : "You haven't submitted any support requests yet."}
                                </p>

                                {!search &&
                                    statusFilter === "all" &&
                                    typeFilter === "all" &&
                                    activeTab === "all" && (
                                        <button
                                            onClick={() =>
                                                navigate("/customer/help/contact")
                                            }
                                        >
                                            Create Support Request
                                        </button>
                                    )}
                            </div>

                        ) : (

                            filteredRequests.map((item) => {
                                const status = getStatus(item.status);
                                const StatusIcon = status.icon;
                                const CategoryIcon =
                                    categoryIcons[item.category] || HelpCircle;

                                return (
                                    <button
                                        type="button"
                                        key={item.id}
                                        className={`msr-ticket-item ${
                                            selectedRequest?.id === item.id
                                                ? "selected"
                                                : ""
                                        }`}
                                        onClick={() => openTicket(item.id)}
                                    >
                                        <div className="msr-ticket-top">

                                            <div className="msr-ticket-id">
                                                <Ticket size={15} />
                                                #{item.id}
                                            </div>

                                            <span className={`msr-status ${status.className}`}>
                                                <StatusIcon size={13} />
                                                {status.label}
                                            </span>
                                        </div>

                                        <h3>{item.subject}</h3>

                                        <p className="msr-ticket-message">
                                            {item.message}
                                        </p>

                                        <div className="msr-ticket-meta">

                                            <span>
                                                <CategoryIcon size={14} />
                                                {categoryLabels[item.category] || item.category}
                                            </span>

                                            <span>
                                                {item.request_type === "problem"
                                                    ? "Problem"
                                                    : "Contact"}
                                            </span>

                                            <span>
                                                {formatDate(item.created_at)}
                                            </span>
                                        </div>

                                        <div className="msr-ticket-bottom">
                                            <span>
                                                {formatRequestType(item.request_type)}
                                            </span>

                                            <span className="msr-view-label">
                                                View Details <Eye size={14} />
                                            </span>
                                        </div>
                                    </button>
                                );
                            })

                        )}

                    </div>

                    {/* Pagination */}
                    {!loading && pagination.lastPage > 1 && (
                        <div className="msr-pagination">

                            <button
                                disabled={pagination.currentPage <= 1}
                                onClick={() =>
                                    fetchRequests(pagination.currentPage - 1)
                                }
                            >
                                <ChevronLeft size={17} />
                            </button>

                            <span>
                                Page {pagination.currentPage} of {pagination.lastPage}
                            </span>

                            <button
                                disabled={
                                    pagination.currentPage >= pagination.lastPage
                                }
                                onClick={() =>
                                    fetchRequests(pagination.currentPage + 1)
                                }
                            >
                                <ChevronRight size={17} />
                            </button>

                        </div>
                    )}

                </div>

                {/* Ticket Details */}
                <div className={`msr-detail-panel ${
                    selectedRequest ? "msr-detail-visible-mobile" : ""
                }`}>

                    {detailLoading ? (

                        <div className="msr-detail-loading">
                            <Loader2 size={30} className="msr-spinning" />
                            <p>Loading ticket details...</p>
                        </div>

                    ) : !selectedRequest ? (

                        <div className="msr-detail-placeholder">
                            <div>
                                <MessageSquare size={42} />

                                <h3>Select a Support Ticket</h3>

                                <p>
                                    Select a ticket from the list to view
                                    its details and conversation.
                                </p>
                            </div>
                        </div>

                    ) : (

                        <div className="msr-detail-content">

                            {/* Details Header */}
                            <div className="msr-detail-header">

                                <button
                                    type="button"
                                    className="msr-mobile-back"
                                    onClick={closeDetails}
                                >
                                    <ArrowLeft size={18} />
                                    Back to Tickets
                                </button>

                                <div className="msr-detail-title">
                                    <div>
                                        <span>
                                            Ticket #{selectedRequest.id}
                                        </span>

                                        <h2>{selectedRequest.subject}</h2>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={closeDetails}
                                        className="msr-detail-close"
                                    >
                                        <X size={19} />
                                    </button>
                                </div>

                                <div className="msr-detail-badges">
                                    <span className={`msr-status ${selectedStatus.className}`}>
                                        {selectedStatus.label}
                                    </span>

                                    <span className={`msr-type-badge ${
                                        selectedRequest.request_type === "problem"
                                            ? "msr-type-problem"
                                            : "msr-type-contact"
                                    }`}>
                                        {formatRequestType(selectedRequest.request_type)}
                                    </span>
                                </div>

                            </div>

                            {/* Ticket Information */}
                            <div className="msr-detail-info">

                                <div>
                                    <span>Category</span>
                                    <strong>
                                        {categoryLabels[selectedRequest.category] ||
                                            selectedRequest.category}
                                    </strong>
                                </div>

                                <div>
                                    <span>Submitted On</span>
                                    <strong>
                                        {formatDateTime(selectedRequest.created_at)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Priority</span>
                                    <strong className="msr-priority">
                                        {selectedRequest.priority || "Medium"}
                                    </strong>
                                </div>

                                {selectedRequest.service_request_id && (
                                    <div>
                                        <span>Booking ID</span>
                                        <strong>
                                            #{selectedRequest.service_request_id}
                                        </strong>
                                    </div>
                                )}

                            </div>

                            {/* Original Message */}
                            <div className="msr-conversation">

                                <h3>
                                    <MessageSquare size={18} />
                                    Conversation
                                </h3>

                                <div className="msr-message-item msr-customer-message">

                                    <div className="msr-message-avatar">
                                        C
                                    </div>

                                    <div className="msr-message-body">

                                        <div className="msr-message-heading">
                                            <strong>You</strong>
                                            <span>
                                                {formatDateTime(
                                                    selectedRequest.created_at
                                                )}
                                            </span>
                                        </div>

                                        <div className="msr-message-bubble">
                                            {selectedRequest.message}
                                        </div>

                                        {selectedRequest.attachment && (
                                            <a
                                                href={getStorageUrl(
                                                    selectedRequest.attachment
                                                )}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="msr-attachment-link"
                                            >
                                                <ImageIcon size={16} />
                                                View attached image
                                            </a>
                                        )}

                                    </div>
                                </div>

                                {/* Replies */}
                                {(selectedRequest.replies || []).map((reply) => {
                                    const isCustomer =
                                        reply.sender_type === "customer";

                                    return (
                                        <div
                                            key={reply.id}
                                            className={`msr-message-item ${
                                                isCustomer
                                                    ? "msr-customer-message"
                                                    : "msr-admin-message"
                                            }`}
                                        >
                                            <div className={`msr-message-avatar ${
                                                isCustomer
                                                    ? ""
                                                    : "msr-admin-avatar"
                                            }`}>
                                                {isCustomer ? "C" : "S"}
                                            </div>

                                            <div className="msr-message-body">

                                                <div className="msr-message-heading">
                                                    <strong>
                                                        {isCustomer
                                                            ? "You"
                                                            : reply.sender?.name || "Support Team"}
                                                    </strong>

                                                    <span>
                                                        {formatDateTime(reply.created_at)}
                                                    </span>
                                                </div>

                                                <div className="msr-message-bubble">
                                                    {reply.message}
                                                </div>

                                                {reply.attachment && (
                                                    <a
                                                        href={getStorageUrl(
                                                            reply.attachment
                                                        )}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="msr-attachment-link"
                                                    >
                                                        <ImageIcon size={16} />
                                                        View attached image
                                                    </a>
                                                )}

                                            </div>
                                        </div>
                                    );
                                })}

                                {(selectedRequest.replies || []).length === 0 && (
                                    <div className="msr-no-replies">
                                        No replies yet. Our support team will
                                        respond to your request.
                                    </div>
                                )}

                            </div>

                            {/* Reply Form */}
                            {canReply ? (

                                <form
                                    className="msr-reply-form"
                                    onSubmit={handleReply}
                                >
                                    <h3>
                                        <Send size={17} />
                                        Send a Reply
                                    </h3>

                                    <textarea
                                        placeholder="Write your message here..."
                                        value={replyMessage}
                                        onChange={(e) =>
                                            setReplyMessage(e.target.value)
                                        }
                                        maxLength={5000}
                                        rows={4}
                                    />

                                    <div className="msr-reply-footer">

                                        <div className="msr-reply-tools">

                                            <label className="msr-attach-btn">
                                                <Paperclip size={17} />
                                                Attach Image

                                                <input
                                                    type="file"
                                                    hidden
                                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                                    onChange={handleReplyAttachment}
                                                />
                                            </label>

                                            <span>
                                                {replyMessage.length}/5000
                                            </span>

                                        </div>

                                        {replyPreview && (
                                            <div className="msr-reply-preview">
                                                <img
                                                    src={replyPreview}
                                                    alt="Reply attachment"
                                                />

                                                <span>
                                                    {replyAttachment.name}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={clearReplyAttachment}
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            className="msr-send-btn"
                                            disabled={replyLoading}
                                        >
                                            {replyLoading ? (
                                                <>
                                                    <Loader2
                                                        size={17}
                                                        className="msr-spinning"
                                                    />
                                                    Sending...
                                                </>
                                            ) : (
                                                <>
                                                    <Send size={16} />
                                                    Send Reply
                                                </>
                                            )}
                                        </button>

                                    </div>
                                </form>

                            ) : (

                                <div className="msr-closed-notice">
                                    <Lock size={19} />

                                    <div>
                                        <strong>
                                            This ticket is {selectedRequest.status}.
                                        </strong>

                                        <p>
                                            You cannot send replies to a
                                            resolved or closed ticket.
                                        </p>
                                    </div>
                                </div>

                            )}

                            {/* Close Ticket */}
                            {!["closed", "resolved"].includes(
                                selectedRequest.status
                            ) && (
                                <div className="msr-close-ticket">
                                    <div>
                                        <strong>Problem solved?</strong>

                                        <p>
                                            You can close this ticket if
                                            your issue has been resolved.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleCloseTicket}
                                    >
                                        <Lock size={15} />
                                        Close Ticket
                                    </button>
                                </div>
                            )}

                        </div>

                    )}

                </div>

            </div>

            <style>{`
                .msr-page {
                    min-height: 100%;
                    padding: 25px;
                    background: #f8fafc;
                    color: #1e293b;
                }

                .msr-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 15px;
                    margin-bottom: 25px;
                }

                .msr-header-left {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                .msr-back-btn {
                    width: 42px;
                    height: 42px;
                    border: 1px solid #e2e8f0;
                    border-radius: 11px;
                    background: white;
                    color: #475569;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    cursor: pointer;
                }

                .msr-back-btn:hover {
                    background: #fff7ed;
                    color: #ea580c;
                    border-color: #fdba74;
                }

                .msr-breadcrumb {
                    font-size: 12px;
                    color: #94a3b8;
                    margin-bottom: 5px;
                }

                .msr-header h1 {
                    font-size: 24px;
                    margin: 0;
                    color: #0f172a;
                    font-weight: 750;
                }

                .msr-header p {
                    font-size: 13px;
                    color: #64748b;
                    margin: 6px 0 0;
                }

                .msr-refresh-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 10px 15px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 9px;
                    color: #475569;
                    font-size: 12px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .msr-refresh-btn:hover {
                    border-color: #fdba74;
                    color: #ea580c;
                }

                .msr-refresh-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .msr-spinning {
                    animation: msr-spin 1s linear infinite;
                }

                @keyframes msr-spin {
                    to { transform: rotate(360deg); }
                }

                .msr-stats {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 15px;
                    margin-bottom: 22px;
                }

                .msr-stat-card {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 17px;
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 13px;
                    box-shadow: 0 2px 8px rgba(15,23,42,.025);
                }

                .msr-stat-icon {
                    width: 43px;
                    height: 43px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    border-radius: 11px;
                    flex-shrink: 0;
                }

                .msr-stat-purple {
                    background: #f3e8ff;
                    color: #9333ea;
                }

                .msr-stat-orange {
                    background: #fff0e5;
                    color: #ea580c;
                }

                .msr-stat-green {
                    background: #dcfce7;
                    color: #16a34a;
                }

                .msr-stat-gray {
                    background: #f1f5f9;
                    color: #64748b;
                }

                .msr-stat-card div:last-child {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    min-width: 0;
                }

                .msr-stat-card span {
                    font-size: 11px;
                    color: #64748b;
                }

                .msr-stat-card strong {
                    font-size: 21px;
                    font-weight: 750;
                    color: #1e293b;
                }

                .msr-main {
                    display: grid;
                    grid-template-columns: minmax(350px, .85fr) minmax(0, 1.35fr);
                    gap: 18px;
                    align-items: stretch;
                }

                .msr-list-panel,
                .msr-detail-panel {
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 15px;
                    min-width: 0;
                    box-shadow: 0 3px 12px rgba(15,23,42,.025);
                }

                .msr-list-panel {
                    overflow: hidden;
                }

                .msr-list-heading {
                    padding: 19px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #f1f5f9;
                }

                .msr-list-heading h2 {
                    font-size: 16px;
                    font-weight: 750;
                    margin: 0 0 5px;
                }

                .msr-list-heading p {
                    font-size: 11px;
                    color: #94a3b8;
                    margin: 0;
                }

                .msr-list-heading > svg {
                    color: #ea580c;
                }

                .msr-tabs {
                    display: flex;
                    gap: 4px;
                    padding: 12px 14px 0;
                    border-bottom: 1px solid #f1f5f9;
                    overflow-x: auto;
                }

                .msr-tabs button {
                    white-space: nowrap;
                    padding: 10px 11px;
                    border: none;
                    background: transparent;
                    border-bottom: 2px solid transparent;
                    color: #64748b;
                    font-size: 11px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .msr-tabs button.active {
                    color: #ea580c;
                    border-bottom-color: #ea580c;
                }

                .msr-filters {
                    padding: 15px;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    border-bottom: 1px solid #f1f5f9;
                }

                .msr-search {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 0 11px;
                    height: 39px;
                    border: 1px solid #e2e8f0;
                    border-radius: 9px;
                    color: #94a3b8;
                }

                .msr-search input {
                    width: 100%;
                    min-width: 0;
                    border: none;
                    outline: none;
                    font-size: 12px;
                    color: #334155;
                }

                .msr-search input::placeholder {
                    color: #a0aec0;
                }

                .msr-search button {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    cursor: pointer;
                    display: flex;
                }

                .msr-filter-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 9px;
                }

                .msr-filter-row select {
                    width: 100%;
                    min-width: 0;
                    height: 36px;
                    padding: 0 8px;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    background: white;
                    color: #475569;
                    outline: none;
                    font-size: 11px;
                }

                .msr-ticket-list {
                    padding: 12px;
                    min-height: 280px;
                    max-height: 680px;
                    overflow-y: auto;
                }

                .msr-ticket-item {
                    display: block;
                    width: 100%;
                    padding: 14px;
                    margin-bottom: 10px;
                    text-align: left;
                    border: 1px solid #e9edf3;
                    border-radius: 11px;
                    background: white;
                    cursor: pointer;
                    transition: .2s;
                    font-family: inherit;
                }

                .msr-ticket-item:hover,
                .msr-ticket-item.selected {
                    border-color: #fb923c;
                    background: #fffaf5;
                }

                .msr-ticket-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    margin-bottom: 10px;
                }

                .msr-ticket-id {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 11px;
                    font-weight: 700;
                    color: #64748b;
                }

                .msr-status {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    padding: 5px 8px;
                    border-radius: 20px;
                    font-size: 10px;
                    font-weight: 700;
                    white-space: nowrap;
                }

                .msr-status-open {
                    color: #c2410c;
                    background: #ffedd5;
                }

                .msr-status-progress {
                    color: #1d4ed8;
                    background: #dbeafe;
                }

                .msr-status-pending {
                    color: #a16207;
                    background: #fef9c3;
                }

                .msr-status-resolved {
                    color: #15803d;
                    background: #dcfce7;
                }

                .msr-status-closed {
                    color: #475569;
                    background: #e2e8f0;
                }

                .msr-status-unknown {
                    color: #475569;
                    background: #f1f5f9;
                }

                .msr-ticket-item h3 {
                    font-size: 13px;
                    font-weight: 700;
                    color: #1e293b;
                    margin: 0 0 7px;
                    line-height: 1.5;
                }

                .msr-ticket-message {
                    font-size: 11px;
                    color: #64748b;
                    margin: 0 0 12px;
                    line-height: 1.6;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .msr-ticket-meta {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 9px;
                    font-size: 10px;
                    color: #94a3b8;
                    padding-bottom: 11px;
                    border-bottom: 1px solid #f1f5f9;
                }

                .msr-ticket-meta span {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }

                .msr-ticket-bottom {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    padding-top: 10px;
                    color: #94a3b8;
                    font-size: 10px;
                }

                .msr-view-label {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    color: #ea580c;
                    font-weight: 650;
                }

                .msr-loading,
                .msr-empty {
                    min-height: 270px;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    text-align: center;
                    padding: 20px;
                    color: #94a3b8;
                }

                .msr-loading p,
                .msr-empty p {
                    font-size: 12px;
                    line-height: 1.6;
                }

                .msr-empty h3 {
                    color: #334155;
                    font-size: 15px;
                    margin: 13px 0 0;
                }

                .msr-empty button {
                    border: none;
                    border-radius: 8px;
                    background: #ea580c;
                    color: white;
                    padding: 10px 15px;
                    margin-top: 10px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .msr-pagination {
                    padding: 13px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 15px;
                    border-top: 1px solid #f1f5f9;
                }

                .msr-pagination button {
                    width: 30px;
                    height: 30px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 7px;
                    color: #475569;
                    cursor: pointer;
                }

                .msr-pagination button:disabled {
                    opacity: .4;
                    cursor: not-allowed;
                }

                .msr-pagination span {
                    font-size: 11px;
                    color: #64748b;
                }

                .msr-detail-panel {
                    min-height: 500px;
                    overflow: hidden;
                }

                .msr-detail-placeholder,
                .msr-detail-loading {
                    height: 100%;
                    min-height: 500px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    text-align: center;
                    padding: 25px;
                }

                .msr-detail-placeholder > div {
                    max-width: 260px;
                }

                .msr-detail-placeholder svg {
                    color: #fdba74;
                }

                .msr-detail-placeholder h3 {
                    font-size: 16px;
                    color: #334155;
                    margin: 15px 0 8px;
                }

                .msr-detail-placeholder p,
                .msr-detail-loading p {
                    font-size: 12px;
                    line-height: 1.7;
                    color: #94a3b8;
                }

                .msr-detail-content {
                    display: flex;
                    flex-direction: column;
                }

                .msr-detail-header {
                    padding: 20px;
                    border-bottom: 1px solid #f1f5f9;
                }

                .msr-mobile-back {
                    display: none;
                }

                .msr-detail-title {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 10px;
                }

                .msr-detail-title > div > span {
                    font-size: 11px;
                    font-weight: 700;
                    color: #ea580c;
                }

                .msr-detail-title h2 {
                    font-size: 17px;
                    line-height: 1.5;
                    color: #1e293b;
                    margin: 7px 0 0;
                }

                .msr-detail-close {
                    width: 30px;
                    height: 30px;
                    border: none;
                    background: #f1f5f9;
                    color: #64748b;
                    border-radius: 8px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    cursor: pointer;
                }

                .msr-detail-badges {
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                    margin-top: 13px;
                }

                .msr-type-badge {
                    padding: 5px 9px;
                    border-radius: 20px;
                    font-size: 10px;
                    font-weight: 650;
                }

                .msr-type-contact {
                    color: #7e22ce;
                    background: #f3e8ff;
                }

                .msr-type-problem {
                    color: #c2410c;
                    background: #ffedd5;
                }

                .msr-detail-info {
                    padding: 16px 20px;
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 17px;
                    background: #fafafa;
                    border-bottom: 1px solid #f1f5f9;
                }

                .msr-detail-info > div {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    min-width: 0;
                }

                .msr-detail-info span {
                    font-size: 10px;
                    color: #94a3b8;
                }

                .msr-detail-info strong {
                    font-size: 11px;
                    color: #334155;
                    overflow-wrap: anywhere;
                }

                .msr-priority {
                    text-transform: capitalize;
                }

                .msr-conversation {
                    padding: 20px;
                }

                .msr-conversation > h3,
                .msr-reply-form > h3 {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 14px;
                    font-weight: 700;
                    color: #334155;
                    margin: 0 0 19px;
                }

                .msr-conversation > h3 svg,
                .msr-reply-form > h3 svg {
                    color: #ea580c;
                }

                .msr-message-item {
                    display: flex;
                    align-items: flex-start;
                    gap: 11px;
                    margin-bottom: 19px;
                    min-width: 0;
                }

                .msr-message-avatar {
                    width: 32px;
                    height: 32px;
                    flex-shrink: 0;
                    border-radius: 50%;
                    background: #ffedd5;
                    color: #c2410c;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-size: 12px;
                    font-weight: 750;
                }

                .msr-admin-avatar {
                    background: #dbeafe;
                    color: #1d4ed8;
                }

                .msr-message-body {
                    min-width: 0;
                    flex: 1;
                }

                .msr-message-heading {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 7px;
                }

                .msr-message-heading strong {
                    font-size: 11px;
                    color: #334155;
                }

                .msr-message-heading span {
                    font-size: 10px;
                    color: #94a3b8;
                }

                .msr-message-bubble {
                    padding: 12px 14px;
                    background: #f8fafc;
                    border: 1px solid #e9edf3;
                    border-radius: 0 10px 10px 10px;
                    color: #475569;
                    font-size: 12px;
                    line-height: 1.7;
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                }

                .msr-admin-message .msr-message-bubble {
                    background: #eff6ff;
                    border-color: #dbeafe;
                }

                .msr-attachment-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    margin-top: 8px;
                    color: #ea580c;
                    font-size: 11px;
                    text-decoration: none;
                }

                .msr-attachment-link:hover {
                    text-decoration: underline;
                }

                .msr-no-replies {
                    margin: 8px 0 0 43px;
                    padding: 12px;
                    border-radius: 8px;
                    background: #f8fafc;
                    color: #94a3b8;
                    font-size: 11px;
                    line-height: 1.6;
                }

                .msr-reply-form {
                    margin: 0 20px 20px;
                    padding: 16px;
                    border: 1px solid #e9edf3;
                    border-radius: 11px;
                    background: #fafafa;
                }

                .msr-reply-form > h3 {
                    margin-bottom: 12px;
                }

                .msr-reply-form textarea {
                    width: 100%;
                    min-height: 100px;
                    padding: 12px;
                    resize: vertical;
                    border: 1px solid #e2e8f0;
                    border-radius: 9px;
                    outline: none;
                    background: white;
                    color: #334155;
                    font-size: 12px;
                    font-family: inherit;
                    line-height: 1.6;
                    box-sizing: border-box;
                }

                .msr-reply-form textarea:focus {
                    border-color: #f97316;
                    box-shadow: 0 0 0 3px rgba(249,115,22,.08);
                }

                .msr-reply-footer {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    margin-top: 12px;
                }

                .msr-reply-tools {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .msr-attach-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 11px;
                    color: #64748b;
                    cursor: pointer;
                }

                .msr-attach-btn:hover {
                    color: #ea580c;
                }

                .msr-reply-tools > span {
                    font-size: 10px;
                    color: #94a3b8;
                }

                .msr-reply-preview {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 7px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                }

                .msr-reply-preview img {
                    width: 35px;
                    height: 35px;
                    object-fit: cover;
                    border-radius: 6px;
                }

                .msr-reply-preview span {
                    flex: 1;
                    font-size: 11px;
                    color: #64748b;
                    overflow-wrap: anywhere;
                }

                .msr-reply-preview button {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    cursor: pointer;
                }

                .msr-send-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    border: none;
                    border-radius: 8px;
                    padding: 10px 15px;
                    background: #ea580c;
                    color: white;
                    font-size: 11px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .msr-send-btn:hover {
                    background: #c2410c;
                }

                .msr-send-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .msr-closed-notice {
                    display: flex;
                    gap: 12px;
                    margin: 0 20px 20px;
                    padding: 14px;
                    background: #f1f5f9;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    color: #64748b;
                }

                .msr-closed-notice > svg {
                    flex-shrink: 0;
                }

                .msr-closed-notice strong {
                    font-size: 12px;
                    color: #475569;
                }

                .msr-closed-notice p {
                    margin: 5px 0 0;
                    font-size: 11px;
                }

                .msr-close-ticket {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    padding: 16px 20px;
                    border-top: 1px solid #f1f5f9;
                    background: #fffaf5;
                }

                .msr-close-ticket strong {
                    font-size: 12px;
                    color: #334155;
                }

                .msr-close-ticket p {
                    font-size: 10px;
                    color: #94a3b8;
                    margin: 5px 0 0;
                }

                .msr-close-ticket button {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    white-space: nowrap;
                    padding: 9px 12px;
                    border: 1px solid #fed7aa;
                    background: white;
                    border-radius: 8px;
                    color: #c2410c;
                    font-size: 10px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .msr-close-ticket button:hover {
                    background: #fff0e5;
                }

                @media(max-width: 1100px) {
                    .msr-main {
                        grid-template-columns: minmax(300px, .9fr) minmax(0, 1.1fr);
                    }

                    .msr-stats {
                        gap: 10px;
                    }

                    .msr-stat-card {
                        padding: 13px;
                    }
                }

                @media(max-width: 850px) {
                    .msr-main {
                        grid-template-columns: 1fr;
                    }

                    .msr-detail-panel {
                        min-height: 350px;
                    }

                    .msr-detail-placeholder {
                        min-height: 350px;
                    }
                }

                @media(max-width: 600px) {
                    .msr-page {
                        padding: 15px;
                    }

                    .msr-header h1 {
                        font-size: 20px;
                    }

                    .msr-header p {
                        font-size: 11px;
                    }

                    .msr-refresh-btn {
                        padding: 9px;
                        font-size: 0;
                    }

                    .msr-stats {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .msr-stat-card {
                        padding: 12px;
                        gap: 9px;
                    }

                    .msr-stat-icon {
                        width: 37px;
                        height: 37px;
                    }

                    .msr-stat-card strong {
                        font-size: 18px;
                    }

                    .msr-stat-card span {
                        font-size: 10px;
                    }

                    .msr-list-hidden-mobile {
                        display: none;
                    }

                    .msr-detail-panel {
                        display: none;
                    }

                    .msr-detail-visible-mobile {
                        display: block;
                    }

                    .msr-mobile-back {
                        display: inline-flex;
                        align-items: center;
                        gap: 7px;
                        border: none;
                        background: transparent;
                        color: #ea580c;
                        font-size: 11px;
                        font-weight: 650;
                        cursor: pointer;
                        margin-bottom: 15px;
                    }

                    .msr-detail-header {
                        padding: 15px;
                    }

                    .msr-detail-title h2 {
                        font-size: 15px;
                    }

                    .msr-detail-close {
                        display: none;
                    }

                    .msr-detail-info {
                        padding: 14px;
                        gap: 13px;
                    }

                    .msr-conversation {
                        padding: 15px;
                    }

                    .msr-reply-form {
                        margin: 0 15px 15px;
                        padding: 13px;
                    }

                    .msr-close-ticket {
                        padding: 14px;
                    }

                    .msr-close-ticket p {
                        max-width: 190px;
                        line-height: 1.5;
                    }
                }

                @media(max-width: 380px) {
                    .msr-stat-card {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .msr-close-ticket {
                        align-items: flex-start;
                        flex-direction: column;
                    }
                }
            `}</style>
        </div>
    );
}

export default MySupportRequests;
