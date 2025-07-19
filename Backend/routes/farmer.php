<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'farmer'])->prefix('farms')->name('farms.')->group(function () {
    Route::get('/', function () {
        return Inertia::render('farms/dashboard');
    })->name('dashboard');
    
    Route::get('/dashboard', function () {
        return Inertia::render('farms/dashboard');
    })->name('dashboard.index');
    
    // Add more farmer routes here as needed
    // Route::get('/ponds', [FarmController::class, 'ponds'])->name('ponds');
    // Route::get('/zones', [FarmController::class, 'zones'])->name('zones');
});
