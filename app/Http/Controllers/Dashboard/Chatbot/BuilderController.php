<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\BuiltFlow;
use App\Models\Chatbot;
use App\Services\EmbeddingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class BuilderController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::with('flow')->where('slug', $slug)->firstOrFail();

        return Inertia::render('dashboard/chatbot/builder/page', [
            'chatbot' => $chatbot,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'condition' => 'required|string',
            'responseType' => 'required|in:message,api',
            'message' => 'nullable|string',
            'apiUrl' => 'nullable|url',
            'apiKeys' => 'nullable|array',
            'apiKeys.*.name' => 'required_with:apiKeys|string',
            'apiKeys.*.value' => 'required_with:apiKeys|string',
        ]);

        $apiKeys = [];
        if ($validated['responseType'] === 'api' && ! empty($validated['apiKeys'])) {
            foreach ($validated['apiKeys'] as $key) {
                // Call Supabase Vault API to store the secret
                $secretResponse = Http::withHeaders([
                    'apikey' => env('SUPABASE_SERVICE_ROLE_KEY'),
                    'Authorization' => 'Bearer '.env('SUPABASE_SERVICE_ROLE_KEY'),
                    'Content-Type' => 'application/json',
                ])->post(env('SUPABASE_URL').'/rest/v1/rpc/insert_vault_secret', [
                    'p_name' => $key['name'],
                    'p_value' => $key['value'],
                ]);

                if ($secretResponse->failed()) {
                    return response()->json([
                        'error' => 'Failed to store API key in Vault',
                        'details' => $secretResponse->json(),
                    ], 500);
                }

                $secretData = $secretResponse->json();
                $apiKeys[] = [
                    'name' => $key['name'],
                    'vault_secret_id' => is_string($secretData) ? $secretData : null,
                ];
            }
        }

        $embedding = EmbeddingService::generate($validated['condition']);

        Log::info('Generated Embedding', ['embedding' => $embedding]);

        // Insert into rules table
        $ruleId = DB::table('chatbot_rules')->insertGetId([
            'condition' => $validated['condition'],
            'response_type' => $validated['responseType'],
            'message' => $validated['message'] ?? null,
            'api_url' => $validated['apiUrl'] ?? null,
            'api_keys' => json_encode($apiKeys),
            'embedding' => '['.implode(',', $embedding).']',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Rule added successfully');
    }

    // public function store(Request $request, $slug)
    // {
    //     $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
    //     // Validate the request
    //     $validator = Validator::make($request->all(), [
    //         'name' => 'required|string|max:255',
    //         'flow_data' => 'required|array',
    //         'flow_data.nodes' => 'required|array',
    //         'flow_data.edges' => 'required|array',
    //     ]);

    //     if ($validator->fails()) {
    //         return response()->json([
    //             'message' => 'Validation failed',
    //             'errors' => $validator->errors()
    //         ], 422);
    //     }

    //     try {
    //         $builtflow = BuiltFlow::where("chatbot_id", $chatbot->id)->firstOrFail();

    //         if ($builtflow) {
    //             $builtflow->update([
    //                 'flow_data' => json_encode($request->flow_data),
    //             ]);
    //         } else {
    //             BuiltFlow::create([
    //                 'user_id' => Auth::id(),
    //                 'chatbot_id' => $chatbot->id,
    //                 'name' => $request->name,
    //                 'flow_data' => json_encode($request->flow_data),
    //                 'status' => 'draft',
    //             ]);
    //         }

    //         return redirect()->back()->with('success', 'Flow saved successfully');
    //     } catch (\Exception $e) {
    //         return redirect()->back()->with('error', "'Error saving flow'");
    //     }
    // }
}
