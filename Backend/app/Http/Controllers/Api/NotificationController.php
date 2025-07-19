<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    /**
     * Get all notifications for the authenticated user
     */
    public function index(Request $request): JsonResponse
    {
        $user = Auth::user();

        $query = $user->notifications()
            ->with(['pond:id,name', 'zone:id,name', 'sensor:id,name,type'])
            ->orderBy('created_at', 'desc');

        // Filter by read status
        if ($request->has('is_read')) {
            $query->where('is_read', $request->boolean('is_read'));
        }

        // Filter by resolved status
        if ($request->has('is_resolved')) {
            $query->where('is_resolved', $request->boolean('is_resolved'));
        }

        // Filter by severity
        if ($request->has('severity')) {
            $query->where('severity', $request->get('severity'));
        }

        // Filter by type
        if ($request->has('type')) {
            $query->where('type', $request->get('type'));
        }

        // Pagination
        $perPage = $request->get('per_page', 20);
        $notifications = $query->paginate($perPage);

        return response()->json($notifications);
    }

    /**
     * Get notification statistics
     */
    public function stats(): JsonResponse
    {
        $user = Auth::user();

        $stats = [
            'total' => $user->notifications()->count(),
            'unread' => $user->notifications()->unread()->count(),
            'unresolved' => $user->notifications()->unresolved()->count(),
            'critical' => $user->notifications()->bySeverity('critical')->unresolved()->count(),
            'high' => $user->notifications()->bySeverity('high')->unresolved()->count(),
            'medium' => $user->notifications()->bySeverity('medium')->unresolved()->count(),
            'low' => $user->notifications()->bySeverity('low')->unresolved()->count(),
            'recent_24h' => $user->notifications()->recent(24)->count(),
        ];

        return response()->json($stats);
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(string $id): JsonResponse
    {
        $user = Auth::user();

        $notification = $user->notifications()->findOrFail($id);
        $notification->markAsRead();

        return response()->json([
            'message' => 'Notification marked as read',
            'notification' => $notification
        ]);
    }

    /**
     * Mark notification as resolved
     */
    public function markAsResolved(string $id): JsonResponse
    {
        $user = Auth::user();

        $notification = $user->notifications()->findOrFail($id);
        $notification->markAsResolved();

        return response()->json([
            'message' => 'Notification marked as resolved',
            'notification' => $notification
        ]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(): JsonResponse
    {
        $user = Auth::user();

        $count = $user->notifications()->unread()->update(['is_read' => true]);

        return response()->json([
            'message' => "Marked {$count} notifications as read"
        ]);
    }

    /**
     * Delete notification
     */
    public function destroy(string $id): JsonResponse
    {
        $user = Auth::user();

        $notification = $user->notifications()->findOrFail($id);
        $notification->delete();

        return response()->json([
            'message' => 'Notification deleted successfully'
        ]);
    }

    /**
     * Create a new notification (for testing/simulation)
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => 'required|in:sensor,pond,system,maintenance',
            'severity' => 'required|in:low,medium,high,critical',
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'pond_id' => 'nullable|exists:ponds,id',
            'zone_id' => 'nullable|exists:zones,id',
            'sensor_id' => 'nullable|exists:sensors,id',
            'sensor_type' => 'nullable|string',
            'sensor_value' => 'nullable|numeric',
            'threshold_min' => 'nullable|numeric',
            'threshold_max' => 'nullable|numeric',
        ]);

        $user = Auth::user();

        $notification = $user->notifications()->create($validated);
        $notification->load(['pond', 'zone', 'sensor']);

        return response()->json([
            'message' => 'Notification created successfully',
            'notification' => $notification
        ], 201);
    }
}
