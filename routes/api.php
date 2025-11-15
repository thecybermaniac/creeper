<?php

use App\Http\Controllers\Dashboard\Chatbot\FunctionsController;
use App\Http\Controllers\Dashboard\ChatbotsController;
use App\Http\Controllers\GroqController;
use App\Models\ChatbotFunction;
use Illuminate\Support\Facades\Route;

Route::get('/chatbots/all', [ChatbotsController::class, 'all']);
Route::post('/groq-chat/{chatbotSlug}', [GroqController::class, 'chat']);
Route::get('/functions/{id}/latest-file', function ($id) {
    $function = ChatbotFunction::findOrFail($id);

    return response()->json([
        'url' => $function->deployment_url,
    ]);
});
