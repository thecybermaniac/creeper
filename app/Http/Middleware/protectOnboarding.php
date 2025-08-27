<?php

namespace App\Http\Middleware;

use App\Models\Chatbot;
use App\Models\UserMetaData;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class protectOnboarding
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
            return redirect()->route('login');
        }

        $chatbot = Chatbot::where("user_id", $userId)->first();

        if ($chatbot) {
            return redirect()->route("dashboard.chatbots");
        }

        return $next($request);
    }
}
