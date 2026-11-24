import React, { useCallback, useEffect, useState } from "react";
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
    Send,
    Paperclip,
    Image as ImageIcon,
    X,
    ChevronLeft,
    ChevronRight,
    HelpCircle,
    Eye,
    Loader2,
    Lock,
} from "lucide-react";

const REQUESTS_ENDPOINT = "/provider/help/requests";

const statusConfig = {
    open: {
        label: "Open",
        className: "psr-status-open",
        icon: AlertCircle,
    },
    in_progress: {
        label: "In Progress",
        className: "psr-status-progress",
        icon: Clock,
    },
    pending: {
        label: "Pending",
        className: "psr-status-pending",
        icon: Clock,
    },
    resolved: {
        label: "Resolved",
        className: "psr-status-resolved",
        icon: CheckCircle2,
    },
    closed: {
        label: "Closed",
        className: "psr-status-closed",
        icon: Lock,
    },
};

const formatCategory = (category) => {
    if (!category) return "General";

    return String(category)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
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
        className: "psr-status-unknown",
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

const formatRequestType = (type) => {
    return type === "problem" ? "Reported Problem" : "Contact Support";
};

function ProviderSupportRequests() {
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

    // Filters (server-side)
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [page, setPage] = useState(1);

    // Selected ticket
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [replies, setReplies] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);

    // Reply
    const [replyMessage, setReplyMessage] = useState("");
    const [replyAttachment, setReplyAttachment] = useState(null);
    const [replyPreview, setReplyPreview] = useState(null);
    const [replyLoading, setReplyLoading] = useState(false);

    const [generalError, setGeneralError] = useState("");

    // Fetch requests
    const fetchRequests = useCallback(
        async (silent = false) => {
            if (silent) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            try {
                const params = { page };

                if (search.trim()) params.search = search.trim();
                if (statusFilter !== "all") params.status = statusFilter;
                if (typeFilter !== "all") params.type = typeFilter;

                const response = await api.get(REQUESTS_ENDPOINT, { params });

                const result = response.data?.data;

                setRequests(Array.isArray(result?.data) ? result.data : []);

                setPagination({
                    currentPage: result?.current_page || 1,
                    lastPage: result?.last_page || 1,
                    total: result?.total || 0,
                });

                setGeneralError("");
            } catch (error) {
                console.error("Fetch Provider Support Requests:", error);

                setRequests([]);

                setGeneralError(
                    error.response?.data?.message ||
                    "Unable to load your support requests."
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [page, search, statusFilter, typeFilter]
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchRequests();
        }, 350);

        return () => clearTimeout(timer);
    }, [fetchRequests]);

    // Attachment cleanup
    const clearReplyAttachment = () => {
        if (replyPreview) {
            URL.revokeObjectURL(replyPreview);
        }

        setReplyAttachment(null);
        setReplyPreview(null);
    };

    // Fetch single ticket
    const openTicket = async (id) => {
        setSelectedRequest(null);
        setReplies([]);
        setDetailLoading(true);
        setReplyMessage("");
        clearReplyAttachment();

        try {
            const response = await api.get(`${REQUESTS_ENDPOINT}/${id}`);

            const result = response.data?.data;

            setSelectedRequest(result?.request || null);
            setReplies(Array.isArray(result?.replies) ? result.replies : []);
        } catch (error) {
            console.error("Ticket Details Error:", error);

            Swal.fire({
                icon: "error",
                title: "Unable to load ticket",
                text:
                    error.response?.data?.message ||
                    "Please try again.",
                confirmButtonColor: "#2563eb",
            });
        } finally {
            setDetailLoading(false);
        }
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
                confirmButtonColor: "#2563eb",
            });

            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            Swal.fire({
                icon: "warning",
                title: "File too large",
                text: "Maximum attachment size is 5 MB.",
                confirmButtonColor: "#2563eb",
            });

            e.target.value = "";
            return;
        }

        clearReplyAttachment();

        setReplyAttachment(file);
        setReplyPreview(URL.createObjectURL(file));

        e.target.value = "";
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
                confirmButtonColor: "#2563eb",
            });

            return;
        }

        if (replyMessage.length > 5000) {
            Swal.fire({
                icon: "warning",
                title: "Message too long",
                text: "Reply cannot exceed 5000 characters.",
                confirmButtonColor: "#2563eb",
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

            const ticketId = selectedRequest.id;

            await openTicket(ticketId);
            await fetchRequests(true);

            Swal.fire({
                icon: "success",
                title: "Reply Submitted",
                text: "Your reply has been sent successfully.",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Reply Error:", error);

            const errors = error.response?.data?.errors;
            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            Swal.fire({
                icon: "error",
                title: "Reply Failed",
                text:
                    firstError ||
                    error.response?.data?.message ||
                    "Unable to send your reply.",
                confirmButtonColor: "#2563eb",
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
            confirmButtonColor: "#2563eb",
            cancelButtonColor: "#64748b",
        });

        if (!result.isConfirmed) return;

        try {
            await api.put(`${REQUESTS_ENDPOINT}/${selectedRequest.id}/close`);

            const ticketId = selectedRequest.id;

            await openTicket(ticketId);
            await fetchRequests(true);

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
                confirmButtonColor: "#2563eb",
            });
        }
    };

    // Close details panel
    const closeDetails = () => {
        setSelectedRequest(null);
        setReplies([]);
        setReplyMessage("");
        clearReplyAttachment();
    };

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

    const canReply =
        selectedRequest &&
        !["resolved", "closed"].includes(selectedRequest.status);

    const hasActiveFilters =
        search || statusFilter !== "all" || typeFilter !== "all";

    return (
        <div className="psr-page">

            {/* Header */}
            <div className="psr-header">
                <div className="psr-header-left">
                    <button
                        type="button"
                        className="psr-back-btn"
                        onClick={() => navigate("/provider/help")}
                    >
                        <ArrowLeft size={19} />
                    </button>

                    <div>
                        <div className="psr-breadcrumb">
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
                    className="psr-refresh-btn"
                    onClick={() => fetchRequests(true)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={17}
                        className={refreshing ? "psr-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="psr-stats">

                <div className="psr-stat-card">
                    <div className="psr-stat-icon psr-stat-blue">
                        <Ticket size={22} />
                    </div>

                    <div>
                        <span>Total Tickets</span>
                        <strong>{pagination.total}</strong>
                    </div>
                </div>

                <div className="psr-stat-card">
                    <div className="psr-stat-icon psr-stat-sky">
                        <Clock size={22} />
                    </div>

                    <div>
                        <span>Open / In Progress</span>
                        <strong>{openCount}</strong>
                    </div>
                </div>

                <div className="psr-stat-card">
                    <div className="psr-stat-icon psr-stat-green">
                        <CheckCircle2 size={22} />
                    </div>

                    <div>
                        <span>Resolved</span>
                        <strong>{resolvedCount}</strong>
                    </div>
                </div>

                <div className="psr-stat-card">
                    <div className="psr-stat-icon psr-stat-gray">
                        <Lock size={22} />
                    </div>

                    <div>
                        <span>Closed</span>
                        <strong>{closedCount}</strong>
                    </div>
                </div>

            </div>

            {/* Main Layout */}
            <div className="psr-main">

                {/* Ticket List */}
                <div
                    className={`psr-list-panel ${
                        selectedRequest ? "psr-list-hidden-mobile" : ""
                    }`}
                >

                    <div className="psr-list-heading">
                        <div>
                            <h2>All Tickets</h2>
                            <p>{pagination.total} support requests submitted</p>
                        </div>

                        <Headset size={23} />
                    </div>

                    {/* Tabs */}
                    <div className="psr-tabs">
                        <button
                            className={typeFilter === "all" ? "active" : ""}
                            onClick={() => {
                                setTypeFilter("all");
                                setPage(1);
                            }}
                        >
                            All
                        </button>

                        <button
                            className={typeFilter === "contact" ? "active" : ""}
                            onClick={() => {
                                setTypeFilter("contact");
                                setPage(1);
                            }}
                        >
                            Contact Support
                        </button>

                        <button
                            className={typeFilter === "problem" ? "active" : ""}
                            onClick={() => {
                                setTypeFilter("problem");
                                setPage(1);
                            }}
                        >
                            Reported Problems
                        </button>
                    </div>

                    {/* Search & Filters */}
                    <div className="psr-filters">

                        <div className="psr-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search subject, category..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                            />

                            {search && (
                                <button
                                    onClick={() => {
                                        setSearch("");
                                        setPage(1);
                                    }}
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <div className="psr-filter-row">

                            <select
                                value={typeFilter}
                                onChange={(e) => {
                                    setTypeFilter(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="all">All Types</option>
                                <option value="contact">Contact Support</option>
                                <option value="problem">Reported Problems</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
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
                    <div className="psr-ticket-list">

                        {loading ? (

                            <div className="psr-loading">
                                <Loader2 className="psr-spinning" size={30} />
                                <p>Loading support requests...</p>
                            </div>

                        ) : generalError ? (

                            <div className="psr-empty">
                                <AlertCircle size={35} />
                                <h3>Unable to load tickets</h3>
                                <p>{generalError}</p>

                                <button onClick={() => fetchRequests()}>
                                    Try Again
                                </button>
                            </div>

                        ) : requests.length === 0 ? (

                            <div className="psr-empty">
                                <Ticket size={38} />

                                <h3>No Tickets Found</h3>

                                <p>
                                    {hasActiveFilters
                                        ? "Try changing your search or filters."
                                        : "You haven't submitted any support requests yet."}
                                </p>

                                {!hasActiveFilters && (
                                    <button
                                        onClick={() =>
                                            navigate("/provider/help/contact")
                                        }
                                    >
                                        Create Support Request
                                    </button>
                                )}
                            </div>

                        ) : (

                            requests.map((item) => {
                                const status = getStatus(item.status);
                                const StatusIcon = status.icon;

                                return (
                                    <button
                                        type="button"
                                        key={item.id}
                                        className={`psr-ticket-item ${
                                            selectedRequest?.id === item.id
                                                ? "selected"
                                                : ""
                                        }`}
                                        onClick={() => openTicket(item.id)}
                                    >
                                        <div className="psr-ticket-top">

                                            <div className="psr-ticket-id">
                                                <Ticket size={15} />
                                                #{item.id}
                                            </div>

                                            <span
                                                className={`psr-status ${status.className}`}
                                            >
                                                <StatusIcon size={13} />
                                                {status.label}
                                            </span>
                                        </div>

                                        <h3>{item.subject}</h3>

                                        <p className="psr-ticket-message">
                                            {item.message}
                                        </p>

                                        <div className="psr-ticket-meta">

                                            <span>
                                                <HelpCircle size={14} />
                                                {formatCategory(item.category)}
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

                                        <div className="psr-ticket-bottom">
                                            <span>
                                                {formatRequestType(item.request_type)}
                                            </span>

                                            <span className="psr-view-label">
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
                        <div className="psr-pagination">

                            <button
                                disabled={pagination.currentPage <= 1}
                                onClick={() =>
                                    setPage((prev) => Math.max(1, prev - 1))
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
                                    setPage((prev) =>
                                        Math.min(pagination.lastPage, prev + 1)
                                    )
                                }
                            >
                                <ChevronRight size={17} />
                            </button>

                        </div>
                    )}

                </div>

                {/* Ticket Details */}
                <div
                    className={`psr-detail-panel ${
                        selectedRequest || detailLoading
                            ? "psr-detail-visible-mobile"
                            : ""
                    }`}
                >

                    {detailLoading ? (

                        <div className="psr-detail-loading">
                            <div>
                                <Loader2 size={30} className="psr-spinning" />
                                <p>Loading ticket details...</p>
                            </div>
                        </div>

                    ) : !selectedRequest ? (

                        <div className="psr-detail-placeholder">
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

                        <div className="psr-detail-content">

                            {/* Details Header */}
                            <div className="psr-detail-header">

                                <button
                                    type="button"
                                    className="psr-mobile-back"
                                    onClick={closeDetails}
                                >
                                    <ArrowLeft size={18} />
                                    Back to Tickets
                                </button>

                                <div className="psr-detail-title">
                                    <div>
                                        <span>Ticket #{selectedRequest.id}</span>

                                        <h2>{selectedRequest.subject}</h2>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={closeDetails}
                                        className="psr-detail-close"
                                    >
                                        <X size={19} />
                                    </button>
                                </div>

                                <div className="psr-detail-badges">
                                    <span
                                        className={`psr-status ${selectedStatus.className}`}
                                    >
                                        {selectedStatus.label}
                                    </span>

                                    <span
                                        className={`psr-type-badge ${
                                            selectedRequest.request_type === "problem"
                                                ? "psr-type-problem"
                                                : "psr-type-contact"
                                        }`}
                                    >
                                        {formatRequestType(selectedRequest.request_type)}
                                    </span>
                                </div>

                            </div>

                            {/* Ticket Information */}
                            <div className="psr-detail-info">

                                <div>
                                    <span>Category</span>
                                    <strong>
                                        {formatCategory(selectedRequest.category)}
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
                                    <strong className="psr-priority">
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

                            {/* Conversation */}
                            <div className="psr-conversation">

                                <h3>
                                    <MessageSquare size={18} />
                                    Conversation
                                </h3>

                                <div className="psr-message-item psr-provider-message">

                                    <div className="psr-message-avatar">P</div>

                                    <div className="psr-message-body">

                                        <div className="psr-message-heading">
                                            <strong>You</strong>
                                            <span>
                                                {formatDateTime(
                                                    selectedRequest.created_at
                                                )}
                                            </span>
                                        </div>

                                        <div className="psr-message-bubble">
                                            {selectedRequest.message}
                                        </div>

                                        {selectedRequest.attachment && (
                                            <a
                                                href={getStorageUrl(
                                                    selectedRequest.attachment
                                                )}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="psr-attachment-link"
                                            >
                                                <ImageIcon size={16} />
                                                View attached image
                                            </a>
                                        )}

                                    </div>
                                </div>

                                {/* Replies */}
                                {replies.map((reply) => {
                                    const isProvider =
                                        reply.sender_type === "provider";

                                    return (
                                        <div
                                            key={reply.id}
                                            className={`psr-message-item ${
                                                isProvider
                                                    ? "psr-provider-message"
                                                    : "psr-admin-message"
                                            }`}
                                        >
                                            <div
                                                className={`psr-message-avatar ${
                                                    isProvider
                                                        ? ""
                                                        : "psr-admin-avatar"
                                                }`}
                                            >
                                                {isProvider ? "P" : "S"}
                                            </div>

                                            <div className="psr-message-body">

                                                <div className="psr-message-heading">
                                                    <strong>
                                                        {isProvider
                                                            ? "You"
                                                            : reply.sender?.name ||
                                                              "Support Team"}
                                                    </strong>

                                                    <span>
                                                        {formatDateTime(
                                                            reply.created_at
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="psr-message-bubble">
                                                    {reply.message}
                                                </div>

                                                {reply.attachment && (
                                                    <a
                                                        href={getStorageUrl(
                                                            reply.attachment
                                                        )}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="psr-attachment-link"
                                                    >
                                                        <ImageIcon size={16} />
                                                        View attached image
                                                    </a>
                                                )}

                                            </div>
                                        </div>
                                    );
                                })}

                                {replies.length === 0 && (
                                    <div className="psr-no-replies">
                                        No replies yet. Our support team will
                                        respond to your request.
                                    </div>
                                )}

                            </div>

                            {/* Reply Form */}
                            {canReply ? (

                                <form
                                    className="psr-reply-form"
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

                                    <div className="psr-reply-footer">

                                        <div className="psr-reply-tools">

                                            <label className="psr-attach-btn">
                                                <Paperclip size={17} />
                                                Attach Image

                                                <input
                                                    type="file"
                                                    hidden
                                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                                    onChange={handleReplyAttachment}
                                                />
                                            </label>

                                            <span>{replyMessage.length}/5000</span>

                                        </div>

                                        {replyPreview && (
                                            <div className="psr-reply-preview">
                                                <img
                                                    src={replyPreview}
                                                    alt="Reply attachment"
                                                />

                                                <span>{replyAttachment?.name}</span>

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
                                            className="psr-send-btn"
                                            disabled={replyLoading}
                                        >
                                            {replyLoading ? (
                                                <>
                                                    <Loader2
                                                        size={17}
                                                        className="psr-spinning"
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

                                <div className="psr-closed-notice">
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
                                <div className="psr-close-ticket">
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
                .psr-page {
                    min-height: 100%;
                    padding: 25px;
                    background: #f8fafc;
                    color: #1e293b;
                }

                .psr-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 15px;
                    margin-bottom: 25px;
                }

                .psr-header-left {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                .psr-back-btn {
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

                .psr-back-btn:hover {
                    background: #eff6ff;
                    color: #2563eb;
                    border-color: #93c5fd;
                }

                .psr-breadcrumb {
                    font-size: 12px;
                    color: #94a3b8;
                    margin-bottom: 5px;
                }

                .psr-header h1 {
                    font-size: 24px;
                    margin: 0;
                    color: #0f172a;
                    font-weight: 750;
                }

                .psr-header p {
                    font-size: 13px;
                    color: #64748b;
                    margin: 6px 0 0;
                }

                .psr-refresh-btn {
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

                .psr-refresh-btn:hover {
                    border-color: #93c5fd;
                    color: #2563eb;
                }

                .psr-refresh-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .psr-spinning {
                    animation: psr-spin 1s linear infinite;
                }

                @keyframes psr-spin {
                    to { transform: rotate(360deg); }
                }

                .psr-stats {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 15px;
                    margin-bottom: 22px;
                }

                .psr-stat-card {
                    display: flex;
                    align-items: center;
                    gap: 13px;
                    padding: 17px;
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 13px;
                    box-shadow: 0 2px 8px rgba(15,23,42,.025);
                }

                .psr-stat-icon {
                    width: 43px;
                    height: 43px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    border-radius: 11px;
                    flex-shrink: 0;
                }

                .psr-stat-blue {
                    background: #dbeafe;
                    color: #2563eb;
                }

                .psr-stat-sky {
                    background: #e0f2fe;
                    color: #0284c7;
                }

                .psr-stat-green {
                    background: #dcfce7;
                    color: #16a34a;
                }

                .psr-stat-gray {
                    background: #f1f5f9;
                    color: #64748b;
                }

                .psr-stat-card div:last-child {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    min-width: 0;
                }

                .psr-stat-card span {
                    font-size: 11px;
                    color: #64748b;
                }

                .psr-stat-card strong {
                    font-size: 21px;
                    font-weight: 750;
                    color: #1e293b;
                }

                .psr-main {
                    display: grid;
                    grid-template-columns: minmax(350px, .85fr) minmax(0, 1.35fr);
                    gap: 18px;
                    align-items: stretch;
                }

                .psr-list-panel,
                .psr-detail-panel {
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 15px;
                    min-width: 0;
                    box-shadow: 0 3px 12px rgba(15,23,42,.025);
                }

                .psr-list-panel {
                    overflow: hidden;
                }

                .psr-list-heading {
                    padding: 19px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #f1f5f9;
                }

                .psr-list-heading h2 {
                    font-size: 16px;
                    font-weight: 750;
                    margin: 0 0 5px;
                }

                .psr-list-heading p {
                    font-size: 11px;
                    color: #94a3b8;
                    margin: 0;
                }

                .psr-list-heading > svg {
                    color: #2563eb;
                }

                .psr-tabs {
                    display: flex;
                    gap: 4px;
                    padding: 12px 14px 0;
                    border-bottom: 1px solid #f1f5f9;
                    overflow-x: auto;
                }

                .psr-tabs button {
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

                .psr-tabs button.active {
                    color: #2563eb;
                    border-bottom-color: #2563eb;
                }

                .psr-filters {
                    padding: 15px;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    border-bottom: 1px solid #f1f5f9;
                }

                .psr-search {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 0 11px;
                    height: 39px;
                    border: 1px solid #e2e8f0;
                    border-radius: 9px;
                    color: #94a3b8;
                }

                .psr-search:focus-within {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 3px rgba(59,130,246,.08);
                }

                .psr-search input {
                    width: 100%;
                    min-width: 0;
                    border: none;
                    outline: none;
                    font-size: 12px;
                    color: #334155;
                    background: transparent;
                }

                .psr-search input::placeholder {
                    color: #a0aec0;
                }

                .psr-search button {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    cursor: pointer;
                    display: flex;
                }

                .psr-filter-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 9px;
                }

                .psr-filter-row select {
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

                .psr-filter-row select:focus {
                    border-color: #3b82f6;
                }

                .psr-ticket-list {
                    padding: 12px;
                    min-height: 280px;
                    max-height: 680px;
                    overflow-y: auto;
                }

                .psr-ticket-item {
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

                .psr-ticket-item:hover,
                .psr-ticket-item.selected {
                    border-color: #60a5fa;
                    background: #f5f9ff;
                }

                .psr-ticket-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    margin-bottom: 10px;
                }

                .psr-ticket-id {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 11px;
                    font-weight: 700;
                    color: #64748b;
                }

                .psr-status {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    padding: 5px 8px;
                    border-radius: 20px;
                    font-size: 10px;
                    font-weight: 700;
                    white-space: nowrap;
                }

                .psr-status-open {
                    color: #1d4ed8;
                    background: #dbeafe;
                }

                .psr-status-progress {
                    color: #b45309;
                    background: #fef3c7;
                }

                .psr-status-pending {
                    color: #a16207;
                    background: #fef9c3;
                }

                .psr-status-resolved {
                    color: #15803d;
                    background: #dcfce7;
                }

                .psr-status-closed {
                    color: #475569;
                    background: #e2e8f0;
                }

                .psr-status-unknown {
                    color: #475569;
                    background: #f1f5f9;
                }

                .psr-ticket-item h3 {
                    font-size: 13px;
                    font-weight: 700;
                    color: #1e293b;
                    margin: 0 0 7px;
                    line-height: 1.5;
                }

                .psr-ticket-message {
                    font-size: 11px;
                    color: #64748b;
                    margin: 0 0 12px;
                    line-height: 1.6;
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .psr-ticket-meta {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 9px;
                    font-size: 10px;
                    color: #94a3b8;
                    padding-bottom: 11px;
                    border-bottom: 1px solid #f1f5f9;
                }

                .psr-ticket-meta span {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }

                .psr-ticket-bottom {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    padding-top: 10px;
                    color: #94a3b8;
                    font-size: 10px;
                }

                .psr-view-label {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    color: #2563eb;
                    font-weight: 650;
                }

                .psr-loading,
                .psr-empty {
                    min-height: 270px;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    text-align: center;
                    padding: 20px;
                    color: #94a3b8;
                }

                .psr-loading p,
                .psr-empty p {
                    font-size: 12px;
                    line-height: 1.6;
                }

                .psr-empty h3 {
                    color: #334155;
                    font-size: 15px;
                    margin: 13px 0 0;
                }

                .psr-empty button {
                    border: none;
                    border-radius: 8px;
                    background: #2563eb;
                    color: white;
                    padding: 10px 15px;
                    margin-top: 10px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .psr-empty button:hover {
                    background: #1d4ed8;
                }

                .psr-pagination {
                    padding: 13px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 15px;
                    border-top: 1px solid #f1f5f9;
                }

                .psr-pagination button {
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

                .psr-pagination button:disabled {
                    opacity: .4;
                    cursor: not-allowed;
                }

                .psr-pagination span {
                    font-size: 11px;
                    color: #64748b;
                }

                .psr-detail-panel {
                    min-height: 500px;
                    overflow: hidden;
                }

                .psr-detail-placeholder,
                .psr-detail-loading {
                    height: 100%;
                    min-height: 500px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    text-align: center;
                    padding: 25px;
                }

                .psr-detail-placeholder > div {
                    max-width: 260px;
                }

                .psr-detail-placeholder svg {
                    color: #93c5fd;
                }

                .psr-detail-loading svg {
                    color: #2563eb;
                }

                .psr-detail-placeholder h3 {
                    font-size: 16px;
                    color: #334155;
                    margin: 15px 0 8px;
                }

                .psr-detail-placeholder p,
                .psr-detail-loading p {
                    font-size: 12px;
                    line-height: 1.7;
                    color: #94a3b8;
                }

                .psr-detail-content {
                    display: flex;
                    flex-direction: column;
                }

                .psr-detail-header {
                    padding: 20px;
                    border-bottom: 1px solid #f1f5f9;
                }

                .psr-mobile-back {
                    display: none;
                }

                .psr-detail-title {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 10px;
                }

                .psr-detail-title > div > span {
                    font-size: 11px;
                    font-weight: 700;
                    color: #2563eb;
                }

                .psr-detail-title h2 {
                    font-size: 17px;
                    line-height: 1.5;
                    color: #1e293b;
                    margin: 7px 0 0;
                }

                .psr-detail-close {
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
                    flex-shrink: 0;
                }

                .psr-detail-badges {
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                    margin-top: 13px;
                }

                .psr-type-badge {
                    padding: 5px 9px;
                    border-radius: 20px;
                    font-size: 10px;
                    font-weight: 650;
                }

                .psr-type-contact {
                    color: #4338ca;
                    background: #e0e7ff;
                }

                .psr-type-problem {
                    color: #1d4ed8;
                    background: #dbeafe;
                }

                .psr-detail-info {
                    padding: 16px 20px;
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 17px;
                    background: #fafafa;
                    border-bottom: 1px solid #f1f5f9;
                }

                .psr-detail-info > div {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    min-width: 0;
                }

                .psr-detail-info span {
                    font-size: 10px;
                    color: #94a3b8;
                }

                .psr-detail-info strong {
                    font-size: 11px;
                    color: #334155;
                    overflow-wrap: anywhere;
                }

                .psr-priority {
                    text-transform: capitalize;
                }

                .psr-conversation {
                    padding: 20px;
                }

                .psr-conversation > h3,
                .psr-reply-form > h3 {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 14px;
                    font-weight: 700;
                    color: #334155;
                    margin: 0 0 19px;
                }

                .psr-conversation > h3 svg,
                .psr-reply-form > h3 svg {
                    color: #2563eb;
                }

                .psr-message-item {
                    display: flex;
                    align-items: flex-start;
                    gap: 11px;
                    margin-bottom: 19px;
                    min-width: 0;
                }

                .psr-message-avatar {
                    width: 32px;
                    height: 32px;
                    flex-shrink: 0;
                    border-radius: 50%;
                    background: #dbeafe;
                    color: #1d4ed8;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-size: 12px;
                    font-weight: 750;
                }

                .psr-admin-avatar {
                    background: #e0e7ff;
                    color: #4338ca;
                }

                .psr-message-body {
                    min-width: 0;
                    flex: 1;
                }

                .psr-message-heading {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 7px;
                }

                .psr-message-heading strong {
                    font-size: 11px;
                    color: #334155;
                }

                .psr-message-heading span {
                    font-size: 10px;
                    color: #94a3b8;
                }

                .psr-message-bubble {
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

                .psr-admin-message .psr-message-bubble {
                    background: #eff6ff;
                    border-color: #dbeafe;
                }

                .psr-attachment-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    margin-top: 8px;
                    color: #2563eb;
                    font-size: 11px;
                    text-decoration: none;
                }

                .psr-attachment-link:hover {
                    text-decoration: underline;
                }

                .psr-no-replies {
                    margin: 8px 0 0 43px;
                    padding: 12px;
                    border-radius: 8px;
                    background: #f8fafc;
                    color: #94a3b8;
                    font-size: 11px;
                    line-height: 1.6;
                }

                .psr-reply-form {
                    margin: 0 20px 20px;
                    padding: 16px;
                    border: 1px solid #e9edf3;
                    border-radius: 11px;
                    background: #fafafa;
                }

                .psr-reply-form > h3 {
                    margin-bottom: 12px;
                }

                .psr-reply-form textarea {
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

                .psr-reply-form textarea:focus {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 3px rgba(59,130,246,.1);
                }

                .psr-reply-footer {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    margin-top: 12px;
                }

                .psr-reply-tools {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .psr-attach-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 11px;
                    color: #64748b;
                    cursor: pointer;
                }

                .psr-attach-btn:hover {
                    color: #2563eb;
                }

                .psr-reply-tools > span {
                    font-size: 10px;
                    color: #94a3b8;
                }

                .psr-reply-preview {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 7px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                }

                .psr-reply-preview img {
                    width: 35px;
                    height: 35px;
                    object-fit: cover;
                    border-radius: 6px;
                }

                .psr-reply-preview span {
                    flex: 1;
                    font-size: 11px;
                    color: #64748b;
                    overflow-wrap: anywhere;
                }

                .psr-reply-preview button {
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    cursor: pointer;
                }

                .psr-send-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    border: none;
                    border-radius: 8px;
                    padding: 10px 15px;
                    background: #2563eb;
                    color: white;
                    font-size: 11px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .psr-send-btn:hover {
                    background: #1d4ed8;
                }

                .psr-send-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .psr-closed-notice {
                    display: flex;
                    gap: 12px;
                    margin: 0 20px 20px;
                    padding: 14px;
                    background: #f1f5f9;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    color: #64748b;
                }

                .psr-closed-notice > svg {
                    flex-shrink: 0;
                }

                .psr-closed-notice strong {
                    font-size: 12px;
                    color: #475569;
                }

                .psr-closed-notice p {
                    margin: 5px 0 0;
                    font-size: 11px;
                }

                .psr-close-ticket {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    padding: 16px 20px;
                    border-top: 1px solid #f1f5f9;
                    background: #f5f9ff;
                }

                .psr-close-ticket strong {
                    font-size: 12px;
                    color: #334155;
                }

                .psr-close-ticket p {
                    font-size: 10px;
                    color: #94a3b8;
                    margin: 5px 0 0;
                }

                .psr-close-ticket button {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    white-space: nowrap;
                    padding: 9px 12px;
                    border: 1px solid #bfdbfe;
                    background: white;
                    border-radius: 8px;
                    color: #1d4ed8;
                    font-size: 10px;
                    font-weight: 650;
                    cursor: pointer;
                }

                .psr-close-ticket button:hover {
                    background: #eff6ff;
                }

                @media(max-width: 1100px) {
                    .psr-main {
                        grid-template-columns: minmax(300px, .9fr) minmax(0, 1.1fr);
                    }

                    .psr-stats {
                        gap: 10px;
                    }

                    .psr-stat-card {
                        padding: 13px;
                    }
                }

                @media(max-width: 850px) {
                    .psr-main {
                        grid-template-columns: 1fr;
                    }

                    .psr-detail-panel {
                        min-height: 350px;
                    }

                    .psr-detail-placeholder,
                    .psr-detail-loading {
                        min-height: 350px;
                    }
                }

                @media(max-width: 600px) {
                    .psr-page {
                        padding: 15px;
                    }

                    .psr-header h1 {
                        font-size: 20px;
                    }

                    .psr-header p {
                        font-size: 11px;
                    }

                    .psr-refresh-btn {
                        padding: 9px;
                        font-size: 0;
                    }

                    .psr-stats {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }

                    .psr-stat-card {
                        padding: 12px;
                        gap: 9px;
                    }

                    .psr-stat-icon {
                        width: 37px;
                        height: 37px;
                    }

                    .psr-stat-card strong {
                        font-size: 18px;
                    }

                    .psr-stat-card span {
                        font-size: 10px;
                    }

                    .psr-list-hidden-mobile {
                        display: none;
                    }

                    .psr-detail-panel {
                        display: none;
                    }

                    .psr-detail-visible-mobile {
                        display: block;
                    }

                    .psr-mobile-back {
                        display: inline-flex;
                        align-items: center;
                        gap: 7px;
                        border: none;
                        background: transparent;
                        color: #2563eb;
                        font-size: 11px;
                        font-weight: 650;
                        cursor: pointer;
                        margin-bottom: 15px;
                    }

                    .psr-detail-header {
                        padding: 15px;
                    }

                    .psr-detail-title h2 {
                        font-size: 15px;
                    }

                    .psr-detail-close {
                        display: none;
                    }

                    .psr-detail-info {
                        padding: 14px;
                        gap: 13px;
                    }

                    .psr-conversation {
                        padding: 15px;
                    }

                    .psr-reply-form {
                        margin: 0 15px 15px;
                        padding: 13px;
                    }

                    .psr-close-ticket {
                        padding: 14px;
                    }

                    .psr-close-ticket p {
                        max-width: 190px;
                        line-height: 1.5;
                    }
                }

                @media(max-width: 380px) {
                    .psr-stat-card {
                        flex-direction: column;
                        align-items: flex-start;
                    }

                    .psr-close-ticket {
                        align-items: flex-start;
                        flex-direction: column;
                    }
                }
            `}</style>
        </div>
    );
}

export default ProviderSupportRequests;