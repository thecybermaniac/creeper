<?php

namespace App\Http\Middleware;

use App\Models\Chatbot;
use App\Models\UserMetaData;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class HandleOnboarded
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        if (!$user->id) {
            return redirect()->route('login');
        }

        // if ($user && $user->created_at->diffInHours(now()) < 24) {
        //     return redirect()->route("onboarding.main");
        // }

        return $next($request);
    }
}
