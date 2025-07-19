<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Zone extends Model
{
    use HasFactory;

    protected $fillable = [
        'farmer_id',
        'name',
        'description',
        'location',
        'area_hectares',
        'latitude',
        'longitude',
        'status',
        'metadata',
    ];

    protected $casts = [
        'area_hectares' => 'decimal:2',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'metadata' => 'array',
    ];

    /**
     * Get the farmer that owns the zone
     */
    public function farmer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'farmer_id');
    }

    /**
     * Get all ponds in this zone
     */
    public function ponds(): HasMany
    {
        return $this->hasMany(Pond::class);
    }

    /**
     * Get active ponds in this zone
     */
    public function activePonds()
    {
        return $this->ponds()->whereIn('status', ['healthy', 'warning', 'critical']);
    }

    /**
     * Get pond count
     */
    public function getPondCountAttribute(): int
    {
        return $this->ponds()->count();
    }

    /**
     * Get total fish count across all ponds
     */
    public function getTotalFishCountAttribute(): int
    {
        return $this->ponds()->sum('fish_count');
    }

    /**
     * Check if zone is active
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Scope for active zones
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope for zones by farmer
     */
    public function scopeByFarmer($query, $farmerId)
    {
        return $query->where('farmer_id', $farmerId);
    }
}
