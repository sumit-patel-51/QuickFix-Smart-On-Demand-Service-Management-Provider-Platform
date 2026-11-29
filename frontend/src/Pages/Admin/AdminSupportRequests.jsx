
import React, { useEffect, useCallback, useState } from "react";
import api from "../../api/axios";
import Swal from "sweetalert2";

import {
    Search,
    RefreshCw,
    MessageSquare,
    Clock,
    CheckCircle,
    AlertCircle,
    Users,
    UserRound,
    Building2,
    Eye,
    Send,
    Paperclip,
    X,
    ChevronLeft,
    ChevronRight,
    Filter,
    ArrowUpDown,
    Loader2,
    CalendarDays,
    Mail,
    Phone,
    FileText,
    ShieldCheck,
    CircleDot,
    RotateCcw,
    UserCheck,
    AlertTriangle,
    Download,
} from "lucide-react";

const initialStats = {
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0,
    customers: 0,
    providers: 0,
    urgent: 0,
};

const statusOptions = [
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In Progress" },
    { value: "resolved", label: "Resolved" },
    { value: "closed", label: "Closed" },
];

const priorityOptions = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "urgent", label: "Urgent" },
];

const statusStyle = {
    open: "bg-blue-50 text-blue-700 border-blue-200",
    in_progress: "bg-amber-50 text-amber-700 border-amber-200",
    resolved: "bg-green-50 text-green-700 border-green-200",
    closed: "bg-gray-100 text-gray-600 border-gray-200",
};

const priorityStyle = {
    low: "bg-gray-100 text-gray-600",
    medium: "bg-blue-50 text-blue-700",
    high: "bg-orange-50 text-orange-700",
    urgent: "bg-red-50 text-red-700",
};

