
import React from "react";
import { useNavigate } from "react-router-dom";

import {
    HelpCircle,
    MessageCircle,
    FileWarning,
    ClipboardList,
    BookOpen,
    ArrowRight,
    ChevronRight,
    ShieldCheck,
    Clock,
    Headset,
    Search,
    LifeBuoy,
} from "lucide-react";

const HelpCenter = () => {
    const navigate = useNavigate();

    const supportOptions = [
        {
            title: "Browse FAQs",
            description:
                "Find quick answers to common questions about bookings, payments and services.",
            icon: BookOpen,
            path: "/customer/help/faqs",
            label: "Explore FAQs",
            color: "bg-blue-50",
            iconColor: "text-blue-600",
        },
        {
            title: "Contact Support",
            description:
                "Need personal assistance? Send a message to our customer support team.",
            icon: MessageCircle,
            path: "/customer/help/contactSupport",
            label: "Contact Us",
            color: "bg-orange-50",
            iconColor: "text-orange-600",
        },
        {
            title: "Report a Problem",
            description:
                "Tell us about a booking issue, payment problem or any technical difficulty.",
            icon: FileWarning,
            path: "/customer/help/report-problem",
            label: "Report Issue",
            color: "bg-rose-50",
            iconColor: "text-rose-600",
        },
        {
            title: "My Support Requests",
            description:
                "Check your submitted support requests, responses and current status.",
            icon: ClipboardList,
            path: "/customer/help/requests",
            label: "View Requests",
            color: "bg-emerald-50",
            iconColor: "text-emerald-600",
        },
    ];

    const quickTopics = [
        {
            title: "Booking & Services",
            description: "Booking, cancellation and service-related questions.",
            icon: ClipboardList,
            category: "Booking",
        },
        {
            title: "Payments & Refunds",
            description: "Payment methods, charges and refund assistance.",
            icon: ShieldCheck,
            category: "Payment",
        },
        {
            title: "Provider Assistance",
            description: "Provider assignment, arrival and service issues.",
            icon: Headset,
            category: "Provider",
        },
    ];

    const openFAQs = (category) => {
        navigate(
            `/customer/help/faqs?category=${encodeURIComponent(category)}`
        );
    };

    return (
        <div className="min-h-screen bg-slate-50/60">

            {/* HEADER */}

            <div className="border-b border-slate-200/80 bg-white">
                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">

                    <div className="flex items-center gap-2 text-orange-600">
                        <HelpCircle size={19} />
                        <span className="text-xs font-bold uppercase tracking-wide">
                            Customer Support
                        </span>
                    </div>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Help & Support
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                        Welcome to QuickFix Support. Find answers, report
                        problems or contact our support team whenever you
                        need assistance.
                    </p>

                </div>
            </div>

            {/* MAIN */}

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

                {/* HERO CARD */}

                <section className="overflow-hidden rounded-3xl border border-orange-200/60 bg-white shadow-sm">

                    <div className="bg-orange-50/50 p-6 sm:p-8 lg:p-10">

                        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">

                            <div className="max-w-xl">

                                <div className="flex items-center gap-2 text-orange-600">
                                    <LifeBuoy size={20} />
                                    <span className="text-xs font-bold uppercase tracking-wide">
                                        We're here to help
                                    </span>
                                </div>

                                <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                                    How can we help you today?
                                </h2>

                                <p className="mt-3 text-sm leading-7 text-slate-500">
                                    Whether you have a question about your
                                    booking or need help with a service,
                                    choose the support option that works
                                    best for you.
                                </p>

                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate("/customer/help/faqs")
                                    }
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-100/80 px-5 py-3 text-sm font-semibold text-orange-700 transition hover:bg-orange-200 active:scale-[0.98]"
                                >
                                    <Search size={17} />
                                    Search FAQs
                                    <ArrowRight size={16} />
                                </button>

                            </div>

                            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl border border-orange-100 bg-white text-orange-500 shadow-sm sm:h-36 sm:w-36">
                                <Headset size={65} strokeWidth={1.5} />
                            </div>

                        </div>

                    </div>

                </section>

                {/* SUPPORT OPTIONS */}

                <section className="mt-8">

                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-slate-900">
                            Support Options
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Select an option to get the help you need.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                        {supportOptions.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => navigate(item.path)}
                                    className="group flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-md sm:p-7"
                                >

                                    <div className="flex w-full items-start justify-between">

                                        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.color}`}>
                                            <Icon
                                                size={27}
                                                className={item.iconColor}
                                            />
                                        </div>

                                        <div className="rounded-full bg-slate-50 p-2 text-slate-400 transition group-hover:bg-orange-50 group-hover:text-orange-600">
                                            <ChevronRight size={18} />
                                        </div>

                                    </div>

                                    <h3 className="mt-5 text-base font-bold text-slate-900 transition group-hover:text-orange-600">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                                        {item.description}
                                    </p>

                                    <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-orange-600">
                                        {item.label}
                                        <ArrowRight
                                            size={16}
                                            className="transition-transform group-hover:translate-x-1"
                                        />
                                    </div>

                                </button>
                            );
                        })}

                    </div>

                </section>

                {/* QUICK HELP TOPICS */}

                <section className="mt-9 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">

                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Popular Help Topics
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Explore answers to frequently asked questions.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate("/customer/help/faqs")}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-orange-600 transition hover:text-orange-700"
                        >
                            View All FAQs
                            <ArrowRight size={16} />
                        </button>

                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">

                        {quickTopics.map((topic, index) => {
                            const Icon = topic.icon;

                            return (
                                <button
                                    type="button"
                                    key={index}
                                    onClick={() => openFAQs(topic.category)}
                                    className="group rounded-2xl border border-slate-100 bg-slate-50/70 p-5 text-left transition hover:border-orange-200 hover:bg-orange-50/40"
                                >

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm">
                                        <Icon size={20} />
                                    </div>

                                    <h3 className="mt-4 text-sm font-bold text-slate-900 group-hover:text-orange-600">
                                        {topic.title}
                                    </h3>

                                    <p className="mt-2 text-xs leading-5 text-slate-500">
                                        {topic.description}
                                    </p>

                                    <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-orange-600">
                                        Explore topic
                                        <ChevronRight size={14} />
                                    </div>

                                </button>
                            );
                        })}

                    </div>

                </section>

                {/* SUPPORT INFORMATION */}

                <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            <Clock size={22} />
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-900">
                                Track Your Requests
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                View the latest status and responses for
                                your submitted support requests.
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate("/customer/help/requests")
                                }
                                className="mt-3 text-xs font-semibold text-orange-600 hover:text-orange-700"
                            >
                                Check Request Status →
                            </button>
                        </div>

                    </div>

                    <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <ShieldCheck size={22} />
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-slate-900">
                                Your Support Matters
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Your submitted requests are linked to
                                your account so you can track their progress.
                            </p>
                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
};

export default HelpCenter;
