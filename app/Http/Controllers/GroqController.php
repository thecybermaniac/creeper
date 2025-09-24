<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class GroqController extends Controller
{
    public function chat(Request $request)
    {
        $response = Http::withHeaders([
            'Authorization' => 'Bearer '.env('GROQ_API_KEY'),
            'Content-Type' => 'application/json',
        ])->post('https://api.groq.com/openai/v1/chat/completions', [
            'model' => 'llama-3.3-70b-versatile',
            'messages' => [
                [
                    'role' => 'user',
                    'content' => $request->input('prompt', 'Hello, Groq!'),
                ],
            ],
        ]);

        if ($response->failed()) {
            return response()->json([
                'error' => 'Groq API request failed',
                'details' => $response->json(),
            ], $response->status());
        }

        // Extract AI message text
        $aiMessage = $response->json()['choices'][0]['message']['content'] ?? 'No response';

        return response()->json([
            'response' => $aiMessage,
        ]);
    }
}
