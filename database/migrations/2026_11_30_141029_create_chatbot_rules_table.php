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
            $table->integer('user_id')->after('id');
            $table->integer('chatbot_id')->after('user_id');
            $table->unsignedBigInteger('flow_id');
            $table->string('condition');
            $table->enum('response_type', ['message', 'function']);
            $table->string('message')->nullable();
            $table->unsignedBigInteger('function_id')->nullable();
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
