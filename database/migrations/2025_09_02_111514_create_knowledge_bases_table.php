<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $isPostgres = DB::getDriverName() === 'pgsql';

        // Requires the pgvector extension to be installed on the database server.
        if ($isPostgres) {
            DB::statement('CREATE EXTENSION IF NOT EXISTS vector');
        }

        Schema::create('knowledge_bases', function (Blueprint $table) use ($isPostgres) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('chatbot_id')->index()->constrained()->cascadeOnDelete();
            $table->text('title');
            $table->text('content');
            $table->text('source');
            $table->string('type'); // upload | database | scrape | api
            $table->text('description')->nullable();
            $table->json('metadata')->nullable();

            // 768 dimensions matches all-mpnet-base-v2 (see EmbeddingService).
            // Other drivers (SQLite in tests) have no vector type.
            if ($isPostgres) {
                $table->vector('embedding', 768);
            } else {
                $table->text('embedding');
            }

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('knowledge_bases');
    }
};
