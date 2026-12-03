<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class HandleChatbotCreationController extends Controller
{
    public function store(Request $request)
    {
        // ✅ Validate input
        $validated = $request->validate([
            'chatbotName' => 'required|string|max:100',
            'chatbotDescription' => 'required|string|max:500',
            'image' => 'nullable|file|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        // ✅ Create user (or chatbot)
        $chatbot_slug = Str::slug($validated["chatbotName"]);
        $chatbot = Chatbot::create([
            "user_id" => Auth::id(),
            "name" => $validated["chatbotName"],
            'description' => $validated["chatbotDescription"],
            "slug" => $chatbot_slug,
        ]);

        $imageUrl = null;

        if ($request->hasFile('image')) {
            $file = $request->file('image');

            $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();

            $supabaseUrl = rtrim(env('SUPABASE_URL'), '/');
            $serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');

            $response = Http::withHeaders([
                'apikey' => $serviceKey,
                'Authorization' => 'Bearer ' . $serviceKey,
                'Content-Type' => $file->getMimeType(),
                'x-upsert' => 'false',
            ])->withBody(
                file_get_contents($file->getRealPath()),
                $file->getMimeType()
            )->post(
                $supabaseUrl . '/storage/v1/object/creeper/chatbot-avatar/' . $filename
            );

            if (!$response->successful()) {
                Log::error('Supabase image upload failed', [
                    'status' => $response->status(),
                    'response' => $response->body(),
                ]);

                return back()->withErrors([
                    'image' => 'Image upload failed: ' . $response->body()
                ]);
            }

            $imageUrl = $supabaseUrl .
                '/storage/v1/object/public/creeper/chatbot-avatar/' . $filename;
        }

        if ($imageUrl) {
            $chatbot->update([
                'avatar_url' => $imageUrl,
            ]);
        }

        return redirect()->route('dashboard.chatbots');
    }
}
