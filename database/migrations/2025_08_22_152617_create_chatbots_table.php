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
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('avatar_url')->nullable();
            $table->string('welcome_message')->nullable();
            $table->string('default_language', 10)->default('en');
            $table->string('persona')->nullable();
            $table->float('temperature')->default(0.7);
            $table->string('fallback_message')->nullable();
            $table->enum('visibility', ['private', 'public'])->default('private');
            $table->enum('status', ['development', 'production'])->default('development');
            $table->json('platforms')->nullable();
            $table->longText('embed_code')->nullable();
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
