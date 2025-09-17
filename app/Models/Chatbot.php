<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Chatbot extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'slug',
        'avatar_url',
        'persona',
        'welcome_message',
        'fallback_message',
        'theme_settings',
        'last_trained_at',
        'visibility',
        'advanced_settings',
        'description',
        'api_keys',
    ];

    public function flow(): HasOne
    {
        return $this->hasOne(BuiltFlow::class, 'chatbot_id', 'id');
    }
}
