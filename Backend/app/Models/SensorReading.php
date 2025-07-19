<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SensorReading extends Model
{
    use HasFactory;

    protected $fillable = [
        'sensor_id',
        'value',
        'recorded_at',
        'status',
        'metadata',
    ];

    protected $casts = [
        'value' => 'decimal:3',
        'recorded_at' => 'datetime',
        'metadata' => 'array',
    ];

    /**
     * Get the sensor that owns the reading
     */
    public function sensor(): BelongsTo
    {
        return $this->belongsTo(Sensor::class);
    }

    /**
     * Check if reading is critical
     */
    public function isCritical(): bool
    {
        return $this->status === 'critical';
    }

    /**
     * Check if reading is warning
     */
    public function isWarning(): bool
    {
        return $this->status === 'warning';
    }

    /**
     * Scope for readings by status
     */
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope for readings in date range
     */
    public function scopeInDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('recorded_at', [$startDate, $endDate]);
    }

    /**
     * Scope for recent readings
     */
    public function scopeRecent($query, $hours = 24)
    {
        return $query->where('recorded_at', '>=', now()->subHours($hours));
    }
}
