<?php

use App\Http\Controllers\Dashboard\ChatbotsController;
use Illuminate\Support\Facades\Route;

Route::get('/chatbots/all', [ChatbotsController::class, 'all']);