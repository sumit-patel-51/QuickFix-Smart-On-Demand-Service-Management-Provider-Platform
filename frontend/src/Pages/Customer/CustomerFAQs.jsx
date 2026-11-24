
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
    ArrowLeft,
    Search,
    BookOpen,
    ChevronDown,
    ChevronUp,
    Loader2,
    AlertCircle,
    RefreshCw,
    MessageCircle,
    HelpCircle,
    X,
    ArrowRight,
} from "lucide-react";

import api from "../../api/axios";

const CustomerFAQs = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // --------------------------------------------------
    // STATES
    // --------------------------------------------------

    const [faqs, setFaqs] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState(
        searchParams.get("category") || ""
    );

    const [currentPage, setCurrentPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        from: 0,
        to: 0,
    });

    const [activeFaq, setActiveFaq] = useState(null);

    const [loading, setLoading] = useState(true);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [error, setError] = useState("");

    // --------------------------------------------------
    // FETCH CATEGORIES
    // --------------------------------------------------

    const fetchCategories = async () => {
        try {
            setCategoryLoading(true);

            const response = await api.get(
                "/customer/faqs/categories"
            );

            const categoryData = response.data?.data;

            setCategories(
                Array.isArray(categoryData) ? categoryData : []
            );

        } catch (err) {
            console.error(
                "FAQ Categories Error:",
                err.response?.data || err.message
            );

            setCategories([]);

        } finally {
            setCategoryLoading(false);
        }
    };

    // --------------------------------------------------
    // FETCH FAQS
    // --------------------------------------------------

    const fetchFAQs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/customer/faqs",
                {
                    params: {
                        search: search.trim() || undefined,
                        category: category || undefined,
                        page: currentPage,
                    },
                }
            );

            // Laravel paginator response
            const paginator = response.data?.data;

            const faqData = paginator?.data;

            if (!Array.isArray(faqData)) {
                throw new Error("Invalid FAQ response received.");
            }

            setFaqs(faqData);

            setPagination({
                current_page: paginator.current_page || 1,
                last_page: paginator.last_page || 1,
                total: paginator.total || 0,
                from: paginator.from || 0,
                to: paginator.to || 0,
            });

        } catch (err) {
            console.error(
                "FAQs API Error:",
                err.response?.data || err.message
            );

            setFaqs([]);

            setPagination({
                current_page: 1,
                last_page: 1,
                total: 0,
                from: 0,
                to: 0,
            });

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load FAQs. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // --------------------------------------------------
    // INITIAL LOAD
    // --------------------------------------------------

    useEffect(() => {
        fetchCategories();
    }, []);

    // --------------------------------------------------
    // SEARCH, FILTER AND PAGINATION
    // --------------------------------------------------

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchFAQs();
        }, 350);

        return () => clearTimeout(timer);
    }, [search, category, currentPage]);

    // --------------------------------------------------
    // SEARCH HANDLER
    // --------------------------------------------------

    const handleSearch = (value) => {
        setSearch(value);
        setCurrentPage(1);
        setActiveFaq(null);
    };

    // --------------------------------------------------
    // CATEGORY HANDLER
    // --------------------------------------------------

    const handleCategory = (value) => {
        setCategory(value);
        setCurrentPage(1);
        setActiveFaq(null);

        if (value) {
            setSearchParams({ category: value });
        } else {
            setSearchParams({});
        }
    };

    // --------------------------------------------------
    // CLEAR FILTERS
    // --------------------------------------------------

    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setCurrentPage(1);
        setActiveFaq(null);
        setSearchParams({});
    };

    // --------------------------------------------------
    // PAGINATION
    // --------------------------------------------------

    const changePage = (page) => {
        if (
            page < 1 ||
            page > pagination.last_page ||
            page === currentPage
        ) {
            return;
        }

        setCurrentPage(page);
        setActiveFaq(null);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // --------------------------------------------------
    // TOGGLE FAQ
    // --------------------------------------------------

    const toggleFaq = (id) => {
        setActiveFaq((previous) =>
            previous === id ? null : id
        );
    };

    // --------------------------------------------------
    // LOADING
    // --------------------------------------------------

    const showLoading = loading;

    // --------------------------------------------------
    // PAGE
    // --------------------------------------------------

    return (
        <div className="min-h-screen bg-slate-50/60">

            {/* HEADER */}

            <div className="border-b border-slate-200/80 bg-white">

                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">

                    <button
                        type="button"
                        onClick={() => navigate("/customer/help")}
                        className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
                    >
                        <ArrowLeft size={18} />
                        Back to Help Center
                    </button>

                    <div className="flex items-center gap-2 text-orange-600">
                        <BookOpen size={19} />

                        <span className="text-xs font-bold uppercase tracking-wide">
                            Help & Support
                        </span>
                    </div>

                    <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Frequently Asked Questions
                            </h1>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                Find answers to common questions about
                                bookings, services, providers and payments.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                            <HelpCircle size={16} className="text-orange-500" />
                            Quick Help
                        </div>

                    </div>

                </div>

            </div>

            {/* MAIN */}

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

                {/* SEARCH CARD */}

                <section className="overflow-hidden rounded-3xl border border-orange-200/60 bg-white shadow-sm">

                    <div className="bg-orange-50/40 p-6 sm:p-8">

                        <div className="mx-auto max-w-3xl text-center">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-orange-600 shadow-sm">
                                <Search size={27} />
                            </div>

                            <h2 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl">
                                What are you looking for?
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Search our help articles to find the answer.
                            </p>

                            <div className="relative mt-6">

                                <Search
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) =>
                                        handleSearch(e.target.value)
                                    }
                                    placeholder="Search questions or answers..."
                                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                                />

                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => handleSearch("")}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                        aria-label="Clear search"
                                    >
                                        <X size={18} />
                                    </button>
                                )}

                            </div>

                        </div>

                    </div>

                </section>

                {/* CATEGORY FILTERS */}

                <section className="mt-8">

                    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Browse by Category
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Choose a category to find relevant answers.
                            </p>
                        </div>

                        {(search || category) && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="inline-flex items-center gap-2 text-xs font-semibold text-orange-600 hover:text-orange-700"
                            >
                                <X size={15} />
                                Clear Filters
                            </button>
                        )}

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            type="button"
                            onClick={() => handleCategory("")}
                            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                                category === ""
                                    ? "border-orange-500 bg-orange-500 text-white shadow-sm"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                            }`}
                        >
                            All Topics
                        </button>

                        {categoryLoading ? (
                            <div className="flex items-center gap-2 px-3 text-xs text-slate-400">
                                <Loader2 size={15} className="animate-spin" />
                                Loading categories...
                            </div>
                        ) : (
                            categories.map((item, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleCategory(item)}
                                    className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                                        category === item
                                            ? "border-orange-500 bg-orange-500 text-white shadow-sm"
                                            : "border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                                    }`}
                                >
                                    {item}
                                </button>
                            ))
                        )}

                    </div>

                </section>

                {/* FAQ LIST */}

                <section className="mt-8">

                    <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                {category || "All Questions"}
                            </h2>

                            {!loading && !error && (
                                <p className="mt-1 text-xs text-slate-500">
                                    {pagination.total} questions found
                                </p>
                            )}
                        </div>

                        {!loading && !error && pagination.total > 0 && (
                            <span className="text-xs font-medium text-slate-400">
                                Showing {pagination.from}–{pagination.to} of {pagination.total}
                            </span>
                        )}

                    </div>

                    {/* LOADING */}

                    {showLoading && (
                        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

                            <Loader2
                                size={36}
                                className="mx-auto animate-spin text-orange-500"
                            />

                            <p className="mt-4 text-sm font-medium text-slate-500">
                                Loading frequently asked questions...
                            </p>

                        </div>
                    )}

                    {/* ERROR */}

                    {!loading && error && (
                        <div className="rounded-3xl border border-rose-200 bg-white px-6 py-14 text-center shadow-sm">

                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                                <AlertCircle size={27} />
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-slate-900">
                                Unable to load FAQs
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() => fetchFAQs()}
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-100 px-5 py-3 text-sm font-semibold text-orange-700 transition hover:bg-orange-200"
                            >
                                <RefreshCw size={16} />
                                Try Again
                            </button>

                        </div>
                    )}

                    {/* EMPTY */}

                    {!loading && !error && faqs.length === 0 && (
                        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                                <BookOpen size={30} />
                            </div>

                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                No FAQs found
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                                We couldn't find any questions matching
                                your search. Try another keyword or category.
                            </p>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-6 rounded-xl bg-orange-100 px-5 py-3 text-sm font-semibold text-orange-700 transition hover:bg-orange-200"
                            >
                                Clear Filters
                            </button>

                        </div>
                    )}

                    {/* FAQ ACCORDION */}

                    {!loading && !error && faqs.length > 0 && (

                        <div className="space-y-3">

                            {faqs.map((faq) => {
                                const isOpen = activeFaq === faq.id;

                                return (
                                    <div
                                        key={faq.id}
                                        className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                                            isOpen
                                                ? "border-orange-200"
                                                : "border-slate-200/80 hover:border-orange-200"
                                        }`}
                                    >

                                        <button
                                            type="button"
                                            onClick={() => toggleFaq(faq.id)}
                                            aria-expanded={isOpen}
                                            className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                                        >

                                            <div className="flex min-w-0 items-start gap-4">

                                                <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                                    isOpen
                                                        ? "bg-orange-100 text-orange-600"
                                                        : "bg-slate-100 text-slate-500"
                                                }`}>
                                                    <HelpCircle size={19} />
                                                </div>

                                                <div className="min-w-0">

                                                    {faq.category && (
                                                        <span className="mb-2 inline-flex rounded-full border border-orange-100 bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-700">
                                                            {faq.category}
                                                        </span>
                                                    )}

                                                    <h3 className={`text-sm font-bold leading-6 sm:text-base ${
                                                        isOpen
                                                            ? "text-orange-700"
                                                            : "text-slate-900"
                                                    }`}>
                                                        {faq.question}
                                                    </h3>

                                                </div>

                                            </div>

                                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                                                isOpen
                                                    ? "bg-orange-100 text-orange-600"
                                                    : "bg-slate-50 text-slate-400"
                                            }`}>
                                                {isOpen ? (
                                                    <ChevronUp size={19} />
                                                ) : (
                                                    <ChevronDown size={19} />
                                                )}
                                            </div>

                                        </button>

                                        {isOpen && (
                                            <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-5 sm:px-6 sm:pl-[76px]">

                                                <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                                                    {faq.answer}
                                                </p>

                                            </div>
                                        )}

                                    </div>
                                );
                            })}

                        </div>

                    )}

                </section>

                {/* PAGINATION */}

                {!loading && !error && pagination.last_page > 1 && (

                    <section className="mt-7 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row">

                        <p className="text-xs font-medium text-slate-500">
                            Page {pagination.current_page} of {pagination.last_page}
                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                disabled={currentPage <= 1}
                                onClick={() => changePage(currentPage - 1)}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-orange-300 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            {Array.from(
                                { length: pagination.last_page },
                                (_, index) => index + 1
                            )
                                .filter((page) =>
                                    page === 1 ||
                                    page === pagination.last_page ||
                                    Math.abs(page - currentPage) <= 1
                                )
                                .map((page, index, visiblePages) => {
                                    const previous = visiblePages[index - 1];

                                    return (
                                        <React.Fragment key={page}>

                                            {previous && page - previous > 1 && (
                                                <span className="px-1 text-slate-400">
                                                    ...
                                                </span>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => changePage(page)}
                                                className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-3 text-xs font-bold transition ${
                                                    currentPage === page
                                                        ? "bg-orange-500 text-white shadow-sm"
                                                        : "border border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                                                }`}
                                            >
                                                {page}
                                            </button>

                                        </React.Fragment>
                                    );
                                })}

                            <button
                                type="button"
                                disabled={currentPage >= pagination.last_page}
                                onClick={() => changePage(currentPage + 1)}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-orange-300 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>

                        </div>

                    </section>

                )}

                {/* CONTACT SUPPORT */}

                <section className="mt-8 overflow-hidden rounded-3xl border border-orange-200/60 bg-white shadow-sm">

                    <div className="bg-orange-50/40 p-6 sm:p-8">

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                            <div className="flex items-start gap-4">

                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-orange-600 shadow-sm">
                                    <MessageCircle size={23} />
                                </div>

                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Still need help?
                                    </h2>

                                    <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
                                        Can't find the answer you're looking
                                        for? Contact our support team.
                                    </p>
                                </div>

                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/customer/help/contact")
                                }
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-100/80 px-5 py-3 text-sm font-semibold text-orange-700 transition hover:bg-orange-200 active:scale-[0.98]"
                            >
                                Contact Support
                                <ArrowRight size={17} />
                            </button>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
};

export default CustomerFAQs;
