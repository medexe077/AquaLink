<?php

namespace App\Console\Commands;

use App\Models\Sensor;
use App\Models\SensorReading;
use App\Models\Notification;
use Illuminate\Console\Command;

class SimulateSensorReadings extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'sensors:simulate {--count=1 : Number of readings per sensor} {--continuous : Run continuously}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Simulate IoT sensor readings for testing';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $count = $this->option('count');
        $continuous = $this->option('continuous');

        if ($continuous) {
            $this->info('Starting continuous sensor simulation. Press Ctrl+C to stop.');
            while (true) {
                $this->generateReadings(1);
                sleep(30); // Generate readings every 30 seconds
            }
        } else {
            $this->generateReadings($count);
        }
    }

    private function generateReadings($count)
    {
        $sensors = Sensor::with(['pond.farmer'])->get();

        if ($sensors->isEmpty()) {
            $this->error('No sensors found in the database.');
            return;
        }

        foreach ($sensors as $sensor) {
            for ($i = 0; $i < $count; $i++) {
                $reading = $this->generateReading($sensor);

                // Update sensor's current value
                $sensor->update(['current_value' => $reading['value']]);

                $this->info("Generated {$sensor->type} reading: {$reading['value']} {$sensor->unit} for {$sensor->pond->name}");

                // Check for alerts
                $this->checkForAlerts($sensor, $reading);
            }
        }

        $this->info("Generated {$count} reading(s) for {$sensors->count()} sensors.");
    }

    private function generateReading($sensor)
    {
        $baseValues = [
            'temperature' => ['min' => 18, 'max' => 32, 'optimal_min' => 22, 'optimal_max' => 28],
            'ph' => ['min' => 6.0, 'max' => 9.0, 'optimal_min' => 6.5, 'optimal_max' => 8.5],
            'oxygen' => ['min' => 2, 'max' => 15, 'optimal_min' => 5, 'optimal_max' => 12],
            'ammonia' => ['min' => 0, 'max' => 2, 'optimal_min' => 0, 'optimal_max' => 0.5],
            'nitrite' => ['min' => 0, 'max' => 1, 'optimal_min' => 0, 'optimal_max' => 0.2],
            'nitrate' => ['min' => 0, 'max' => 50, 'optimal_min' => 0, 'optimal_max' => 20],
        ];

        $config = $baseValues[$sensor->type] ?? ['min' => 0, 'max' => 100, 'optimal_min' => 20, 'optimal_max' => 80];

        // Get last reading for trend simulation
        $lastReading = $sensor->readings()->latest()->first();
        $lastValue = $lastReading ? $lastReading->value : ($config['optimal_min'] + $config['optimal_max']) / 2;

        // Generate value with some randomness but trending toward optimal range
        $targetValue = rand($config['optimal_min'] * 100, $config['optimal_max'] * 100) / 100;
        $change = ($targetValue - $lastValue) * 0.1 + (rand(-50, 50) / 100); // 10% toward target + random
        $newValue = max($config['min'], min($config['max'], $lastValue + $change));

        // Round based on sensor type
        $newValue = in_array($sensor->type, ['ph', 'ammonia', 'nitrite']) ?
            round($newValue, 2) : round($newValue, 1);

        // Determine status
        $status = 'normal';
        if ($newValue < $config['optimal_min'] || $newValue > $config['optimal_max']) {
            $status = 'warning';
        }
        if ($newValue < $config['min'] + ($config['max'] - $config['min']) * 0.1 ||
            $newValue > $config['max'] - ($config['max'] - $config['min']) * 0.1) {
            $status = 'critical';
        }

        $reading = SensorReading::create([
            'sensor_id' => $sensor->id,
            'value' => $newValue,
            'status' => $status,
            'recorded_at' => now(),
        ]);

        return [
            'value' => $newValue,
            'status' => $status,
            'reading' => $reading
        ];
    }

    private function checkForAlerts($sensor, $reading)
    {
        // Only create alerts for critical readings
        if ($reading['status'] !== 'critical') {
            return;
        }

        // Check if there's already a recent alert for this sensor
        $recentAlert = Notification::where('sensor_id', $sensor->id)
            ->where('sensor_type', $sensor->type)
            ->where('is_resolved', false)
            ->where('created_at', '>=', now()->subHours(1))
            ->first();

        if ($recentAlert) {
            return; // Don't spam alerts
        }

        $messages = [
            'temperature' => "Temperature in {$sensor->pond->name} is {$reading['value']}°C, outside safe range",
            'ph' => "pH level in {$sensor->pond->name} is {$reading['value']}, outside optimal range",
            'oxygen' => "Oxygen level in {$sensor->pond->name} is {$reading['value']} mg/L, critically low",
            'ammonia' => "Ammonia level in {$sensor->pond->name} is {$reading['value']} mg/L, dangerously high",
            'nitrite' => "Nitrite level in {$sensor->pond->name} is {$reading['value']} mg/L, above safe threshold",
            'nitrate' => "Nitrate level in {$sensor->pond->name} is {$reading['value']} mg/L, requires attention",
        ];

        Notification::create([
            'user_id' => $sensor->pond->farmer_id,
            'type' => 'sensor',
            'severity' => 'critical',
            'title' => 'Critical ' . ucfirst($sensor->type) . ' Level',
            'message' => $messages[$sensor->type] ?? "Sensor reading outside safe parameters",
            'pond_id' => $sensor->pond_id,
            'zone_id' => $sensor->pond->zone_id,
            'sensor_id' => $sensor->id,
            'sensor_type' => $sensor->type,
            'sensor_value' => $reading['value'],
            'threshold_min' => $sensor->min_value,
            'threshold_max' => $sensor->max_value,
        ]);

        $this->warn("🚨 ALERT: Critical {$sensor->type} reading for {$sensor->pond->name}");
    }
}
