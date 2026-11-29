
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Star,
    User,
    MessageSquare,
    Loader2,
    AlertCircle,
    RefreshCw,
    UserRoundCheck,
    Send,
    CalendarDays,
    BriefcaseBusiness,
} from "lucide-react";
import api from "../../api/axios";

// ==========================================
// COMMON COMPONENTS
// ==========================================

const ReviewStars = ({ rating, size = 12 }) => (
    <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
            <Star
                key={star}
                size={size}
                className={
                    star <= Number(rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-slate-200"
                }
            />
        ))}
    </div>
);

const ReviewAvatar = ({ customer }) => {
    const [imageError, setImageError] = useState(false);

    const image = customer?.profile_image;

    return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            {image && !imageError ? (
                <img
                    src={image}
                    alt={customer?.name || "Customer"}
                    className="h-full w-full object-cover"
                    onError={() => setImageError(true)}
                />
            ) : (
                <User size={16} />
            )}
        </div>
    );
};

const RatingSummary = ({ title, average, total, icon: Icon }) => (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
            <div>
                <p className="text-[11px] font-semibold text-slate-500">
                    {title}
                </p>
                <div className="mt-1 flex items-center gap-2">
                    <span className="text-xl font-extrabold text-slate-900">
                        {Number(average || 0).toFixed(1)}
                    </span>
                    <ReviewStars rating={average} size={11} />
                </div>
                <p className="mt-1 text-[10px] text-slate-400">
                    {total} {total === 1 ? "Review" : "Reviews"}
                </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Icon size={17} />
            </div>
        </div>
    </div>
);

const EmptyReviews = ({ title, description }) => (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
            <MessageSquare size={18} />
        </div>

        <h3 className="mt-2.5 text-xs font-bold text-slate-900">
            {title}
        </h3>

        <p className="mx-auto mt-1 max-w-sm text-[11px] text-slate-500">
            {description}
        </p>
    </div>
);

// ==========================================
// REVIEW CARD
// ==========================================

const ReviewCard = ({ review, type }) => {
    const customerName = review.customer?.name || "Customer";

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white p-3 shadow-xs transition hover:border-slate-300">
            <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                    <ReviewAvatar customer={review.customer} />

                    <div className="min-w-0">
                        <p className="truncate text-xs font-bold leading-tight text-slate-900">
                            {customerName}
                        </p>

                        <div className="mt-1 flex items-center gap-1.5">
                            <ReviewStars rating={review.rating} size={11} />

                            <span className="text-[10px] font-bold text-slate-600">
                                {Number(review.rating || 0).toFixed(1)}
                            </span>
                        </div>
                    </div>
                </div>

                {review.created_at && (
                    <span className="shrink-0 rounded-md border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                        {new Date(review.created_at).toLocaleDateString(
                            "en-IN",
                            {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                            }
                        )}
                    </span>
                )}
            </div>

            {/* SERVICE DETAILS */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
                {review.service?.name && (
                    <span className="inline-flex items-center gap-1">
                        <BriefcaseBusiness size={11} />
                        {review.service.name}
                    </span>
                )}

                {review.service_request_id && (
                    <span className="inline-flex items-center gap-1">
                        <CalendarDays size={11} />
                        Booking #{review.service_request_id}
                    </span>
                )}
            </div>

            {/* COMMENT */}
            {review.comment ? (
                <div className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2">
                    <p className="text-[11px] leading-relaxed text-slate-700">
                        “{review.comment}”
                    </p>
                </div>
            ) : (
                <p className="mt-2 text-[10px] italic text-slate-400">
                    Rating submitted without additional written comment.
                </p>
            )}

            <div className="mt-2 flex justify-end">
                <span
                    className={`rounded-md px-2 py-1 text-[9px] font-bold ${
                        type === "received"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-blue-50 text-blue-700"
                    }`}
                >
                    {type === "received" ? "Received Review" : "Given Review"}
                </span>
            </div>
        </div>
    );
};

// ==========================================
// MAIN COMPONENT
// ==========================================

