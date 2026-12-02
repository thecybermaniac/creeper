<?php

namespace App\Jobs;

use App\Models\ChatbotFunction;
use App\Services\FileUploadService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\UploadedFile;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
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
        $this->function->update(['deployment_status' => 'deploying', 'deployment_logs' => null ]);

        $slug = Str::slug($this->function->name);
        $filename = "{$slug}.js";
        $tmpDir = sys_get_temp_dir();
        $srcPath = "{$tmpDir}/{$slug}.ts";
        $distPath = "{$tmpDir}/{$slug}.js";

        $code = trim($this->function->code ?? '');
        if ($code === '') {
            $this->function->update([
                'deployment_status' => 'failed',
                'deployment_logs' => 'Function code empty',
            ]);

            return;
        }

        // Convert default export if present
        if (strpos($code, 'export default async function handler') !== false) {
            $code = str_replace(
                'export default async function handler',
                'export const handler = async (req: any) =>',
                $code
            );
            $code = preg_replace('/}\s*$/', '};', $code);
        }

        // Write TS source locally
        file_put_contents($srcPath, $code);

        // Compile with esbuild
        $cmd = 'npx esbuild '.escapeshellarg($srcPath).
               ' --bundle --platform=node --target=node16 --outfile='.escapeshellarg($distPath).
               ' --format=cjs';

        $process = Process::fromShellCommandline($cmd);
        $process->setTimeout(30);

        try {
            $process->mustRun(function ($type, $buffer) {
                $current = $this->function->fresh()->deployment_logs ?? '';
                $this->function->update(['deployment_logs' => $current.$buffer]);
            });
        } catch (\Throwable $e) {
            $this->function->update([
                'deployment_status' => 'failed',
                'deployment_logs' => 'esbuild failed: '.$e->getMessage(),
            ]);
            throw $e;
        }

        if ($this->function->deployment_url) {
            // Extract object path relative to bucket
            $baseUrl = env('SUPABASE_URL').'/storage/v1/object/public/creeper/';
            $objectPath = str_replace($baseUrl, '', $this->function->deployment_url);

            $deleteFiled = FileUploadService::delete($objectPath);
            if (! $deleteFiled) {
                Log::warning("Failed to delete previous function file at {$this->function->deployment_url}");
            }
        }

        // Upload the new JS file
        $uploadedUrl = FileUploadService::uploadFile(new UploadedFile($distPath, $filename), "chatbot-functions");

        if (! $uploadedUrl) {
            $this->function->update([
                'deployment_status' => 'failed',
                'deployment_logs' => ($this->function->deployment_logs ?? '')."\nUpload failed",
            ]);

            return;
        }

        // Save the new file URL
        $this->function->update([
            'deployment_status' => 'deployed',
            'deployment_logs' => ($this->function->deployment_logs ?? '')."\nCompiled and uploaded successfully",
            'deployment_url' => $uploadedUrl,
        ]);
    }
}
