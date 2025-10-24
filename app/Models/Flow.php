<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Flow extends Model
{
    use HasFactory;

    protected $fillable = [
        'chatbot_id',
        'name',
        'description',
    ];

    public function rules()
    {
        return $this->hasMany(Rule::class);
    }
}
