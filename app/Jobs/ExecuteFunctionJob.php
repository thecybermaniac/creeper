<?php

namespace App\Jobs;

use App\Http\Controllers\GroqController;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\Request;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Symfony\Component\Process\Process;

class ExecuteFunctionJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $functionId;

    public $payload;

    public $sessionId;

    public $chatbotSlug;

    public function __construct(int $functionId, $payload, string $sessionId, string $chatbotSlug)
    {
        $this->functionId = $functionId;
        $this->payload = $payload;
        $this->sessionId = $sessionId;
        $this->chatbotSlug = $chatbotSlug;
        $this->onQueue('functions');
    }

    public function handle(): void
    {
        try {
            // Run the function (your existing runner.js logic)
            $runnerPath = base_path('functions/runner.js');

            $process = new Process([
                'node',
                $runnerPath,
                (string) $this->functionId,
            ]);

            $process->setInput(json_encode($this->payload));
            $process->setTimeout(60);
            $process->run();

            if (! $process->isSuccessful()) {
                throw new ProcessFailedException($process);
            }

            $output = $process->getOutput();
            $result = json_decode($output, true);

            // Store function result temporarily
            Cache::put("function_result:{$this->sessionId}", $result, 300);

            // 🔥 SIMPLE: Re-trigger the chat method automatically
            $this->triggerChatContinuation();

        } catch (\Exception $e) {
            Log::error('ExecuteFunctionJob failed', [
                'function_id' => $this->functionId,
                'session_id' => $this->sessionId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    private function triggerChatContinuation(): void
    {
        try {
            Log::info('🔄 Triggering chat continuation directly via controller', [
                'session_id' => $this->sessionId,
                'chatbot_slug' => $this->chatbotSlug,
            ]);

            // Create a mock request
            $request = new Request([
                'prompt' => '[SYSTEM_CONTINUE_FLOW]',
                'session_id' => $this->sessionId,
                'auto_continue' => true,
                'function_completed' => true,
            ]);

            // Resolve the controller from the container and call the method directly
            $controller = app()->make(GroqController::class);

            // Call the chat method directly
            $response = $controller->chat($request, $this->chatbotSlug);

            Log::info('✅ Chat continuation completed directly', [
                'session_id' => $this->sessionId,
                'response_type' => get_class($response),
            ]);

        } catch (\Exception $e) {
            Log::error('💥 Failed to trigger chat continuation directly', [
                'session_id' => $this->sessionId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
        }
    }
}
