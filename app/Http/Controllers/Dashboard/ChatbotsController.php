<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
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
        $query = Chatbot::where('user_id', Auth::id());
        if ($request->filled('search')) {
            $query->where('name', 'ilike', '%' . $request->search . '%');
        }

        $chatbots = $query->get();
        return Inertia::render("dashboard/chatbots/page", [
            "chatbots" => $chatbots,
            'filters' => $request->only('search'),
        ]);
    }


}
