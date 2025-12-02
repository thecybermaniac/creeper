<?php

namespace App\Http\Controllers;

use App\Services\EmbeddingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class GroqController extends Controller
{
    public function chat(Request $request, $chatbotSlug)
    {
        try {
            $prompt = trim($request->input('prompt', ''));

            $sessionId = $request->input('session_id');
            if (! $sessionId) {
                $sessionId = (string) Str::uuid();
                Log::warning('NO SESSION ID PROVIDED - Generating new one', [
                    'new_session_id' => $sessionId,
                ]);
            }

            Log::info('=== CHAT REQUEST ===', [
                'chatbot' => $chatbotSlug,
                'prompt' => $prompt,
                'session_id' => $sessionId,
            ]);

            if ($prompt === '') {
                return response()->json(['error' => 'Prompt cannot be empty'], 400);
            }

            $chatbot = Cache::remember(
                "chatbot:slug:{$chatbotSlug}",
                now()->addHour(),
                fn () => DB::table('chatbots')->where('slug', $chatbotSlug)->first()
            );

            if (! $chatbot) {
                return response()->json(['error' => 'Chatbot not found'], 404);
            }

            $chatbotId = $chatbot->id;

            $activeFlow = $this->getActiveFlowSession($sessionId, $chatbotId);

            if ($activeFlow) {
                return $this->handleActiveFlow($prompt, $sessionId, $activeFlow, $chatbotId);
            }

            $matchedFlow = $this->findMatchingFlow($prompt, $chatbotId);

            if ($matchedFlow) {
                return $this->startNewFlow($prompt, $sessionId, $matchedFlow, $chatbotId);
            }

            return $this->handleKnowledgeBaseFallback($prompt, $chatbotId, $sessionId);

        } catch (\Exception $e) {
            Log::error('GroqController error', ['error' => $e->getMessage()]);

            return response()->json([
                'error' => 'Internal server error',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * 🎯 GET ACTIVE FLOW SESSION
     */
    private function getActiveFlowSession(string $sessionId, int $chatbotId)
    {
        $cacheKey = "flow_session:{$chatbotId}:{$sessionId}";

        try {
            return Cache::remember($cacheKey, now()->addMinutes(10), function () use ($sessionId, $chatbotId) {
                Log::info('Looking for active flow session', [
                    'session_id' => $sessionId,
                    'chatbot_id' => $chatbotId,
                ]);

                $session = DB::table('flow_sessions')
                    ->where('session_id', $sessionId)
                    ->where('chatbot_id', $chatbotId)
                    ->whereRaw('is_active = true')
                    ->first();

                Log::info('Flow session query result', [
                    'found' => $session ? 'YES' : 'NO',
                    'session_id' => $sessionId,
                ]);

                return $session;
            });
        } catch (\Throwable $e) {
            Log::error('Failed to fetch active flow session', ['error' => $e->getMessage()]);

            return null;
        }
    }

    /**
     * 🎯 HANDLE ACTIVE FLOW - NEVER FALLS BACK TO KNOWLEDGE BASE!
     */
    private function handleActiveFlow(string $prompt, string $sessionId, $activeFlow, int $chatbotId)
    {
        Log::info('Processing active flow', [
            'flow_id' => $activeFlow->flow_id,
            'current_rule_id' => $activeFlow->current_rule_id,
        ]);

        $currentRule = DB::table('rules')
            ->where('id', $activeFlow->current_rule_id)
            ->first();

        if (! $currentRule) {
            $this->endFlowSession($sessionId, $chatbotId);

            return response()->json(['error' => 'Flow configuration error'], 500);
        }

        $flowRules = DB::table('rules')
            ->where('flow_id', $activeFlow->flow_id)
            ->orderBy('id')
            ->get();

        $flow = DB::table('flows')->where('id', $activeFlow->flow_id)->first();

        if ($this->shouldExitFlow($prompt)) {
            $this->endFlowSession($sessionId, $chatbotId);

            return response()->json([
                'response' => $flow->name.' flow ended. can I help you with something else?',
                'session_id' => $sessionId,
                'flow_ended' => true,
                'source' => 'system',
            ]);
        }

        // Find the NEXT rule
        $nextRule = $this->getNextRule($flowRules, $currentRule->id);

        // If there's NO next rule, treat current rule as final
        if (! $nextRule) {
            $botResponse = $this->executeAction($prompt, $currentRule->action, $sessionId);
            $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

            // 🔥 WAIT FOR FUNCTION TO COMPLETE SYNCHRONOUSLY
            if (isset($botResponse['function_id']) && $botResponse['function_id']) {
                Log::info('Executing function synchronously', [
                    'function_id' => $botResponse['function_id'],
                    'session_id' => $sessionId,
                ]);

                try {
                    $functionResult = $this->run($botResponse['function_id'], $botResponse['function_argument'] ?? []);
                    Log::info('Function completed synchronously', [
                        'function_id' => $botResponse['function_id'],
                        'result' => $functionResult,
                    ]);

                    // Return combined response with function completion message
                    return response()->json([
                        'response' => $botResponse['message']."\n\n[Action completed successfully]",
                        'function_id' => $botResponse['function_id'] ?? null,
                        'function_result' => $functionResult,
                        'session_id' => $sessionId,
                        'flow_ended' => true,
                        'source' => 'flow',
                    ]);
                } catch (\Exception $e) {
                    Log::error('Function execution failed', [
                        'function_id' => $botResponse['function_id'],
                        'error' => $e->getMessage(),
                    ]);

                    return response()->json([
                        'response' => $botResponse['message']."\n\n[Action completed with some issues]",
                        'function_id' => $botResponse['function_id'] ?? null,
                        'session_id' => $sessionId,
                        'flow_ended' => true,
                        'source' => 'flow',
                    ]);
                }
            }

            $this->endFlowSession($sessionId, $chatbotId);

            return response()->json([
                'response' => $botResponse['message']."\n\n[Flow completed]",
                'function_id' => $botResponse['function_id'] ?? null,
                'function_argument' => $botResponse['function_argument'] ?? null,
                'session_id' => $sessionId,
                'flow_ended' => true,
                'source' => 'flow',
            ]);
        }

        // ✅ TRY MATCHING CURRENT RULE ONLY
        $ruleMatch = $this->checkFlowRuleWithAI($prompt, $nextRule, $flowRules, $activeFlow);

        if ($ruleMatch['matched']) {
            // ✅ Check if NEXT rule is the LAST rule
            $nextNextRule = $this->getNextRule($flowRules, $nextRule->id);

            if (! $nextNextRule) {
                // ✅ NEXT RULE IS LAST → Respond with nextRule AND END FLOW immediately
                $botResponse = $this->executeAction($prompt, $nextRule->action, $sessionId);
                $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

                // 🔥 WAIT FOR FUNCTION TO COMPLETE SYNCHRONOUSLY
                if (isset($botResponse['function_id']) && $botResponse['function_id']) {
                    Log::info('Executing function synchronously from last rule', [
                        'function_id' => $botResponse['function_id'],
                        'session_id' => $sessionId,
                    ]);

                    try {
                        $functionResult = $this->run($botResponse['function_id'], $botResponse['function_argument'] ?? []);
                        Log::info('Function completed synchronously', [
                            'function_id' => $botResponse['function_id'],
                            'result' => $functionResult,
                        ]);

                        $this->endFlowSession($sessionId, $chatbotId);

                        return response()->json([
                            'response' => $botResponse['message']."\n\n[Action completed successfully]",
                            'function_id' => $botResponse['function_id'] ?? null,
                            'function_result' => $functionResult,
                            'session_id' => $sessionId,
                            'flow_ended' => true,
                            'current_rule_id' => $nextRule->id,
                            'source' => 'flow',
                        ]);
                    } catch (\Exception $e) {
                        Log::error('Function execution failed', [
                            'function_id' => $botResponse['function_id'],
                            'error' => $e->getMessage(),
                        ]);

                        $this->endFlowSession($sessionId, $chatbotId);

                        return response()->json([
                            'response' => $botResponse['message']."\n\n[Action completed with some issues]",
                            'function_id' => $botResponse['function_id'] ?? null,
                            'session_id' => $sessionId,
                            'flow_ended' => true,
                            'current_rule_id' => $nextRule->id,
                            'source' => 'flow',
                        ]);
                    }
                }

                $this->endFlowSession($sessionId, $chatbotId);

                return response()->json([
                    'response' => $botResponse['message']."\n\n[Flow completed]",
                    'function_id' => $botResponse['function_id'] ?? null,
                    'function_argument' => $botResponse['function_argument'] ?? null,
                    'session_id' => $sessionId,
                    'flow_ended' => true,
                    'current_rule_id' => $nextRule->id,
                    'source' => 'flow',
                ]);
            }

            $botResponse = $this->executeAction($prompt, $nextRule->action, $sessionId);

            // 🔥 WAIT FOR FUNCTION TO COMPLETE SYNCHRONOUSLY
            if (isset($botResponse['function_id']) && $botResponse['function_id']) {
                Log::info('Executing function synchronously from flow rule', [
                    'function_id' => $botResponse['function_id'],
                    'session_id' => $sessionId,
                    'current_rule_id' => $nextRule->id,
                ]);

                try {
                    $functionResult = $this->run($botResponse['function_id'], $botResponse['function_argument'] ?? []);
                    Log::info('Function completed synchronously', [
                        'function_id' => $botResponse['function_id'],
                        'result' => $functionResult,
                    ]);

                    // Update flow session and return response
                    DB::table('flow_sessions')
                        ->where('session_id', $sessionId)
                        ->update(['current_rule_id' => $nextRule->id]);

                    $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

                    return response()->json([
                        'response' => $botResponse['message']."\n\n[Action completed successfully]",
                        'function_id' => $botResponse['function_id'] ?? null,
                        'function_result' => $functionResult,
                        'session_id' => $sessionId,
                        'flow_active' => true,
                        'current_rule_id' => $nextRule->id,
                        'total_rules' => $flowRules->count(),
                        'source' => 'flow',
                    ]);
                } catch (\Exception $e) {
                    Log::error('Function execution failed', [
                        'function_id' => $botResponse['function_id'],
                        'error' => $e->getMessage(),
                    ]);

                    DB::table('flow_sessions')
                        ->where('session_id', $sessionId)
                        ->update(['current_rule_id' => $nextRule->id]);

                    $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

                    return response()->json([
                        'response' => $botResponse['message']."\n\n[Action completed with some issues]",
                        'function_id' => $botResponse['function_id'] ?? null,
                        'session_id' => $sessionId,
                        'flow_active' => true,
                        'current_rule_id' => $nextRule->id,
                        'total_rules' => $flowRules->count(),
                        'source' => 'flow',
                    ]);
                }
            }

            // Otherwise normal flow progression (no function)
            DB::table('flow_sessions')
                ->where('session_id', $sessionId)
                ->update(['current_rule_id' => $nextRule->id]);

            $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

            return response()->json([
                'response' => $botResponse['message'],
                'function_id' => $botResponse['function_id'] ?? null,
                'function_argument' => $botResponse['function_argument'] ?? null,
                'session_id' => $sessionId,
                'flow_active' => true,
                'current_rule_id' => $nextRule->id,
                'total_rules' => $flowRules->count(),
                'source' => 'flow',
            ]);
        }

        return $this->handleRuleMismatch($prompt, $sessionId, $nextRule, $activeFlow, $flowRules);
    }

    /**
     * 🎯 EXECUTE ACTION WITH AI (CONTEXT-AWARE)
     */
    private function executeAction(string $prompt, string $action, $sessionId)
    {
        try {
            $apiKey = env('GROQ_API_KEY');
            if (! $apiKey) {
                Log::error('GROQ_API_KEY not configured');

                return "I'm sorry, I'm unable to process your request at the moment.";
            }

            $conversationHistory = $this->getConversationHistory($sessionId, 5);

            $systemPrompt = <<<PROMPT
You are a helpful assistant. Respond to the user's request based on the following action:
User prompt: "{$prompt}"
Action: "{$action}"
Instructions:
- Provide a clear and concise response based on the action.
- Keep the response relevant to the user's needs. E.g if the action is to ask for email, respond with a message asking for the email politely.
- Avoid unnecessary details or explanations.
- In the action, look for a pattern like this: {function:{"id":7,"name":"Test Function"}} and if found, extract the "id" value and include it in your response as needed.
- Some actions may require you to pass an argument to a function. To determine the appropriate argument:
  - Look for a pattern like this in the action: {{name}}, the two curly braces being the main pattern.
  - Review the recent conversation history or the user's prompt for relevant information that matches the argument. User prompt: {$prompt}, recent conversation history: {$conversationHistory}.
  - Extract key details that align with the action's purpose.
  - Format the argument as a JSON with key and value pairs.
Example:
- If the action is "Collect user feedback. {function:{"id":12,"name":"Feedback Collection"}}. Argument to include: {{feedback}} {{username}}" and the user prompt or conversation history includes user message of "I love the service but it could be improved in some areas." and where the user mentioned his/her name: "My name is Harrison", then set function_id to 12 and function_argument to {"feedback": "I love the service but it could be improved in some areas.", "username": "Harrison"}
- If no relevant information is found in the conversation history, set the function_argument to null.
- Return ONLY JSON: {"message": "your response message here", "function_id": function_id or null, "function_argument": argument or null}
Another argument example:
- If the action is "Commend the user for complying and tell him/her that the account has been created and then call the {function:{"id":7,"name":"Test Function"}}. Include the argument {{name}}" and the user prompt or conversation history includes user message of a name e.g "Harrison Ehiogu" or an email e.g "harry@gmail.com", then set function_id to 7 and function_argument to the name or email - in JSON - found in the conversation history or user prompt.
- If no name or email is found in the conversation history, set the function_argument to null
Example action: "Ask the user for their email address."
Example response:
{"message": "Could you please provide your email address?", "function_id": null}
Example action with function: "Collect user feedback. {function:{"id":12,"name":"Feedback Collection"}}. {{feedback}}"
Example response:
{"message": "We value your feedback! Please share your thoughts.", "function_id": 12, "function_argument": "user feedback"}
Return ONLY JSON, no other text.
PROMPT;
            $response = Http::withHeaders([
                'Authorization' => 'Bearer '.$apiKey,
                'Content-Type' => 'application/json',
            ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => 'llama-3.3-70b-versatile',
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $action],
                ],
                'max_tokens' => 200,
                'temperature' => 0.1,
                'response_format' => ['type' => 'json_object'],
            ]);

            if ($response->failed()) {
                Log::error('Action execution API failed');

                return ['message' => "I'm sorry, I'm unable to process your request at the moment.", 'function_id' => null];
            }

            $responseData = $response->json();

            $content = $responseData['choices'][0]['message']['content'] ?? '{}';
            $result = json_decode($content, true);

            return [
                'message' => $result['message'] ?? "I'm sorry, I'm unable to process your request at the moment.",
                'function_id' => $result['function_id'] ?? null,
                'function_argument' => $result['function_argument'] ?? null,
            ];
        } catch (\Exception $e) {
            Log::error('Action execution error: '.$e->getMessage());

            return ['message' => "I'm sorry, I'm unable to process your request at the moment.", 'function_id' => null, 'function_argument' => null];
        }
    }

    /**
     * 🎯 CHECK FLOW RULE WITH AI (CONTEXT-AWARE)
     */
    private function checkFlowRuleWithAI(string $prompt, $currentRule, $flowRules, $activeFlow)
    {
        $cacheKey = "flow_rule:{$currentRule->id}:".sha1($prompt);

        if ($cached = Cache::get($cacheKey)) {
            return $cached;
        }

        try {
            $apiKey = env('GROQ_API_KEY');
            if (! $apiKey) {
                Log::error('GROQ_API_KEY not configured');

                return ['matched' => false, 'confidence' => 0];
            }

            // Get only the most recent conversation
            $conversationHistory = $this->getConversationHistory($activeFlow->session_id, 2);

            $systemPrompt = <<<PROMPT
Analyze if the user's message matches this specific requirement: "{$currentRule->condition}"

User's message: "{$prompt}"

Conversation context:
{$conversationHistory}

Instructions:
- ONLY check if the user's current message matches the requirement above
- Ignore previous conversation unless it directly relates to the current requirement
- Return ONLY JSON: {"matched": true/false, "confidence": 0-1, "reason": "brief explanation"}

Return ONLY JSON, no other text.
PROMPT;

            $response = Http::withHeaders([
                'Authorization' => 'Bearer '.$apiKey,
                'Content-Type' => 'application/json',
            ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => 'llama-3.3-70b-versatile',
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $prompt],
                ],
                'max_tokens' => 200,
                'temperature' => 0.1,
                'response_format' => ['type' => 'json_object'],
            ]);

            if ($response->failed()) {
                Log::error('Flow rule matching API failed');

                return ['matched' => false, 'confidence' => 0];
            }

            $responseData = $response->json();
            $content = $responseData['choices'][0]['message']['content'] ?? '{}';
            $result = json_decode($content, true);

            $result = [
                'matched' => $result['matched'] ?? false,
                'confidence' => $result['confidence'] ?? 0,
                'reason' => $result['reason'] ?? '',
            ];

            Cache::put($cacheKey, $result, now()->addMinutes(15));

            return $result;

        } catch (\Exception $e) {
            Log::error('Flow rule matching error: '.$e->getMessage());

            return ['matched' => false, 'confidence' => 0];
        }
    }

    /**
     * 🎯 GET NEXT RULE IN SEQUENCE
     */
    private function getNextRule($rules, $currentRuleId)
    {
        $rulesArray = $rules->values()->all();

        for ($i = 0; $i < count($rulesArray); $i++) {
            if ($rulesArray[$i]->id == $currentRuleId) {
                return $rulesArray[$i + 1] ?? null;
            }
        }

        return null;
    }

    /**
     * 🎯 FIND MATCHING FLOW FOR PROMPT
     */
    private function findMatchingFlow(string $prompt, int $chatbotId)
    {
        $flows = Cache::remember(
            "flows:{$chatbotId}",
            now()->addHour(),
            fn () => DB::table('flows')->where('chatbot_id', $chatbotId)->get()
        );

        foreach ($flows as $flow) {
            $firstRule = Cache::remember(
                "flow_first_rule:{$flow->id}",
                now()->addHour(),
                fn () => DB::table('rules')->where('flow_id', $flow->id)->orderBy('id')->first()
            );

            if (! $firstRule) {
                continue;
            }

            $match = $this->checkSingleRuleMatch($prompt, $firstRule);
            if ($match['matched'] && $match['confidence'] >= 0.7) {
                return $flow;
            }
        }

        return null;
    }

    /**
     * 🎯 START NEW FLOW
     */
    private function startNewFlow(string $prompt, string $sessionId, $flow, int $chatbotId)
    {
        // Get first rule of the flow (lowest ID)
        $firstRule = DB::table('rules')
            ->where('flow_id', $flow->id)
            ->orderBy('id')
            ->first();

        if (! $firstRule) {
            Log::error('No rules found for flow', ['flow_id' => $flow->id]);

            return $this->handleKnowledgeBaseFallback($prompt, $chatbotId, $sessionId);
        }

        Log::info('Creating new flow session', [
            'session_id' => $sessionId,
            'flow_id' => $flow->id,
            'first_rule_id' => $firstRule->id,
        ]);

        // Create flow session using raw SQL for boolean
        try {
            DB::insert('
            INSERT INTO flow_sessions (session_id, chatbot_id, flow_id, current_rule_id, is_active, created_at, updated_at)
            VALUES (?, ?, ?, ?, true, ?, ?)
        ', [
                $sessionId,
                $chatbotId,
                $flow->id,
                $firstRule->id,
                now(),
                now(),
            ]);

            Log::info('Flow session created successfully', ['session_id' => $sessionId]);

        } catch (\Exception $e) {
            Log::error('Failed to create flow session: '.$e->getMessage());

            return $this->handleKnowledgeBaseFallback($prompt, $chatbotId, $sessionId);
        }

        // Store conversation history
        $botResponse = $this->executeAction($prompt, $firstRule->action, $sessionId);

        // 🔥 WAIT FOR FUNCTION TO COMPLETE SYNCHRONOUSLY
        if (isset($botResponse['function_id']) && $botResponse['function_id']) {
            Log::info('Executing function synchronously from new flow', [
                'function_id' => $botResponse['function_id'],
                'session_id' => $sessionId,
            ]);

            try {
                $functionResult = $this->run($botResponse['function_id'], $botResponse['function_argument'] ?? []);
                Log::info('Function completed synchronously', [
                    'function_id' => $botResponse['function_id'],
                    'result' => $functionResult,
                ]);

                $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

                return response()->json([
                    'response' => $botResponse['message']."\n\n[Action completed successfully]",
                    'function_id' => $botResponse['function_id'] ?? null,
                    'function_result' => $functionResult,
                    'session_id' => $sessionId,
                    'flow_active' => true,
                    'flow_id' => $flow->id,
                    'current_rule_id' => $firstRule->id,
                    'source' => 'flow',
                ]);
            } catch (\Exception $e) {
                Log::error('Function execution failed', [
                    'function_id' => $botResponse['function_id'],
                    'error' => $e->getMessage(),
                ]);

                $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

                return response()->json([
                    'response' => $botResponse['message']."\n\n[Action completed with some issues]",
                    'function_id' => $botResponse['function_id'] ?? null,
                    'session_id' => $sessionId,
                    'flow_active' => true,
                    'flow_id' => $flow->id,
                    'current_rule_id' => $firstRule->id,
                    'source' => 'flow',
                ]);
            }
        }

        $this->storeConversationHistory($sessionId, $prompt, $botResponse['message'], 'flow');

        return response()->json([
            'response' => $botResponse['message'],
            'function_id' => $botResponse['function_id'] ?? null,
            'function_argument' => $botResponse['function_argument'] ?? null,
            'session_id' => $sessionId,
            'flow_active' => true,
            'flow_id' => $flow->id,
            'current_rule_id' => $firstRule->id,
            'source' => 'flow',
        ]);
    }

    /**
     * 🎯 CHECK SINGLE RULE MATCH USING AI (for flow triggering)
     */
    private function checkSingleRuleMatch(string $prompt, $rule)
    {
        $cacheKey = "rule_match:{$rule->id}:".sha1($prompt);

        if ($cached = Cache::get($cacheKey)) {
            return $cached;
        }

        try {
            $apiKey = env('GROQ_API_KEY');
            if (! $apiKey) {
                Log::error('GROQ_API_KEY not configured');

                return ['matched' => false, 'confidence' => 0];
            }

            $systemPrompt = <<<PROMPT
You are a rule matching system. Determine if the user's message matches the given rule condition.

Rule Condition: "{$rule->condition}"

Instructions:
1. Analyze if the user's message intent matches the rule condition
2. Consider context and variations in phrasing
3. Return ONLY a JSON object with:
   - matched: boolean (true/false)
   - confidence: number between 0 and 1
   - reason: brief explanation

Example response:
{"matched": true, "confidence": 0.9, "reason": "User is asking about the specific topic mentioned in the condition"}

Return ONLY JSON, no other text.
PROMPT;

            $response = Http::withHeaders([
                'Authorization' => 'Bearer '.$apiKey,
                'Content-Type' => 'application/json',
            ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => 'llama-3.3-70b-versatile',
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $prompt],
                ],
                'max_tokens' => 500,
                'temperature' => 0.1,
                'response_format' => ['type' => 'json_object'],
            ]);

            if ($response->failed()) {
                Log::error('Rule matching API failed', [
                    'status' => $response->status(),
                    'response' => $response->body(),
                ]);

                return ['matched' => false, 'confidence' => 0];
            }

            $responseData = $response->json();
            $content = $responseData['choices'][0]['message']['content'] ?? '{}';
            $result = json_decode($content, true);

            Log::info('RULE MATCH RESULT', [
                'rule_id' => $rule->id,
                'condition' => $rule->condition,
                'matched' => $result['matched'] ?? false,
                'confidence' => $result['confidence'] ?? 0,
            ]);

            $result = [
                'matched' => $result['matched'] ?? false,
                'confidence' => $result['confidence'] ?? 0,
                'reason' => $result['reason'] ?? '',
            ];

            Cache::put($cacheKey, $result, now()->addDay());

            return $result;

        } catch (\Exception $e) {
            Log::error('Rule matching error: '.$e->getMessage());

            return ['matched' => false, 'confidence' => 0];
        }
    }

    /**
     * 🎯 HANDLE RULE MISMATCH IN ACTIVE FLOW
     */
    private function handleRuleMismatch(string $prompt, string $sessionId, $currentRule, $activeFlow, $flowRules)
    {
        $flow = DB::table('flows')->where('id', $activeFlow->flow_id)->first();

        $apiKey = env('GROQ_API_KEY');
        if (! $apiKey) {
            Log::info('API key not found');
        }

        // Get only the most recent conversation for context
        $conversationHistory = $this->getConversationHistory($sessionId, 3);

        $systemPrompt = <<<PROMPT
You are assisting a user who is in the middle of a guided process - a flow.

IMPORTANT CONTEXT:
- The user just said: "{$prompt}"
- But the system was expecting a condition: "{$currentRule->condition}" which needs the action: "{$currentRule->action}"
- The user is at step that requires the condition: {$currentRule->condition} with action: {$currentRule->action}
- Use this Conversation context to fully understand the situation:
{$conversationHistory}
- The flow they are in is called: "{$flow->name}"
- This is the rule context for the entire flow: {$flowRules}


Your task is SIMPLE:
1. Briefly acknowledge their input
2. Clearly state what is needed RIGHT NOW if they wish to continue with the flow
3. Interprete the action required {$currentRule->action} and use it to guide your response
4. Do NOT deviate from the flow
5. Do NOT attempt to answer any questions outside the flow
6. Keep it very short and direct
7. Offer an exit option
8. From the conversation history, briefly explain to the user why their input did not meet the requirement

DO NOT:
- Make assumptions about what they've already provided
- Write long explanations

Example response if user provides name/email when their address is needed:
"Thanks for the information! Right now I need you to [do the appropiate thing e.g providing an address] because previously you asked to get registered and I asked you to provide your name/email which you did, and then I asked you to provide your address, hence why providing your name/email again won't work. If you wish to stop the {$flow->name} flow, please say 'exit' to stop."

Return ONLY your response message, no JSON or other formatting, and shorten your explanations and responses in a conversational manner.
PROMPT;

        $response = Http::withHeaders([
            'Authorization' => 'Bearer '.$apiKey,
            'Content-Type' => 'application/json',
        ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
            'model' => 'llama-3.3-70b-versatile',
            'messages' => [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => $prompt],
            ],
            'max_tokens' => 150, // Shorter response
            'temperature' => 0.3, // Lower temperature for more consistent responses
        ]);

        if ($response->failed()) {
            Log::info('Flow mismatch API failed', [
                'status' => $response->status(),
                'response' => $response->body(),
            ]);

            return response()->json([
                'error' => 'Flow guidance request failed',
            ], $response->status());
        }

        $responseData = $response->json();
        $aiMessage = $responseData['choices'][0]['message']['content'] ?? "Please provide: {$currentRule->condition}. Or say 'exit' to end this process.";

        return response()->json([
            'response' => $aiMessage,
            'session_id' => $sessionId,
            'flow_active' => true,
            'source' => 'flow_guidance',
        ]);
    }

    /**
     * 🎯 CHECK IF USER WANTS TO EXIT FLOW
     */
    private function shouldExitFlow(string $prompt): bool
    {
        $exitKeywords = ['exit', 'stop', 'end', 'cancel', 'quit', 'leave flow', 'stop flow'];
        $promptLower = strtolower($prompt);

        foreach ($exitKeywords as $keyword) {
            if (str_contains($promptLower, $keyword)) {
                return true;
            }
        }

        return false;
    }

    /**
     * 🎯 END FLOW SESSION
     */
    private function endFlowSession(string $sessionId, int $chatbotId)
    {
        Cache::forget("flow_session:{$chatbotId}:{$sessionId}");

        DB::update('
        UPDATE flow_sessions 
        SET is_active = false, ended_at = ?, updated_at = ?
        WHERE session_id = ?
    ', [now(), now(), $sessionId]);

        Log::info('Flow session ended', [
            'session_id' => $sessionId,
            'chatbot_id' => $chatbotId,
        ]);

    }

    /**
     * 💾 STORE CONVERSATION HISTORY
     */
    private function storeConversationHistory(string $sessionId, string $userMessage, string $botResponse, string $source)
    {
        DB::table('conversation_histories')->insert([
            'session_id' => $sessionId,
            'user_message' => $userMessage,
            'bot_response' => $botResponse,
            'source' => $source,
            'created_at' => now(),
        ]);

        Cache::forget("conversation:{$sessionId}:3");
        Cache::forget("conversation:{$sessionId}:5");

        Log::info('Conversation history stored', [
            'session_id' => $sessionId,
            'source' => $source,
        ]);
    }

    /**
     * 📜 GET CONVERSATION HISTORY
     */
    private function getConversationHistory(string $sessionId, int $limit = 5): string
    {
        $key = "conversation:{$sessionId}:{$limit}";

        return Cache::remember($key, now()->addMinutes(5), function () use ($sessionId, $limit) {
            $history = DB::table('conversation_histories')
                ->where('session_id', $sessionId)
                ->orderBy('created_at', 'desc')
                ->limit($limit)
                ->get()
                ->reverse();

            $formattedHistory = '';
            foreach ($history as $entry) {
                $formattedHistory .= 'User: '.$entry->user_message."\n";
                $formattedHistory .= 'Assistant: '.$entry->bot_response."\n\n";
            }

            return $formattedHistory;
        });
    }

    /**
     * 📚 KNOWLEDGE BASE FALLBACK WITH MEMORY
     */
    private function handleKnowledgeBaseFallback(string $prompt, int $chatbotId, string $sessionId)
    {
        // Get conversation history for context
        $conversationHistory = $this->getConversationHistory($sessionId, 5);

        $cacheKey = "kb_context:{$chatbotId}:".sha1($prompt);

        $context = Cache::remember($cacheKey, now()->addHours(12), function () use ($prompt, $chatbotId) {
            $embedding = EmbeddingService::generate(trim($prompt));
            if (! $embedding) {
                return null;
            }

            $vector = '['.implode(',', $embedding).']';

            $results = DB::select('
            SELECT content
            FROM knowledge_bases
            WHERE chatbot_id = ?
            ORDER BY embedding <-> ?::vector
            LIMIT 5
        ', [$chatbotId, $vector]);

            return collect($results)->pluck('content')->implode("\n\n");
        });

        if (! $context) {
            return response()->json(['error' => 'Failed to retrieve knowledge base'], 500);
        }

        // Call Groq API with conversation history
        $apiKey = env('GROQ_API_KEY');
        if (! $apiKey) {
            Log::error('GROQ_API_KEY not configured');

            return response()->json(['error' => 'API configuration error'], 500);
        }

        $systemPrompt = "You are a helpful assistant. Use the following knowledge base context when answering questions:\n\n".$context.". When answering, personalize the response to the user's needs and keep it concise. Use pronouns like 'we', 'us', and 'our' to show you are representing the organization that's using this assistant.";

        if (! empty($conversationHistory)) {
            $systemPrompt .= "\n\nPrevious conversation context:\n".$conversationHistory;
        }

        $response = Http::withHeaders([
            'Authorization' => 'Bearer '.$apiKey,
            'Content-Type' => 'application/json',
        ])->timeout(30)->post('https://api.groq.com/openai/v1/chat/completions', [
            'model' => 'llama-3.3-70b-versatile',
            'messages' => [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => $prompt],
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

        // Store conversation history
        $this->storeConversationHistory($sessionId, $prompt, $aiMessage, 'knowledge-base');

        return response()->json([
            'response' => $aiMessage,
            'source' => 'knowledge-base',
            'session_id' => $sessionId,
        ]);
    }

    /**
     * 🧹 SIMPLE TEXT NORMALIZATION
     */
    private function normalizeText(string $text): string
    {
        return trim($text);
    }

    /**
     * 🚀 RUN FUNCTION SYNCHRONOUSLY
     */
    public function run(int $functionId, $payload)
    {
        try {
            Log::info('Starting function execution', [
                'function_id' => $functionId,
                'payload' => $payload,
            ]);

            if (! is_array($payload) && ! is_object($payload)) {
                return ['success' => false, 'error' => 'Invalid payload'];
            }

            // Call FunctionRunnerController instead of using Node
            $runner = new FunctionRunnerController;
            $result = $runner->run($functionId, $payload);

            return $result;

        } catch (\Exception $e) {
            Log::error('Function error', ['error' => $e->getMessage()]);

            return ['success' => false, 'error' => $e->getMessage()];
        }
    }
}
