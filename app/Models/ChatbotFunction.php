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
        'status',
        'env_variables',
    ];

    protected $casts = [
        'env_variables' => 'array',
    ];
}
