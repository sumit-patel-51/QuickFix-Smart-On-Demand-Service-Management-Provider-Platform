
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('password_reset_otps', function (Blueprint $table) {
            $table->id();

            $table->string('email', 150)->unique();

            // Hashed OTP
            $table->string('otp');

            // OTP expiry
            $table->timestamp('expires_at');

            // OTP verification
            $table->timestamp('verified_at')->nullable();

            // Maximum attempts
            $table->unsignedTinyInteger('attempts')->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('password_reset_otps');
    }
};
