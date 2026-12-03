<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use App\Models\Flow;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BuilderController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::with('flow', 'flow.rules')->where('slug', $slug)->firstOrFail();

        return Inertia::render('dashboard/chatbot/builder/page', [
            'chatbot' => $chatbot,
        ]);
    }

    public function store(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $data = $request->validate([
            'name' => 'required|string',
            'description' => 'nullable|string',
            'rules' => 'array',
            'rules.*.condition' => 'required|string',
            'rules.*.action' => 'required|string',
        ]);

        $flow = Flow::create([
            'chatbot_id' => $chatbot->id,
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
        ]);

        foreach ($data['rules'] as $ruleData) {
            $flow->rules()->create([
                'condition' => $ruleData['condition'],
                'action' => $ruleData['action'],
            ]);
        }

        return redirect()->back()->with('success', 'Rule added successfully');
    }
}
