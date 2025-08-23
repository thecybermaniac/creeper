<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use App\Models\Organization;
use App\Models\SubscriptionPlan;
use App\Models\UserMetaData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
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
        if ($request->about) {
            UserMetaData::create([
                "user_id" => Auth::id(),
                "accountType" => $request->about["accountType"],
                "businessName" => $request->about["businessName"],
                "businessSize" => $request->about["businessTeamSize"],
                "individualBrandName" => $request->about["brandName"],
                "individualBrandCategory" => $request->about["brandCategory"]
            ]);
        }

        if ($request->organization) {
            $organization_slug = Str::random();
            Organization::create([
                "user_id" => Auth::id(),
                "name" => $request->organization["organizationName"],
                "slug" => $organization_slug,
                "description" => $request->organization["organizationDescription"],
                "subscriptionPlan" => "Free Plan"
            ]);
        }

        if ($request->chatbot) {
            $organization = Organization::where("user_id", Auth::id())->first();
            $chatbot_slug = Str::slug($request->chatbot["chatbotName"]);
            Chatbot::create([
                "user_id" => Auth::id(),
                "organization_id" => $organization->id,
                "name" => $request->chatbot["chatbotName"],
                "slug" => $chatbot_slug,
                "template" => $request->chatbot["chatbotTemplate"]
            ]);
        }

        return redirect()->route("dashboard");
    }
}
