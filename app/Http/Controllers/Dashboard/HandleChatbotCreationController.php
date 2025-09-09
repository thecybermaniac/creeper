<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class HandleChatbotCreationController extends Controller
{
    public function store(Request $request)
    {
        // ✅ Validate input
        $validated = $request->validate([
            'chatbotName' => 'required|string|max:100',
            'chatbotDescription' => 'required|string|max:500',
            'image' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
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
            $filename = uniqid() . '_' . $file->getClientOriginalName();

            // ✅ Upload to Supabase storage
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . env('SUPABASE_SERVICE_ROLE_KEY'),
                'Content-Type'  => 'application/octet-stream',
            ])->withBody(
                file_get_contents($file->getRealPath()),
                'application/octet-stream'
            )->put(
                env('SUPABASE_URL') . '/storage/v1/object/creeper/chatbot-avatar/' . $filename
            );

            if ($response->successful()) {
                $imageUrl = env('SUPABASE_URL') . '/storage/v1/object/public/creeper/chatbot-avatar/' . $filename;
            } else {
                return back()->withErrors(['image' => 'Image upload failed.']);
            }
        }

        if ($imageUrl) {
            $chatbot->update([
                'avatar_url' => $imageUrl,
            ]);
        }

        return redirect()->route('dashboard');
    }
}
