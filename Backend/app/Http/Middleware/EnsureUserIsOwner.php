<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsOwner
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user() || !$request->user()->isOwner()) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Access denied. Owner privileges required.'], 403);
            }

            abort(403, 'Access denied. Owner privileges required.');
        }

        return $next($request);
    }
}
