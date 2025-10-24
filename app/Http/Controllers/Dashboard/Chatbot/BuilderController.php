<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\BuiltFlow;
use App\Models\Chatbot;
use App\Models\Flow;
use App\Services\EmbeddingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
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

    public function store(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'chatbot_id' => 'required|uuid|exists:chatbots,id',
            'name' => 'required|string',
            'description' => 'nullable|string',
            'rules' => 'array',
            'rules.*.condition' => 'required|string',
            'rules.*.response_type' => 'required|string|in:message,api',
            'rules.*.message' => 'nullable|string',
            'rules.*.api_url' => 'nullable|string',
        ]);

        $flow = Flow::create([
            'chatbot_id' => $chatbot->id,
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
        ]);

        foreach ($data['rules'] as $ruleData) {

            // ✅ FIX: Normalize condition BEFORE generating embedding
            $normalizedCondition = $this->normalizeForEmbedding($ruleData['condition']);
            $embedding = EmbeddingService::generate($normalizedCondition);

            $flow->rules()->create([
                'condition' => $ruleData['condition'],
                'response_type' => $ruleData['response_type'],
                'message' => $ruleData['message'] ?? null,
                'function_id' => $ruleData['api_url'] ?? null,
                'embeddings' => '['.implode(',', $embedding).']',
            ]);
        }

        // Log::info('Generated Embedding', [
        //     'original_condition' => $validated['condition'],
        //     'normalized_condition' => $normalizedCondition,
        //     'embedding' => $embedding,
        // ]);

        // Insert into rules table
        // $ruleId = DB::table('chatbot_rules')->insertGetId([
        //     'user_id' => Auth::id(),
        //     'chatbot_id' => $chatbot->id,
        //     'condition' => $validated['condition'],
        //     'response_type' => $validated['responseType'],
        //     'message' => $validated['message'] ?? null,
        //     'api_url' => $validated['apiUrl'] ?? null,
        //     'api_keys' => json_encode($apiKeys),
        //     'embedding' => '['.implode(',', $embedding).']',
        //     'created_at' => now(),
        //     'updated_at' => now(),
        // ]);

        return redirect()->back()->with('success', 'Rule added successfully');
    }

    // ✅ ADD this method to your controller (same as in GroqController)
    public function normalizeForEmbedding(string $text): string
    {
        $text = trim(mb_strtolower($text));

        // Remove common prefixes and make it more conversational
        $text = preg_replace('/^(user says|user asks|user)\s*/i', '', $text);
        $text = preg_replace('/[^\w\s]/', '', $text); // Remove punctuation
        $text = preg_replace('/\s+/', ' ', $text); // Normalize spaces

        return $text;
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
