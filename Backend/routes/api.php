<?php

use App\Http\Controllers\Api\AdminApiController;
use App\Http\Controllers\Api\FarmerApiController;
use App\Http\Controllers\Api\ZoneController;
use App\Http\Controllers\Api\PondController;
use App\Http\Controllers\Api\SensorController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::post('/login', [AuthenticatedSessionController::class, 'apiStore']);
Route::post('/register', [RegisteredUserController::class, 'apiStore']);
Route::post('/logout', [AuthenticatedSessionController::class, 'apiDestroy'])
    ->middleware('auth:sanctum');

// Admin API Routes - Protected by auth:sanctum and owner middleware
Route::middleware(['auth:sanctum', 'owner'])->prefix('admin')->group(function () {
    Route::get('/stats', [AdminApiController::class, 'stats']);
    Route::get('/farmers', [AdminApiController::class, 'farmers']);
    Route::get('/farmers/{id}', [AdminApiController::class, 'farmerDetails']);
    Route::get('/pending-reviews', [AdminApiController::class, 'pendingReviews']);
    Route::put('/farmers/{id}/approve', [AdminApiController::class, 'approveFarmer']);
    Route::put('/farmers/{id}/reject', [AdminApiController::class, 'rejectFarmer']);
});

// Farmer API Routes - Protected by auth:sanctum and farmer middleware
Route::middleware(['auth:sanctum', 'farmer'])->prefix('farmer')->group(function () {
    Route::get('/dashboard', [FarmerApiController::class, 'dashboard']);
    Route::get('/zones', [FarmerApiController::class, 'zones']);
    Route::get('/zones/{id}', [FarmerApiController::class, 'zoneDetails']);
    Route::get('/ponds', [FarmerApiController::class, 'ponds']);
    Route::get('/ponds/{id}', [FarmerApiController::class, 'pondDetails']);
    Route::get('/ponds/{id}/sensors', [FarmerApiController::class, 'pondSensors']);
    Route::get('/sensors/{id}/readings', [FarmerApiController::class, 'sensorReadings']);

    // CRUD Routes for Zones, Ponds, and Sensors
    Route::apiResource('zones', ZoneController::class);
    Route::apiResource('ponds', PondController::class);
    Route::apiResource('sensors', SensorController::class);

    // Notification Routes
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/stats', [NotificationController::class, 'stats']);
    Route::post('/notifications', [NotificationController::class, 'store']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::patch('/notifications/{id}/resolve', [NotificationController::class, 'markAsResolved']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);

    // Analytics Routes
    Route::get('/analytics/overview', [AnalyticsController::class, 'overview']);
    Route::get('/analytics/sensor-trends', [AnalyticsController::class, 'sensorTrends']);
    Route::get('/analytics/pond-performance', [AnalyticsController::class, 'pondPerformance']);
    Route::get('/analytics/water-quality', [AnalyticsController::class, 'waterQuality']);
});

