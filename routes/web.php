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
        Route::middleware("onboarded")->group(function () {
            Route::get('/', function () {
                return Inertia::render('dashboard');
            })->name('dashboard');
        });
        Route::prefix("/onboarding")->middleware("not-onboarded")->name("onboarding.")->group(function () {
            Route::get('/', [OnboardingController::class, "render"])->name("main");
            Route::post('/', [OnboardingController::class, "store"])->name("submit");
        });
    });
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
