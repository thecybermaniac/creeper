<?php

use App\Http\Controllers\Dashboard\ChatbotsController;
use App\Http\Controllers\Dashboard\OnboardingController;
use App\Http\Controllers\Dashboard\OrganizationsController;
use App\Http\Controllers\Dashboard\SubscriptionPlanController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix("/dashboard")->group(function () {
        Route::get('/', function () {
            return redirect()->route("dashboard.chatbots");
        })->name('dashboard');
        Route::middleware("onboarded")->name("dashboard.")->group(function () {
            Route::prefix("/chatbots")->group(function () {
                Route::get('/', [ChatbotsController::class, "view"])->name('chatbots');
                Route::get('/new', [ChatbotsController::class, "createView"])->name('chatbots.create');
                Route::post('/new', [ChatbotsController::class, "create"])->name('chatbots.store');
            });
        });
        Route::prefix("/onboarding")->middleware("not-onboarded")->name("onboarding.")->group(function () {
            Route::get('/', [OnboardingController::class, "render"])->name("main");
            Route::post('/', [OnboardingController::class, "store"])->name("submit");
        });
    });
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
