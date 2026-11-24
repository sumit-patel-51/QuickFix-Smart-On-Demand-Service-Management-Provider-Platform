<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\SupportRequest;
use App\Models\SupportReply;
use App\Models\ServiceRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class CustomerSupportController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Contact Support
    |--------------------------------------------------------------------------
    */

    public function contact(Request $request)
    {
        $validated = $request->validate([
            'category' => [
                'required',
                Rule::in([
                    'booking',
                    'payment',
                    'provider',
                    'account',
                    'technical',
                    'other',
                ]),
            ],

            'service_request_id' => [
                'nullable',
                'integer',
            ],

            'subject' => 'required|string|max:200',

            'message' => 'required|string|min:10|max:5000',

            'attachment' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $user = $request->user();

        // Verify booking belongs to logged-in customer
        if (!empty($validated['service_request_id'])) {
            $bookingExists = ServiceRequest::where(
                'id',
                $validated['service_request_id']
            )->where('customer_id', $user->id)->exists();

            if (!$bookingExists) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid booking selected.',
                ], 422);
            }
        }

        $attachment = null;

        if ($request->hasFile('attachment')) {
            $attachment = $request->file('attachment')
                ->store('support-attachments', 'public');
        }

        $support = SupportRequest::create([
            'user_id' => $user->id,
            'requester_type' => 'customer',
            'request_type' => 'contact',
            'service_request_id' => $validated['service_request_id'] ?? null,
            'category' => $validated['category'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'attachment' => $attachment,
            'priority' => 'medium',
            'status' => 'open',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Your support request has been submitted successfully.',
            'data' => $support,
        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    | Report a Problem
    |--------------------------------------------------------------------------
    */

    public function reportProblem(Request $request)
    {
        $validated = $request->validate([
            'category' => [
                'required',
                Rule::in([
                    'booking_issue',
                    'provider_not_responding',
                    'provider_not_arrived',
                    'payment_failed',
                    'service_not_completed',
                    'app_error',
                    'location_issue',
                    'other',
                ]),
            ],

            'service_request_id' => [
                'nullable',
                'integer',
            ],

            'subject' => 'required|string|max:200',

            'message' => 'required|string|min:10|max:5000',

            'attachment' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $user = $request->user();

        if (!empty($validated['service_request_id'])) {
            $bookingExists = ServiceRequest::where(
                'id',
                $validated['service_request_id']
            )->where('customer_id', $user->id)->exists();

            if (!$bookingExists) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid booking selected.',
                ], 422);
            }
        }

        $attachment = null;

        if ($request->hasFile('attachment')) {
            $attachment = $request->file('attachment')
                ->store('support-attachments', 'public');
        }

        $support = SupportRequest::create([
            'user_id' => $user->id,
            'requester_type' => 'customer',
            'request_type' => 'problem',
            'service_request_id' => $validated['service_request_id'] ?? null,
            'category' => $validated['category'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'attachment' => $attachment,
            'priority' => 'medium',
            'status' => 'open',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Your problem has been reported successfully.',
            'data' => $support,
        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    | My Support Requests
    |--------------------------------------------------------------------------
    */

    public function myRequests(Request $request)
    {
        $requests = SupportRequest::with([
            'booking.service',
        ])
        ->where('user_id', $request->user()->id)
        ->where('requester_type', 'customer')
        ->latest()
        ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $requests,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Single Support Request
    |--------------------------------------------------------------------------
    */

    public function show(Request $request, $id)
    {
        $support = SupportRequest::with([
            'booking.service',
            'replies.sender:id,name',
        ])
        ->where('user_id', $request->user()->id)
        ->where('requester_type', 'customer')
        ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $support,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Customer Reply
    |--------------------------------------------------------------------------
    */

    public function reply(Request $request, $id)
    {
        $validated = $request->validate([
            'message' => 'required|string|min:1|max:5000',
            'attachment' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $support = SupportRequest::where(
            'user_id',
            $request->user()->id
        )
        ->where('requester_type', 'customer')
        ->findOrFail($id);

        if (in_array($support->status, ['resolved', 'closed'])) {
            return response()->json([
                'success' => false,
                'message' => 'This ticket is already resolved or closed.',
            ], 422);
        }

        $attachment = null;

        if ($request->hasFile('attachment')) {
            $attachment = $request->file('attachment')
                ->store('support-attachments', 'public');
        }

        $reply = SupportReply::create([
            'support_request_id' => $support->id,
            'sender_id' => $request->user()->id,
            'sender_type' => 'customer',
            'message' => $validated['message'],
            'attachment' => $attachment,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Reply submitted successfully.',
            'data' => $reply,
        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    | Close Support Request
    |--------------------------------------------------------------------------
    */

    public function close(Request $request, $id)
    {
        $support = SupportRequest::where(
            'user_id',
            $request->user()->id
        )
        ->where('requester_type', 'customer')
        ->findOrFail($id);

        if ($support->status === 'closed') {
            return response()->json([
                'success' => false,
                'message' => 'This ticket is already closed.',
            ], 422);
        }

        $support->update([
            'status' => 'closed',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Support request closed successfully.',
            'data' => $support,
        ]);
    }
}
