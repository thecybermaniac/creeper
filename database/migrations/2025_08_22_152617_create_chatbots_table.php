<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('chatbots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('description', 500)->nullable();
            $table->text('avatar_url')->nullable();
            $table->string('persona')->nullable();
            $table->text('welcome_message')->nullable();
            $table->text('fallback_message')->nullable();
            $table->enum('visibility', ['private', 'public'])->default('private');
            $table->enum('status', ['development', 'production'])->default('development');
            $table->json('theme_settings')->nullable();
            // The settings forms expect an object here, even before anything is saved.
            $table->json('advanced_settings')->nullable()->default('{}');
            $table->json('api_keys')->nullable();
            $table->json('platforms')->nullable();
            $table->unsignedBigInteger('conversations_count')->default(0);
            $table->timestamp('last_trained_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('chatbots');
    }
};
