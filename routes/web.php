<?php

use App\Http\Controllers\Dashboard\ChatbotController;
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
                Route::get('/new', [ChatbotsController::class, "create"])->name('chatbots.create');
                Route::post('/new', [ChatbotsController::class, "store"])->name('chatbots.store');
                Route::prefix("/{chatbot}")->group(function () {
                    Route::get('/', [ChatbotController::class, "show"])->name('chatbots.show');
                    Route::get('/training', [ChatbotController::class, "trainingView"])->name('chatbots.training');
                    Route::get('/edit', [ChatbotController::class, "edit"])->name('chatbots.edit');
                    Route::post('/edit', [ChatbotController::class, "update"])->name('chatbots.update');
                    Route::delete('/', [ChatbotController::class, "destroy"])->name('chatbots.delete');
                });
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
