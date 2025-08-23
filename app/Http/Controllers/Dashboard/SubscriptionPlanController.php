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
    // Initialize payment
    public function initialize(Request $request)
    {
        $response = Http::withToken(config('services.paystack.secret'))
            ->post('https://api.paystack.co/transaction/initialize', [
                'email' => $request->email,
                'amount' => $request->amount * 100,
                'plan' => $request->plan_code,
                'callback_url' => route("onboarding.subscription.callback"),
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
            return response()->json(['status' => true, 'message' => 'Payment Successful']);
        }

        return response()->json(['status' => false, 'message' => 'Payment failed']);
    }
}
