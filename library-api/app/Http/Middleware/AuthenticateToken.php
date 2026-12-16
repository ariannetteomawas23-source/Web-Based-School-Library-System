<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AuthenticateToken
{
    public function handle($request, Closure $next)
    {
        $header = $request->header('Authorization');

        // Check if the Authorization header exists
        if (!$header || !preg_match('/Bearer\s+(.+)/i', $header, $matches)) {
            Log::warning('Authentication failed: Missing token.');

            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        // Hash the received token
        $tokenHash = hash('sha256', trim($matches[1]));

        // Find a valid, non-expired token
        $token = DB::table('api_tokens')
            ->where('token_hash', $tokenHash)
            ->where('expires_at', '>', date('Y-m-d H:i:s'))
            ->first();

        if (!$token) {
            Log::warning('Authentication failed: Invalid or expired token.');

            return response()->json([
                'message' => 'Invalid or expired token.'
            ], 401);
        }

        // Attach authenticated account information to the request
        $request->attributes->set('auth_user', $token);

        Log::info('Authentication successful.', [
            'account_id' => $token->account_id,
            'role' => $token->role
        ]);

        return $next($request);
    }
}
