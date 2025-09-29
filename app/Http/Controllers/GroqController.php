<?php

namespace App\Http\Controllers;

use App\Services\EmbeddingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log; // Add logging

class GroqController extends Controller
{
    public function chat(Request $request, $chatbotSlug)
    {
        try {
            $prompt = $request->input('prompt', 'Hello, Groq!');

            // Validate prompt
            if (empty(trim($prompt))) {
                return response()->json(['error' => 'Prompt cannot be empty'], 400);
            }

            // ✅ Generate embedding for user query
            $queryEmbedding = EmbeddingService::generate($prompt);

            if (! $queryEmbedding) {
                Log::error('Failed to generate embedding for prompt: ' . $prompt);

                return response()->json(['error' => 'Failed to generate query embedding'], 500);
            }

            // ✅ Get chatbot and validate existence
            $chatbot = DB::table('chatbots')->where('slug', $chatbotSlug)->first();

            if (! $chatbot) {
                return response()->json(['error' => 'Chatbot not found'], 404);
            }

            $chatbotId = $chatbot->id;

            // ✅ Safe vector query using parameter binding
            $vectorString = '[' . implode(',', $queryEmbedding) . ']';

            $results = DB::select('
    SELECT content 
    FROM knowledge_bases 
    WHERE chatbot_id = ? 
    ORDER BY embedding <-> ?::vector 
    LIMIT 5
', [$chatbotId, $vectorString]);

            $results = collect($results);

            // ✅ Build context from retrieved chunks
            $context = $results->pluck('content')->implode("\n\n");

            // ✅ Get API key from config
            $apiKey = env('GROQ_API_KEY');

            if (! $apiKey) {
                Log::error('GROQ_API_KEY is not configured');

                return response()->json(['error' => 'API configuration error'], 500);
            }

            // ✅ Call Groq with context + user question
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $apiKey,
                'Content-Type' => 'application/json',
            ])->timeout(30) // Add timeout
                ->post('https://api.groq.com/openai/v1/chat/completions', [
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
                    'max_tokens' => 1024, // Add reasonable limits
                    'temperature' => 0.7,
                ]);

            if ($response->failed()) {
                Log::error('Groq API failed', [
                    'status' => $response->status(),
                    'response' => $response->body(),
                ]);

                return response()->json([
                    'error' => 'Groq API request failed',
                    'details' => $response->json(),
                ], $response->status());
            }

            $responseData = $response->json();

            if (! isset($responseData['choices'][0]['message']['content'])) {
                Log::error('Unexpected Groq API response format', $responseData);

                return response()->json(['error' => 'Unexpected response format from AI service'], 500);
            }

            $aiMessage = $responseData['choices'][0]['message']['content'];

            return response()->json([
                'response' => $aiMessage,
                'context' => $results, // Optional: return retrieved context for debugging
            ]);
        } catch (\Exception $e) {
            Log::error('GroqController error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'error' => 'Internal server error',
                'message' => 'An unexpected error occurred',
            ], 500);
        }
    }
}
