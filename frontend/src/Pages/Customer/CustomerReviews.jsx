
import React, { useEffect, useState } from "react";
import {
    ArrowLeft,
    Star,
    User,
    MessageSquare,
    Loader2,
    AlertCircle,
    RefreshCw,
    Wrench,
    ThumbsUp,
    Inbox,
    CalendarDays,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

/*
|--------------------------------------------------------------------------
| Avatar Component
|--------------------------------------------------------------------------
*/

const ReviewAvatar = ({ name, image }) => {
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        setImageError(false);
    }, [image]);

    return (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-orange-100 bg-orange-50 text-orange-600">
            {image && !imageError ? (
                <img
                    src={image}
                    alt={name || "User"}
                    className="h-full w-full object-cover"
                    onError={() => setImageError(true)}
                />
            ) : (
                <span className="text-lg font-bold">
                    {name?.trim()?.charAt(0)?.toUpperCase() || (
                        <User size={20} />
                    )}
                </span>
            )}
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Star Rating Component
|--------------------------------------------------------------------------
*/

const ReviewStars = ({ rating, size = 16 }) => (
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

/*
|--------------------------------------------------------------------------
| Review Card
|--------------------------------------------------------------------------
*/

const ReviewCard = ({ review, type }) => {
    const isReceived = type === "received";

    const person = isReceived
        ? review.provider
        : review.provider;

    const date = review.created_at
        ? new Date(review.created_at).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : null;

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-orange-200 sm:p-5">

            {/* Person Details */}
            <div className="flex items-start justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">

                    <ReviewAvatar
                        name={person?.name}
                        image={person?.profile_image}
                    />

                    <div className="min-w-0">

                        <h3 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                            {person?.name || "Service Provider"}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            {isReceived
                                ? "Service Provider · Reviewer"
                                : "Service Provider · Your Review"}
                        </p>

                    </div>

                </div>

                {date && (
                    <span className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-500">
                        <CalendarDays size={13} />
                        {date}
                    </span>
                )}

            </div>

            {/* Service Information */}
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">

                <Wrench size={15} className="text-orange-500" />

                <span className="text-xs font-medium text-slate-600">
                    {review.service?.name || "Service"}
                </span>

                {review.service_request_id && (
                    <span className="ml-auto text-xs text-slate-400">
                        Booking #{review.service_request_id}
                    </span>
                )}

            </div>

            {/* Rating */}
            <div className="mt-4 flex flex-wrap items-center gap-2">

                <ReviewStars rating={review.rating} size={17} />

                <span className="text-sm font-bold text-slate-800">
                    {Number(review.rating).toFixed(1)} / 5
                </span>

            </div>

            {/* Comment */}
            {review.comment ? (
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">

                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-600">

                        <MessageSquare
                            size={15}
                            className="text-orange-500"
                        />

                        {isReceived
                            ? "Provider's Feedback About You"
                            : "Your Feedback"}

                    </div>

                    <p className="text-sm leading-6 text-slate-700">
                        “{review.comment}”
                    </p>

                </div>
            ) : (
                <p className="mt-4 text-sm italic text-slate-400">
                    No written comment was provided.
                </p>
            )}

        </article>
    );
};

/*
|--------------------------------------------------------------------------
| Statistics Card
|--------------------------------------------------------------------------
*/

const RatingSummary = ({
    title,
    description,
    total,
    average,
    icon: Icon,
}) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex items-center justify-between">

            <div>
                <p className="text-sm font-semibold text-slate-700">
                    {title}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    {description}
                </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Icon size={21} />
            </div>

        </div>

        <div className="mt-5 flex items-center justify-between">

            <div>
                <div className="flex items-center gap-2">

                    <span className="text-3xl font-extrabold text-slate-900">
                        {Number(average).toFixed(1)}
                    </span>

                    <ReviewStars rating={average} size={13} />

                </div>

                <p className="mt-1 text-xs text-slate-500">
                    Average Rating
                </p>
            </div>

            <div className="text-right">

                <p className="text-2xl font-extrabold text-slate-900">
                    {total}
                </p>

                <p className="text-xs text-slate-500">
                    Total Reviews
                </p>

            </div>

        </div>

    </div>
);

/*
|--------------------------------------------------------------------------
| Empty State
|--------------------------------------------------------------------------
*/

const EmptyReviews = ({ received, navigate }) => (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center shadow-sm">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">

            {received ? (
                <Inbox size={26} />
            ) : (
                <MessageSquare size={26} />
            )}

        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900">
            {received
                ? "No Reviews Received Yet"
                : "No Reviews Given Yet"}
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">

            {received
                ? "Reviews submitted by service providers about you will appear here after they review your completed bookings."
                : "Reviews you submit to service providers after completing a service will appear here."}

        </p>

        {!received && (
            <button
                type="button"
                onClick={() => navigate("/customer/bookings")}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
            >
                <Wrench size={17} />
                View My Bookings
            </button>
        )}

    </div>
);

/*
|--------------------------------------------------------------------------
| Main Customer Reviews Page
|--------------------------------------------------------------------------
*/

