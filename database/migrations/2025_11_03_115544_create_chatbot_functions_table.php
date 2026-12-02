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
        Schema::create('chatbot_functions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chatbot_id')->index()->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->text('code');
            $table->json('env_variables')->nullable();
            $table->string('deployment_status')->default('unpublished'); // unpublished | pending | deploying | deployed | failed
            $table->text('deployment_url')->nullable();
            $table->text('deployment_logs')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('chatbot_functions');
    }
};
