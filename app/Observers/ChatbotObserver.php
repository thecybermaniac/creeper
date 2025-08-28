<?php

namespace App\Observers;

use App\Models\Chatbot;
use App\Services\ChatbotCache;

class ChatbotObserver
{
    public function created(Chatbot $chatbot): void { ChatbotCache::invalidate(); }
    public function updated(Chatbot $chatbot): void { ChatbotCache::invalidate(); }
    public function deleted(Chatbot $chatbot): void { ChatbotCache::invalidate(); }
    public function restored(Chatbot $chatbot): void { ChatbotCache::invalidate(); }
    public function forceDeleted(Chatbot $chatbot): void { ChatbotCache::invalidate(); }
}