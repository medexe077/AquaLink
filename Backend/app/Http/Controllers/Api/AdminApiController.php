<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\FarmerDocument;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class AdminApiController extends Controller
{
    /**
     * Get dashboard statistics
     */
    public function stats(): JsonResponse
    {
        $stats = [
            'total_farmers' => User::where('role', 'farmer')->count(),
            'active_farmers' => User::where('role', 'farmer')->where('status', 'active')->count(),
            'pending_documents' => User::where('role', 'farmer')->where('status', 'pending_documents')->count(),
            'pending_review' => User::where('role', 'farmer')->where('status', 'pending_review')->count(),
            'rejected_farmers' => User::where('role', 'farmer')->where('status', 'rejected')->count(),
            'banned_farmers' => User::where('role', 'farmer')->where('status', 'banned')->count(),
            'pending_documents_count' => FarmerDocument::where('status', 'pending')->count(),
        ];

        return response()->json($stats);
    }

    /**
     * Get paginated farmers list
     */
    public function farmers(Request $request): JsonResponse
    {
        $query = User::where('role', 'farmer')
            ->select('id', 'name', 'email', 'status', 'rejection_count', 'created_at', 'documents_submitted_at')
            ->with(['documents' => function ($query) {
                $query->select('id', 'user_id', 'document_type', 'status', 'submitted_at');
            }]);

        // Filter by status if provided
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Search by name or email
        if ($request->has('search') && $request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        $farmers = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($farmers);
    }

    /**
     * Get specific farmer details
     */
    public function farmerDetails(string $id): JsonResponse
    {
        $farmer = User::where('role', 'farmer')
            ->with(['documents' => function ($query) {
                $query->with('reviewer:id,name');
            }])
            ->findOrFail($id);

        return response()->json($farmer);
    }

    /**
     * Get farmers pending document review
     */
    public function pendingReviews(): JsonResponse
    {
        $farmers = User::where('role', 'farmer')
            ->where('status', 'pending_review')
            ->with(['documents' => function ($query) {
                $query->where('status', 'pending');
            }])
            ->orderBy('documents_submitted_at', 'asc')
            ->paginate(10);

        return response()->json($farmers);
    }

    /**
     * Approve farmer documents
     */
    public function approveFarmer(Request $request, string $id): JsonResponse
    {
        $farmer = User::where('role', 'farmer')->findOrFail($id);

        if (!$farmer->isPendingReview()) {
            return response()->json(['message' => 'Farmer is not pending review'], 400);
        }

        // Update farmer status
        $farmer->update([
            'status' => 'active',
            'rejection_count' => 0,
            'rejection_reason' => null,
            'deletion_scheduled_at' => null,
        ]);

        // Update all pending documents to approved
        $farmer->documents()->where('status', 'pending')->update([
            'status' => 'approved',
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
            'notes' => $request->notes ?? 'Approved by admin',
        ]);

        return response()->json(['message' => 'Farmer approved successfully', 'farmer' => $farmer]);
    }

    /**
     * Reject farmer documents
     */
    public function rejectFarmer(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:1000',
            'notes' => 'nullable|string|max:1000',
        ]);

        $farmer = User::where('role', 'farmer')->findOrFail($id);

        if (!$farmer->isPendingReview()) {
            return response()->json(['message' => 'Farmer is not pending review'], 400);
        }

        $rejectionCount = $farmer->rejection_count + 1;
        $status = $rejectionCount >= 3 ? 'banned' : 'rejected';
        $deletionDate = now()->addDays(3);

        // Update farmer status
        $farmer->update([
            'status' => $status,
            'rejection_count' => $rejectionCount,
            'rejection_reason' => $request->reason,
            'deletion_scheduled_at' => $deletionDate,
        ]);

        // Update all pending documents to rejected
        $farmer->documents()->where('status', 'pending')->update([
            'status' => 'rejected',
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
            'notes' => $request->notes ?? $request->reason,
        ]);

        $message = $rejectionCount >= 3
            ? 'Farmer banned after 3 rejections. Account will be deleted in 3 days.'
            : 'Farmer rejected. Account will be deleted in 3 days if not resubmitted.';

        return response()->json([
            'message' => $message,
            'farmer' => $farmer,
            'rejection_count' => $rejectionCount,
            'is_banned' => $status === 'banned'
        ]);
    }
}
