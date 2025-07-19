<?php

use App\Models\User;

uses(\Illuminate\Foundation\Testing\RefreshDatabase::class);

test('owner can access admin routes', function () {
    $owner = User::factory()->create(['role' => 'owner']);

    $response = $this->actingAs($owner)->get('/admin');

    $response->assertStatus(200);
});

test('farmer cannot access admin routes', function () {
    $farmer = User::factory()->create(['role' => 'farmer']);

    $response = $this->actingAs($farmer)->get('/admin');

    $response->assertStatus(403);
});

test('farmer can access farm routes', function () {
    $farmer = User::factory()->create(['role' => 'farmer']);

    $response = $this->actingAs($farmer)->get('/farms');

    $response->assertStatus(200);
});

test('owner cannot access farm routes', function () {
    $owner = User::factory()->create(['role' => 'owner']);

    $response = $this->actingAs($owner)->get('/farms');

    $response->assertStatus(403);
});

test('guest cannot access protected routes', function () {
    $this->get('/admin')->assertRedirect('/login');
    $this->get('/farms')->assertRedirect('/login');
});