const CustomerReviews = () => {

    const navigate = useNavigate();

    const [givenReviews, setGivenReviews] = useState([]);
    const [receivedReviews, setReceivedReviews] = useState([]);

    const [givenAverage, setGivenAverage] = useState(0);
    const [receivedAverage, setReceivedAverage] = useState(0);

    const [givenTotal, setGivenTotal] = useState(0);
    const [receivedTotal, setReceivedTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    /*
    |--------------------------------------------------------------------------
    | Fetch Both Reviews
    |--------------------------------------------------------------------------
    */

    const fetchReviews = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await api.get("/customer/my-reviews");

            const data = response.data;

            if (data.success) {

                // Customer → Provider
                setGivenReviews(data.given_reviews || []);

                setGivenAverage(
                    Number(data.given_average_rating || 0)
                );

                setGivenTotal(
                    Number(data.given_total_reviews || 0)
                );

                // Provider → Customer
                setReceivedReviews(data.received_reviews || []);

                setReceivedAverage(
                    Number(data.received_average_rating || 0)
                );

                setReceivedTotal(
                    Number(data.received_total_reviews || 0)
                );

            } else {

                setError(
                    data.message || "Unable to load your reviews."
                );

            }

        } catch (err) {

            console.error("Customer Reviews Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your reviews. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */

    if (loading) {

        return (
            <div className="flex min-h-[400px] items-center justify-center bg-slate-50">

                <div className="flex flex-col items-center gap-3">

                    <Loader2
                        size={28}
                        className="animate-spin text-orange-600"
                    />

                    <p className="text-sm font-medium text-slate-500">
                        Loading your reviews...
                    </p>

                </div>

            </div>
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Main UI
    |--------------------------------------------------------------------------
    */

    return (

        <div className="min-h-screen bg-slate-50 p-4 sm:p-6">

            <div className="mx-auto max-w-5xl space-y-6">

                {/* TOP BAR */}

                <div className="flex items-center justify-between gap-3">

                    <button
                        type="button"
                        onClick={() => navigate("/customer/profile")}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-orange-600"
                    >
                        <ArrowLeft size={17} />
                        Back to My Profile
                    </button>

                    <button
                        type="button"
                        onClick={fetchReviews}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>

                </div>

                {/* ERROR */}

                {error && (

                    <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">

                        <AlertCircle size={19} className="shrink-0" />

                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={fetchReviews}
                            className="ml-auto font-bold underline"
                        >
                            Retry
                        </button>

                    </div>

                )}

                {/* PAGE HEADER */}

                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

                    <div className="flex items-center gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-yellow-100 bg-yellow-50">

                            <Star
                                size={24}
                                className="fill-yellow-400 text-yellow-500"
                            />

                        </div>

                        <div>

                            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                                My Reviews
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage and view all your ratings and feedback.
                            </p>

                        </div>

                    </div>

                    {/* OVERALL COUNTS */}

                    <div className="mt-6 grid grid-cols-2 gap-3">

                        <div className="rounded-xl bg-orange-50 p-4">

                            <p className="text-xs font-semibold text-orange-700">
                                Reviews Given
                            </p>

                            <p className="mt-1 text-2xl font-extrabold text-orange-700">
                                {givenTotal}
                            </p>

                        </div>

                        <div className="rounded-xl bg-blue-50 p-4">

                            <p className="text-xs font-semibold text-blue-700">
                                Reviews Received
                            </p>

                            <p className="mt-1 text-2xl font-extrabold text-blue-700">
                                {receivedTotal}
                            </p>

                        </div>

                    </div>

                </div>

                {/* STATISTICS */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <RatingSummary
                        title="Reviews Given"
                        description="Your ratings to service providers"
                        total={givenTotal}
                        average={givenAverage}
                        icon={ThumbsUp}
                    />

                    <RatingSummary
                        title="Reviews Received"
                        description="Providers' ratings about you"
                        total={receivedTotal}
                        average={receivedAverage}
                        icon={Star}
                    />

                </div>

                {/* ==================================================
                    SECTION 1: REVIEWS GIVEN
                ================================================== */}

                <section className="space-y-4">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                        <div>

                            <h2 className="text-lg font-bold text-slate-900">
                                Reviews Given
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Feedback you have submitted to providers.
                            </p>

                        </div>

                        <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
                            {givenTotal} {givenTotal === 1 ? "Review" : "Reviews"}
                        </span>

                    </div>

                    {givenReviews.length === 0 ? (

                        <EmptyReviews
                            received={false}
                            navigate={navigate}
                        />

                    ) : (

                        <div className="space-y-4">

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

                {/* ==================================================
                    SECTION 2: REVIEWS RECEIVED
                ================================================== */}

                <section className="space-y-4">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                        <div>

                            <h2 className="text-lg font-bold text-slate-900">
                                Reviews Received
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Feedback service providers have given about you.
                            </p>

                        </div>

                        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                            {receivedTotal} {receivedTotal === 1 ? "Review" : "Reviews"}
                        </span>

                    </div>

                    {receivedReviews.length === 0 ? (

                        <EmptyReviews
                            received={true}
                            navigate={navigate}
                        />

                    ) : (

                        <div className="space-y-4">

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

            </div>

        </div>

    );
};

export default CustomerReviews;
