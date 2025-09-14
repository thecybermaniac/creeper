<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KnowledgeBase extends Model
{
    protected $fillable = ['user_id', 'chatbot_id', 'title', 'content', 'source', 'metadata', 'embedding', 'type', 'description'];
}
