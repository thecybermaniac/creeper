<?php

namespace App\Http\Middleware;

use App\Models\UserMetaData;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class HandleRedirectSubscribedUsers
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $userId = Auth::id();

        if (!$userId) {
            // Not logged in → redirect to login
            return redirect()->route('login');
        }

        $userMetaData = UserMetaData::where("user_id", $userId)->first();

        if ($userMetaData && $userMetaData->subscription_plan !== "unsubscribed") {
            // User has an active subscription → redirect them
            return redirect()->route("dashboard");
        }

        return $next($request);
    }
}
