
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../api/axios";

import {
    ArrowLeft,
    Search,
    ChevronDown,
    ChevronUp,
    ChevronLeft,
    ChevronRight,
    HelpCircle,
    BookOpen,
    MessageCircle,
    RefreshCw,
    AlertCircle,
    Headset,
    X,
    Sparkles,
} from "lucide-react";

const ProviderFAQs = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // ==========================================
    // STATES
    // ==========================================

    const [faqs, setFaqs] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState(
        location.state?.search || ""
    );

    const [debouncedSearch, setDebouncedSearch] = useState(
        location.state?.search || ""
    );

    const [selectedCategory, setSelectedCategory] = useState(
        location.state?.category || "All"
    );

    const [openFaq, setOpenFaq] = useState(null);

    const [loading, setLoading] = useState(true);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [error, setError] = useState("");

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        from: 0,
        to: 0,
    });

    const [page, setPage] = useState(1);

    // ==========================================
    // DEBOUNCE SEARCH
    // ==========================================

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
            setOpenFaq(null);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // ==========================================
    // LOAD FAQ CATEGORIES
    // ==========================================

    const fetchCategories = async () => {
        try {
            setCategoryLoading(true);

            const response = await api.get(
                "/provider/faqs/categories"
            );

            const result = response.data?.data;

            setCategories(
                Array.isArray(result) ? result : []
            );

        } catch (err) {
            console.error(
                "Provider FAQ categories error:",
                err
            );

            setCategories([]);

        } finally {
            setCategoryLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // ==========================================
    // LOAD FAQS
    // ==========================================

    const fetchFAQs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/provider/faqs",
                {
                    params: {
                        search: debouncedSearch,
                        category:
                            selectedCategory === "All"
                                ? ""
                                : selectedCategory,
                        page: page,
                    },
                }
            );

            const result = response.data?.data;

            setFaqs(
                Array.isArray(result?.data)
                    ? result.data
                    : []
            );

            setPagination({
                current_page: result?.current_page || 1,
                last_page: result?.last_page || 1,
                total: result?.total || 0,
                from: result?.from || 0,
                to: result?.to || 0,
            });

        } catch (err) {
            console.error(
                "Provider FAQs loading error:",
                err
            );

            setFaqs([]);

            setError(
                err.response?.data?.message ||
                "Unable to load FAQs. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFAQs();
    }, [debouncedSearch, selectedCategory, page]);

    // ==========================================
    // CATEGORY CHANGE
    // ==========================================

    const handleCategoryChange = (category) => {
        setSelectedCategory(category);
        setPage(1);
        setOpenFaq(null);
    };

    // ==========================================
    // SEARCH CLEAR
    // ==========================================

    const clearSearch = () => {
        setSearch("");
        setDebouncedSearch("");
        setPage(1);
        setOpenFaq(null);
    };

    // ==========================================
    // PAGINATION
    // ==========================================

    const handlePageChange = (newPage) => {
        if (
            newPage < 1 ||
            newPage > pagination.last_page
        ) {
            return;
        }

        setPage(newPage);
        setOpenFaq(null);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // ==========================================
    // FAQ ACCORDION
    // ==========================================

    const toggleFaq = (id) => {
        setOpenFaq(
            openFaq === id ? null : id
        );
    };

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="min-h-screen bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-6xl space-y-6">

                {/* ==========================================
                    BREADCRUMB
                ========================================== */}


                {/* ==========================================
                    PAGE HEADER
                ========================================== */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                            Frequently Asked Questions
                        </h1>

                        <p className="mt-2 text-sm text-gray-500 sm:text-base">
                            Find answers to common questions about
                            your provider account and services.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/provider/help")}
                        className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                    >
                        <ArrowLeft size={17} />
                        Back to Help Center
                    </button>

                </div>

                {/* ==========================================
                    SEARCH HERO
                ========================================== */}

                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 shadow-lg shadow-blue-600/10 sm:p-9">

                    <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />

                    <div className="relative z-10">

                        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-blue-100">
                            <Sparkles size={16} />
                            Provider Knowledge Center
                        </div>

                        <h2 className="text-xl font-bold text-white sm:text-2xl">
                            What would you like to know?
                        </h2>

                        <p className="mt-2 text-sm text-blue-100">
                            Search for answers related to your provider account.
                        </p>

                        <div className="relative mt-6 max-w-2xl">

                            <Search
                                size={20}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                placeholder="Search questions or keywords..."
                                className="w-full rounded-2xl border-0 bg-white py-4 pl-12 pr-12 text-sm text-gray-800 shadow-lg outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-blue-300"
                            />

                            {search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-red-500"
                                >
                                    <X size={19} />
                                </button>
                            )}

                        </div>

                    </div>
                </div>

                {/* ==========================================
                    FAQ CATEGORY FILTERS
                ========================================== */}

                <section>

                    <div className="mb-3 flex items-center justify-between">

                        <h2 className="font-bold text-gray-900">
                            Browse by Category
                        </h2>

                        {!categoryLoading && (
                            <span className="text-xs text-gray-400">
                                {categories.length} categories
                            </span>
                        )}

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            type="button"
                            onClick={() =>
                                handleCategoryChange("All")
                            }
                            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                                selectedCategory === "All"
                                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                    : "border border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:text-blue-600"
                            }`}
                        >
                            All Topics
                        </button>

                        {categories.map((category, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() =>
                                    handleCategoryChange(category)
                                }
                                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                                    selectedCategory === category
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                        : "border border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:text-blue-600"
                                }`}
                            >
                                {category}
                            </button>
                        ))}

                        {categoryLoading && (
                            <span className="px-3 py-2 text-xs text-gray-400">
                                Loading categories...
                            </span>
                        )}

                    </div>
                </section>

                {/* ==========================================
                    FAQ LIST
                ========================================== */}

                <section>

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                {selectedCategory === "All"
                                    ? "All Questions"
                                    : selectedCategory}
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                {loading
                                    ? "Loading questions..."
                                    : `${pagination.total} questions found`}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={fetchFAQs}
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={14}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                    </div>

                    {/* LOADING */}

                    {loading && (
                        <div className="space-y-3">

                            {[1, 2, 3, 4].map((item) => (
                                <div
                                    key={item}
                                    className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5"
                                >
                                    <div className="h-4 w-3/4 rounded bg-gray-200" />
                                    <div className="mt-3 h-3 w-1/3 rounded bg-gray-100" />
                                </div>
                            ))}

                        </div>
                    )}

                    {/* ERROR */}

                    {!loading && error && (
                        <div className="rounded-2xl border border-red-100 bg-white px-5 py-10 text-center">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                                <AlertCircle size={27} />
                            </div>

                            <h3 className="mt-4 font-bold text-gray-900">
                                Unable to load FAQs
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={fetchFAQs}
                                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                Try Again
                            </button>

                        </div>
                    )}

                    {/* EMPTY STATE */}

                    {!loading && !error && faqs.length === 0 && (
                        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-14 text-center">

                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                <BookOpen size={30} />
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-gray-900">
                                No FAQs Found
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                                We couldn't find any questions matching
                                your search. Try another keyword or select
                                a different category.
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    clearSearch();
                                    handleCategoryChange("All");
                                }}
                                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                            >
                                Clear Filters
                            </button>

                        </div>
                    )}

                    {/* FAQ ACCORDION */}

                    {!loading && !error && faqs.length > 0 && (

                        <div className="space-y-3">

                            {faqs.map((faq) => {
                                const isOpen = openFaq === faq.id;

                                return (
                                    <div
                                        key={faq.id}
                                        className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                                            isOpen
                                                ? "border-blue-200 shadow-md shadow-blue-600/5"
                                                : "border-gray-100 shadow-sm hover:border-blue-100"
                                        }`}
                                    >

                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleFaq(faq.id)
                                            }
                                            aria-expanded={isOpen}
                                            className="flex w-full items-center justify-between gap-4 p-5 text-left sm:px-6"
                                        >

                                            <div className="flex min-w-0 items-start gap-3">

                                                <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                                    isOpen
                                                        ? "bg-blue-600 text-white"
                                                        : "bg-blue-50 text-blue-600"
                                                }`}>
                                                    <HelpCircle size={19} />
                                                </div>

                                                <div className="min-w-0">

                                                    <h3 className={`text-sm font-semibold leading-6 sm:text-base ${
                                                        isOpen
                                                            ? "text-blue-700"
                                                            : "text-gray-800"
                                                    }`}>
                                                        {faq.question}
                                                    </h3>

                                                    <span className="mt-1 inline-block rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-600">
                                                        {faq.category}
                                                    </span>

                                                </div>

                                            </div>

                                            <div className={`shrink-0 rounded-lg p-2 ${
                                                isOpen
                                                    ? "bg-blue-50 text-blue-600"
                                                    : "bg-gray-50 text-gray-400"
                                            }`}>
                                                {isOpen
                                                    ? <ChevronUp size={18} />
                                                    : <ChevronDown size={18} />
                                                }
                                            </div>

                                        </button>

                                        {isOpen && (
                                            <div className="border-t border-gray-100 bg-slate-50/60 px-5 py-5 sm:px-6">

                                                <div className="flex items-start gap-3">

                                                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                                                        <MessageCircle size={17} />
                                                    </div>

                                                    <div
                                                        className="min-w-0 flex-1 whitespace-pre-line text-sm leading-7 text-gray-600 [&_a]:text-blue-600 [&_a]:underline [&_strong]:font-semibold [&_strong]:text-gray-800"
                                                    >
                                                        {faq.answer}
                                                    </div>

                                                </div>

                                            </div>
                                        )}

                                    </div>
                                );
                            })}

                        </div>
                    )}

                </section>

                {/* ==========================================
                    PAGINATION
                ========================================== */}

                {!loading &&
                    !error &&
                    pagination.total > 0 &&
                    pagination.last_page > 1 && (

                    <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 sm:flex-row">

                        <p className="text-xs text-gray-500">
                            Showing{" "}
                            <span className="font-semibold text-gray-800">
                                {pagination.from}
                            </span>
                            {" "}to{" "}
                            <span className="font-semibold text-gray-800">
                                {pagination.to}
                            </span>
                            {" "}of{" "}
                            <span className="font-semibold text-gray-800">
                                {pagination.total}
                            </span>
                            {" "}FAQs
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() =>
                                    handlePageChange(page - 1)
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={17} />
                            </button>

                            <span className="px-3 text-sm font-semibold text-gray-700">
                                Page {pagination.current_page} of{" "}
                                {pagination.last_page}
                            </span>

                            <button
                                type="button"
                                disabled={page >= pagination.last_page}
                                onClick={() =>
                                    handlePageChange(page + 1)
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={17} />
                            </button>

                        </div>

                    </div>
                )}

                {/* ==========================================
                    BOTTOM SUPPORT SECTION
                ========================================== */}

                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:p-7">

                    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">

                        <div className="flex items-start gap-3">

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                                <Headset size={22} />
                            </div>

                            <div>
                                <h3 className="font-bold text-gray-900">
                                    Didn't find your answer?
                                </h3>

                                <p className="mt-1 text-sm text-gray-600">
                                    Contact our support team for further assistance.
                                </p>
                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/provider/help/contact")
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            <MessageCircle size={17} />
                            Contact Support
                            <ChevronRight size={16} />
                        </button>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default ProviderFAQs;
