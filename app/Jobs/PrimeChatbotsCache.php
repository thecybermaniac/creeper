<?php

namespace App\Jobs;

use App\Models\Chatbot;
use App\Services\ChatbotCache;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Cache;

class PrimeChatbotsCache implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 1200;  // 20 min
    public $tries = 1;

    public function handle(): void
    {
        // Avoid duplicate builders with a lock
        $lock = Cache::lock(ChatbotCache::scope().':chatbots:prime-lock', 60);

        if (!$lock->get()) {
            // Someone else is building; do nothing.
            return;
        }

        try {
            ChatbotCache::setBuilding(0);

            $all = [];
            // Chunk through DB to avoid memory spikes
            Chatbot::orderBy('id')->chunk(1000, function ($chunk) use (&$all) {
                foreach ($chunk as $row) {
                    $all[] = $row->toArray(); // include only fields you need in React
                }
                ChatbotCache::setBuilding(count($all));
            });

            ChatbotCache::putAll($all); // <-- STORES TO REDIS
        } finally {
            optional($lock)->release();
        }
    }
}