<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sensor;
use App\Models\SensorReading;
use App\Models\Pond;
use App\Models\Zone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    /**
     * Get overall farm analytics
     */
    public function overview(Request $request): JsonResponse
    {
        $farmer = Auth::user();
        $days = $request->get('days', 30);
        $startDate = now()->subDays($days);

        $analytics = [
            'period' => [
                'days' => $days,
                'start_date' => $startDate->toDateString(),
                'end_date' => now()->toDateString(),
            ],
            'zones' => [
                'total' => $farmer->zones()->count(),
                'active' => $farmer->zones()->where('status', 'active')->count(),
                'maintenance' => $farmer->zones()->where('status', 'maintenance')->count(),
            ],
            'ponds' => [
                'total' => $farmer->ponds()->count(),
                'healthy' => $farmer->ponds()->where('status', 'healthy')->count(),
                'warning' => $farmer->ponds()->where('status', 'warning')->count(),
                'critical' => $farmer->ponds()->where('status', 'critical')->count(),
                'total_fish' => $farmer->ponds()->sum('fish_count'),
                'average_fish_per_pond' => round($farmer->ponds()->avg('fish_count') ?? 0),
            ],
            'sensors' => [
                'total' => Sensor::whereHas('pond', function($q) use ($farmer) {
                    $q->where('farmer_id', $farmer->id);
                })->count(),
                'online' => Sensor::whereHas('pond', function($q) use ($farmer) {
                    $q->where('farmer_id', $farmer->id);
                })->where('status', 'online')->count(),
                'offline' => Sensor::whereHas('pond', function($q) use ($farmer) {
                    $q->where('farmer_id', $farmer->id);
                })->where('status', 'offline')->count(),
            ],
            'readings' => [
                'total_last_30_days' => SensorReading::whereHas('sensor.pond', function($q) use ($farmer) {
                    $q->where('farmer_id', $farmer->id);
                })->where('recorded_at', '>=', $startDate)->count(),
                'critical_readings' => SensorReading::whereHas('sensor.pond', function($q) use ($farmer) {
                    $q->where('farmer_id', $farmer->id);
                })->where('status', 'critical')->where('recorded_at', '>=', $startDate)->count(),
            ],
        ];

        return response()->json($analytics);
    }

    /**
     * Get sensor data trends
     */
    public function sensorTrends(Request $request): JsonResponse
    {
        $farmer = Auth::user();
        $sensorId = $request->get('sensor_id');
        $days = $request->get('days', 7);
        $interval = $request->get('interval', 'hour'); // hour, day

        $startDate = now()->subDays($days);

        $query = SensorReading::whereHas('sensor.pond', function($q) use ($farmer) {
            $q->where('farmer_id', $farmer->id);
        })->where('recorded_at', '>=', $startDate);

        if ($sensorId) {
            $query->where('sensor_id', $sensorId);
        }

        // Group by time interval
        $dateFormat = $interval === 'hour' ? '%Y-%m-%d %H:00:00' : '%Y-%m-%d';

        $trends = $query->select([
                DB::raw("DATE_FORMAT(recorded_at, '{$dateFormat}') as period"),
                DB::raw('AVG(value) as avg_value'),
                DB::raw('MIN(value) as min_value'),
                DB::raw('MAX(value) as max_value'),
                DB::raw('COUNT(*) as reading_count'),
                'sensor_id'
            ])
            ->with(['sensor:id,name,type,unit'])
            ->groupBy('period', 'sensor_id')
            ->orderBy('period')
            ->get();

        return response()->json([
            'period' => [
                'days' => $days,
                'interval' => $interval,
                'start_date' => $startDate->toDateString(),
                'end_date' => now()->toDateString(),
            ],
            'trends' => $trends
        ]);
    }

    /**
     * Get pond performance analytics
     */
    public function pondPerformance(Request $request): JsonResponse
    {
        $farmer = Auth::user();
        $pondId = $request->get('pond_id');
        $days = $request->get('days', 30);

        $startDate = now()->subDays($days);

        $query = $farmer->ponds()->with(['zone:id,name', 'sensors']);

        if ($pondId) {
            $query->where('id', $pondId);
        }

        $ponds = $query->get();

        $performance = $ponds->map(function ($pond) use ($startDate) {
            $sensorData = [];

            foreach ($pond->sensors as $sensor) {
                $readings = $sensor->readings()
                    ->where('recorded_at', '>=', $startDate)
                    ->get();

                if ($readings->count() > 0) {
                    $sensorData[$sensor->type] = [
                        'sensor_name' => $sensor->name,
                        'unit' => $sensor->unit,
                        'avg_value' => round($readings->avg('value'), 2),
                        'min_value' => $readings->min('value'),
                        'max_value' => $readings->max('value'),
                        'readings_count' => $readings->count(),
                        'critical_readings' => $readings->where('status', 'critical')->count(),
                        'warning_readings' => $readings->where('status', 'warning')->count(),
                        'normal_readings' => $readings->where('status', 'normal')->count(),
                    ];
                }
            }

            return [
                'pond_id' => $pond->id,
                'pond_name' => $pond->name,
                'zone_name' => $pond->zone->name,
                'fish_count' => $pond->fish_count,
                'fish_species' => $pond->fish_species,
                'status' => $pond->status,
                'sensor_data' => $sensorData,
                'health_score' => $this->calculatePondHealthScore($sensorData),
            ];
        });

        return response()->json([
            'period' => [
                'days' => $days,
                'start_date' => $startDate->toDateString(),
                'end_date' => now()->toDateString(),
            ],
            'ponds' => $performance
        ]);
    }

    /**
     * Get water quality report
     */
    public function waterQuality(Request $request): JsonResponse
    {
        $farmer = Auth::user();
        $days = $request->get('days', 7);
        $startDate = now()->subDays($days);

        $waterQualityData = [];
        $ponds = $farmer->ponds()->with(['sensors'])->get();

        foreach ($ponds as $pond) {
            $pondData = [
                'pond_id' => $pond->id,
                'pond_name' => $pond->name,
                'parameters' => []
            ];

            foreach ($pond->sensors as $sensor) {
                if (in_array($sensor->type, ['ph', 'oxygen', 'temperature', 'ammonia', 'nitrite', 'nitrate'])) {
                    $readings = $sensor->readings()
                        ->where('recorded_at', '>=', $startDate)
                        ->orderBy('recorded_at')
                        ->get();

                    if ($readings->count() > 0) {
                        $pondData['parameters'][$sensor->type] = [
                            'current_value' => $sensor->current_value,
                            'unit' => $sensor->unit,
                            'min_threshold' => $sensor->min_value,
                            'max_threshold' => $sensor->max_value,
                            'avg_value' => round($readings->avg('value'), 2),
                            'trend' => $this->calculateTrend($readings),
                            'status' => $this->getParameterStatus($sensor->current_value, $sensor->min_value, $sensor->max_value),
                            'readings' => $readings->map(function($reading) {
                                return [
                                    'value' => $reading->value,
                                    'recorded_at' => $reading->recorded_at->toISOString(),
                                    'status' => $reading->status
                                ];
                            })
                        ];
                    }
                }
            }

            $waterQualityData[] = $pondData;
        }

        return response()->json([
            'period' => [
                'days' => $days,
                'start_date' => $startDate->toDateString(),
                'end_date' => now()->toDateString(),
            ],
            'water_quality' => $waterQualityData
        ]);
    }

    /**
     * Calculate pond health score based on sensor data
     */
    private function calculatePondHealthScore($sensorData): int
    {
        if (empty($sensorData)) {
            return 50; // Default score if no sensor data
        }

        $totalScore = 0;
        $parameterCount = 0;

        foreach ($sensorData as $data) {
            $parameterScore = 100;

            // Reduce score based on critical and warning readings
            $totalReadings = $data['readings_count'];
            if ($totalReadings > 0) {
                $criticalRatio = $data['critical_readings'] / $totalReadings;
                $warningRatio = $data['warning_readings'] / $totalReadings;

                $parameterScore -= ($criticalRatio * 50) + ($warningRatio * 25);
            }

            $totalScore += max(0, $parameterScore);
            $parameterCount++;
        }

        return $parameterCount > 0 ? round($totalScore / $parameterCount) : 50;
    }

    /**
     * Calculate trend for readings
     */
    private function calculateTrend($readings): string
    {
        if ($readings->count() < 2) {
            return 'stable';
        }

        $first = $readings->first()->value;
        $last = $readings->last()->value;
        $difference = $last - $first;
        $percentChange = abs($difference / $first) * 100;

        if ($percentChange < 5) {
            return 'stable';
        }

        return $difference > 0 ? 'increasing' : 'decreasing';
    }

    /**
     * Get parameter status based on thresholds
     */
    private function getParameterStatus($value, $min, $max): string
    {
        if (!$value || !$min || !$max) {
            return 'unknown';
        }

        if ($value < $min || $value > $max) {
            return 'critical';
        }

        $range = $max - $min;
        $warningThreshold = $range * 0.1;

        if ($value < $min + $warningThreshold || $value > $max - $warningThreshold) {
            return 'warning';
        }

        return 'normal';
    }
}
