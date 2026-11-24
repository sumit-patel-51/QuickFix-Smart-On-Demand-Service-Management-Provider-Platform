
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    BookOpen,
    Headset,
    AlertCircle,
    Ticket,
    ArrowRight,
    ChevronRight,
    UserRound,
    ShieldCheck,
    Wrench,
    CalendarDays,
    Wallet,
    Clock,
    MessageCircle,
    HelpCircle,
    FileText,
    Sparkles,
} from "lucide-react";

const ProviderHelpCenter = () => {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");

    // ==========================================
    // SUPPORT OPTIONS
    // ==========================================

    const supportOptions = [
        {
            title: "Frequently Asked Questions",
            description:
                "Find quick answers to common questions about your provider account and services.",
            icon: BookOpen,
            color: "blue",
            path: "/provider/help/faqs",
            action: "Explore FAQs",
        },
        {
            title: "Contact Support",
            description:
                "Need assistance? Contact our support team and get help with your queries.",
            icon: Headset,
            color: "indigo",
            path: "/provider/help/contact",
            action: "Contact Us",
        },
        {
            title: "Report a Problem",
            description:
                "Facing an issue with bookings, services, payments or your account? Report it.",
            icon: AlertCircle,
            color: "orange",
            path: "/provider/help/report-problem",
            action: "Report Issue",
        },
        {
            title: "My Support Requests",
            description:
                "Track your submitted support tickets and view responses from our team.",
            icon: Ticket,
            color: "purple",
            path: "/provider/help/requests",
            action: "View Requests",
        },
    ];

    // ==========================================
    // POPULAR HELP TOPICS
    // ==========================================

    const helpTopics = [
        {
            title: "Account & Profile",
            description: "Manage your provider account and profile.",
            icon: UserRound,
            category: "Account & Profile",
        },
        {
            title: "Verification",
            description: "Understand document verification and approval.",
            icon: ShieldCheck,
            category: "Verification",
        },
        {
            title: "My Services",
            description: "Learn how to manage your listed services.",
            icon: Wrench,
            category: "Services",
        },
        {
            title: "Bookings & Requests",
            description: "Get help managing customer bookings.",
            icon: CalendarDays,
            category: "Bookings",
        },
        {
            title: "Payments & Earnings",
            description: "Understand your payments and earnings.",
            icon: Wallet,
            category: "Payments & Earnings",
        },
        {
            title: "Availability",
            description: "Manage your service availability.",
            icon: Clock,
            category: "Availability",
        },
    ];

    // ==========================================
    // SEARCH FAQ
    // ==========================================

    const handleSearch = (e) => {
        e.preventDefault();

        const query = search.trim();

        if (!query) return;

        navigate("/provider/help/faqs", {
            state: { search: query },
        });
    };

    // ==========================================
    // COLOR STYLES
    // ==========================================

    const colorStyles = {
        blue: {
            icon: "bg-blue-50 text-blue-600",
            hover: "group-hover:bg-blue-600 group-hover:text-white",
            link: "text-blue-600",
        },
        indigo: {
            icon: "bg-indigo-50 text-indigo-600",
            hover: "group-hover:bg-indigo-600 group-hover:text-white",
            link: "text-indigo-600",
        },
        orange: {
            icon: "bg-orange-50 text-orange-600",
            hover: "group-hover:bg-orange-600 group-hover:text-white",
            link: "text-orange-600",
        },
        purple: {
            icon: "bg-purple-50 text-purple-600",
            hover: "group-hover:bg-purple-600 group-hover:text-white",
            link: "text-purple-600",
        },
    };

    return (
        <div className="min-h-screen bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-6xl space-y-7">

                {/* ==========================================
                    PAGE HEADER
                ========================================== */}

                <div>
               

                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                        Help & Support
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        We're here to help you manage your services and
                        provide the best experience to your customers.
                    </p>
                </div>

                {/* ==========================================
                    HERO SECTION
                ========================================== */}

                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-6 py-9 shadow-lg shadow-blue-600/10 sm:px-10 sm:py-12">

                    {/* Background Decoration */}

                    <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

                    <div className="absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-indigo-300/20 blur-3xl" />

                    <div className="relative z-10 max-w-2xl">

                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                            <Sparkles size={14} />
                            Provider Support Center
                        </div>

                        <h2 className="text-2xl font-bold leading-tight text-white sm:text-4xl">
                            How can we help you today?
                        </h2>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                            Find answers, get assistance and resolve issues
                            related to your provider account, services,
                            bookings and payments.
                        </p>

                        {/* Search */}

                        <form
                            onSubmit={handleSearch}
                            className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2 shadow-xl"
                        >
                            <Search
                                size={21}
                                className="ml-2 shrink-0 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search for help..."
                                className="min-w-0 flex-1 border-0 bg-transparent px-2 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:ring-0"
                            />

                            <button
                                type="submit"
                                disabled={!search.trim()}
                                className="shrink-0 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Search
                            </button>
                        </form>

                    </div>
                </div>

                {/* ==========================================
                    SUPPORT OPTIONS
                ========================================== */}

                <section>

                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                            How can we assist you?
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Choose an option to get the support you need.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        {supportOptions.map((item, index) => {
                            const Icon = item.icon;
                            const styles = colorStyles[item.color];

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => navigate(item.path)}
                                    className="group flex w-full items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg sm:p-6"
                                >

                                    <div
                                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${styles.icon} ${styles.hover}`}
                                    >
                                        <Icon size={23} />
                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <h3 className="font-bold text-gray-900 transition group-hover:text-blue-600">
                                            {item.title}
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-gray-500">
                                            {item.description}
                                        </p>

                                        <div className={`mt-4 flex items-center gap-2 text-sm font-semibold ${styles.link}`}>
                                            {item.action}

                                            <ArrowRight
                                                size={16}
                                                className="transition-transform group-hover:translate-x-1"
                                            />
                                        </div>

                                    </div>

                                </button>
                            );
                        })}

                    </div>
                </section>

                {/* ==========================================
                    POPULAR HELP TOPICS
                ========================================== */}

                <section>

                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                            Popular Help Topics
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Browse helpful topics related to your provider account.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

                        {helpTopics.map((topic, index) => {
                            const Icon = topic.icon;

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() =>
                                        navigate("/provider/help/faqs", {
                                            state: {
                                                category: topic.category,
                                            },
                                        })
                                    }
                                    className="group flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 text-left transition-all hover:border-blue-200 hover:shadow-md"
                                >

                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                                        <Icon size={20} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-semibold text-gray-800 group-hover:text-blue-600">
                                            {topic.title}
                                        </h3>

                                        <p className="mt-1 text-xs leading-5 text-gray-500">
                                            {topic.description}
                                        </p>
                                    </div>

                                    <ChevronRight
                                        size={17}
                                        className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                                    />

                                </button>
                            );
                        })}

                    </div>
                </section>

                {/* ==========================================
                    STILL NEED HELP
                ========================================== */}

                <section className="overflow-hidden rounded-3xl border border-blue-100 bg-blue-50/70 p-6 sm:p-8">

                    <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">

                        <div className="flex items-start gap-4">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                                <MessageCircle size={24} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Still need help?
                                </h2>

                                <p className="mt-1 max-w-lg text-sm leading-6 text-gray-600">
                                    Our support team is ready to assist you.
                                    Send us your query and we'll help you find
                                    the right solution.
                                </p>
                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={() => navigate("/provider/help/contact")}
                            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
                        >
                            <Headset size={17} />
                            Contact Support
                            <ArrowRight size={16} />
                        </button>

                    </div>
                </section>

                {/* ==========================================
                    FOOTER
                ========================================== */}

                <div className="flex flex-col items-center justify-center gap-2 pb-3 text-center">

                    <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <ShieldCheck size={17} className="text-blue-600" />
                        Your support matters to us
                    </div>

                    <p className="text-xs text-gray-400">
                        QuickFix Provider Support Center
                    </p>

                </div>

            </div>
        </div>
    );
};

export default ProviderHelpCenter;
