<?php

namespace App\Http\Controllers\Dashboard\Chatbot;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreChatbotFunctionRequest;
use App\Jobs\DeployChatbotFunctionJob;
use App\Models\Chatbot;
use App\Models\ChatbotFunction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Symfony\Component\Process\Process;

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

    public function deploy($slug, ChatbotFunction $function): RedirectResponse
    {
        // Security: ensure chatbot ownership if required (example):
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        if ($function->chatbot_id !== $chatbot->id) {
            abort(403);
        }

        // Mark pending and dispatch job
        $function->update([
            'deployment_status' => 'pending',
            'deployment_log' => null,
        ]);

        DeployChatbotFunctionJob::dispatch($function);

        return redirect()->back()->with('success', 'Function deployment started!');
    }

    public function run(Request $request, $slug, ChatbotFunction $function): JsonResponse
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        if ($function->chatbot_id !== $chatbot->id) {
            abort(403);
        }

        $slugName = Str::slug($function->name);
        $distPath = base_path("functions/dist/{$slugName}.js");
        $runner = base_path('functions/runner.js');

        // If function not compiled yet, compile synchronously
        if (! file_exists($distPath)) {
            // compile synchronously (dangerous on production, but fine for dev)
            DeployChatbotFunctionJob::dispatchSync($function);
            if (! file_exists($distPath)) {
                return response()->json([
                    'error' => 'Function not compiled',
                    'details' => $function->deployment_logs,
                ], 500);
            }
        }

        $payload = $request->all();
        $input = json_encode($payload);

        // Build command and run Node runner with small memory limit
        $nodeBin = 'node'; // ensure node in PATH; adjust to full path if needed
        $cmd = [$nodeBin, $runner, $distPath];

        $process = new Process($cmd, base_path());
        // set a reasonable timeout (5s)
        $process->setTimeout(10);
        $process->setInput($input);

        try {
            $process->mustRun();
            $output = $process->getOutput();
            $json = json_decode($output, true);

            return response()->json([
                'ok' => true,
                'result' => $json,
            ]);
        } catch (\Throwable $e) {
            // Return runtime error to caller, and also log it on the function
            $function->update([
                'deployment_logs' => ($function->deployment_logs ?? '')."\nRUNTIME ERROR: ".$e->getMessage(),
            ]);

            return response()->json([
                'ok' => false,
                'error' => $e->getMessage(),
                'logs' => $function->deployment_logs,
            ], 500);
        }
    }

    public function fetchFunction(Request $request)
    {
        $chatbot = Chatbot::where('user_id', Auth::id())->firstOrFail();
        $q = $request->query('q');

        $query = ChatbotFunction::query()
            ->where('chatbot_id', $chatbot->id)
            ->select(['id', 'name'])
            ->orderBy('name');

        if ($q) {
            $query->where('name', 'like', "%{$q}%");
        }

        $results = $query->limit(50)->get();

        return response()->json($results);
    }
}
