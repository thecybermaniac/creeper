<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Jobs\PrimeChatbotsCache;
use App\Models\Chatbot;
use App\Services\ChatbotCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Illuminate\Support\Str;

class ChatbotsController extends Controller
{
    public function view(Request $request)
    {
        $limit = 100;
        $initial = Chatbot::orderBy('id')->limit($limit)->get();
        $total  = Chatbot::count();

        // If cache is empty, kick off priming (async)
        if (ChatbotCache::getStatus()['state'] === 'empty') {
            PrimeChatbotsCache::dispatch();
        }

        return Inertia::render('dashboard/chatbots/page', [
            'chatbots' => $initial,
            'hasMore'  => $total > $limit,
        ]);
    }

    public function all(Request $request)
    {
        $status = ChatbotCache::getStatus();
        $cached = ChatbotCache::getAll();

        if (!$cached) {
            // Make sure it’s building
            if ($status['state'] === 'empty') {
                PrimeChatbotsCache::dispatch();
            }
            // Fallback to DB partial while cache builds
            $fallback = Chatbot::orderBy('id')->limit(1000)->get()->toArray();
            return response()->json([
                'chatbots' => $fallback,
                'complete' => false,
                'status'   => $status,
            ]);
        }

        return response()->json([
            'chatbots' => $cached,
            'complete' => ($status['state'] ?? null) === 'ready',
            'status'   => $status,
        ]);
    }

    public function create(Request $request)
    {
        return Inertia::render('dashboard/chatbots/create');
    }

    public function store(Request $request)
    {
        $createChatbot = new HandleChatbotCreationController();
        return $createChatbot->store($request);
    }
}
