<?php

use App\Http\Controllers\Dashboard\OnboardingController;
use App\Http\Controllers\Dashboard\SubscriptionPlanController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix("/dashboard")->group(function () {
        Route::middleware(["subscribed"])->group(function () {
            Route::get('/', function () {
                return Inertia::render('dashboard');
            })->name('dashboard');
            Route::get('/onboarding', [OnboardingController::class, "render"])->name("onboarding");
        });
        Route::prefix("payment-subscription")->middleware(["unsubscribed"])->name("subscription.")->group(function () {
            Route::get("/", [SubscriptionPlanController::class, "render"])->name("plan");
            Route::post("/initialize", [SubscriptionPlanController::class, "initialize"])->name("initialize");
            Route::get("/callback", [SubscriptionPlanController::class, "callback"])->name("callback");
            Route::get("/status", [SubscriptionPlanController::class, "status"])->name("status");
        });
    });
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
