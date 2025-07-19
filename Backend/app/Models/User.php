<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'status',
        'rejection_count',
        'rejection_reason',
        'deletion_scheduled_at',
        'documents_submitted_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'deletion_scheduled_at' => 'datetime',
            'documents_submitted_at' => 'datetime',
        ];
    }

    /**
     * Check if user is owner
     */
    public function isOwner(): bool
    {
        return $this->role === 'owner';
    }

    /**
     * Check if user is farmer
     */
    public function isFarmer(): bool
    {
        return $this->role === 'farmer';
    }

    /**
     * Status helper methods
     */
    public function isPendingDocuments(): bool
    {
        return $this->status === 'pending_documents';
    }

    public function isPendingReview(): bool
    {
        return $this->status === 'pending_review';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isRejected(): bool
    {
        return $this->status === 'rejected';
    }

    public function isBanned(): bool
    {
        return $this->status === 'banned';
    }

    /**
     * Check if user can access platform features
     */
    public function hasAccess(): bool
    {
        return $this->isActive();
    }

    /**
     * Check if user can resubmit documents
     */
    public function canResubmitDocuments(): bool
    {
        return $this->isRejected() && $this->rejection_count < 3;
    }

    /**
     * Get the farmer's documents
     */
    public function documents(): HasMany
    {
        return $this->hasMany(FarmerDocument::class);
    }

    /**
     * Get pending documents
     */
    public function pendingDocuments(): HasMany
    {
        return $this->documents()->where('status', 'pending');
    }

    /**
     * Get the farmer's zones
     */
    public function zones(): HasMany
    {
        return $this->hasMany(Zone::class, 'farmer_id');
    }

    /**
     * Get the farmer's ponds
     */
    public function ponds(): HasMany
    {
        return $this->hasMany(Pond::class, 'farmer_id');
    }

    /**
     * Get active zones
     */
    public function activeZones()
    {
        return $this->zones()->where('status', 'active');
    }

    /**
     * Get total zone count
     */
    public function getTotalZonesAttribute(): int
    {
        return $this->zones()->count();
    }

    /**
     * Get total pond count
     */
    public function getTotalPondsAttribute(): int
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
     * Get the user's notifications
     */
    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }

    /**
     * Get unread notifications count
     */
    public function getUnreadNotificationsCountAttribute(): int
    {
        return $this->notifications()->where('is_read', false)->count();
    }

    /**
     * Get critical notifications count
     */
    public function getCriticalNotificationsCountAttribute(): int
    {
        return $this->notifications()->where('severity', 'critical')->where('is_resolved', false)->count();
    }
}
