<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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

    public function chatbot(): BelongsTo
{
    return $this->belongsTo(Chatbot::class, 'chatbot_id', 'id');
}
}
