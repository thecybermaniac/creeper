<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreChatbotFunctionRequest;
use App\Models\Chatbot;
use App\Models\ChatbotFunction;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class FunctionsController extends Controller
{
    public function index($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        $functions = ChatbotFunction::where('chatbot_id', $chatbot->id)->get();

        return Inertia::render('dashboard/chatbot/functions/page', [
            'chatbot' => $chatbot,
            'functions' => $functions,
        ]);
    }

    public function editorView($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        $functions = ChatbotFunction::where('chatbot_id', $chatbot->id)->get();

        return Inertia::render('dashboard/chatbot/functions/editor', [
            'chatbot' => $chatbot,
            'functions' => $functions,
        ]);

    }

    public function store(StoreChatbotFunctionRequest $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        $data = $request->validated();

        $envVars = json_decode($data['env_variables'], true);

        ChatbotFunction::create([
            'chatbot_id' => $chatbot->id,
            'name' => $data['name'],
            'description' => $data['description'],
            'code' => $data['code'],
            'status' => 'inactive',
            'env_variables' => $envVars,
        ]);

        return redirect()->back()->with('success', 'Function saved successfully!');
    }

    public function update(StoreChatbotFunctionRequest $request, $slug, $functionId): RedirectResponse
    {
        $data = $request->validated();
        $function = ChatbotFunction::findOrFail($functionId);
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $envVars = json_decode($data['env_variables'], true);

        $function->update([
            'chatbot_id' => $chatbot->id,
            'name' => $data['name'],
            'description' => $data['description'],
            'code' => $data['code'],
            'status' => 'inactive',
            'env_variables' => $envVars,
        ]);

        return redirect()->back()->with('success', 'Function updated successfully!');
    }
}
