<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    /**
     * Show the admin dashboard
     */
    public function dashboard(): Response
    {
        $stats = [
            'total_farmers' => User::where('role', 'farmer')->count(),
            'active_farmers' => User::where('role', 'farmer')->whereNotNull('email_verified_at')->count(),
            'pending_farmers' => User::where('role', 'farmer')->whereNull('email_verified_at')->count(),
        ];

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
        ]);
    }

    /**
     * Show farmers management page
     */
    public function farmers(): Response
    {
        $farmers = User::where('role', 'farmer')
            ->select('id', 'name', 'email', 'email_verified_at', 'created_at')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('admin/farmers', [
            'farmers' => $farmers,
        ]);
    }

    /**
     * Show admin settings page
     */
    public function settings(): Response
    {
        return Inertia::render('admin/settings');
    }
}
