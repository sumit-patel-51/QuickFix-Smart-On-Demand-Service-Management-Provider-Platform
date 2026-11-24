
import React, { useEffect, useState, useCallback } from "react";
import api from "../../api/axios";
import Swal from "sweetalert2";

import {
    HelpCircle,
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    Eye,
    CheckCircle,
    XCircle,
    Users,
    UserRound,
    ChevronLeft,
    ChevronRight,
    X,
    Loader2,
    Filter,
    MessageSquare,
    BookOpen,
} from "lucide-react";

const initialForm = {
    category: "",
    question: "",
    answer: "",
    audience: "both",
    is_active: true,
    sort_order: 0,
};

function AdminFAQs() {
    const [faqs, setFaqs] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        customer: 0,
        provider: 0,
    });

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [audience, setAudience] = useState("all");
    const [status, setStatus] = useState("all");

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 10,
    });

    const [showModal, setShowModal] = useState(false);
    const [editingFaq, setEditingFaq] = useState(null);
    const [viewFaq, setViewFaq] = useState(null);
    const [form, setForm] = useState(initialForm);

    const fetchStats = useCallback(async () => {
        try {
            const response = await api.get("/admin/faqs/stats");
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error("FAQ stats error:", error);
        }
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            const response = await api.get("/admin/faqs/categories");
            if (response.data.success) {
                setCategories(response.data.data || []);
            }
        } catch (error) {
            console.error("FAQ categories error:", error);
        }
    }, []);

    const fetchFaqs = useCallback(async (page = 1) => {
        setLoading(true);

        try {
            const response = await api.get("/admin/faqs", {
                params: {
                    page,
                    per_page: pagination.per_page,
                    search: search || undefined,
                    category: category !== "all" ? category : undefined,
                    audience: audience !== "all" ? audience : undefined,
                    status: status !== "all" ? status : undefined,
                },
            });

            if (response.data.success) {
                const result = response.data.data;

                setFaqs(result.data || []);
                setPagination({
                    current_page: result.current_page,
                    last_page: result.last_page,
                    total: result.total,
                    per_page: result.per_page,
                });
            }
        } catch (error) {
            console.error("FAQ loading error:", error);

            Swal.fire({
                icon: "error",
                title: "Unable to Load FAQs",
                text: error.response?.data?.message || "Something went wrong.",
            });
        } finally {
            setLoading(false);
        }
    }, [search, category, audience, status, pagination.per_page]);

    useEffect(() => {
        fetchFaqs(1);
    }, [fetchFaqs]);

    useEffect(() => {
        fetchStats();
        fetchCategories();
    }, [fetchStats, fetchCategories]);

    const refreshData = () => {
        fetchFaqs(pagination.current_page);
        fetchStats();
        fetchCategories();
    };

    const openAddModal = () => {
        setEditingFaq(null);
        setForm(initialForm);
        setShowModal(true);
    };

    const openEditModal = (faq) => {
        setEditingFaq(faq);
        setForm({
            category: faq.category || "",
            question: faq.question || "",
            answer: faq.answer || "",
            audience: faq.audience || "both",
            is_active: Boolean(faq.is_active),
            sort_order: faq.sort_order ?? 0,
        });
        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;
        setShowModal(false);
        setEditingFaq(null);
        setForm(initialForm);
    };

    const handleFormChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox"
                ? checked
                : name === "sort_order"
                    ? value
                    : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.category.trim() || !form.question.trim() || !form.answer.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Required Fields",
                text: "Please fill in category, question and answer.",
            });
            return;
        }

        setSaving(true);

        try {
            const payload = {
                ...form,
                category: form.category.trim(),
                question: form.question.trim(),
                answer: form.answer.trim(),
                sort_order: Number(form.sort_order) || 0,
            };

            if (editingFaq) {
                await api.put(`/admin/faqs/${editingFaq.id}`, payload);
            } else {
                await api.post("/admin/faqs", payload);
            }

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: editingFaq
                    ? "FAQ updated successfully."
                    : "FAQ created successfully.",
                timer: 1500,
                showConfirmButton: false,
            });

            setShowModal(false);
            setEditingFaq(null);
            setForm(initialForm);

            fetchFaqs(editingFaq ? pagination.current_page : 1);
            fetchStats();
            fetchCategories();
        } catch (error) {
            const errors = error.response?.data?.errors;
            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            Swal.fire({
                icon: "error",
                title: "Unable to Save FAQ",
                text:
                    firstError ||
                    error.response?.data?.message ||
                    "Something went wrong.",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (faq) => {
        const result = await Swal.fire({
            title: faq.is_active ? "Deactivate FAQ?" : "Activate FAQ?",
            text: faq.is_active
                ? "This FAQ will no longer be visible to customers/providers."
                : "This FAQ will become visible according to its audience.",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, continue",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#2563eb",
        });

        if (!result.isConfirmed) return;

        try {
            await api.patch(`/admin/faqs/${faq.id}/toggle-status`);

            Swal.fire({
                icon: "success",
                title: "Status Updated",
                timer: 1200,
                showConfirmButton: false,
            });

            fetchFaqs(pagination.current_page);
            fetchStats();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Update Failed",
                text: error.response?.data?.message || "Unable to update status.",
            });
        }
    };

    const handleDelete = async (faq) => {
        const result = await Swal.fire({
            title: "Delete FAQ?",
            text: "This FAQ will be permanently deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            confirmButtonText: "Yes, delete it",
            cancelButtonText: "Cancel",
        });

        if (!result.isConfirmed) return;

        try {
            await api.delete(`/admin/faqs/${faq.id}`);

            Swal.fire({
                icon: "success",
                title: "Deleted",
                text: "FAQ deleted successfully.",
                timer: 1300,
                showConfirmButton: false,
            });

            const nextPage =
                faqs.length === 1 && pagination.current_page > 1
                    ? pagination.current_page - 1
                    : pagination.current_page;

            fetchFaqs(nextPage);
            fetchStats();
            fetchCategories();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: error.response?.data?.message || "Unable to delete FAQ.",
            });
        }
    };

    const audienceBadge = (value) => {
        const styles = {
            customer: "bg-blue-50 text-blue-700",
            provider: "bg-purple-50 text-purple-700",
            both: "bg-indigo-50 text-indigo-700",
        };

        return (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${styles[value] || "bg-gray-100 text-gray-700"}`}>
                {value || "both"}
            </span>
        );
    };

    const statusBadge = (active) => (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            active
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
        }`}>
            {active ? <CheckCircle size={13} /> : <XCircle size={13} />}
            {active ? "Active" : "Inactive"}
        </span>
    );

    const statCards = [
        {
            title: "Total FAQs",
            value: stats.total,
            icon: HelpCircle,
            color: "blue",
        },
        {
            title: "Active FAQs",
            value: stats.active,
            icon: CheckCircle,
            color: "green",
        },
        {
            title: "Inactive FAQs",
            value: stats.inactive,
            icon: XCircle,
            color: "red",
        },
        {
            title: "Customers / Providers",
            value: `${stats.customer} / ${stats.provider}`,
            icon: Users,
            color: "purple",
        },
    ];

    const colorStyles = {
        blue: "bg-blue-50 text-blue-600",
        green: "bg-green-50 text-green-600",
        red: "bg-red-50 text-red-600",
        purple: "bg-purple-50 text-purple-600",
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                            <HelpCircle size={25} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">
                                FAQ Management
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Manage frequently asked questions for customers and providers.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={refreshData}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        onClick={openAddModal}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm transition"
                    >
                        <Plus size={18} />
                        Add FAQ
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                {statCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">
                                        {item.title}
                                    </p>
                                    <h2 className="text-2xl font-bold text-gray-800 mt-2">
                                        {item.value}
                                    </h2>
                                </div>

                                <div className={`p-3 rounded-xl ${colorStyles[item.color]}`}>
                                    <Icon size={23} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 mb-6">
                <div className="flex items-center gap-2 mb-4 text-gray-700 font-semibold">
                    <Filter size={17} />
                    Search & Filters
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search question, answer..."
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="all">All Categories</option>
                        {categories.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    <select
                        value={audience}
                        onChange={(e) => setAudience(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="all">All Audiences</option>
                        <option value="customer">Customer</option>
                        <option value="provider">Provider</option>
                        <option value="both">Both</option>
                    </select>

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
            </div>

            {/* FAQ Table */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                    <div>
                        <h2 className="font-bold text-gray-800 text-lg">
                            All FAQs
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            {pagination.total} records found
                        </p>
                    </div>

                    <BookOpen className="text-gray-400" size={22} />
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-16 text-gray-500 gap-2">
                        <Loader2 className="animate-spin" size={22} />
                        Loading FAQs...
                    </div>
                ) : faqs.length === 0 ? (
                    <div className="text-center py-16 px-4">
                        <HelpCircle size={42} className="mx-auto text-gray-300 mb-3" />
                        <h3 className="text-gray-700 font-semibold">
                            No FAQs Found
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                            Try changing your filters or add a new FAQ.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                                    <tr>
                                        <th className="px-5 py-4">Question</th>
                                        <th className="px-5 py-4">Category</th>
                                        <th className="px-5 py-4">Audience</th>
                                        <th className="px-5 py-4">Order</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Created By</th>
                                        <th className="px-5 py-4 text-center">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {faqs.map((faq) => (
                                        <tr key={faq.id} className="hover:bg-gray-50 transition">
                                            <td className="px-5 py-4 max-w-sm">
                                                <p className="font-semibold text-gray-800 line-clamp-2">
                                                    {faq.question}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                                                    {faq.answer}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="text-sm text-gray-700">
                                                    {faq.category}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                {audienceBadge(faq.audience)}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {faq.sort_order}
                                            </td>

                                            <td className="px-5 py-4">
                                                {statusBadge(faq.is_active)}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-600">
                                                {faq.creator?.name || "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-center gap-1">
                                                    <button
                                                        onClick={() => setViewFaq(faq)}
                                                        title="View"
                                                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() => openEditModal(faq)}
                                                        title="Edit"
                                                        className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleToggleStatus(faq)}
                                                        title="Toggle status"
                                                        className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                                                    >
                                                        {faq.is_active
                                                            ? <XCircle size={17} />
                                                            : <CheckCircle size={17} />
                                                        }
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(faq)}
                                                        title="Delete"
                                                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="lg:hidden divide-y divide-gray-100">
                            {faqs.map((faq) => (
                                <div key={faq.id} className="p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-gray-800">
                                                {faq.question}
                                            </h3>
                                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                                {faq.answer}
                                            </p>
                                        </div>
                                        {statusBadge(faq.is_active)}
                                    </div>

                                    <div className="flex flex-wrap gap-2 mt-3">
                                        <span className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
                                            {faq.category}
                                        </span>
                                        {audienceBadge(faq.audience)}
                                    </div>

                                    <div className="flex items-center justify-end gap-2 mt-4">
                                        <button
                                            onClick={() => setViewFaq(faq)}
                                            className="p-2 rounded-lg text-blue-600 bg-blue-50"
                                        >
                                            <Eye size={17} />
                                        </button>
                                        <button
                                            onClick={() => openEditModal(faq)}
                                            className="p-2 rounded-lg text-amber-600 bg-amber-50"
                                        >
                                            <Pencil size={17} />
                                        </button>
                                        <button
                                            onClick={() => handleToggleStatus(faq)}
                                            className="p-2 rounded-lg text-green-600 bg-green-50"
                                        >
                                            {faq.is_active
                                                ? <XCircle size={17} />
                                                : <CheckCircle size={17} />
                                            }
                                        </button>
                                        <button
                                            onClick={() => handleDelete(faq)}
                                            className="p-2 rounded-lg text-red-600 bg-red-50"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-gray-100">
                            <p className="text-sm text-gray-500">
                                Page {pagination.current_page} of {pagination.last_page}
                                {" · "}
                                {pagination.total} total FAQs
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    disabled={pagination.current_page <= 1}
                                    onClick={() => fetchFaqs(pagination.current_page - 1)}
                                    className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="text-sm font-medium text-gray-700 px-2">
                                    {pagination.current_page}
                                </span>

                                <button
                                    disabled={pagination.current_page >= pagination.last_page}
                                    onClick={() => fetchFaqs(pagination.current_page + 1)}
                                    className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Add / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl max-h-[92vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-5 border-b border-gray-100">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    {editingFaq ? "Edit FAQ" : "Add New FAQ"}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    Add question and answer for your help center.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={saving}
                                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    Category *
                                </label>
                                <input
                                    type="text"
                                    name="category"
                                    value={form.category}
                                    onChange={handleFormChange}
                                    placeholder="e.g. Booking, Payments, Account"
                                    maxLength={100}
                                    required
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    Question *
                                </label>
                                <input
                                    type="text"
                                    name="question"
                                    value={form.question}
                                    onChange={handleFormChange}
                                    placeholder="Enter FAQ question"
                                    maxLength={255}
                                    required
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    Answer *
                                </label>
                                <textarea
                                    name="answer"
                                    value={form.answer}
                                    onChange={handleFormChange}
                                    placeholder="Write a clear answer..."
                                    rows={5}
                                    minLength={5}
                                    required
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-y"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                        Audience *
                                    </label>
                                    <select
                                        name="audience"
                                        value={form.audience}
                                        onChange={handleFormChange}
                                        required
                                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white outline-none focus:border-blue-500"
                                    >
                                        <option value="both">Both</option>
                                        <option value="customer">Customer</option>
                                        <option value="provider">Provider</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                        Sort Order
                                    </label>
                                    <input
                                        type="number"
                                        name="sort_order"
                                        value={form.sort_order}
                                        onChange={handleFormChange}
                                        min="0"
                                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="is_active"
                                    checked={form.is_active}
                                    onChange={handleFormChange}
                                    className="w-4 h-4 accent-blue-600"
                                />
                                <span className="text-sm font-medium text-gray-700">
                                    Make this FAQ active
                                </span>
                            </label>

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="px-5 py-2.5 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2"
                                >
                                    {saving && <Loader2 size={17} className="animate-spin" />}
                                    {saving
                                        ? "Saving..."
                                        : editingFaq
                                            ? "Update FAQ"
                                            : "Create FAQ"
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View FAQ Modal */}
            {viewFaq && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-5 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800">
                                FAQ Details
                            </h2>
                            <button
                                onClick={() => setViewFaq(null)}
                                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-5 space-y-5">
                            <div className="flex flex-wrap gap-2">
                                {audienceBadge(viewFaq.audience)}
                                {statusBadge(viewFaq.is_active)}
                                <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                                    {viewFaq.category}
                                </span>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400 mb-2">
                                    Question
                                </p>
                                <h3 className="text-lg font-bold text-gray-800">
                                    {viewFaq.question}
                                </h3>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase text-gray-400 mb-2">
                                    Answer
                                </p>
                                <p className="text-sm text-gray-700 leading-7 whitespace-pre-wrap">
                                    {viewFaq.answer}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100 text-sm">
                                <div>
                                    <p className="text-gray-400 text-xs">Sort Order</p>
                                    <p className="font-semibold text-gray-700 mt-1">
                                        {viewFaq.sort_order}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-xs">Created By</p>
                                    <p className="font-semibold text-gray-700 mt-1">
                                        {viewFaq.creator?.name || "—"}
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    const faq = viewFaq;
                                    setViewFaq(null);
                                    openEditModal(faq);
                                }}
                                className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                            >
                                <Pencil size={17} />
                                Edit FAQ
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminFAQs;
