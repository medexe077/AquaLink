<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Zone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ZoneController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $farmer = Auth::user();

        $zones = $farmer->zones()
            ->withCount(['ponds'])
            ->with(['ponds' => function($query) {
                $query->select('id', 'zone_id', 'name', 'status', 'fish_count');
            }])
            ->get();

        return response()->json($zones);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'location' => 'nullable|string|max:255',
                'area_hectares' => 'nullable|numeric|min:0',
                'latitude' => 'nullable|numeric|between:-90,90',
                'longitude' => 'nullable|numeric|between:-180,180',
                'status' => 'in:active,maintenance,inactive',
            ]);

            $farmer = Auth::user();

            $zone = $farmer->zones()->create([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'location' => $validated['location'] ?? null,
                'area_hectares' => $validated['area_hectares'] ?? null,
                'latitude' => $validated['latitude'] ?? null,
                'longitude' => $validated['longitude'] ?? null,
                'status' => $validated['status'] ?? 'active',
            ]);

            $zone->load(['ponds']);
            $zone->loadCount(['ponds']);

            return response()->json([
                'message' => 'Zone created successfully',
                'zone' => $zone
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $farmer = Auth::user();

        $zone = $farmer->zones()
            ->with(['ponds.sensors'])
            ->findOrFail($id);

        return response()->json($zone);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            $validated = $request->validate([
                'name' => 'sometimes|required|string|max:255',
                'description' => 'nullable|string',
                'location' => 'nullable|string|max:255',
                'area_hectares' => 'nullable|numeric|min:0',
                'latitude' => 'nullable|numeric|between:-90,90',
                'longitude' => 'nullable|numeric|between:-180,180',
                'status' => 'sometimes|in:active,maintenance,inactive',
            ]);

            $farmer = Auth::user();

            $zone = $farmer->zones()->findOrFail($id);
            $zone->update($validated);

            $zone->load(['ponds']);
            $zone->loadCount(['ponds']);

            return response()->json([
                'message' => 'Zone updated successfully',
                'zone' => $zone
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $farmer = Auth::user();

        $zone = $farmer->zones()->findOrFail($id);

        // Check if zone has ponds
        if ($zone->ponds()->count() > 0) {
            return response()->json([
                'message' => 'Cannot delete zone with existing ponds. Please remove all ponds first.'
            ], 400);
        }

        $zone->delete();

        return response()->json([
            'message' => 'Zone deleted successfully'
        ]);
    }
}
