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
        Schema::create('sensor_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sensor_id')->constrained()->onDelete('cascade');
            $table->decimal('value', 8, 3);
            $table->timestamp('recorded_at');
            $table->enum('status', ['normal', 'warning', 'critical'])->default('normal');
            $table->json('metadata')->nullable(); // Additional reading data
            $table->timestamps();

            // Indexes for time-series queries
            $table->index(['sensor_id', 'recorded_at']);
            $table->index(['sensor_id', 'status', 'recorded_at']);
            $table->index('recorded_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sensor_readings');
    }
};
