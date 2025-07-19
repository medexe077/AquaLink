<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('status', ['pending_documents', 'pending_review', 'active', 'rejected', 'banned'])
                  ->default('pending_documents')
                  ->after('role');
            $table->integer('rejection_count')->default(0)->after('status');
            $table->text('rejection_reason')->nullable()->after('rejection_count');
            $table->timestamp('deletion_scheduled_at')->nullable()->after('rejection_reason');
            $table->timestamp('documents_submitted_at')->nullable()->after('deletion_scheduled_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['status', 'rejection_count', 'rejection_reason', 'deletion_scheduled_at', 'documents_submitted_at']);
        });
    }
};
