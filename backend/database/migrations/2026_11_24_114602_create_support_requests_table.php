
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('support_requests', function (Blueprint $table) {
            $table->id();

            // Unique support ticket number
            $table->string('ticket_number', 30)->unique();

            // Customer or Provider
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->enum('requester_type', [
                'customer',
                'provider'
            ])->default('customer');

            // Contact Support or Report Problem
            $table->enum('request_type', [
                'contact',
                'problem'
            ]);

            // Booking reference (optional)
            $table->foreignId('service_request_id')
                ->nullable()
                ->constrained('service_requests')
                ->nullOnDelete();

            // Ticket information
            $table->string('category', 100);
            $table->string('subject', 200);
            $table->text('message');

            // Optional attachment
            $table->string('attachment')->nullable();

            // Ticket management
            $table->enum('priority', [
                'low',
                'medium',
                'high',
                'urgent'
            ])->default('medium');

            $table->enum('status', [
                'open',
                'in_progress',
                'resolved',
                'closed'
            ])->default('open');

            // Assigned admin
            $table->foreignId('assigned_admin_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();

            $table->index(['user_id', 'requester_type']);
            $table->index(['status', 'priority']);
            $table->index('request_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('support_requests');
    }
};
