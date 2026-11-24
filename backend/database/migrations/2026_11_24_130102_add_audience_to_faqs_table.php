<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('faqs', function (Blueprint $table) {

            $table->enum('audience', [
                'customer',
                'provider',
                'both'
            ])->default('both')->after('category');

        });
    }

    public function down(): void
    {
        Schema::table('faqs', function (Blueprint $table) {

            $table->dropColumn('audience');

        });
    }
};