<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionPlan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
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

    public function status()
    {
        return Inertia::render("dashboard/onboarding/success");
    }
}
