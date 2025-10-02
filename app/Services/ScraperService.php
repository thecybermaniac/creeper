<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class ScraperService
{
    protected string $apiKey;

    public function __construct()
    {
        $this->apiKey = config('services.scraperapi.key'); // Store key in config
    }

    public function scrape(string $url): string
    {
        $response = Http::get('https://api.scraperapi.com/', [
            'api_key' => $this->apiKey,
            'url' => $url,
            'output_format' => 'markdown', // Clean output
        ]);

        if ($response->failed()) {
            throw new \Exception("ScraperAPI request failed: " . $response->body());
        }

        return $response->body();
    }
}