const formatLabel = (value) => {
    if (!value) return "N/A";

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getAttachmentUrl = (path) => {
    if (!path) return null;

    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    const baseURL = api.defaults.baseURL || "";
    const origin = baseURL.replace(/\/api\/?$/, "");

    return `${origin}/storage/${path.replace(/^\/+/, "")}`;
};

function AdminSupportRequests() {
    const [tickets, setTickets] = useState([]);
    const [stats, setStats] = useState(initialStats);
    const [admins, setAdmins] = useState([]);

    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [requesterType, setRequesterType] = useState("all");
    const [requestType, setRequestType] = useState("all");
    const [priority, setPriority] = useState("all");
    const [status, setStatus] = useState("all");

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10,
    });

    const [selectedTicket, setSelectedTicket] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [replyMessage, setReplyMessage] = useState("");
    const [replyAttachment, setReplyAttachment] = useState(null);
    const [sendingReply, setSendingReply] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [updating, setUpdating] = useState(false);

    const fetchStats = useCallback(async () => {
        try {
            setStatsLoading(true);

            const response = await api.get("/admin/support/stats");

            if (response.data.success) {
                setStats({
                    ...initialStats,
                    ...response.data.data,
                });
            }
        } catch (error) {
            console.error("Support stats error:", error);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    const fetchAdmins = useCallback(async () => {
        try {
            const response = await api.get("/admin/support/admins");

            setAdmins(response.data.data || []);
        } catch (error) {
            console.error("Admin list error:", error);
        }
    }, []);

    const fetchTickets = useCallback(async (page = 1) => {
        try {
            setLoading(true);

            const params = {
                page,
                per_page: 10,
            };

            if (search.trim()) params.search = search.trim();
            if (requesterType !== "all") {
                params.requester_type = requesterType;
            }
            if (requestType !== "all") {
                params.request_type = requestType;
            }
            if (priority !== "all") params.priority = priority;
            if (status !== "all") params.status = status;

            const response = await api.get(
                "/admin/support/requests",
                { params }
            );

            const result = response.data.data;

            setTickets(result.data || []);

            setPagination({
                current_page: result.current_page || 1,
                last_page: result.last_page || 1,
                total: result.total || 0,
                per_page: result.per_page || 10,
            });
        } catch (error) {
            console.error("Support tickets error:", error);

            Swal.fire(
                "Error",
                error.response?.data?.message ||
                    "Unable to load support requests.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    }, [search, requesterType, requestType, priority, status]);

    useEffect(() => {
        fetchStats();
        fetchAdmins();
    }, [fetchStats, fetchAdmins]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTickets(1);
        }, 350);

        return () => clearTimeout(timer);
    }, [
        search,
        requesterType,
        requestType,
        priority,
        status,
        fetchTickets,
    ]);

    const refreshAll = () => {
        fetchTickets(pagination.current_page);
        fetchStats();
        fetchAdmins();
    };

    const handleExportCSV = async () => {
    try {
        setExporting(true);

        const params = {};

        if (search.trim()) {
            params.search = search.trim();
        }

        if (requesterType !== "all") {
            params.requester_type = requesterType;
        }

        if (requestType !== "all") {
            params.request_type = requestType;
        }

        if (priority !== "all") {
            params.priority = priority;
        }

        if (status !== "all") {
            params.status = status;
        }

        const response = await api.get(
            "/admin/support/requests/export",
            {
                params,
                responseType: "blob",
            }
        );

        const blob = new Blob(
            [response.data],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.setAttribute(
            "download",
            `support-requests-${new Date().toISOString().slice(0, 10)}.csv`
        );

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.URL.revokeObjectURL(url);

        Swal.fire({
            icon: "success",
            title: "Export Successful",
            text: "Support requests CSV downloaded successfully.",
            timer: 1800,
            showConfirmButton: false,
        });
    } catch (error) {
        console.error("Support CSV export error:", error);

        Swal.fire(
            "Export Failed",
            "Unable to export support requests. Please try again.",
            "error"
        );
    } finally {
        setExporting(false);
    }
};

    const openTicket = async (id) => {
        try {
            setShowDetails(true);
            setDetailsLoading(true);
            setSelectedTicket(null);
            setReplyMessage("");
            setReplyAttachment(null);

            const response = await api.get(
                `/admin/support/requests/${id}`
            );

            setSelectedTicket(response.data.data);
        } catch (error) {
            setShowDetails(false);

            Swal.fire(
                "Error",
                error.response?.data?.message ||
                    "Unable to load ticket details.",
                "error"
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    const updateTicketField = async (field, value) => {
        if (!selectedTicket || updating) return;

        const endpoint =
            field === "status"
                ? `/admin/support/requests/${selectedTicket.id}/status`
                : field === "priority"
                    ? `/admin/support/requests/${selectedTicket.id}/priority`
                    : `/admin/support/requests/${selectedTicket.id}/assign`;

        const payload =
            field === "status"
                ? { status: value }
                : field === "priority"
                    ? { priority: value }
                    : { assigned_admin_id: value || null };

        try {
            setUpdating(true);

            await api.patch(endpoint, payload);

            setSelectedTicket((previous) => ({
                ...previous,
                [field === "assign" ? "assigned_admin_id" : field]: value || null,
                ...(field === "assign"
                    ? {
                        assigned_admin: admins.find(
                            (admin) => String(admin.id) === String(value)
                        ) || null,
                    }
                    : {}),
            }));

            await fetchTickets(pagination.current_page);
            await fetchStats();

            Swal.fire({
                icon: "success",
                title: "Updated Successfully",
                text: `Ticket ${field} updated successfully.`,
                timer: 1400,
                showConfirmButton: false,
            });
        } catch (error) {
            Swal.fire(
                "Error",
                error.response?.data?.message ||
                    `Unable to update ${field}.`,
                "error"
            );
        } finally {
            setUpdating(false);
        }
    };

    const sendReply = async (event) => {
        event.preventDefault();

        if (!selectedTicket || !replyMessage.trim()) {
            return;
        }

        try {
            setSendingReply(true);

            const formData = new FormData();

            formData.append("message", replyMessage.trim());

            if (replyAttachment) {
                formData.append("attachment", replyAttachment);
            }

            const response = await api.post(
                `/admin/support/requests/${selectedTicket.id}/reply`,
                formData
            );

            const newReply = response.data.data;

            setSelectedTicket((previous) => ({
                ...previous,
                replies: [...(previous.replies || []), newReply],
                status:
                    previous.status === "open"
                        ? "in_progress"
                        : previous.status,
            }));

            setReplyMessage("");
            setReplyAttachment(null);

            await fetchTickets(pagination.current_page);
            await fetchStats();

            Swal.fire({
                icon: "success",
                title: "Reply Sent",
                text: "Your reply has been sent successfully.",
                timer: 1500,
                showConfirmButton: false,
            });
        } catch (error) {
            Swal.fire(
                "Error",
                error.response?.data?.message ||
                    "Unable to send reply.",
                "error"
            );
        } finally {
            setSendingReply(false);
        }
    };

    const clearFilters = () => {
        setSearch("");
        setRequesterType("all");
        setRequestType("all");
        setPriority("all");
        setStatus("all");
    };

    const hasFilters =
        search ||
        requesterType !== "all" ||
        requestType !== "all" ||
        priority !== "all" ||
        status !== "all";

    const statCards = [
        {
            title: "Total Tickets",
            value: stats.total,
            icon: MessageSquare,
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Open",
            value: stats.open,
            icon: AlertCircle,
            color: "bg-indigo-50 text-indigo-600",
        },
        {
            title: "In Progress",
            value: stats.in_progress,
            icon: Clock,
            color: "bg-amber-50 text-amber-600",
        },
        {
            title: "Resolved",
            value: stats.resolved,
            icon: CheckCircle,
            color: "bg-green-50 text-green-600",
        },
        {
            title: "Customers",
            value: stats.customers,
            icon: Users,
            color: "bg-purple-50 text-purple-600",
        },
        {
            title: "Providers",
            value: stats.providers,
            icon: Building2,
            color: "bg-cyan-50 text-cyan-600",
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

            {/* Page Header */}
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
                        Support Requests
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage customer and service provider support tickets.
                    </p>
                </div>

               <div className="flex flex-col gap-2 sm:flex-row sm:items-center">

    <button
        onClick={handleExportCSV}
        disabled={exporting || pagination.total === 0}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
        {exporting ? (
            <Loader2 size={17} className="animate-spin" />
        ) : (
            <Download size={17} />
        )}

        {exporting ? "Exporting..." : "Export CSV"}
    </button>

    <button
        onClick={refreshAll}
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
    >
        <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
        />
        Refresh
    </button>

</div>
            </div>

            {/* Statistics */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
                {statCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        {card.title}
                                    </p>

                                    <h3 className="mt-2 text-2xl font-bold text-gray-800">
                                        {statsLoading ? "..." : card.value}
                                    </h3>
                                </div>

                                <div className={`rounded-xl p-3 ${card.color}`}>
                                    <Icon size={22} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Urgent Ticket Notice */}
            <div className="mb-6 flex flex-col gap-2 rounded-xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-red-100 p-2 text-red-600">
                        <AlertTriangle size={20} />
                    </div>

                    <div>
                        <p className="font-semibold text-red-800">
                            Urgent Tickets
                        </p>

                        <p className="text-sm text-red-600">
                            Tickets requiring immediate attention.
                        </p>
                    </div>
                </div>

                <span className="text-2xl font-bold text-red-700">
                    {statsLoading ? "..." : stats.urgent}
                </span>
            </div>

            {/* Filters */}
            <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Filter size={19} className="text-gray-500" />
                        <h2 className="font-semibold text-gray-800">
                            Filters & Search
                        </h2>
                    </div>

                    {hasFilters && (
                        <button
                            onClick={clearFilters}
                            className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                        >
                            <RotateCcw size={14} />
                            Clear Filters
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">

                    <div className="relative xl:col-span-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search ID, subject, name..."
                            className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <select
                        value={requesterType}
                        onChange={(e) => setRequesterType(e.target.value)}
                        className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="all">All Requesters</option>
                        <option value="customer">Customers</option>
                        <option value="provider">Providers</option>
                    </select>

                    <select
                        value={requestType}
                        onChange={(e) => setRequestType(e.target.value)}
                        className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="all">All Request Types</option>
                        <option value="contact">Contact Support</option>
                        <option value="problem">Report Problem</option>
                    </select>

                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="all">All Priorities</option>
                        {priorityOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="all">All Statuses</option>
                        {statusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Ticket Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold text-gray-800">
                            All Support Tickets
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                            {pagination.total} tickets found
                        </p>
                    </div>

                    <span className="text-xs font-medium text-gray-500">
                        Page {pagination.current_page} of {pagination.last_page}
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <Loader2
                            size={32}
                            className="animate-spin text-blue-600"
                        />
                    </div>
                ) : tickets.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                        <div className="mb-3 rounded-full bg-gray-100 p-4 text-gray-400">
                            <MessageSquare size={30} />
                        </div>

                        <h3 className="font-semibold text-gray-700">
                            No Support Tickets Found
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4">Ticket ID</th>
                                        <th className="px-5 py-4">Requester</th>
                                        <th className="px-5 py-4">Subject</th>
                                        <th className="px-5 py-4">Type</th>
                                        <th className="px-5 py-4">Priority</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Assigned To</th>
                                        <th className="px-5 py-4">Created</th>
                                        <th className="px-5 py-4 text-right">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {tickets.map((ticket) => (
                                        <tr
                                            key={ticket.id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <span className="font-bold text-blue-600">
                                                    #{ticket.id}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                                                        {ticket.user?.name?.charAt(0)?.toUpperCase() || "U"}
                                                    </div>

                                                    <div>
                                                        <p className="whitespace-nowrap text-sm font-semibold text-gray-800">
                                                            {ticket.user?.name || "Unknown"}
                                                        </p>

                                                        <p className="text-xs text-gray-500">
                                                            {formatLabel(ticket.requester_type)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="max-w-52 px-5 py-4">
                                                <p className="truncate text-sm font-medium text-gray-800">
                                                    {ticket.subject}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {formatLabel(ticket.category)}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="whitespace-nowrap text-sm text-gray-600">
                                                    {formatLabel(ticket.request_type)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyle[ticket.priority] || priorityStyle.medium}`}>
                                                    {formatLabel(ticket.priority)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle[ticket.status] || statusStyle.open}`}>
                                                    {formatLabel(ticket.status)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="whitespace-nowrap text-sm text-gray-600">
                                                    {ticket.assigned_admin?.name || "Unassigned"}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                                                {formatDate(ticket.created_at)}
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <button
                                                    onClick={() => openTicket(ticket.id)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                                                >
                                                    <Eye size={15} />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="grid gap-3 p-4 lg:hidden">
                            {tickets.map((ticket) => (
                                <div
                                    key={ticket.id}
                                    className="rounded-xl border border-gray-200 p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="font-bold text-blue-600">
                                                #{ticket.id}
                                            </span>

                                            <h3 className="mt-1 font-semibold text-gray-800">
                                                {ticket.subject}
                                            </h3>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {ticket.user?.name || "Unknown"} · {formatLabel(ticket.requester_type)}
                                            </p>
                                        </div>

                                        <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${priorityStyle[ticket.priority] || priorityStyle.medium}`}>
                                            {formatLabel(ticket.priority)}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle[ticket.status] || statusStyle.open}`}>
                                            {formatLabel(ticket.status)}
                                        </span>

                                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                                            {formatLabel(ticket.request_type)}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                                        <span className="text-xs text-gray-500">
                                            {formatDate(ticket.created_at)}
                                        </span>

                                        <button
                                            onClick={() => openTicket(ticket.id)}
                                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600"
                                        >
                                            <Eye size={15} />
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* Pagination */}
                {!loading && pagination.total > 0 && (
                    <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-gray-500">
                            Showing{" "}
                            {((pagination.current_page - 1) * pagination.per_page) + 1}
                            {" "}to{" "}
                            {Math.min(
                                pagination.current_page * pagination.per_page,
                                pagination.total
                            )}
                            {" "}of {pagination.total} tickets
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                disabled={pagination.current_page <= 1}
                                onClick={() => fetchTickets(pagination.current_page - 1)}
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <span className="px-2 text-sm font-semibold text-gray-700">
                                {pagination.current_page} / {pagination.last_page}
                            </span>

                            <button
                                disabled={pagination.current_page >= pagination.last_page}
                                onClick={() => fetchTickets(pagination.current_page + 1)}
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Ticket Details Modal */}
            {showDetails && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
                    <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    Ticket Details
                                    {selectedTicket && (
                                        <span className="ml-2 text-blue-600">
                                            #{selectedTicket.id}
                                        </span>
                                    )}
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Support request and conversation history
                                </p>
                            </div>

                            <button
                                onClick={() => setShowDetails(false)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {detailsLoading ? (
                            <div className="flex min-h-96 items-center justify-center">
                                <Loader2
                                    size={32}
                                    className="animate-spin text-blue-600"
                                />
                            </div>
                        ) : selectedTicket ? (
                            <div className="overflow-y-auto p-5 sm:p-6">

                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                                    {/* Main Ticket Details */}
                                    <div className="space-y-5 lg:col-span-2">

                                        <div>
                                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle[selectedTicket.status] || statusStyle.open}`}>
                                                    {formatLabel(selectedTicket.status)}
                                                </span>

                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyle[selectedTicket.priority] || priorityStyle.medium}`}>
                                                    {formatLabel(selectedTicket.priority)} Priority
                                                </span>

                                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                                                    {formatLabel(selectedTicket.request_type)}
                                                </span>
                                            </div>

                                            <h3 className="text-xl font-bold text-gray-800">
                                                {selectedTicket.subject}
                                            </h3>

                                            <p className="mt-2 text-sm text-gray-500">
                                                Ticket #{selectedTicket.id} · Created {formatDate(selectedTicket.created_at)}
                                            </p>
                                        </div>

                                        {/* Request Message */}
                                        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <h4 className="font-semibold text-gray-800">
                                                    Original Message
                                                </h4>

                                                <span className="text-xs text-gray-500">
                                                    {formatDate(selectedTicket.created_at)}
                                                </span>
                                            </div>

                                            <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                                                {selectedTicket.message}
                                            </p>

                                            {selectedTicket.attachment && (
                                                <a
                                                    href={getAttachmentUrl(selectedTicket.attachment)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                                                >
                                                    <Paperclip size={16} />
                                                    View Original Attachment
                                                </a>
                                            )}
                                        </div>

                                        {/* Conversation */}
                                        <div>
                                            <div className="mb-4 flex items-center justify-between">
                                                <h4 className="flex items-center gap-2 font-semibold text-gray-800">
                                                    <MessageSquare size={18} />
                                                    Conversation History
                                                </h4>

                                                <span className="text-xs text-gray-500">
                                                    {selectedTicket.replies?.length || 0} replies
                                                </span>
                                            </div>

                                            <div className="space-y-4">
                                                {selectedTicket.replies?.length > 0 ? (
                                                    selectedTicket.replies.map((reply) => {
                                                        const isAdmin = reply.sender_type === "admin";

                                                        return (
                                                            <div
                                                                key={reply.id}
                                                                className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                                                            >
                                                                <div className={`w-full max-w-[90%] rounded-xl border p-4 sm:max-w-[80%] ${
                                                                    isAdmin
                                                                        ? "border-blue-100 bg-blue-50"
                                                                        : "border-gray-200 bg-white"
                                                                }`}>
                                                                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="text-sm font-semibold text-gray-800">
                                                                                {reply.sender?.name || formatLabel(reply.sender_type)}
                                                                            </span>

                                                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                                                isAdmin
                                                                                    ? "bg-blue-100 text-blue-700"
                                                                                    : "bg-gray-100 text-gray-600"
                                                                            }`}>
                                                                                {formatLabel(reply.sender_type)}
                                                                            </span>
                                                                        </div>

                                                                        <span className="text-[11px] text-gray-500">
                                                                            {formatDate(reply.created_at)}
                                                                        </span>
                                                                    </div>

                                                                    <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                                                                        {reply.message}
                                                                    </p>

                                                                    {reply.attachment && (
                                                                        <a
                                                                            href={getAttachmentUrl(reply.attachment)}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                                                                        >
                                                                            <Paperclip size={14} />
                                                                            View Attachment
                                                                        </a>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center">
                                                        <MessageSquare
                                                            size={25}
                                                            className="mx-auto mb-2 text-gray-400"
                                                        />

                                                        <p className="text-sm text-gray-500">
                                                            No replies yet.
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Reply Form */}
                                        {!["resolved", "closed"].includes(selectedTicket.status) ? (
                                            <form
                                                onSubmit={sendReply}
                                                className="rounded-xl border border-blue-100 bg-blue-50/50 p-4"
                                            >
                                                <h4 className="mb-3 font-semibold text-gray-800">
                                                    Reply to Requester
                                                </h4>

                                                <textarea
                                                    value={replyMessage}
                                                    onChange={(e) => setReplyMessage(e.target.value)}
                                                    rows={4}
                                                    maxLength={5000}
                                                    placeholder="Write your reply here..."
                                                    required
                                                    className="w-full resize-y rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                                />

                                                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                                                        <Paperclip size={16} />

                                                        {replyAttachment
                                                            ? replyAttachment.name
                                                            : "Attach File"}

                                                        <input
                                                            type="file"
                                                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                                                            className="hidden"
                                                            onChange={(e) => setReplyAttachment(e.target.files?.[0] || null)}
                                                        />
                                                    </label>

                                                    <button
                                                        type="submit"
                                                        disabled={sendingReply || !replyMessage.trim()}
                                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                                    >
                                                        {sendingReply ? (
                                                            <Loader2 size={16} className="animate-spin" />
                                                        ) : (
                                                            <Send size={16} />
                                                        )}
                                                        Send Reply
                                                    </button>
                                                </div>

                                                {replyAttachment && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setReplyAttachment(null)}
                                                        className="mt-2 text-xs font-semibold text-red-600 hover:underline"
                                                    >
                                                        Remove attachment
                                                    </button>
                                                )}
                                            </form>
                                        ) : (
                                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                                This ticket is {selectedTicket.status}. Reopen it to send another reply.
                                            </div>
                                        )}
                                    </div>

                                    {/* Sidebar Controls */}
                                    <div className="space-y-5">

                                        {/* Requester Information */}
                                        <div className="rounded-xl border border-gray-200 p-4">
                                            <h4 className="mb-4 font-semibold text-gray-800">
                                                Requester Information
                                            </h4>

                                            <div className="mb-4 flex items-center gap-3">
                                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-lg font-bold text-blue-600">
                                                    {selectedTicket.user?.name?.charAt(0)?.toUpperCase() || "U"}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-gray-800">
                                                        {selectedTicket.user?.name || "Unknown"}
                                                    </p>

                                                    <span className="text-xs text-gray-500">
                                                        {formatLabel(selectedTicket.requester_type)}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="space-y-3 text-sm">
                                                <div className="flex items-start gap-2 text-gray-600">
                                                    <Mail size={16} className="mt-0.5 shrink-0" />
                                                    <span className="break-all">
                                                        {selectedTicket.user?.email || "No email"}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone size={16} />
                                                    {selectedTicket.user?.phone || "No phone"}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Manage Ticket */}
                                        <div className="rounded-xl border border-gray-200 p-4">
                                            <h4 className="mb-4 font-semibold text-gray-800">
                                                Manage Ticket
                                            </h4>

                                            <div className="space-y-4">

                                                <div>
                                                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                        Status
                                                    </label>

                                                    <select
                                                        value={selectedTicket.status}
                                                        disabled={updating}
                                                        onChange={(e) => updateTicketField("status", e.target.value)}
                                                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:opacity-60"
                                                    >
                                                        {statusOptions.map((option) => (
                                                            <option
                                                                key={option.value}
                                                                value={option.value}
                                                            >
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div>
                                                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                        Priority
                                                    </label>

                                                    <select
                                                        value={selectedTicket.priority}
                                                        disabled={updating}
                                                        onChange={(e) => updateTicketField("priority", e.target.value)}
                                                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:opacity-60"
                                                    >
                                                        {priorityOptions.map((option) => (
                                                            <option
                                                                key={option.value}
                                                                value={option.value}
                                                            >
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div>
                                                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                        Assign Admin
                                                    </label>

                                                    <select
                                                        value={selectedTicket.assigned_admin_id || ""}
                                                        disabled={updating}
                                                        onChange={(e) => updateTicketField("assign", e.target.value)}
                                                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:opacity-60"
                                                    >
                                                        <option value="">
                                                            Unassigned
                                                        </option>

                                                        {admins.map((admin) => (
                                                            <option
                                                                key={admin.id}
                                                                value={admin.id}
                                                            >
                                                                {admin.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {updating && (
                                                    <p className="flex items-center gap-2 text-xs text-blue-600">
                                                        <Loader2 size={14} className="animate-spin" />
                                                        Updating ticket...
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Additional Information */}
                                        <div className="rounded-xl border border-gray-200 p-4">
                                            <h4 className="mb-4 font-semibold text-gray-800">
                                                Additional Information
                                            </h4>

                                            <div className="space-y-3 text-sm">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-gray-500">Category</span>
                                                    <span className="text-right font-medium text-gray-800">
                                                        {formatLabel(selectedTicket.category)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-gray-500">Request Type</span>
                                                    <span className="text-right font-medium text-gray-800">
                                                        {formatLabel(selectedTicket.request_type)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-gray-500">Service Request</span>
                                                    <span className="font-medium text-gray-800">
                                                        {selectedTicket.service_request_id
                                                            ? `#${selectedTicket.service_request_id}`
                                                            : "N/A"}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-gray-500">Assigned Admin</span>
                                                    <span className="text-right font-medium text-gray-800">
                                                        {selectedTicket.assigned_admin?.name || "Unassigned"}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-gray-500">Last Updated</span>
                                                    <span className="text-right text-xs font-medium text-gray-700">
                                                        {formatDate(selectedTicket.updated_at)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminSupportRequests;
