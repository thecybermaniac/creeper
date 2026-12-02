<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ChatbotFunction extends Model
{
    protected $fillable = [
        'chatbot_id',
        'name',
        'description',
        'code',
        'env_variables',
        'deployment_status',
        'deployment_url',
        'deployment_logs',
    ];

    protected $casts = [
        'env_variables' => 'array',
    ];
}
