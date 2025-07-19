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
        Schema::create('sensors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pond_id')->constrained()->onDelete('cascade');
            $table->string('sensor_id')->unique(); // Physical sensor identifier
            $table->string('name');
            $table->enum('type', ['temperature', 'ph', 'oxygen', 'ammonia', 'nitrite', 'nitrate', 'turbidity', 'water_level']);
            $table->string('unit'); // °C, pH, mg/L, etc.
            $table->decimal('min_value', 8, 3)->nullable(); // Minimum acceptable value
            $table->decimal('max_value', 8, 3)->nullable(); // Maximum acceptable value
            $table->decimal('current_value', 8, 3)->nullable(); // Last recorded value
            $table->timestamp('last_reading_at')->nullable();
            $table->enum('status', ['online', 'offline', 'maintenance', 'error'])->default('online');
            $table->string('location_in_pond')->nullable(); // e.g., "center", "inlet", "outlet"
            $table->integer('reading_interval_minutes')->default(15); // How often it takes readings
            $table->json('calibration_data')->nullable(); // Sensor calibration information
            $table->json('metadata')->nullable(); // Additional sensor-specific data
            $table->timestamps();

            // Indexes
            $table->index(['pond_id', 'type']);
            $table->index(['pond_id', 'status']);
            $table->index('sensor_id');
            $table->index('type');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sensors');
    }
};
