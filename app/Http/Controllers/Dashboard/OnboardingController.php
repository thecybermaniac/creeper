<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use App\Models\Organization;
use App\Models\SubscriptionPlan;
use App\Models\UserMetaData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Inertia;

class OnboardingController extends Controller
{
    public function render()
    {
        $plans = SubscriptionPlan::orderBy("id", "ASC")->limit(3)->get();
        return Inertia::render("dashboard/onboarding/page", [
            "plans" => $plans,
            "user_id" => Auth::id(),
            "email" => Auth::user()->email
        ]);
    }

    public function store(Request $request)
    {
        $createChatbot = new HandleChatbotCreationController();
        return $createChatbot->store($request);
    }
}
