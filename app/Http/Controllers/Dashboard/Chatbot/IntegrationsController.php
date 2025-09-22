<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use Inertia\Inertia;

class IntegrationsController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        return Inertia::render('dashboard/chatbot/integrations/page', [
            'chatbot' => $chatbot,
        ]);
    }

    public function setup($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        return Inertia::render('dashboard/chatbot/integrations/setupWizard', [
            'chatbot' => $chatbot,
        ]);
    }
}
