<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chatbot extends Model
{
    protected $fillable = [
        "user_id",
        "organization_id",
        "name",
        "slug",
        "template"
    ];
}
