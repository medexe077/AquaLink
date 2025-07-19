<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class OwnerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create the platform owner account
        User::firstOrCreate(
            ['email' => 'owner@platform.com'],
            [
                'name' => 'Platform Owner',
                'email' => 'owner@platform.com',
                'password' => Hash::make('password123'), // Change this in production
                'role' => 'owner',
                'status' => 'active', // Owner should be active by default
                'email_verified_at' => now(),
            ]
        );
    }
}
