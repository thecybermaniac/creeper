<?php

namespace App\Http\Controllers;

use App\Models\ChatbotFunction;

class FunctionRunnerController extends Controller
{
    /**
     * Run a chatbot function by ID
     */
    public function run(int $functionId, array $payload)
    {
        try {
            $function = ChatbotFunction::find($functionId);

            if (! $function || ! $function->deployment_url) {
                return [
                    'success' => false,
                    'error' => 'Runner error',
                    'details' => 'No deployment URL found for this function',
                ];
            }

            $tempFunctionFile = storage_path('app/'.$functionId.'.cjs');
            $tempWrapperFile = storage_path('app/'.$functionId.'_wrapper.cjs');

            // Download the latest JS file
            $contents = file_get_contents($function->deployment_url);
            if ($contents === false) {
                return [
                    'success' => false,
                    'error' => 'Runner error',
                    'details' => 'Failed to download latest file',
                ];
            }

            file_put_contents($tempFunctionFile, $contents);

            // Create a temporary wrapper that runs the handler and prints JSON
            $wrapperCode = <<<JS
const { handler } = require('./{$functionId}.cjs');

async function main() {
    let input = '';
    process.stdin.on('data', chunk => input += chunk);
    process.stdin.on('end', async () => {
        const payload = input ? JSON.parse(input) : {};
        try {
            const result = await handler({ json: async () => payload });
            console.log(JSON.stringify(result));
        } catch (err) {
            console.error(JSON.stringify({ error: 'Function execution error', details: err.stack || err.message }));
            process.exit(1);
        }
    });
    process.stdin.resume();
}

main();
JS;

            file_put_contents($tempWrapperFile, $wrapperCode);

            // Execute Node on the wrapper
            $payloadJson = json_encode($payload);
            $process = new \Symfony\Component\Process\Process([
                'node',
                $tempWrapperFile,
            ]);
            $process->setInput($payloadJson);
            $process->setTimeout(30);
            $process->run();

            $output = $process->getOutput();
            $error = $process->getErrorOutput();

            // Cleanup temp files
            @unlink($tempFunctionFile);
            @unlink($tempWrapperFile);

            if (! $process->isSuccessful() || empty($output)) {
                return [
                    'success' => false,
                    'error' => 'Runner error',
                    'details' => $error ?: 'No output from Node',
                ];
            }

            $result = json_decode($output, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                return [
                    'success' => false,
                    'error' => 'Invalid JSON response',
                    'details' => $output,
                ];
            }

            return $result;

        } catch (\Exception $e) {
            return [
                'success' => false,
                'error' => 'Runner exception',
                'details' => $e->getMessage(),
            ];
        }
    }
}
