<?php

use App\Http\Controllers\Dashboard\Chatbot\BuilderController;
use App\Http\Controllers\Dashboard\Chatbot\CustomizationController;
use App\Http\Controllers\Dashboard\Chatbot\FunctionsController;
use App\Http\Controllers\Dashboard\Chatbot\IntegrationsController;
use App\Http\Controllers\Dashboard\Chatbot\SettingsController;
use App\Http\Controllers\Dashboard\ChatbotController;
use App\Http\Controllers\Dashboard\ChatbotsController;
use App\Http\Controllers\Dashboard\OnboardingController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('/dashboard')->group(function () {
        Route::get('/', function () {
            return redirect()->route('dashboard.chatbots');
        })->name('dashboard');
        Route::middleware('onboarded')->name('dashboard.')->group(function () {
            Route::prefix('/chatbots')->group(function () {
                Route::get('/', [ChatbotsController::class, 'view'])->name('chatbots');
                Route::get('/new', [ChatbotsController::class, 'create'])->name('chatbots.create');
                Route::post('/new', [ChatbotsController::class, 'store'])->name('chatbots.store');
                Route::prefix('/{chatbot}')->group(function () {
                    Route::get('/', [ChatbotController::class, 'show'])->name('chatbots.show');

                    Route::prefix('/training')->group(function () {
                        Route::get('/', [ChatbotController::class, 'trainingView'])->name('chatbots.training');
                        Route::post('/upload-docs', [ChatbotController::class, 'uploadDocs'])->name('chatbots.upload-docs');
                        Route::post('/import-docs', [ChatbotController::class, 'importDocs'])->name('chatbots.import-docs');
                        Route::post('/scrape-urls', [ChatbotController::class, 'scrapeUrls'])->name('chatbots.scrape-urls');
                        Route::delete('/delete-training', [ChatbotController::class, 'deleteKnowledgeBase'])->name('chatbots.deleteTraining');
                        Route::post('/retrain', [ChatbotController::class, 'retrainBot'])->name('chatbots.retrain');
                    });

                    Route::prefix('/functions')->name('chatbots.functions.')->group(function () {
                        Route::get('/', [FunctionsController::class, 'index'])->name('index');
                        Route::get('/create', [FunctionsController::class, 'editorView'])->name('editor');
                        Route::post('/create', [FunctionsController::class, 'store'])->name('store');
                        Route::put('/edit/{function}', [FunctionsController::class, 'update'])->name('update');
                        Route::post('/deploy/{function}', [FunctionsController::class, 'deploy'])->name('deploy');
                    });

                    Route::prefix('/builder')->group(function () {
                        Route::get('/', [BuilderController::class, 'render'])->name('chatbots.builder');
                        Route::post('/', [BuilderController::class, 'store'])->name('chatbots.builder.store');
                    });

                    Route::prefix('/customization')->group(function () {
                        Route::get('/', [CustomizationController::class, 'render'])->name('chatbots.customization');
                        Route::post('/', [CustomizationController::class, 'store'])->name('chatbots.customization.store');
                    });

                    Route::prefix('/integrations')->group(function () {
                        Route::get('/', [IntegrationsController::class, 'render'])->name('chatbots.integrations');
                        Route::get('/{platform}', [IntegrationsController::class, 'setup'])->name('chatbots.integrations.setup');
                    });

                    Route::prefix('/settings')->group(function () {
                        Route::get('/', [SettingsController::class, 'render'])->name('chatbots.settings');
                        Route::post('/', [SettingsController::class, 'store'])->name('chatbots.settings.store');
                        Route::get('/deleteChatbot', [SettingsController::class, 'delete'])->name('chatbots.settings.delete');
                        Route::get('/generate-new-api-key', [SettingsController::class, 'generateNewKeys'])->name('chatbots.settings.generateKeys');
                    });

                    Route::get('/edit', [ChatbotController::class, 'edit'])->name('chatbots.edit');
                    Route::post('/edit', [ChatbotController::class, 'update'])->name('chatbots.update');
                    Route::delete('/', [ChatbotController::class, 'destroy'])->name('chatbots.delete');
                });
            });
        });
        Route::prefix('/onboarding')->middleware('not-onboarded')->name('onboarding.')->group(function () {
            Route::get('/', [OnboardingController::class, 'render'])->name('main');
            Route::post('/', [OnboardingController::class, 'store'])->name('submit');
        });
    });
    Route::get('/chatbot-functions', [FunctionsController::class, 'fetchFunction']);
});

Route::get('/test-env', function () {
    // Test 1: What PHP sees
    $phpEnv = [
        'PATH' => getenv('PATH'),
        'NODE_PATH' => getenv('NODE_PATH'),
        'USERNAME' => getenv('USERNAME'),
        'cwd' => getcwd(),
    ];

    // Test 2: What terminal sees (via shell)
    $terminalEnv = shell_exec('cd /d "'.base_path('functions').'" && node -e "console.log(JSON.stringify({cwd: process.cwd(), env: process.env}))"');

    return response()->json([
        'php_environment' => $phpEnv,
        'terminal_environment' => $terminalEnv ? json_decode($terminalEnv, true) : 'Failed',
    ]);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
