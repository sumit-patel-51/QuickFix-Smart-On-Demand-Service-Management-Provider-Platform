<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SupportReply extends Model
{
    protected $fillable = [
        'support_request_id',
        'sender_id',
        'sender_type',
        'message',
        'attachment',
    ];

    public function supportRequest(): BelongsTo
    {
        return $this->belongsTo(
            SupportRequest::class
        );
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'sender_id'
        );
    }
}
