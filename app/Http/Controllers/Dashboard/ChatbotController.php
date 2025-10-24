<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use App\Models\KnowledgeBase;
use App\Services\EmbeddingService;
use App\Services\FileUploadService;
use App\Services\ScraperService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use League\Csv\Reader;
use PhpMyAdmin\SqlParser\Parser;
use PhpOffice\PhpWord\IOFactory as WordIOFactory;
use Smalot\PdfParser\Parser as PdfParser;

class ChatbotController extends Controller
{
    public function show($slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        return Inertia::render('dashboard/chatbot/page', [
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
                'description' => $items->min('description'),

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

        return Inertia::render('dashboard/chatbot/training/page', [
            'botName' => $chatbot->name,
            'botStatus' => $chatbot->status,
            'slug' => $chatbot->slug,
            'knowledgeBases' => $data,
        ]);
    }

    public function uploadDocs(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'string|nullable|max:500',
            'documents' => 'required',
            'documents.*' => 'file|mimes:pdf,doc,docx,txt|max:10240',
        ]);

        foreach ($request->file('documents') as $file) {
            if ($file->getSize() === 0) {
                return response()->json([
                    'error' => 'One of the uploaded files is empty or invalid.',
                ], 422);
            }
        }

        if ($request->hasFile('documents')) {
            $docUrls = FileUploadService::uploadMultiple($request->file('documents'), 'chatbot-docs');

            foreach ($request->file('documents') as $i => $file) {
                $url = $docUrls[$i];

                // ✅ Extract file content
                $content = $this->extractContent($file);

                if ($content) {
                    // ✅ Generate chunked embeddings
                    $chunks = EmbeddingService::generateChunks($content);

                    foreach ($chunks as $index => $chunkData) {
                        KnowledgeBase::create([
                            'user_id' => Auth::id(),
                            'chatbot_id' => $chatbot->id,
                            'title' => $validated['title'].' - '.pathinfo($url, PATHINFO_FILENAME)." (part {$index})",
                            'content' => $chunkData['content'],
                            'source' => $url,
                            'type' => 'upload',
                            'description' => $validated['description'],
                            'embedding' => '['.implode(',', $chunkData['embedding']).']',
                        ]);
                    }
                }
            }

            // ✅ Update chatbot's last_trained_at timestamp
            $chatbot->update([
                'last_trained_at' => now()->toDateTimeString(),
            ]);

            return redirect()->back();
        }
    }

