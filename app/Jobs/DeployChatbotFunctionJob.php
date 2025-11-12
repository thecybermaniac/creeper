<?php

namespace App\Jobs;

use App\Models\ChatbotFunction;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Str;
use Symfony\Component\Process\Process;

class DeployChatbotFunctionJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public ChatbotFunction $function;

    public function __construct(ChatbotFunction $function)
    {
        $this->function = $function->fresh();
    }

    public function handle(): void
    {
        $this->function->update([
            'deployment_status' => 'deploying',
            'deployment_logs' => null,
        ]);

        $slug = Str::slug($this->function->name);
        $srcDir = base_path("functions/src");
        $distDir = base_path("functions/dist");
        $srcPath = "{$srcDir}/{$slug}.ts";
        $distPath = "{$distDir}/{$slug}.js";

        // Ensure source & dist directories exist
        if (!is_dir($srcDir)) {
            mkdir($srcDir, 0755, true);
        }
        if (!is_dir($distDir)) {
            mkdir($distDir, 0755, true);
        }

        // Get user code
        $code = trim($this->function->code ?? '');
        if ($code === '') {
            $this->function->update([
                'deployment_status' => 'failed',
                'deployment_logs' => 'Function code empty',
            ]);
            return;
        }

        // ✅ Write raw TS source without modifying user code
        file_put_contents($srcPath, $code);

        // Compile using esbuild
        $cmd = "npx esbuild " . escapeshellarg($srcPath)
             . " --bundle --platform=node --target=node16 --outfile=" . escapeshellarg($distPath);

        $process = Process::fromShellCommandline($cmd, base_path());
        $process->setTimeout(30);

        try {
            $process->mustRun(function ($type, $buffer) {
                $current = $this->function->fresh()->deployment_logs ?? '';
                $this->function->update([
                    'deployment_logs' => $current . $buffer
                ]);
            });
        } catch (\Throwable $e) {
            $this->function->update([
                'deployment_status' => 'failed',
                'deployment_logs' => 'esbuild failed: ' . $e->getMessage(),
            ]);
            throw $e;
        }

        // ✅ Deployment success
        $this->function->update([
            'deployment_status' => 'deployed',
            'deployment_logs' => ($this->function->deployment_logs ?? '') . "\nCompiled successfully",
        ]);
    }
}
