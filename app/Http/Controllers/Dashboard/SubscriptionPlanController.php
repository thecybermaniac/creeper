<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionPlan;
use App\Models\UserMetaData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;

class SubscriptionPlanController extends Controller
{
    // Show subscription plan page
    public function render(): Response
    {
        $plans = SubscriptionPlan::orderBy("id", "ASC")->limit(3)->get();
        return Inertia::render("dashboard/plan/page", [
            "plans" => $plans,
            "user_id" => Auth::id(),
            "email" => Auth::user()->email
        ]);
    }

    // Initialize payment
    public function initialize(Request $request)
    {
        $response = Http::withToken(config('services.paystack.secret'))
            ->post('https://api.paystack.co/transaction/initialize', [
                'email' => $request->email,
                'amount' => $request->amount * 100,
                'plan' => $request->plan_code,
                'callback_url' => route("subscription.callback"),
                'metadata' => $request->metadata ?? ['user_id' => Auth::id()],
            ]);

        return $response->json();
    }

    // Payment callback
    public function callback(Request $request)
    {
        $reference = $request->reference;

        Log::alert("Paystack Reference", [$reference]);

        $response = Http::withToken(config('services.paystack.secret'))
            ->get("https://api.paystack.co/transaction/verify/{$reference}");

        $body = $response->json();

        // Debugging: log what Paystack returned
        Log::info('Paystack verify response', $body);

        if (!isset($body['data']) || !isset($body['data']['status'])) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid Paystack response',
                'response' => $body
            ], 500);
        }

        $data = $body['data'];

        if ($data['status'] === 'success') {
            $userMetaData = UserMetaData::where("user_id", Auth::id())->first();

            if ($userMetaData) {
                $userMetaData->subscription_plan = $body['data']['metadata']['subscription_plan'];
                $userMetaData->subscription_plan_id = $body['data']['metadata']['subscription_plan_id'];
                $userMetaData->save();
            } else {
                UserMetaData::create([
                    "user_id" => Auth::id(),
                    "subscription_plan" => $body['data']['metadata']['subscription_plan'],
                    "subscription_plan_id" => $body['data']['metadata']['subscription_plan_id']
                ]);
            }

            $plan_slug = Str::slug($body['data']['metadata']['subscription_plan']);

            return redirect()->route("subscription.status", ["status" => "successful", "plan" => $plan_slug]);
        }

        return response()->json(['status' => false, 'message' => 'Payment failed']);
    }

    public function status()
    {
        return Inertia::render("dashboard/plan/status");
    }
}