const ProviderReviews = () => {
    const navigate = useNavigate();

    const [receivedReviews, setReceivedReviews] = useState([]);
    const [givenReviews, setGivenReviews] = useState([]);

    const [receivedAverage, setReceivedAverage] = useState(0);
    const [givenAverage, setGivenAverage] = useState(0);

    const [receivedTotal, setReceivedTotal] = useState(0);
    const [givenTotal, setGivenTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const fetchReviews = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await api.get("/provider/providers/reviews");

            if (response.data.success) {
                const data = response.data;

                setReceivedReviews(data.received_reviews || []);
                setGivenReviews(data.given_reviews || []);

                setReceivedAverage(
                    Number(data.received_average_rating || 0)
                );

                setGivenAverage(
                    Number(data.given_average_rating || 0)
                );

                setReceivedTotal(
                    Number(data.received_total_reviews || 0)
                );

                setGivenTotal(
                    Number(data.given_total_reviews || 0)
                );
            } else {
                setError(
                    response.data.message ||
                    "Unable to load reviews."
                );
            }
        } catch (err) {
            console.error("Provider Reviews Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load reviews. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-2">
                    <Loader2
                        size={24}
                        className="animate-spin text-blue-600"
                    />
                    <p className="text-[11px] font-semibold text-slate-500">
                        Loading reviews...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-3 sm:p-5">
            <div className="mx-auto max-w-4xl space-y-3.5">

                {/* TOP BAR */}
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => navigate("/provider/profile")}
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-blue-600"
                    >
                        <ArrowLeft
                            size={14}
                            className="transition-transform group-hover:-translate-x-0.5"
                        />
                        Back to Profile
                    </button>

                    <button
                        type="button"
                        onClick={() => fetchReviews(true)}
                        disabled={refreshing}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-60"
                    >
                        <RefreshCw
                            size={11}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {/* ERROR */}
                {error && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                        <div className="flex items-center gap-2">
                            <AlertCircle size={14} className="shrink-0" />
                            <span>{error}</span>
                        </div>

                        <button
                            type="button"
                            onClick={() => fetchReviews(true)}
                            className="shrink-0 font-bold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* HERO */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-yellow-100 bg-yellow-50">
                                <Star
                                    size={16}
                                    className="fill-yellow-400 text-yellow-500"
                                />
                            </div>

                            <div>
                                <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                                    Customer Reviews
                                </h1>

                                <p className="text-[11px] text-slate-500">
                                    View feedback received and reviews given to customers
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 self-start rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 sm:self-auto">
                            <div>
                                <span className="block text-lg font-extrabold text-slate-900">
                                    {receivedTotal + givenTotal}
                                </span>
                                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                                    Total Activities
                                </span>
                            </div>

                            <div className="h-7 w-px bg-slate-200" />

                            <div>
                                <span className="block text-lg font-extrabold text-slate-900">
                                    {receivedTotal}
                                </span>
                                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                                    Received
                                </span>
                            </div>

                            <div className="h-7 w-px bg-slate-200" />

                            <div>
                                <span className="block text-lg font-extrabold text-slate-900">
                                    {givenTotal}
                                </span>
                                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                                    Given
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* STATISTICS */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <RatingSummary
                        title="Your Average Customer Rating"
                        average={receivedAverage}
                        total={receivedTotal}
                        icon={Star}
                    />

                    <RatingSummary
                        title="Your Average Rating Given"
                        average={givenAverage}
                        total={givenTotal}
                        icon={UserRoundCheck}
                    />
                </div>

                {/* RECEIVED REVIEWS */}
                <section className="space-y-2.5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Reviews Received
                            </h2>
                            <p className="text-[10px] text-slate-500">
                                Feedback submitted by your customers
                            </p>
                        </div>

                        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                            {receivedTotal} Reviews
                        </span>
                    </div>

                    {receivedReviews.length === 0 ? (
                        <EmptyReviews
                            title="No Customer Reviews Yet"
                            description="Customer ratings and comments will appear here after customers review your completed services."
                        />
                    ) : (
                        <div className="space-y-2.5">
                            {receivedReviews.map((review) => (
                                <ReviewCard
                                    key={`received-${review.id}`}
                                    review={review}
                                    type="received"
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* GIVEN REVIEWS */}
                <section className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Reviews Given
                            </h2>
                            <p className="text-[10px] text-slate-500">
                                Feedback you submitted for your customers
                            </p>
                        </div>

                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                            {givenTotal} Reviews
                        </span>
                    </div>

                    {givenReviews.length === 0 ? (
                        <EmptyReviews
                            title="No Reviews Given Yet"
                            description="Reviews you submit for customers after completing their services will appear here."
                        />
                    ) : (
                        <div className="space-y-2.5">
                            {givenReviews.map((review) => (
                                <ReviewCard
                                    key={`given-${review.id}`}
                                    review={review}
                                    type="given"
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* FOOTER NOTE */}
                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                    <p className="text-[10px] leading-relaxed text-slate-500">
                        <span className="font-bold text-slate-700">
                            Note:
                        </span>{" "}
                        Reviews Received are ratings given by customers to you.
                        Reviews Given are ratings you submitted for customers.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ProviderReviews;
