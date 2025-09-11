<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use App\Models\KnowledgeBase;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class ChatbotController extends Controller
{
    public function show($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();
        return Inertia::render("dashboard/chatbot/page", [
            'botName' => $chatbot->name,
            'botStatus' => $chatbot->status,
        ]);
    }

    public function trainingView($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        // Get all knowledge base items for this chatbot
        $knowledgeBases = KnowledgeBase::where('chatbot_id', $chatbot->id)
            ->where('user_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get();

        // Group by title (removing suffix if needed)
        $grouped = $knowledgeBases->groupBy(function ($item) {
            // If title is "BaseTitle - filename", strip off the filename part
            $parts = explode(' - ', $item->title, 2);
            return $parts[0]; // base title
        });

        // Transform response
        $data = $grouped->map(function ($items, $baseTitle) {
            return [
                'title' => $baseTitle,
                // pick earliest created_at in this group
                'created_at' => $items->min('created_at'),
                'type' => $items->min('type'),

                'entries' => $items->map(function ($kb) {
                    return [
                        'id' => $kb->id,
                        'source' => $kb->source,
                        'size' => $this->getFileSize($kb->source),
                        'metadata' => $kb->metadata ? json_decode($kb->metadata, true) : null,
                        'created_at' => $kb->created_at, // optional: keep per-entry too if needed
                    ];
                })->values(),
            ];
        })->values();

        return Inertia::render("dashboard/chatbot/training/page", [
            'botName' => $chatbot->name,
            'botStatus' => $chatbot->status,
            'slug' => $chatbot->slug,
            'knowledgeBases' => $data
        ]);
    }

    public function uploadDocs(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'documents' => 'required',
            'documents.*' => 'file|mimes:pdf,doc,docx,txt|mimetypes:application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document|max:10240',
        ]);

        foreach ($request->file('documents') as $file) {
            if ($file->getSize() === 0) {
                return response()->json([
                    'error' => 'One of the uploaded files is empty or invalid.'
                ], 422);
            }
        }

        if ($request->hasFile("documents")) {
            $docUrls = FileUploadService::uploadMultiple($request->file('documents'), 'chatbot-docs');
            foreach ($docUrls as $url) {
                KnowledgeBase::create([
                    'user_id' => Auth::id(),
                    'chatbot_id' => $chatbot->id,
                    'title' => $validated['title'] . ' - ' . pathinfo($url, PATHINFO_FILENAME),
                    'content' => '', // Content extraction can be handled later
                    'source' => $url,
                    'type' => 'upload'
                ]);
            }

            // Update chatbot's last_trained_at timestamp
            $chatbot->update([
                'last_trained_at' => now()->toDateTimeString(),
            ]);

            return redirect()->back();
        }
    }

    public function importDocs(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        // ✅ Validate request
        $validated = $request->validate([
            'title' => 'required|string|min:2|max:100',
            'type' => 'required|in:sql,json,csv,api',
            'apiUrl' => 'nullable|url|required_if:type,api',
            'credentials' => 'nullable|array',
            'credentials.*.key' => 'required_with:credentials|string',
            'credentials.*.value' => 'required_with:credentials|string',
            'documents.*' => 'nullable|file|max:20480', // 20MB max per file
        ]);

        if ($validated['type'] !== 'api') {
            // ✅ Handle file uploads
            if ($request->hasFile("documents")) {
                $docUrls = FileUploadService::uploadMultiple(
                    $request->file('documents'),
                    'chatbot-docs'
                );

                foreach ($docUrls as $url) {
                    KnowledgeBase::create([
                        'user_id' => Auth::id(),
                        'chatbot_id' => $chatbot->id,
                        'title' => $validated['title'] . ' - ' . pathinfo($url, PATHINFO_FILENAME),
                        'content' => '', // TODO: Add extraction/parsing later
                        'source' => $url,
                        'metadata' => null,
                        'type' => 'database'
                    ]);
                }
            }
        } else {
            // ✅ Handle API source
            $metadata = [
                'api_url' => $validated['apiUrl'],
                'credentials' => $validated['credentials'] ?? [],
            ];

            KnowledgeBase::create([
                'user_id' => Auth::id(),
                'chatbot_id' => $chatbot->id,
                'title' => $validated['title'],
                'content' => '', // maybe you’ll fetch data from API later
                'source' => $validated['apiUrl'],
                'metadata' => json_encode($metadata),
                'type' => 'database'
            ]);
        }

        return redirect()
            ->back()
            ->with('success', 'Knowledge base data stored successfully!');
    }

    public function scrapeUrls(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'scrapeUrls' => 'required|string|max:255',
        ]);


        KnowledgeBase::create([
            'user_id' => Auth::id(),
            'chatbot_id' => $chatbot->id,
            'title' => $validated['title'],
            'content' => '', // Content extraction can be handled later
            'source' => $validated["scrapeUrls"],
            'type' => 'scrape'
        ]);

        // Update chatbot's last_trained_at timestamp
        $chatbot->update([
            'last_trained_at' => now()->toDateTimeString(),
        ]);

        return redirect()->back();
    }

    private function getFileSize(string $url): ?int
    {
        try {
            $response = Http::head($url);
            if ($response->successful() && $response->header('Content-Length')) {
                return (int) $response->header('Content-Length');
            }
        } catch (\Exception $e) {
            return null; // gracefully fail
        }

        return null;
    }
}
