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
        Schema::table('chatbot_functions', function (Blueprint $table) {
            $table->string('deployment_status')->nullable()->default('unpublished'); // unpublished | pending | deployed | failed
            $table->string('deployment_url')->nullable(); // public function URL after deploy
            $table->text('deployment_log')->nullable();
            $table->timestamp('deployed_at')->nullable();
            $table->integer('deployment_version')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('chatbot_functions', function (Blueprint $table) {
            Schema::table('chatbot_functions', function (Blueprint $table) {
                $table->dropColumn(['deployment_status', 'deployment_url', 'deployment_log', 'deployed_at', 'deployment_version']);
            });
        });
    }
};
