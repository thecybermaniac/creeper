<?php

namespace App\Http\Controllers;

use App\Services\EmbeddingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GroqController extends Controller
{
    public function chat(Request $request, $chatbotSlug)
    {
        try {
            $prompt = trim($request->input('prompt', ''));
            
            Log::info("=== CHAT REQUEST ===", [
                'chatbot' => $chatbotSlug,
                'prompt' => $prompt
            ]);

            if (empty($prompt)) {
                return response()->json(['error' => 'Prompt cannot be empty'], 400);
            }

            // ✅ Validate chatbot
            $chatbot = DB::table('chatbots')->where('slug', $chatbotSlug)->first();
            if (!$chatbot) {
                return response()->json(['error' => 'Chatbot not found'], 404);
            }

            $chatbotId = $chatbot->id;

            // ==========================================================
            // 🎯 AI-POWERED INTENT CLASSIFICATION
            // ==========================================================
            $matchedRule = $this->classifyIntentWithAI($prompt, $chatbotId);
            
            if ($matchedRule) {
                Log::info("AI INTENT CLASSIFICATION MATCH", [
                    'rule_id' => $matchedRule->id,
                    'condition' => $matchedRule->condition,
                    'response' => $matchedRule->message
                ]);
                
                return response()->json([
                    'response' => $matchedRule->message ?? 'No message provided.',
                    'source' => 'rule',
                    'rule_id' => $matchedRule->id,
                    'method' => 'ai-intent-classification'
                ]);
            }

            Log::info("NO INTENT MATCH - Falling back to knowledge base");

            // ==========================================================
            // 📚 KNOWLEDGE BASE FALLBACK
            // ==========================================================
            return $this->handleKnowledgeBaseFallback($prompt, $chatbotId);
            
        } catch (\Exception $e) {
            Log::error('GroqController error: '.$e->getMessage());
            return response()->json([
                'error' => 'Internal server error',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * 🎯 AI-POWERED INTENT CLASSIFICATION
     * Uses Groq AI to classify user intent and match to rules
     */
    private function classifyIntentWithAI(string $prompt, int $chatbotId)
    {
        try {
            // Get all active rules for this chatbot
            $rules = DB::table('chatbot_rules')
                ->where('chatbot_id', $chatbotId)
                ->get();

            if ($rules->isEmpty()) {
                Log::info("No active rules found for chatbot");
                return null;
            }

            // Prepare rules for the AI classifier
            $rulesDescription = $this->prepareRulesForClassification($rules);

            // Call Groq AI for intent classification
            $classification = $this->callIntentClassification($prompt, $rulesDescription, $rules);

            if ($classification && $classification['confidence'] >= 0.7) {
                return $classification['rule'];
            }

            Log::info("AI classification confidence too low", [
                'confidence' => $classification['confidence'] ?? 0,
                'threshold' => 0.7
            ]);

            return null;

        } catch (\Exception $e) {
            Log::error('AI intent classification error: '.$e->getMessage());
            return null;
        }
    }

    /**
     * 📝 Prepare rules for AI classification
     */
    private function prepareRulesForClassification($rules): string
    {
        $descriptions = [];
        
        foreach ($rules as $rule) {
            $descriptions[] = "Rule ID {$rule->id}: {$rule->condition}";
        }

        return implode("\n", $descriptions);
    }

    /**
     * 🤖 Call Groq AI for intent classification
     */
    private function callIntentClassification(string $prompt, string $rulesDescription, $rules)
    {
        $apiKey = env('GROQ_API_KEY');
        if (!$apiKey) {
            Log::error('GROQ_API_KEY not configured');
            return null;
        }

        $systemPrompt = <<<PROMPT
You are an intent classification system. Your task is to analyze the user's message and match it to the most appropriate rule based on the rule's condition.

Available Rules:
{$rulesDescription}

Instructions:
1. Analyze the user's message and compare it to each rule's condition
2. Select the rule that best matches the user's intent
3. Return ONLY a JSON object with:
   - rule_id: the ID of the matching rule (or null if no match)
   - confidence: a number between 0 and 1 indicating how confident you are
   - reason: brief explanation of why this rule was chosen

Example response:
{"rule_id": 1, "confidence": 0.9, "reason": "User is clearly asking about pricing"}

If no rule matches well, return:
{"rule_id": null, "confidence": 0, "reason": "No clear match found"}

Important: Return ONLY JSON, no other text.
PROMPT;

        Log::info("CALLING INTENT CLASSIFICATION", [
            'prompt' => $prompt,
            'rules_count' => count($rules)
        ]);

        $response = Http::withHeaders([
            'Authorization' => 'Bearer '.$apiKey,
            'Content-Type' => 'application/json',
        ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
            'model' => 'llama-3.3-70b-versatile',
            'messages' => [
                [
                    'role' => 'system',
                    'content' => $systemPrompt,
                ],
                [
                    'role' => 'user',
                    'content' => $prompt,
                ],
            ],
            'max_tokens' => 500,
            'temperature' => 0.1, // Low temperature for consistent JSON
            'response_format' => ['type' => 'json_object'],
        ]);

        if ($response->failed()) {
            Log::error('Intent classification API failed', [
                'status' => $response->status(),
                'response' => $response->body(),
            ]);
            return null;
        }

        $responseData = $response->json();
        $content = $responseData['choices'][0]['message']['content'] ?? '';

        Log::info("INTENT CLASSIFICATION RAW RESPONSE", ['content' => $content]);

        // Parse JSON response
        $classification = json_decode($content, true);
        
        if (!is_array($classification) || !isset($classification['rule_id'])) {
            Log::error('Invalid classification response format', ['response' => $content]);
            return null;
        }

        // Find the matched rule
        if ($classification['rule_id'] !== null) {
            $matchedRule = $rules->firstWhere('id', $classification['rule_id']);
            if ($matchedRule) {
                return [
                    'rule' => $matchedRule,
                    'confidence' => floatval($classification['confidence']),
                    'reason' => $classification['reason'] ?? ''
                ];
            }
        }

        return [
            'rule' => null,
            'confidence' => floatval($classification['confidence']),
            'reason' => $classification['reason'] ?? ''
        ];
    }

    /**
     * 📚 KNOWLEDGE BASE FALLBACK
     */
    private function handleKnowledgeBaseFallback(string $prompt, int $chatbotId)
    {
        // Generate embedding for knowledge base search
        $queryEmbedding = EmbeddingService::generate($this->normalizeText($prompt));
        
        if (!$queryEmbedding) {
            return response()->json(['error' => 'Failed to generate query embedding'], 500);
        }

        $vectorString = '['.implode(',', $queryEmbedding).']';

        $results = DB::select('
            SELECT content
            FROM knowledge_bases
            WHERE chatbot_id = ?
            ORDER BY embedding <-> ?::vector
            LIMIT 5
        ', [$chatbotId, $vectorString]);

        $results = collect($results);
        $context = $results->pluck('content')->implode("\n\n");

        // Call Groq API for final response
        $apiKey = env('GROQ_API_KEY');
        if (!$apiKey) {
            Log::error('GROQ_API_KEY not configured');
            return response()->json(['error' => 'API configuration error'], 500);
        }

        $response = Http::withHeaders([
            'Authorization' => 'Bearer '.$apiKey,
            'Content-Type' => 'application/json',
        ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
            'model' => 'llama-3.3-70b-versatile',
            'messages' => [
                [
                    'role' => 'system',
                    'content' => "You are a helpful assistant. Use the following knowledge base context when answering questions:\n\n$context",
                ],
                [
                    'role' => 'user',
                    'content' => $prompt,
                ],
            ],
            'max_tokens' => 1024,
            'temperature' => 0.7,
        ]);

        if ($response->failed()) {
            Log::error('Groq API failed', [
                'status' => $response->status(),
                'response' => $response->body(),
            ]);
            return response()->json(['error' => 'Groq API request failed'], $response->status());
        }

        $responseData = $response->json();
        $aiMessage = $responseData['choices'][0]['message']['content'] ?? 'No content returned.';

        return response()->json([
            'response' => $aiMessage,
            'source' => 'knowledge-base',
        ]);
    }

    /**
     * 🧹 SIMPLE TEXT NORMALIZATION
     */
    private function normalizeText(string $text): string
    {
        $text = trim($text);
        return $text; // Keep original for AI classification
    }
}