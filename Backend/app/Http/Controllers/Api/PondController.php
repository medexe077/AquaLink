<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pond;
use App\Models\Zone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class PondController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $farmer = Auth::user();

        $query = $farmer->ponds()
            ->with(['zone:id,name', 'sensors'])
            ->withCount(['sensors']);

        // Filter by zone if specified
        if ($request->has('zone_id')) {
            $query->where('zone_id', $request->get('zone_id'));
        }

        // Filter by status if specified
        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $ponds = $query->get();

        return response()->json($ponds);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'zone_id' => 'required|exists:zones,id',
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'capacity_liters' => 'nullable|numeric|min:0',
                'depth_meters' => 'nullable|numeric|min:0',
                'surface_area_sqm' => 'nullable|numeric|min:0',
                'fish_species' => 'nullable|string|max:255',
                'fish_count' => 'nullable|integer|min:0',
                'stocking_date' => 'nullable|date',
                'expected_harvest_date' => 'nullable|date|after:stocking_date',
                'status' => 'in:healthy,warning,critical,maintenance,empty',
                'water_quality_targets' => 'nullable|array',
                'feeding_schedule' => 'nullable|array',
            ]);

            $farmer = Auth::user();

            // Verify zone belongs to farmer
            $zone = $farmer->zones()->findOrFail($validated['zone_id']);

            $pond = $zone->ponds()->create([
                'farmer_id' => $farmer->id,
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'capacity_liters' => $validated['capacity_liters'] ?? null,
                'depth_meters' => $validated['depth_meters'] ?? null,
                'surface_area_sqm' => $validated['surface_area_sqm'] ?? null,
                'fish_species' => $validated['fish_species'] ?? null,
                'fish_count' => $validated['fish_count'] ?? 0,
                'stocking_date' => $validated['stocking_date'] ?? null,
                'expected_harvest_date' => $validated['expected_harvest_date'] ?? null,
                'status' => $validated['status'] ?? 'healthy',
                'water_quality_targets' => $validated['water_quality_targets'] ?? null,
                'feeding_schedule' => $validated['feeding_schedule'] ?? null,
            ]);

            $pond->load(['zone', 'sensors']);
            $pond->loadCount(['sensors']);

            return response()->json([
                'message' => 'Pond created successfully',
                'pond' => $pond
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

        $pond = $farmer->ponds()
            ->with(['zone', 'sensors.readings' => function($query) {
                $query->latest()->limit(10);
            }])
            ->findOrFail($id);

        return response()->json($pond);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            $validated = $request->validate([
                'zone_id' => 'sometimes|required|exists:zones,id',
                'name' => 'sometimes|required|string|max:255',
                'description' => 'nullable|string',
                'capacity_liters' => 'nullable|numeric|min:0',
                'depth_meters' => 'nullable|numeric|min:0',
                'surface_area_sqm' => 'nullable|numeric|min:0',
                'fish_species' => 'nullable|string|max:255',
                'fish_count' => 'nullable|integer|min:0',
                'stocking_date' => 'nullable|date',
                'expected_harvest_date' => 'nullable|date|after:stocking_date',
                'status' => 'sometimes|in:healthy,warning,critical,maintenance,empty',
                'water_quality_targets' => 'nullable|array',
                'feeding_schedule' => 'nullable|array',
            ]);

            $farmer = Auth::user();

            $pond = $farmer->ponds()->findOrFail($id);

            // If zone_id is being updated, verify new zone belongs to farmer
            if (isset($validated['zone_id'])) {
                $farmer->zones()->findOrFail($validated['zone_id']);
            }

            $pond->update($validated);

            $pond->load(['zone', 'sensors']);
            $pond->loadCount(['sensors']);

            return response()->json([
                'message' => 'Pond updated successfully',
                'pond' => $pond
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

        $pond = $farmer->ponds()->findOrFail($id);

        // Check if pond has sensors
        if ($pond->sensors()->count() > 0) {
            return response()->json([
                'message' => 'Cannot delete pond with existing sensors. Please remove all sensors first.'
            ], 400);
        }

        $pond->delete();

        return response()->json([
            'message' => 'Pond deleted successfully'
        ]);
    }
}
