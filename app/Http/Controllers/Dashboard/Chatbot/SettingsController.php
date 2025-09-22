<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;

class SettingsController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        if (! request()->has('tab')) {
            return redirect()->route('dashboard.chatbots.settings', [
                'chatbot' => $chatbot->slug,
                'tab' => 'general',
            ]);
        }

        return Inertia::render('dashboard/chatbot/settings/page', [
            'chatbot' => $chatbot,
        ]);
    }

    public function store(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        // Validate the incoming request
        $validated = $request->validate([
            'botName' => 'string|min:2|max:100',
            'botDescription' => 'string|min:2|max:100',
            'visibility' => 'string',
            'advanced_settings' => 'nullable',
        ]);

        Log::info($validated);

        $chatbot->update([
            'name' => $validated['botName'] ?? $chatbot->name,
            'description' => $validated['botDescription'] ?? $chatbot->description,
            'visibility' => isset($validated['visibility'])
                ? ($validated['visibility'] == 'true' ? 'public' : 'private')
                : $chatbot->visibility,
            'advanced_settings' => json_decode($validated['advanced_settings'], true),
        ]);

        return redirect()->back();
    }

    public function generateNewKeys($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $newPublicKey = Str::random(200);
        $newSecretKey = Str::random(200);

        $newApiKeys = json_encode([
            'publicKey' => $newPublicKey,
            'secretKey' => $newSecretKey,
        ]);

        $chatbot->update([
            'api_keys' => json_decode($newApiKeys, true),
        ]);

        return redirect()->back();
    }

    public function delete($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        $chatbot->delete();

        return redirect()->route('dashboard.chatbots');
    }
}
