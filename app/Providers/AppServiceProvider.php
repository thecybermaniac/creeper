<?php

namespace App\Providers;

use App\Models\Chatbot;
use App\Observers\ChatbotObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Chatbot::observe(ChatbotObserver::class);
    }
}
