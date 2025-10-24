<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EmbeddingService
{
    protected static string $modelUrl = 'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-mpnet-base-v2/pipeline/feature-extraction';

    /**
     * Split text into smaller chunks.
     */
    public static function chunkText(string $text, int $chunkSize = 500, int $overlap = 50): array
    {
        // Normalize whitespace (keep paragraph breaks)
        $text = preg_replace("/[ \t]+/", ' ', $text);
        $paragraphs = preg_split("/\n\s*\n/", trim($text)); // split on blank lines

        $chunks = [];

        foreach ($paragraphs as $paragraph) {
            $paragraph = trim($paragraph);
            if (mb_strlen($paragraph) === 0) {
                continue;
            }

            // If paragraph is short enough, just push it
            if (mb_strlen($paragraph) <= $chunkSize) {
                $chunks[] = $paragraph;

                continue;
            }

            // Otherwise split paragraph into sentences
            $sentences = preg_split('/(?<=[.?!])\s+/', $paragraph);
            $currentChunk = '';

            foreach ($sentences as $sentence) {
                if (mb_strlen($currentChunk.' '.$sentence) > $chunkSize) {
                    $chunks[] = trim($currentChunk);

                    // Overlap handling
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
    public static function generateChunks(string $text, int $chunkSize = 500, int $overlap = 50): array
    {
        $chunks = self::chunkText($text, $chunkSize, $overlap);
        $results = [];

        foreach ($chunks as $chunk) {
            $embedding = self::generate($chunk);
            if ($embedding) {
                $results[] = [
                    'content' => $chunk,
                    'embedding' => $embedding, // ✅ ensures DB can store it
                ];
            }
        }

        return $results;
    }
}
