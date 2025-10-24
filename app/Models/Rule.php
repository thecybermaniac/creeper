<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Rule extends Model
{
    use HasFactory;

    protected $fillable = [
        'flow_id',
        'condition',
        'response_type',
        'message',
        'function_id',
        'embeddings',
    ];

    public function flow()
    {
        return $this->belongsTo(Flow::class);
    }
}
