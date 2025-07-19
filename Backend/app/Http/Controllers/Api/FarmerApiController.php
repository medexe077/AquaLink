<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Zone;
use App\Models\Pond;
use App\Models\Sensor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class FarmerApiController extends Controller
{
    /**
     * Get farmer dashboard data
     */
    public function dashboard(): JsonResponse
    {
        $farmer = Auth::user();

        $stats = [
            'total_zones' => $farmer->zones()->count(),
            'total_ponds' => $farmer->ponds()->count(),
            'total_fish' => $farmer->ponds()->sum('fish_count'),
            'active_sensors' => Sensor::whereHas('pond', function($query) use ($farmer) {
                $query->where('farmer_id', $farmer->id);
            })->where('status', 'online')->count(),
            'healthy_ponds' => $farmer->ponds()->where('status', 'healthy')->count(),
            'warning_ponds' => $farmer->ponds()->where('status', 'warning')->count(),
            'critical_ponds' => $farmer->ponds()->where('status', 'critical')->count(),
        ];

        return response()->json($stats);
    }

    /**
     * Get farmer's zones
     */
    public function zones(): JsonResponse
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
     * Get specific zone details
     */
    public function zoneDetails(string $zoneId): JsonResponse
    {
        $farmer = Auth::user();

        $zone = $farmer->zones()
            ->with(['ponds.sensors'])
            ->findOrFail($zoneId);

        return response()->json($zone);
    }

    /**
     * Get farmer's ponds
     */
    public function ponds(Request $request): JsonResponse
    {
        $farmer = Auth::user();

        $query = $farmer->ponds()
            ->with(['zone:id,name', 'sensors'])
            ->withCount(['sensors']);

        // Filter by zone if specified
        if ($request->has('zone_id')) {
            $query->where('zone_id', $request->zone_id);
        }

        // Filter by status if specified
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $ponds = $query->get();

        return response()->json($ponds);
    }

    /**
     * Get specific pond details
     */
    public function pondDetails(string $pondId): JsonResponse
    {
        $farmer = Auth::user();

        $pond = $farmer->ponds()
            ->with(['zone', 'sensors.readings' => function($query) {
                $query->latest()->limit(10);
            }])
            ->findOrFail($pondId);

        return response()->json($pond);
    }

    /**
     * Get pond sensors
     */
    public function pondSensors(string $pondId): JsonResponse
    {
        $farmer = Auth::user();

        $pond = $farmer->ponds()->findOrFail($pondId);

        $sensors = $pond->sensors()
            ->with(['readings' => function($query) {
                $query->latest()->limit(1);
            }])
            ->get();

        return response()->json($sensors);
    }

    /**
     * Get sensor readings
     */
    public function sensorReadings(string $sensorId, Request $request): JsonResponse
    {
        $farmer = Auth::user();

        // Verify sensor belongs to farmer
        $sensor = Sensor::whereHas('pond', function($query) use ($farmer) {
            $query->where('farmer_id', $farmer->id);
        })->findOrFail($sensorId);

        $hours = $request->get('hours', 24);

        $readings = $sensor->readings()
            ->where('recorded_at', '>=', now()->subHours($hours))
            ->orderBy('recorded_at', 'desc')
            ->get();

        return response()->json([
            'sensor' => $sensor,
            'readings' => $readings
        ]);
    }
}
