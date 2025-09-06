<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomizationController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        return Inertia::render("dashboard/chatbot/customization/page", [
            'chatbot' => $chatbot
        ]);
    }

    public function store(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'theme_settings' => 'nullable',
            'image' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'persona' => 'string|max:255|nullable',
            'welcomeMessage' => 'string|nullable',
            'fallbackMessage' => 'string|nullable'
        ]);

        $imageUrl = null;

        if ($request->hasFile("image")) {
            $imageUrl = FileUploadService::uploadFile($request->file('image'), 'chatbot-avatar');
        }

        $chatbot->update([
            'avatar_url' => $imageUrl ?? $chatbot->avatar_url,
            'persona' => $validated["persona"],
            'welcome_message' => $validated["welcomeMessage"],
            'fallback_message' => $validated["fallbackMessage"],
            'theme_settings' => json_decode($validated["theme_settings"], true),
            'last_trained_at' => now()
        ]);

        return redirect()->back();
    }
}
