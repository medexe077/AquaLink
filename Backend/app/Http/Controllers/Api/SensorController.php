<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sensor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class SensorController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $farmer = Auth::user();

        $query = Sensor::whereHas('pond', function($q) use ($farmer) {
            $q->where('farmer_id', $farmer->id);
        })->with(['pond:id,name,zone_id', 'pond.zone:id,name']);

        // Filter by pond if specified
        if ($request->has('pond_id')) {
            $query->where('pond_id', $request->get('pond_id'));
        }

        // Filter by type if specified
        if ($request->has('type')) {
            $query->where('type', $request->get('type'));
        }

        // Filter by status if specified
        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        $sensors = $query->get();

        return response()->json($sensors);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'pond_id' => 'required|exists:ponds,id',
                'sensor_id' => 'required|string|unique:sensors,sensor_id',
                'name' => 'required|string|max:255',
                'type' => 'required|in:temperature,ph,oxygen,ammonia,nitrite,nitrate,turbidity,water_level',
                'unit' => 'required|string|max:50',
                'min_value' => 'nullable|numeric',
                'max_value' => 'nullable|numeric|gt:min_value',
                'location_in_pond' => 'nullable|string|max:255',
                'reading_interval_minutes' => 'nullable|integer|min:1',
                'status' => 'in:online,offline,maintenance,error',
            ]);

            $farmer = Auth::user();

            // Verify pond belongs to farmer
            $pond = $farmer->ponds()->findOrFail($validated['pond_id']);

            $sensor = $pond->sensors()->create([
                'sensor_id' => $validated['sensor_id'],
                'name' => $validated['name'],
                'type' => $validated['type'],
                'unit' => $validated['unit'],
                'min_value' => $validated['min_value'] ?? null,
                'max_value' => $validated['max_value'] ?? null,
                'location_in_pond' => $validated['location_in_pond'] ?? null,
                'reading_interval_minutes' => $validated['reading_interval_minutes'] ?? 15,
                'status' => $validated['status'] ?? 'online',
            ]);

            $sensor->load(['pond.zone']);

            return response()->json([
                'message' => 'Sensor created successfully',
                'sensor' => $sensor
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

        $sensor = Sensor::whereHas('pond', function($q) use ($farmer) {
            $q->where('farmer_id', $farmer->id);
        })->with(['pond.zone', 'readings' => function($query) {
            $query->latest()->limit(50);
        }])->findOrFail($id);

        return response()->json($sensor);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            $validated = $request->validate([
                'pond_id' => 'sometimes|required|exists:ponds,id',
                'sensor_id' => 'sometimes|required|string|unique:sensors,sensor_id,' . $id,
                'name' => 'sometimes|required|string|max:255',
                'type' => 'sometimes|required|in:temperature,ph,oxygen,ammonia,nitrite,nitrate,turbidity,water_level',
                'unit' => 'sometimes|required|string|max:50',
                'min_value' => 'nullable|numeric',
                'max_value' => 'nullable|numeric|gt:min_value',
                'location_in_pond' => 'nullable|string|max:255',
                'reading_interval_minutes' => 'nullable|integer|min:1',
                'status' => 'sometimes|in:online,offline,maintenance,error',
            ]);

            $farmer = Auth::user();

            $sensor = Sensor::whereHas('pond', function($q) use ($farmer) {
                $q->where('farmer_id', $farmer->id);
            })->findOrFail($id);

            // If pond_id is being updated, verify new pond belongs to farmer
            if (isset($validated['pond_id'])) {
                $farmer->ponds()->findOrFail($validated['pond_id']);
            }

            $sensor->update($validated);
            $sensor->load(['pond.zone']);

            return response()->json([
                'message' => 'Sensor updated successfully',
                'sensor' => $sensor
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

        $sensor = Sensor::whereHas('pond', function($q) use ($farmer) {
            $q->where('farmer_id', $farmer->id);
        })->findOrFail($id);

        $sensor->delete();

        return response()->json([
            'message' => 'Sensor deleted successfully'
        ]);
    }
}
