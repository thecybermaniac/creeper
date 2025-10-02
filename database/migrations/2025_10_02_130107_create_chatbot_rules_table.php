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
        Schema::create('chatbot_rules', function (Blueprint $table) {
            $table->id();
            $table->string('condition'); // trigger condition
            $table->enum('response_type', ['message', 'api']);
            $table->text('message')->nullable();
            $table->string('api_url')->nullable();
            $table->json('api_keys')->nullable(); // store keys securely encrypted
            $table->vector('embedding', 384)->nullable(); // pgvector column (if you enabled pgvector extension)
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('chatbot_rules');
    }
};
