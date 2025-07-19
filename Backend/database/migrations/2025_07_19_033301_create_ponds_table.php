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
        Schema::create('ponds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('zone_id')->constrained()->onDelete('cascade');
            $table->foreignId('farmer_id')->constrained('users')->onDelete('cascade');
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('capacity_liters', 12, 2)->nullable(); // Pond capacity in liters
            $table->decimal('depth_meters', 5, 2)->nullable(); // Depth in meters
            $table->decimal('surface_area_sqm', 10, 2)->nullable(); // Surface area in square meters
            $table->string('fish_species')->nullable();
            $table->integer('fish_count')->default(0);
            $table->date('stocking_date')->nullable();
            $table->date('expected_harvest_date')->nullable();
            $table->enum('status', ['healthy', 'warning', 'critical', 'maintenance', 'empty'])->default('healthy');
            $table->json('water_quality_targets')->nullable(); // Target pH, temperature, oxygen levels
            $table->json('feeding_schedule')->nullable(); // Feeding times and amounts
            $table->json('metadata')->nullable(); // Additional pond-specific data
            $table->timestamps();

            // Indexes
            $table->index(['zone_id', 'status']);
            $table->index(['farmer_id', 'status']);
            $table->index('status');
            $table->index('fish_species');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ponds');
    }
};
