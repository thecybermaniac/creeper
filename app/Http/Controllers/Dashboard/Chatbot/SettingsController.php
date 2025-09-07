<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        return Inertia::render("dashboard/chatbot/settings/page", [
            "chatbot" => $chatbot
        ]);
    }
}