    public function importDocs(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'title' => 'required|string|min:2|max:100',
            'description' => 'string|nullable|max:500',
            'type' => 'required|in:sql,json,csv,api',
            'apiUrl' => 'nullable|url|required_if:type,api',
            'credentials' => 'nullable|array',
            'credentials.*.key' => 'required_with:credentials|string',
            'credentials.*.value' => 'required_with:credentials|string',
            'documents.*' => 'nullable|file|max:20480',
        ]);

        // 🟢 File upload logic (unchanged)
        if ($validated['type'] !== 'api') {
            if ($request->hasFile('documents')) {
                $docUrls = FileUploadService::uploadMultiple(
                    $request->file('documents'),
                    'chatbot-docs'
                );

                foreach ($request->file('documents') as $fileIndex => $file) {
                    $extension = $file->getClientOriginalExtension();
                    $content = '';

                    switch ($extension) {
                        case 'csv':
                            $csv = Reader::createFromPath($file->getRealPath(), 'r');
                            $csv->setHeaderOffset(0);
                            $records = iterator_to_array($csv->getRecords());
                            $content = json_encode($records, JSON_PRETTY_PRINT);
                            break;

                        case 'json':
                            $jsonData = json_decode(file_get_contents($file->getRealPath()), true);
                            $content = json_encode($jsonData, JSON_PRETTY_PRINT);
                            break;

                        case 'sql':
                            $sqlText = file_get_contents($file->getRealPath());
                            try {
                                $parser = new Parser($sqlText);
                                $statements = [];
                                foreach ($parser->statements as $statement) {
                                    $statements[] = $statement->build();
                                }
                                $content = implode("\n", $statements);
                            } catch (\Exception $e) {
                                $content = $sqlText; // fallback
                            }
                            break;
                    }

                    if ($content) {
                        $chunks = EmbeddingService::generateChunks($content);

                        foreach ($chunks as $chunkIndex => $chunkData) {
                            KnowledgeBase::create([
                                'user_id' => Auth::id(),
                                'chatbot_id' => $chatbot->id,
                                'title' => $validated['title'].' - '.pathinfo($docUrls[$fileIndex], PATHINFO_FILENAME)." (part {$chunkIndex})",
                                'content' => $chunkData['content'],
                                'source' => $docUrls[$fileIndex],
                                'metadata' => null,
                                'type' => 'database',
                                'description' => $validated['description'],
                                'embedding' => '['.implode(',', $chunkData['embedding']).']',
                            ]);
                        }
                    }
                }
            }

            // 🟣 Handle API source
        } else {
            try {
                // Build credentials as headers
                $headers = [];
                if (! empty($validated['credentials'])) {
                    foreach ($validated['credentials'] as $cred) {
                        $headers[$cred['key']] = $cred['value'];
                    }
                }

                // Send GET request
                $response = Http::withHeaders($headers)->get($validated['apiUrl']);
                $status = $response->status();

                if (! $response->successful()) {
                    return back()->withErrors(['apiUrl' => "API request failed with status {$status}."]);
                }

                $rawBody = $response->body();
                $decoded = json_decode($rawBody, true);

                // Auto-detect type of API response
                if (json_last_error() === JSON_ERROR_NONE) {
                    // JSON or array response
                    $content = json_encode($decoded, JSON_PRETTY_PRINT);
                } elseif (is_array($decoded)) {
                    $content = json_encode($decoded, JSON_PRETTY_PRINT);
                } else {
                    // Plain text or HTML
                    $content = strip_tags($rawBody);
                }

                // Generate embeddings
                $chunks = EmbeddingService::generateChunks($content);

                foreach ($chunks as $chunkIndex => $chunkData) {
                    KnowledgeBase::create([
                        'user_id' => Auth::id(),
                        'chatbot_id' => $chatbot->id,
                        'title' => $validated['title']." (API part {$chunkIndex})",
                        'content' => $chunkData['content'],
                        'source' => $validated['apiUrl'],
                        'metadata' => json_encode([
                            'status' => $status,
                            'headers' => $response->headers(),
                            'fetched_at' => now()->toDateTimeString(),
                        ]),
                        'type' => 'api',
                        'description' => $validated['description'],
                        'embedding' => '['.implode(',', $chunkData['embedding']).']',
                    ]);
                }

            } catch (\Exception $e) {
                return back()->withErrors(['apiUrl' => 'API request error: '.$e->getMessage()]);
            }
        }

        return redirect()
            ->back()
            ->with('success', 'Knowledge base data stored successfully!');
    }

    public function scrapeUrls(Request $request, $slug, ScraperService $scraper)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'string|nullable|max:500',
            'scrapeUrls' => 'required|string|max:1000',
        ]);

        $content = $scraper->scrape($validated['scrapeUrls']);

        // Remove markdown images
        $content = preg_replace('/!\[.*?\]\(.*?\)/', '', $content);

        // Optionally remove excessive whitespace
        $content = trim(preg_replace('/\s+/', ' ', $content));

        if ($content) {
            // ✅ Generate chunked embeddings
            $chunks = EmbeddingService::generateChunks($content);

            foreach ($chunks as $index => $chunkData) {
                KnowledgeBase::create([
                    'user_id' => Auth::id(),
                    'chatbot_id' => $chatbot->id,
                    'title' => $validated['title']." - part {$index}",
                    'content' => $chunkData['content'],
                    'source' => $validated['scrapeUrls'],
                    'type' => 'scrape',
                    'description' => $validated['description'],
                    'embedding' => '['.implode(',', $chunkData['embedding']).']',
                ]);
            }
        }

        // Update chatbot's last_trained_at timestamp
        $chatbot->update([
            'last_trained_at' => now()->toDateTimeString(),
        ]);

        return redirect()->back();
    }

    public function deleteKnowledgeBase(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'title' => 'nullable|string',     // For group deletion
        ]);

        $query = KnowledgeBase::where('chatbot_id', $chatbot->id)
            ->where('user_id', Auth::id());

        if (isset($validated['title'])) {
            $query->where('title', 'like', $validated['title'].'%');
        } else {
            return response()->json(['error' => 'Title must be provided'], 400);
        }

        $records = $query->get();

        // Delete associated files from storage
        foreach ($records as $record) {
            if ($record->type === 'upload' || $record->type === 'database') {
                FileUploadService::delete($record->source);
            }
        }

        $query->delete();

        return redirect()->back();
    }

    public function retrainBot(Request $request, $slug)
    {
        $chatbot = Chatbot::where('slug', $slug)->firstOrFail();

        // Verify the chatbot belongs to the authenticated user
        if ($chatbot->user_id !== Auth::id()) {
            abort(403, 'Unauthorized action.');
        }

        // Get all knowledge base records for this chatbot
        $knowledgeBases = KnowledgeBase::where('chatbot_id', $chatbot->id)->get();

        // Delete associated files from storage
        foreach ($knowledgeBases as $record) {
            if ($record->type === 'upload' || $record->type === 'database') {
                FileUploadService::delete($record->source);
            }
        }

        // Delete all knowledge base records for this chatbot
        KnowledgeBase::where('chatbot_id', $chatbot->id)->delete();

        // Reset the last_trained_at timestamp
        $chatbot->update([
            'last_trained_at' => null,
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

    private function extractContent($file): string
    {
        $extension = strtolower($file->getClientOriginalExtension());

        switch ($extension) {
            case 'txt':
                return file_get_contents($file->getRealPath());

            case 'pdf':
                $parser = new PdfParser;
                $pdf = $parser->parseFile($file->getRealPath());

                return $pdf->getText();

            case 'docx':
            case 'doc':
                try {
                    $phpWord = WordIOFactory::load($file->getRealPath());
                    $writer = WordIOFactory::createWriter($phpWord, 'HTML');

                    // Temp file
                    $tempFile = tempnam(sys_get_temp_dir(), 'docx');
                    $writer->save($tempFile);

                    // Load HTML and clean it
                    $html = file_get_contents($tempFile);
                    unlink($tempFile);

                    // 1. Remove style/script blocks
                    $html = preg_replace('/<style\b[^>]*>.*?<\/style>/is', '', $html);
                    $html = preg_replace('/<script\b[^>]*>.*?<\/script>/is', '', $html);

                    // 2. Convert HTML entities (&nbsp; -> space, etc.)
                    $html = html_entity_decode($html, ENT_QUOTES | ENT_HTML5);

                    // 3. Strip all tags (keep just the readable text)
                    $text = strip_tags($html);

                    // 4. Normalize whitespace
                    $text = preg_replace('/\s+/', ' ', $text);

                    return trim($text);
                } catch (\Exception $e) {
                    return '';
                }

            default:
                return '';
        }
    }
}
