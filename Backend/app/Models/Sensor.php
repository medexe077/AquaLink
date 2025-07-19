<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Sensor extends Model
{
    use HasFactory;

    protected $fillable = [
        'pond_id',
        'sensor_id',
        'name',
        'type',
        'unit',
        'min_value',
        'max_value',
        'current_value',
        'last_reading_at',
        'status',
        'location_in_pond',
        'reading_interval_minutes',
        'calibration_data',
        'metadata',
    ];

    protected $casts = [
        'min_value' => 'decimal:3',
        'max_value' => 'decimal:3',
        'current_value' => 'decimal:3',
        'last_reading_at' => 'datetime',
        'reading_interval_minutes' => 'integer',
        'calibration_data' => 'array',
        'metadata' => 'array',
    ];

    /**
     * Get the pond that owns the sensor
     */
    public function pond(): BelongsTo
    {
        return $this->belongsTo(Pond::class);
    }

    /**
     * Get all readings for this sensor
     */
    public function readings(): HasMany
    {
        return $this->hasMany(SensorReading::class);
    }

    /**
     * Get recent readings
     */
    public function recentReadings($hours = 24)
    {
        return $this->readings()
            ->where('recorded_at', '>=', now()->subHours($hours))
            ->orderBy('recorded_at', 'desc');
    }

    /**
     * Check if sensor is online
     */
    public function isOnline(): bool
    {
        return $this->status === 'online';
    }

    /**
     * Check if current value is within acceptable range
     */
    public function isValueNormal(): bool
    {
        if (!$this->current_value || !$this->min_value || !$this->max_value) {
            return true; // Can't determine if no thresholds set
        }

        return $this->current_value >= $this->min_value &&
               $this->current_value <= $this->max_value;
    }

    /**
     * Get status based on current value
     */
    public function getReadingStatusAttribute(): string
    {
        if (!$this->isValueNormal()) {
            return 'critical';
        }

        // Add warning logic here if needed (e.g., close to thresholds)
        return 'normal';
    }

    /**
     * Scope for sensors by type
     */
    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope for online sensors
     */
    public function scopeOnline($query)
    {
        return $query->where('status', 'online');
    }

    /**
     * Scope for sensors by pond
     */
    public function scopeByPond($query, $pondId)
    {
        return $query->where('pond_id', $pondId);
    }
}
