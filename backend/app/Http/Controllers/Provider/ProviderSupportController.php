<?php

namespace App\Http\Controllers\Provider;

use App\Http\Controllers\Controller;
use App\Models\SupportRequest;
use App\Models\SupportReply;
use Illuminate\Http\Request;

class ProviderSupportController extends Controller
{
    /**
     * Create a contact support ticket.
     */
    public function contact(Request $request)
    {
        return $this->createTicket($request, 'contact');
    }

    /**
     * Create a problem report ticket.
     */
    public function reportProblem(Request $request)
    {
        return $this->createTicket($request, 'problem');
    }

    /**
     * Common ticket creation method.
     */
   
private function createTicket(Request $request, string $type)
{
    $validated = $request->validate([
        'category' => 'required|string|max:100',
        'subject' => 'required|string|max:150',
        'message' => 'required|string|min:10|max:5000',
        'priority' => 'nullable|in:low,medium,high,urgent',
        'attachment' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
    ]);

    $attachmentPath = null;

    if ($request->hasFile('attachment')) {
        $attachmentPath = $request->file('attachment')
            ->store('support-attachments', 'public');
    }

    $supportRequest = SupportRequest::create([
        'user_id' => $request->user()->id,
        'requester_type' => 'provider',
        'request_type' => $type,
        'category' => $validated['category'],
        'subject' => $validated['subject'],
        'message' => $validated['message'],
        'attachment' => $attachmentPath,
        'priority' => $validated['priority'] ?? 'medium',
        'status' => 'open',
    ]);

    return response()->json([
        'success' => true,
        'message' => $type === 'contact'
            ? 'Your support request has been submitted successfully.'
            : 'Your problem has been reported successfully.',
        'data' => $supportRequest,
    ], 201);
}


    /**
     * Get provider's support requests.
     */
    public function myRequests(Request $request)
    {
        $query = SupportRequest::where('user_id', $request->user()->id)
            ->where('requester_type', 'provider');

        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
              $q->where('subject', 'LIKE', "%{$search}%")
    ->orWhere('category', 'LIKE', "%{$search}%")
    ->orWhere('message', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('type')) {
            $query->where('request_type', $request->type);
        }

        $requests = $query
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return response()->json([
            'success' => true,
            'message' => 'Support requests fetched successfully.',
            'data' => $requests,
        ]);
    }

    /**
     * Get one support request with replies.
     */
    public function show(Request $request, $id)
    {
        $supportRequest = SupportRequest::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->where('requester_type', 'provider')
            ->first();

        if (!$supportRequest) {
            return response()->json([
                'success' => false,
                'message' => 'Support request not found.',
            ], 404);
        }

        $replies = SupportReply::where(
            'support_request_id',
            $supportRequest->id
        )
            ->with('sender:id,name')
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Support request details fetched successfully.',
            'data' => [
                'request' => $supportRequest,
                'replies' => $replies,
            ],
        ]);
    }

    /**
     * Provider replies to a support ticket.
     */
    public function reply(Request $request, $id)
    {
        $supportRequest = SupportRequest::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->where('requester_type', 'provider')
            ->first();

        if (!$supportRequest) {
            return response()->json([
                'success' => false,
                'message' => 'Support request not found.',
            ], 404);
        }

        if (in_array($supportRequest->status, ['closed', 'resolved'])) {
            return response()->json([
                'success' => false,
                'message' => 'You cannot reply to a closed or resolved ticket.',
            ], 422);
        }

        $validated = $request->validate([
            'message' => 'required|string|min:2|max:5000',
            'attachment' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $attachmentPath = null;

        if ($request->hasFile('attachment')) {
            $attachmentPath = $request->file('attachment')
                ->store('support-attachments', 'public');
        }

        $reply = SupportReply::create([
            'support_request_id' => $supportRequest->id,
            'sender_id' => $request->user()->id,
            'sender_type' => 'provider',
            'message' => $validated['message'],
            'attachment' => $attachmentPath,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Your reply has been sent successfully.',
            'data' => $reply,
        ], 201);
    }

    /**
     * Provider closes their support ticket.
     */
    public function close(Request $request, $id)
    {
        $supportRequest = SupportRequest::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->where('requester_type', 'provider')
            ->first();

        if (!$supportRequest) {
            return response()->json([
                'success' => false,
                'message' => 'Support request not found.',
            ], 404);
        }

        if ($supportRequest->status === 'closed') {
            return response()->json([
                'success' => false,
                'message' => 'This ticket is already closed.',
            ], 422);
        }

        $supportRequest->update([
            'status' => 'closed',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Support ticket closed successfully.',
            'data' => $supportRequest,
        ]);
    }
}
