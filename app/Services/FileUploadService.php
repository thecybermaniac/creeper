<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class FileUploadService
{
    /**
     * Upload a single file to Supabase storage
     */
    public static function uploadFile(UploadedFile $file, string $path = 'chatbot-avatar'): ?string
    {
        $filename = uniqid() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . env('SUPABASE_SERVICE_ROLE_KEY'),
            'Content-Type'  => 'application/octet-stream',
        ])->withBody(
            file_get_contents($file->getRealPath()),
            'application/octet-stream'
        )->put(
            env('SUPABASE_URL') . '/storage/v1/object/creeper/' . $path . '/' . $filename
        );

        if ($response->successful()) {
            return env('SUPABASE_URL') . '/storage/v1/object/public/creeper/' . $path . '/' . $filename;
        }

        return null;
    }

    /**
     * Upload multiple files
     */
    public static function uploadMultiple(array $files, string $path = 'chatbot-files'): array
    {
        $urls = [];
        foreach ($files as $file) {
            if ($file instanceof UploadedFile) {
                $url = self::uploadFile($file, $path);
                if ($url) {
                    $urls[] = $url;
                }
            }
        }
        return $urls;
    }

    public static function delete(string $fileUrl): bool
    {
        try {
            // Extract the file path from the full URL
            $baseUrl = env('SUPABASE_URL') . '/storage/v1/object/public/creeper/';
            $filePath = str_replace($baseUrl, '', $fileUrl);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . env('SUPABASE_SERVICE_ROLE_KEY'),
            ])->delete(
                env('SUPABASE_URL') . '/storage/v1/object/creeper/' . $filePath
            );

            return $response->successful();
        } catch (\Exception $e) {
            return false;
        }
    }
}
