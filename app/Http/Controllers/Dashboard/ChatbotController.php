<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ChatbotController extends Controller
{
    public function show($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        return Inertia::render("dashboard/chatbot/page", [
            'botName' => $chatbot->name,
            'botStatus' => $chatbot->status,
        ]);
    }

    public function trainingView($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        return Inertia::render("dashboard/chatbot/training/page", [
            'botName' => $chatbot->name,
            'botStatus' => $chatbot->status,
        ]);
    }
}
