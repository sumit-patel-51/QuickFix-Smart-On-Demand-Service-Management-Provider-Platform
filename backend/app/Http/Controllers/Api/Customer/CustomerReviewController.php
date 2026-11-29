<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Review;

class CustomerReviewController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        /*
        |--------------------------------------------------------------------------
        | 1. Reviews Given By Customer
        |--------------------------------------------------------------------------
        */

        $givenReviews = Review::with([
            'reviewee.provider',
            'serviceRequest.service',
        ])
            ->where('reviewer_id', $user->id)
            ->where('reviewer_role', 'customer')
            ->latest()
            ->get()
            ->map(function ($review) {

                $providerUser = $review->reviewee;
                $provider = $providerUser?->provider;

                $profileImage = $providerUser?->profile_photo;

                if ($profileImage) {
                    $profileImage = asset('storage/' . $profileImage);
                }

                return [
                    'id' => $review->id,
                    'rating' => (float) $review->rating,
                    'comment' => $review->comment,
                    'created_at' => $review->created_at,

                    'service_request_id' => $review->service_request_id,

                    'service' => [
                        'name' => $review->serviceRequest?->service?->name
                            ?? 'Service',
                    ],

                    'provider' => [
                        'id' => $provider?->id,
                        'user_id' => $providerUser?->id,
                        'name' => $providerUser?->name
                            ?? 'Service Provider',
                        'profile_image' => $profileImage,
                    ],
                ];
            });

        /*
        |--------------------------------------------------------------------------
        | 2. Reviews Received From Providers
        |--------------------------------------------------------------------------
        */

        $receivedReviews = Review::with([
            'reviewer.provider',
            'serviceRequest.service',
        ])
            ->where('reviewee_id', $user->id)
            ->where('reviewer_role', 'provider')
            ->latest()
            ->get()
            ->map(function ($review) {

                $providerUser = $review->reviewer;
                $provider = $providerUser?->provider;

                $profileImage = $providerUser?->profile_photo;

                if ($profileImage) {
                    $profileImage = asset('storage/' . $profileImage);
                }

                return [
                    'id' => $review->id,
                    'rating' => (float) $review->rating,
                    'comment' => $review->comment,
                    'created_at' => $review->created_at,

                    'service_request_id' => $review->service_request_id,

                    'service' => [
                        'name' => $review->serviceRequest?->service?->name
                            ?? 'Service',
                    ],

                    'provider' => [
                        'id' => $provider?->id,
                        'user_id' => $providerUser?->id,
                        'name' => $providerUser?->name
                            ?? 'Service Provider',
                        'profile_image' => $profileImage,
                    ],
                ];
            });

        /*
        |--------------------------------------------------------------------------
        | 3. Separate Statistics
        |--------------------------------------------------------------------------
        */

        $givenTotal = $givenReviews->count();

        $receivedTotal = $receivedReviews->count();

        $givenAverage = $givenTotal > 0
            ? round($givenReviews->avg('rating'), 1)
            : 0;

        $receivedAverage = $receivedTotal > 0
            ? round($receivedReviews->avg('rating'), 1)
            : 0;

        /*
        |--------------------------------------------------------------------------
        | 4. Response
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'success' => true,

            // Customer → Provider
            'given_reviews' => $givenReviews,
            'given_total_reviews' => $givenTotal,
            'given_average_rating' => $givenAverage,

            // Provider → Customer
            'received_reviews' => $receivedReviews,
            'received_total_reviews' => $receivedTotal,
            'received_average_rating' => $receivedAverage,

            // Backward compatibility with old frontend
            'reviews' => $givenReviews,
            'total_reviews' => $givenTotal,
            'average_rating' => $givenAverage,
        ]);
    }
}
