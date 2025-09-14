<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Models\BuiltFlow;
use App\Models\Chatbot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class BuilderController extends Controller
{
    public function render($slug)
    {
        $chatbot = Chatbot::with("flow")->where('slug', $slug)->firstOrFail();

        return Inertia::render("dashboard/chatbot/builder/page", [
            'chatbot' => $chatbot
        ]);
    }

    public function store(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        // Validate the request
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'flow_data' => 'required|array',
            'flow_data.nodes' => 'required|array',
            'flow_data.edges' => 'required|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $builtflow = BuiltFlow::where("chatbot_id", $chatbot->id)->firstOrFail();

            if ($builtflow) {
                $builtflow->update([
                    'flow_data' => json_encode($request->flow_data),
                ]);
            } else {
                BuiltFlow::create([
                    'user_id' => Auth::id(),
                    'chatbot_id' => $chatbot->id,
                    'name' => $request->name,
                    'flow_data' => json_encode($request->flow_data),
                    'status' => 'draft',
                ]);
            }

            return redirect()->back()->with('success', 'Flow saved successfully');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', "'Error saving flow'");
        }
    }
}
