<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Chatbot extends Model
{
    use HasFactory;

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

    public function flow()
    {
        return $this->hasMany(Flow::class, 'chatbot_id');
    }
}
