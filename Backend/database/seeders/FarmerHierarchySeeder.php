<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Zone;
use App\Models\Pond;
use App\Models\Sensor;
use App\Models\SensorReading;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class FarmerHierarchySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create sample farmers
        $farmer1 = User::create([
            'name' => 'John Smith',
            'email' => 'farmer1@example.com',
            'password' => Hash::make('password'),
            'role' => 'farmer',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $farmer2 = User::create([
            'name' => 'Sarah Johnson',
            'email' => 'farmer2@example.com',
            'password' => Hash::make('password'),
            'role' => 'farmer',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        // Create zones for farmer1
        $zone1 = Zone::create([
            'farmer_id' => $farmer1->id,
            'name' => 'North Zone',
            'description' => 'Main production area with optimal water conditions',
            'location' => 'Northern section of the farm',
            'area_hectares' => 5.5,
            'latitude' => 40.7128,
            'longitude' => -74.0060,
            'status' => 'active',
        ]);

        $zone2 = Zone::create([
            'farmer_id' => $farmer1->id,
            'name' => 'South Zone',
            'description' => 'Secondary production area for breeding',
            'location' => 'Southern section of the farm',
            'area_hectares' => 3.2,
            'latitude' => 40.7100,
            'longitude' => -74.0080,
            'status' => 'active',
        ]);

        // Create zones for farmer2
        $zone3 = Zone::create([
            'farmer_id' => $farmer2->id,
            'name' => 'East Zone',
            'description' => 'Experimental zone for new fish species',
            'location' => 'Eastern section of the farm',
            'area_hectares' => 2.8,
            'latitude' => 40.7150,
            'longitude' => -74.0040,
            'status' => 'active',
        ]);

        // Create ponds for zone1
        $pond1 = Pond::create([
            'zone_id' => $zone1->id,
            'farmer_id' => $farmer1->id,
            'name' => 'Pond Alpha',
            'description' => 'Main tilapia production pond',
            'capacity_liters' => 50000,
            'depth_meters' => 2.5,
            'surface_area_sqm' => 200,
            'fish_species' => 'Tilapia',
            'fish_count' => 2500,
            'stocking_date' => now()->subMonths(3),
            'expected_harvest_date' => now()->addMonths(2),
            'status' => 'healthy',
            'water_quality_targets' => [
                'ph' => ['min' => 6.5, 'max' => 8.5],
                'temperature' => ['min' => 20, 'max' => 30],
                'oxygen' => ['min' => 5, 'max' => 12]
            ],
        ]);

        $pond2 = Pond::create([
            'zone_id' => $zone1->id,
            'farmer_id' => $farmer1->id,
            'name' => 'Pond Beta',
            'description' => 'Secondary tilapia pond',
            'capacity_liters' => 35000,
            'depth_meters' => 2.0,
            'surface_area_sqm' => 150,
            'fish_species' => 'Tilapia',
            'fish_count' => 1800,
            'stocking_date' => now()->subMonths(2),
            'expected_harvest_date' => now()->addMonths(3),
            'status' => 'warning',
            'water_quality_targets' => [
                'ph' => ['min' => 6.5, 'max' => 8.5],
                'temperature' => ['min' => 20, 'max' => 30],
                'oxygen' => ['min' => 5, 'max' => 12]
            ],
        ]);

        // Create ponds for zone2
        $pond3 = Pond::create([
            'zone_id' => $zone2->id,
            'farmer_id' => $farmer1->id,
            'name' => 'Breeding Pond 1',
            'description' => 'Breeding pond for tilapia',
            'capacity_liters' => 25000,
            'depth_meters' => 1.8,
            'surface_area_sqm' => 120,
            'fish_species' => 'Tilapia',
            'fish_count' => 500,
            'stocking_date' => now()->subMonths(1),
            'expected_harvest_date' => now()->addMonths(5),
            'status' => 'healthy',
        ]);

        // Create pond for farmer2
        $pond4 = Pond::create([
            'zone_id' => $zone3->id,
            'farmer_id' => $farmer2->id,
            'name' => 'Experimental Pond',
            'description' => 'Testing new catfish variety',
            'capacity_liters' => 40000,
            'depth_meters' => 2.2,
            'surface_area_sqm' => 180,
            'fish_species' => 'Catfish',
            'fish_count' => 1200,
            'stocking_date' => now()->subMonths(1),
            'expected_harvest_date' => now()->addMonths(4),
            'status' => 'critical',
        ]);

        // Create sensors for ponds
        $this->createSensorsForPond($pond1);
        $this->createSensorsForPond($pond2);
        $this->createSensorsForPond($pond3);
        $this->createSensorsForPond($pond4);
    }

    private function createSensorsForPond(Pond $pond): void
    {
        // Temperature sensor
        $tempSensor = Sensor::create([
            'pond_id' => $pond->id,
            'sensor_id' => 'TEMP_' . $pond->id . '_001',
            'name' => 'Temperature Sensor',
            'type' => 'temperature',
            'unit' => '°C',
            'min_value' => 20,
            'max_value' => 30,
            'current_value' => rand(22, 28),
            'last_reading_at' => now(),
            'status' => 'online',
            'location_in_pond' => 'center',
            'reading_interval_minutes' => 15,
        ]);

        // pH sensor
        $phSensor = Sensor::create([
            'pond_id' => $pond->id,
            'sensor_id' => 'PH_' . $pond->id . '_001',
            'name' => 'pH Sensor',
            'type' => 'ph',
            'unit' => 'pH',
            'min_value' => 6.5,
            'max_value' => 8.5,
            'current_value' => rand(65, 85) / 10,
            'last_reading_at' => now(),
            'status' => 'online',
            'location_in_pond' => 'center',
            'reading_interval_minutes' => 30,
        ]);

        // Oxygen sensor
        $oxygenSensor = Sensor::create([
            'pond_id' => $pond->id,
            'sensor_id' => 'O2_' . $pond->id . '_001',
            'name' => 'Dissolved Oxygen Sensor',
            'type' => 'oxygen',
            'unit' => 'mg/L',
            'min_value' => 5,
            'max_value' => 12,
            'current_value' => rand(6, 10),
            'last_reading_at' => now(),
            'status' => 'online',
            'location_in_pond' => 'center',
            'reading_interval_minutes' => 15,
        ]);

        // Create sample readings for each sensor
        $this->createSampleReadings($tempSensor);
        $this->createSampleReadings($phSensor);
        $this->createSampleReadings($oxygenSensor);
    }

    private function createSampleReadings(Sensor $sensor): void
    {
        // Create readings for the last 24 hours
        for ($i = 0; $i < 24; $i++) {
            $recordedAt = now()->subHours($i);

            // Generate realistic values based on sensor type
            $value = $this->generateRealisticValue($sensor);

            SensorReading::create([
                'sensor_id' => $sensor->id,
                'value' => $value,
                'recorded_at' => $recordedAt,
                'status' => $this->determineReadingStatus($sensor, $value),
            ]);
        }
    }

    private function generateRealisticValue(Sensor $sensor): float
    {
        $baseValue = ($sensor->min_value + $sensor->max_value) / 2;
        $variation = ($sensor->max_value - $sensor->min_value) * 0.2;

        return round($baseValue + (rand(-100, 100) / 100) * $variation, 2);
    }

    private function determineReadingStatus(Sensor $sensor, float $value): string
    {
        if ($value < $sensor->min_value || $value > $sensor->max_value) {
            return 'critical';
        }

        $warningThreshold = ($sensor->max_value - $sensor->min_value) * 0.1;
        if ($value < $sensor->min_value + $warningThreshold ||
            $value > $sensor->max_value - $warningThreshold) {
            return 'warning';
        }

        return 'normal';
    }
}
