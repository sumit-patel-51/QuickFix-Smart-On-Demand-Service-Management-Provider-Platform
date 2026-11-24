<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupportRequest extends Model
{
    protected $fillable = [
        'user_id',
        'requester_type',
        'request_type',
        'service_request_id',
        'category',
        'subject',
        'message',
        'attachment',
        'priority',
        'status',
        'assigned_admin_id',
    ];

    /*
    |--------------------------------------------------------------------------
    | Ticket Owner
    |--------------------------------------------------------------------------
    */

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /*
    |--------------------------------------------------------------------------
    | Related Booking
    |--------------------------------------------------------------------------
    */

    public function booking(): BelongsTo
    {
        return $this->belongsTo(
            ServiceRequest::class,
            'service_request_id'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Assigned Admin
    |--------------------------------------------------------------------------
    */

    public function assignedAdmin(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'assigned_admin_id'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Ticket Replies
    |--------------------------------------------------------------------------
    */

    public function replies(): HasMany
    {
        return $this->hasMany(
            SupportReply::class
        )->orderBy('created_at', 'asc');
    }
}
