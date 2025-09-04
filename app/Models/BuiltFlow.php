<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BuiltFlow extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'chatbot_id',
        'name',
        'flow_data',
        'status',
        'published_at',
    ];

    protected $casts = [
        'flow_data' => 'array',
        'published_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function chatbot()
    {
        return $this->belongsTo(Chatbot::class);
    }
}
