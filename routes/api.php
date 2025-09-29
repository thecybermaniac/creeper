<?php

use App\Http\Controllers\Dashboard\ChatbotsController;
use App\Http\Controllers\GroqController;
use Illuminate\Support\Facades\Route;

Route::get('/chatbots/all', [ChatbotsController::class, 'all']);
Route::post('/groq-chat/{chatbotSlug}', [GroqController::class, 'chat']);