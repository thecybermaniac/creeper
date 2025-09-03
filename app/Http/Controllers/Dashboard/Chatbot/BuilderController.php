<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BuilderController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        return Inertia::render("dashboard/chatbot/builder/page", [
            'botName' => $chatbot->name,
            'botStatus' => $chatbot->status,
        ]);
    }
}
