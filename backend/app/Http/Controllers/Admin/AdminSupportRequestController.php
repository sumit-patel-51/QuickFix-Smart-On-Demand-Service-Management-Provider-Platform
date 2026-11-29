<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SupportRequest;
use App\Models\SupportReply;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminSupportRequestController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Dashboard Statistics
    |--------------------------------------------------------------------------
    */

    public function stats()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'total' => SupportRequest::count(),

                'open' => SupportRequest::where('status', 'open')->count(),

                'in_progress' => SupportRequest::where(
                    'status',
                    'in_progress'
                )->count(),

                'resolved' => SupportRequest::where(
                    'status',
                    'resolved'
                )->count(),

                'closed' => SupportRequest::where(
                    'status',
                    'closed'
                )->count(),

                'customers' => SupportRequest::where(
                    'requester_type',
                    'customer'
                )->count(),

                'providers' => SupportRequest::where(
                    'requester_type',
                    'provider'
                )->count(),

                'urgent' => SupportRequest::where(
                    'priority',
                    'urgent'
                )->count(),
            ],
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | Get All Support Requests
    |--------------------------------------------------------------------------
    */

    public function index(Request $request)
    {
        $query = SupportRequest::with([
            'user:id,name,email',
            'assignedAdmin:id,name,email',
        ]);

        // Search by Ticket ID, Subject or Customer/Provider Name
        if ($request->filled('search')) {

            $search = trim($request->search);

            $query->where(function ($q) use ($search) {

                // Ticket ID search
                if (ctype_digit($search)) {
                    $q->where('id', (int) $search);
                }

                $q->orWhere('subject', 'like', "%{$search}%")

                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where(
                            'name',
                            'like',
                            "%{$search}%"
                        );
                    });
            });
        }

        // Customer / Provider filter
        if (
            $request->filled('requester_type') &&
            $request->requester_type !== 'all'
        ) {
            $query->where(
                'requester_type',
                $request->requester_type
            );
        }

        // Contact / Problem filter
        if (
            $request->filled('request_type') &&
            $request->request_type !== 'all'
        ) {
            $query->where(
                'request_type',
                $request->request_type
            );
        }

        // Priority filter
        if (
            $request->filled('priority') &&
            $request->priority !== 'all'
        ) {
            $query->where(
                'priority',
                $request->priority
            );
        }

        // Status filter
        if (
            $request->filled('status') &&
            $request->status !== 'all'
        ) {
            $query->where(
                'status',
                $request->status
            );
        }

        // Pagination
        $perPage = min(
            max((int) $request->input('per_page', 10), 1),
            50
        );

        $tickets = $query
            ->orderByDesc('created_at')
            ->paginate($perPage)
            ->withQueryString();

        return response()->json([
            'success' => true,
            'message' => 'Support requests fetched successfully.',
            'data' => $tickets,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | Get Single Ticket Details
    |--------------------------------------------------------------------------
    */

    public function show($id)
    {
        $ticket = SupportRequest::with([
            'user:id,name,email,phone',
            'booking',
            'assignedAdmin:id,name,email',
            'replies.sender:id,name',
        ])->find($id);

        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Support ticket not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Support ticket details fetched successfully.',
            'data' => $ticket,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | Admin Reply
    |--------------------------------------------------------------------------
    */

    public function reply(Request $request, $id)
    {
        $ticket = SupportRequest::find($id);

        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Support ticket not found.',
            ], 404);
        }

        if (in_array($ticket->status, ['resolved', 'closed'])) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot reply to a resolved or closed ticket.',
            ], 422);
        }

        $validated = $request->validate([
            'message' => [
                'required',
                'string',
                'min:1',
                'max:5000',
            ],

            'attachment' => [
                'nullable',
                'file',
                'mimes:jpg,jpeg,png,webp,pdf',
                'max:5120',
            ],
        ]);

        $attachmentPath = null;

        if ($request->hasFile('attachment')) {

            $attachmentPath = $request->file('attachment')
                ->store('support-replies', 'public');
        }

        $reply = SupportReply::create([
            'support_request_id' => $ticket->id,
            'sender_id' => $request->user()->id,
            'sender_type' => 'admin',
            'message' => $validated['message'],
            'attachment' => $attachmentPath,
        ]);

        // Open ticket automatically becomes in progress
        if ($ticket->status === 'open') {
            $ticket->update([
                'status' => 'in_progress',
            ]);
        }

        $reply->load('sender:id,name');

        return response()->json([
            'success' => true,
            'message' => 'Reply sent successfully.',
            'data' => $reply,
        ], 201);
    }


    /*
    |--------------------------------------------------------------------------
    | Update Ticket Status
    |--------------------------------------------------------------------------
    */

    public function updateStatus(Request $request, $id)
    {
        $ticket = SupportRequest::find($id);

        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Support ticket not found.',
            ], 404);
        }

        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'open',
                    'in_progress',
                    'resolved',
                    'closed',
                ]),
            ],
        ]);

        $ticket->update([
            'status' => $validated['status'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Ticket status updated successfully.',
            'data' => $ticket->fresh(),
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | Update Ticket Priority
    |--------------------------------------------------------------------------
    */

    public function updatePriority(Request $request, $id)
    {
        $ticket = SupportRequest::find($id);

        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Support ticket not found.',
            ], 404);
        }

        $validated = $request->validate([
            'priority' => [
                'required',
                Rule::in([
                    'low',
                    'medium',
                    'high',
                    'urgent',
                ]),
            ],
        ]);

        $ticket->update([
            'priority' => $validated['priority'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Ticket priority updated successfully.',
            'data' => $ticket->fresh(),
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | Assign Ticket To Admin
    |--------------------------------------------------------------------------
    */

    public function assign(Request $request, $id)
    {
        $ticket = SupportRequest::find($id);

        if (!$ticket) {
            return response()->json([
                'success' => false,
                'message' => 'Support ticket not found.',
            ], 404);
        }

        $validated = $request->validate([
            'assigned_admin_id' => [
                'nullable',
                'integer',
                'exists:users,id',
            ],
        ]);

        $adminId = $validated['assigned_admin_id'] ?? null;

        if ($adminId !== null) {

            $isAdmin = User::where('id', $adminId)
                ->where('role', 'admin')
                ->where('status', 'active')
                ->exists();

            if (!$isAdmin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Selected user is not an active admin.',
                ], 422);
            }
        }

        $ticket->update([
            'assigned_admin_id' => $adminId,
        ]);

        return response()->json([
            'success' => true,
            'message' => $adminId
                ? 'Ticket assigned successfully.'
                : 'Ticket unassigned successfully.',
            'data' => $ticket->fresh()->load(
                'assignedAdmin:id,name,email'
            ),
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | Get Admin List
    |--------------------------------------------------------------------------
    */

    public function admins()
    {
        $admins = User::where('role', 'admin')
            ->where('status', 'active')
            ->select('id', 'name', 'email')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $admins,
        ]);
    }

    /*
|--------------------------------------------------------------------------
| Export Support Requests CSV
|--------------------------------------------------------------------------
*/

public function export(Request $request)
{
    $query = SupportRequest::with([
        'user:id,name,email,phone',
        'assignedAdmin:id,name,email',
    ]);

    // Search filter
    if ($request->filled('search')) {
        $search = trim($request->search);

        $query->where(function ($q) use ($search) {
            if (ctype_digit($search)) {
                $q->where('id', (int) $search);
            }

            $q->orWhere('subject', 'like', "%{$search}%")
                ->orWhereHas('user', function ($userQuery) use ($search) {
                    $userQuery->where('name', 'like', "%{$search}%");
                });
        });
    }

    // Requester filter
    if ($request->filled('requester_type') && $request->requester_type !== 'all') {
        $query->where('requester_type', $request->requester_type);
    }

    // Request type filter
    if ($request->filled('request_type') && $request->request_type !== 'all') {
        $query->where('request_type', $request->request_type);
    }

    // Priority filter
    if ($request->filled('priority') && $request->priority !== 'all') {
        $query->where('priority', $request->priority);
    }

    // Status filter
    if ($request->filled('status') && $request->status !== 'all') {
        $query->where('status', $request->status);
    }

    $fileName = 'support-requests-' . now()->format('Y-m-d') . '.csv';

    return response()->streamDownload(function () use ($query) {
        $handle = fopen('php://output', 'w');

        // Excel UTF-8 support
        fwrite($handle, "\xEF\xBB\xBF");

        fputcsv($handle, [
            'Ticket ID',
            'Requester Name',
            'Requester Email',
            'Requester Phone',
            'Requester Type',
            'Subject',
            'Category',
            'Request Type',
            'Priority',
            'Status',
            'Assigned Admin',
            'Service Request ID',
            'Message',
            'Created At',
            'Updated At',
        ]);

        // Prevent CSV formula injection
        $safeCsvValue = function ($value) {
            $value = (string) ($value ?? '');

            if (preg_match('/^[\s]*[=+\-@]/u', $value)) {
                return "'" . $value;
            }

            return $value;
        };

        $query->orderByDesc('created_at')
            ->orderByDesc('id')
            ->chunk(500, function ($tickets) use ($handle, $safeCsvValue) {
                foreach ($tickets as $ticket) {
                    fputcsv($handle, [
                        $safeCsvValue('TKT-' . str_pad($ticket->id, 5, '0', STR_PAD_LEFT)),
                        $safeCsvValue($ticket->user?->name),
                        $safeCsvValue($ticket->user?->email),
                        $safeCsvValue($ticket->user?->phone),
                        $safeCsvValue($ticket->requester_type),
                        $safeCsvValue($ticket->subject),
                        $safeCsvValue($ticket->category),
                        $safeCsvValue($ticket->request_type),
                        $safeCsvValue($ticket->priority),
                        $safeCsvValue($ticket->status),
                        $safeCsvValue($ticket->assignedAdmin?->name ?? 'Unassigned'),
                        $safeCsvValue($ticket->service_request_id),
                        $safeCsvValue($ticket->message),
                        $safeCsvValue($ticket->created_at?->format('Y-m-d H:i:s')),
                        $safeCsvValue($ticket->updated_at?->format('Y-m-d H:i:s')),
                    ]);
                }
            });

        fclose($handle);
    }, $fileName, [
        'Content-Type' => 'text/csv; charset=UTF-8',
        'Cache-Control' => 'no-store, no-cache',
    ]);
}
}
