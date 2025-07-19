<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Notification;
use App\Models\Pond;
use App\Models\Sensor;
use Illuminate\Database\Seeder;

class NotificationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get farmers
        $farmer1 = User::where('email', 'farmer1@example.com')->first();
        $farmer2 = User::where('email', 'farmer2@example.com')->first();

        if (!$farmer1 || !$farmer2) {
            return;
        }

        // Get some ponds and sensors for farmer1
        $pond1 = $farmer1->ponds()->first();
        $sensor1 = $pond1 ? $pond1->sensors()->first() : null;

        // Create notifications for farmer1
        if ($pond1 && $sensor1) {
            // Critical oxygen level alert
            Notification::create([
                'user_id' => $farmer1->id,
                'type' => 'sensor',
                'severity' => 'critical',
                'title' => 'Critical Oxygen Level',
                'message' => 'Oxygen level in ' . $pond1->name . ' has dropped to 3.2 mg/L, which is below the safe threshold.',
                'pond_id' => $pond1->id,
                'zone_id' => $pond1->zone_id,
                'sensor_id' => $sensor1->id,
                'sensor_type' => 'oxygen',
                'sensor_value' => 3.2,
                'threshold_min' => 5.0,
                'threshold_max' => 12.0,
                'is_read' => false,
                'is_resolved' => false,
            ]);

            // High pH warning
            Notification::create([
                'user_id' => $farmer1->id,
                'type' => 'sensor',
                'severity' => 'high',
                'title' => 'High pH Level Warning',
                'message' => 'pH level in ' . $pond1->name . ' is 8.9, approaching the upper limit.',
                'pond_id' => $pond1->id,
                'zone_id' => $pond1->zone_id,
                'sensor_id' => $sensor1->id,
                'sensor_type' => 'ph',
                'sensor_value' => 8.9,
                'threshold_min' => 6.5,
                'threshold_max' => 8.5,
                'is_read' => false,
                'is_resolved' => false,
            ]);

            // Temperature fluctuation
            Notification::create([
                'user_id' => $farmer1->id,
                'type' => 'sensor',
                'severity' => 'medium',
                'title' => 'Temperature Fluctuation',
                'message' => 'Temperature in ' . $pond1->name . ' has been fluctuating between 18°C and 32°C over the past 2 hours.',
                'pond_id' => $pond1->id,
                'zone_id' => $pond1->zone_id,
                'sensor_id' => $sensor1->id,
                'sensor_type' => 'temperature',
                'sensor_value' => 32.0,
                'threshold_min' => 20.0,
                'threshold_max' => 30.0,
                'is_read' => true,
                'is_resolved' => false,
            ]);

            // Sensor offline
            Notification::create([
                'user_id' => $farmer1->id,
                'type' => 'system',
                'severity' => 'medium',
                'title' => 'Sensor Offline',
                'message' => 'Temperature sensor in ' . $pond1->name . ' has been offline for 45 minutes.',
                'pond_id' => $pond1->id,
                'zone_id' => $pond1->zone_id,
                'sensor_id' => $sensor1->id,
                'sensor_type' => 'temperature',
                'is_read' => true,
                'is_resolved' => true,
                'resolved_at' => now()->subHours(2),
            ]);

            // Maintenance reminder
            Notification::create([
                'user_id' => $farmer1->id,
                'type' => 'maintenance',
                'severity' => 'low',
                'title' => 'Scheduled Maintenance Due',
                'message' => 'Monthly sensor calibration is due for all sensors in ' . $pond1->name . '.',
                'pond_id' => $pond1->id,
                'zone_id' => $pond1->zone_id,
                'is_read' => false,
                'is_resolved' => false,
            ]);
        }

        // Create some notifications for farmer2
        $pond2 = $farmer2->ponds()->first();
        if ($pond2) {
            Notification::create([
                'user_id' => $farmer2->id,
                'type' => 'pond',
                'severity' => 'high',
                'title' => 'Fish Mortality Alert',
                'message' => 'Unusual fish behavior detected in ' . $pond2->name . '. Immediate inspection recommended.',
                'pond_id' => $pond2->id,
                'zone_id' => $pond2->zone_id,
                'is_read' => false,
                'is_resolved' => false,
            ]);

            Notification::create([
                'user_id' => $farmer2->id,
                'type' => 'system',
                'severity' => 'low',
                'title' => 'System Update Available',
                'message' => 'A new firmware update is available for your monitoring system.',
                'is_read' => false,
                'is_resolved' => false,
            ]);
        }
    }
}
