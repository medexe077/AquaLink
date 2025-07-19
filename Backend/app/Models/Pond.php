<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pond extends Model
{
    use HasFactory;

    protected $fillable = [
        'zone_id',
        'farmer_id',
        'name',
        'description',
        'capacity_liters',
        'depth_meters',
        'surface_area_sqm',
        'fish_species',
        'fish_count',
        'stocking_date',
        'expected_harvest_date',
        'status',
        'water_quality_targets',
        'feeding_schedule',
        'metadata',
    ];

    protected $casts = [
        'capacity_liters' => 'decimal:2',
        'depth_meters' => 'decimal:2',
        'surface_area_sqm' => 'decimal:2',
        'fish_count' => 'integer',
        'stocking_date' => 'datetime',
        'expected_harvest_date' => 'datetime',
        'water_quality_targets' => 'array',
        'feeding_schedule' => 'array',
        'metadata' => 'array',
    ];

    /**
     * Get the zone that owns the pond
     */
    public function zone(): BelongsTo
    {
        return $this->belongsTo(Zone::class);
    }

    /**
     * Get the farmer that owns the pond
     */
    public function farmer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'farmer_id');
    }

    /**
     * Get all sensors in this pond
     */
    public function sensors(): HasMany
    {
        return $this->hasMany(Sensor::class);
    }

    /**
     * Get active sensors in this pond
     */
    public function activeSensors()
    {
        return $this->sensors()->where('status', 'online');
    }

    /**
     * Get sensor count
     */
    public function getSensorCountAttribute(): int
    {
        return $this->sensors()->count();
    }

    /**
     * Check if pond is healthy
     */
    public function isHealthy(): bool
    {
        return $this->status === 'healthy';
    }

    /**
     * Check if pond needs attention
     */
    public function needsAttention(): bool
    {
        return in_array($this->status, ['warning', 'critical']);
    }

    /**
     * Get days until harvest
     */
    public function getDaysUntilHarvestAttribute(): ?int
    {
        if (!$this->expected_harvest_date) {
            return null;
        }

        return now()->diffInDays($this->expected_harvest_date, false);
    }

    /**
     * Scope for ponds by status
     */
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope for ponds by farmer
     */
    public function scopeByFarmer($query, $farmerId)
    {
        return $query->where('farmer_id', $farmerId);
    }

    /**
     * Scope for ponds by zone
     */
    public function scopeByZone($query, $zoneId)
    {
        return $query->where('zone_id', $zoneId);
    }
}
