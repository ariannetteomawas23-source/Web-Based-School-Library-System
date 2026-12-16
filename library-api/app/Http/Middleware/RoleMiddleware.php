<?php

namespace App\Http\Middleware;

use Closure;

class RoleMiddleware
{
    public function handle($request, Closure $next, ...$roles)
    {
        // Get the authenticated user from the token middleware
        $user = $request->attributes->get('auth_user');

        // Check whether the user has an allowed role
        if (!$user || !in_array($user->role, $roles)) {
            return response()->json([
                'message' => 'You do not have permission to access this resource.'
            ], 403);
        }

        return $next($request);
    }
}
