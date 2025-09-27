<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EmbeddingService
{
    protected static string $modelUrl = 'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-MiniLM-L6-v2/pipeline/feature-extraction';

    /**
     * Split text into smaller chunks.
     */
    public static function chunkText(string $text, int $chunkSize = 500, int $overlap = 50): array
    {
        // Normalize whitespace
        $text = preg_replace('/\s+/', ' ', trim($text));

        // Split into sentences (simple regex split by ., !, ? + space)
        $sentences = preg_split('/(?<=[.?!])\s+/', $text);

        $chunks = [];
        $currentChunk = '';

        foreach ($sentences as $sentence) {
            // If adding this sentence exceeds the chunk size
            if (mb_strlen($currentChunk.' '.$sentence) > $chunkSize) {
                $chunks[] = trim($currentChunk);

                // Overlap: take last N characters from previous chunk
                if ($overlap > 0 && ! empty($chunks)) {
                    $lastChunk = end($chunks);
                    $overlapText = mb_substr($lastChunk, -$overlap);
                    $currentChunk = $overlapText.' '.$sentence;
                } else {
                    $currentChunk = $sentence;
                }
            } else {
                $currentChunk .= ' '.$sentence;
            }
        }

        if (! empty($currentChunk)) {
            $chunks[] = trim($currentChunk);
        }

        return $chunks;
    }

    /**
     * Generate embedding vector for a single text chunk.
     */
    public static function generate(string $text): ?array
    {
        $hfToken = env('HF_API_KEY');

        $response = Http::timeout(60)
            ->withHeaders([
                'Authorization' => 'Bearer '.$hfToken,
                'Content-Type' => 'application/json',
            ])->post(
                self::$modelUrl,
                [
                    'inputs' => $text,
                ]
            );

        if ($response->failed()) {
            Log::error('HF Embedding Error', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return null;
        }

        $data = $response->json();

        // Hugging Face returns 2D array (tokens × dimensions)
        if (is_array($data) && isset($data[0]) && is_array($data[0])) {
            $embedding = [];
            $tokenCount = count($data);

            foreach ($data as $tokenVec) {
                foreach ($tokenVec as $i => $val) {
                    $embedding[$i] = ($embedding[$i] ?? 0) + $val;
                }
            }

            foreach ($embedding as $i => $sum) {
                $embedding[$i] = $sum / $tokenCount;
            }

            return $embedding;
        }

        // Sometimes Hugging Face already returns 1D vector
        if (is_array($data) && isset($data[0]) && ! is_array($data[0])) {
            return $data;
        }

        return null;
    }

    /**
     * Generate embeddings for all text chunks.
     */
    public static function generateChunks(string $text, int $chunkSize = 500): array
    {
        $chunks = self::chunkText($text, $chunkSize);
        $results = [];

        foreach ($chunks as $chunk) {
            $embedding = self::generate($chunk);
            if ($embedding) {
                $results[] = [
                    'content' => $chunk,
                    'embedding' => $embedding,
                ];
            }
        }

        return $results;
    }
}
