<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chatbot extends Model
{
    protected $fillable = [
        "user_id",
        "name",
        "slug",
        'avatar_url',
        'persona',
        'welcome_message',
        'fallback_message',
        'theme_settings',
        'last_trained_at',
        'visibility',
        'advanced_settings',
        'description'
    ];
}
